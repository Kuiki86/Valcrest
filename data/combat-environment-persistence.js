/* Compact, versioned location snapshots; never persist transient hazards or combatants. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-environment.js"));else root.ValcrestEnvironmentPersistence=factory(root.ValcrestEnvironment);})(typeof globalThis!=="undefined"?globalThis:this,function(E){
"use strict";
const fields=["salvageForbidden","missingMatter","protected","quest","artifact","hidden","discovered","instanceId","objectId","x","y","hp","state","lit","disabled","contents","orientation","lightColor","fireColor","coverOverride"];
const states=new Set(["intact","damaged","destroyed","ash","charred","burning","wet","frozen","broken","overturned"]);
const key=(x,y)=>x+","+y;
function validLocation(id){return typeof id==="string"&&/^[A-Z]{3}-[0-9]{3}$/.test(id);}
function clean(o){
if(!o||!Object.hasOwn(E.objects,o.objectId)||typeof o.instanceId!=="string"||!o.instanceId||o.instanceId.length>100||!Number.isInteger(o.x)||!Number.isInteger(o.y)||o.x<0||o.y<0||o.x>=30||o.y>=30)return null;
const out={};for(const k of fields){const v=o[k];if(typeof v==="string"&&v.length<=100||typeof v==="boolean"||typeof v==="number"&&Number.isFinite(v)||v===null)out[k]=v;}
const spec=E.objects[o.objectId];out.hp=spec.hp===null?null:Math.max(0,Math.min(spec.hp,Number.isFinite(out.hp)?out.hp:spec.hp));
out.state=states.has(out.state)?out.state:"intact";
if(out.state==="burning")out.state=out.hp===0?"ash":"charred";
if(out.state==="wet"||out.state==="frozen")out.state="intact";
return out;
}
function capture(arena,now,previous){
if(!validLocation(arena?.locationId)||!Number.isInteger(arena.seed)||!Array.isArray(arena.objects)||!Array.isArray(arena.tiles)||!arena.tiles.length)return null;
const size=Math.max(...arena.tiles.map(t=>Math.max(t.x,t.y)))+1;
if(!Number.isInteger(size)||size<3||size>30)return null;
const seen=new Set(),objects=[];
for(const o of arena.objects){if(o?.scenery||String(o?.instanceId||'').startsWith('npc:'))continue;/* built by an enemy, gone with the fight *//* fixed scenery (Gossenhäuser) is placed per fight, not stored */const v=clean(o);if(!v||v.x>=size||v.y>=size||seen.has(v.instanceId))continue;seen.add(v.instanceId);objects.push(v);}
const result={version:1,locationId:arena.locationId,seed:arena.seed,size,objects};
if(Number.isFinite(now)&&now>=0){
result.updatedAt=now;
const old=new Map((previous?.objects||[]).map(o=>[o.instanceId,o]));
result.changedAt={};
for(const o of objects){const prior=old.get(o.instanceId),stamp=previous?.changedAt?.[o.instanceId];result.changedAt[o.instanceId]=prior&&JSON.stringify(prior)===JSON.stringify(o)&&Number.isFinite(stamp)&&stamp<=now?stamp:now;}
}
return result;
}
function store(previous,arena,now){
const snapshot=capture(arena,now,previous?.[arena?.locationId]);if(!snapshot)return previous||{};
return {...previous,[snapshot.locationId]:snapshot};
}
function restore(previous,arena){
if(!validLocation(arena?.locationId)||!Object.hasOwn(previous||{},arena.locationId))return arena;
const s=previous[arena.locationId];if(s?.version!==1||s.locationId!==arena.locationId||!Array.isArray(s.objects)||!Array.isArray(arena.tiles))return arena;
const size=Math.max(...arena.tiles.map(t=>Math.max(t.x,t.y)))+1;if(s.size!==size)return arena;
const tiles=new Map(arena.tiles.map(t=>[key(t.x,t.y),t])),used=new Set(),ids=new Set(),objects=[];
for(const raw of s.objects){if(raw&&typeof raw.objectId==="string"&&!Object.hasOwn(E.objects,raw.objectId))continue;/* retired element types (e.g. candle) are dropped, the rest of the place stays */const o=clean(raw);if(!o||ids.has(o.instanceId))return arena;const k=key(o.x,o.y),t=tiles.get(k);if(!t||used.has(k)||t.spawn||t.exit||t.blocked||t.occupied)return arena;ids.add(o.instanceId);used.add(k);objects.push(o);}
const live=objects.filter(o=>o.hp!==0&&!["ash","destroyed","broken"].includes(o.state));
if(!E.preservesConnectivity(E.connectivity(arena.tiles),E.connectivity(arena.tiles,live)))return arena;
const terrain=E.terrain(live);
return {...arena,seed:s.seed,objects,terrain,zones:[]};
}
// Restore before enemy placement, reserving hero and companion cells.
function planEncounter(previous,arena,{hero,companion,enemies=[]}={}){
if(!Array.isArray(hero)||!Array.isArray(arena?.tiles))return null;
const reserved=new Set([key(...hero),...(Array.isArray(companion)?[key(...companion)]:[])]);
const candidate={...arena,tiles:arena.tiles.map(t=>({...t,spawn:reserved.has(key(t.x,t.y))}))};
const restored=restore(previous,candidate);if(restored===candidate)return null;
const blocked=new Set(restored.objects.filter(o=>o.hp!==0&&!["ash","destroyed","broken"].includes(o.state)&&E.objects[o.objectId].blocksMove).map(o=>key(o.x,o.y)));
const valid=new Set(restored.tiles.filter(t=>!t.blocked&&!t.occupied).map(t=>key(t.x,t.y)));
const used=new Set(reserved),positions=[];
const active=enemies.map((e,i)=>({e,i})).filter(({e})=>e.hp>0).sort((a,b)=>(b.e.sz||1)-(a.e.sz||1)||a.i-b.i);
for(const {e,i} of active){
const size=e.sz||1;if(!Number.isInteger(size)||size<1||size>30)return null;
const choices=restored.tiles.map(t=>({x:t.x,y:t.y})).sort((a,b)=>Math.max(Math.abs(a.x-e.x),Math.abs(a.y-e.y))-Math.max(Math.abs(b.x-e.x),Math.abs(b.y-e.y))||a.y-b.y||a.x-b.x);
let placed=false;
for(const p of choices){const cells=[];for(let dx=0;dx<size;dx++)for(let dy=0;dy<size;dy++)cells.push(key(p.x+dx,p.y+dy));if(cells.some(k=>!valid.has(k)||used.has(k)||blocked.has(k)))continue;for(const k of cells)used.add(k);positions.push({index:i,x:p.x,y:p.y});placed=true;break;}
if(!placed)return null;
}
return {arena:{...restored,tiles:restored.tiles.map(t=>({...t,spawn:used.has(key(t.x,t.y))}))},positions};
}
// Only explicitly maintained sites may recover. Natural and quest objects are excluded.
const repairMinutes=Object.freeze({crate:2880,barrel:2880,lantern:2880,generator:4320,stall:7200,bench:2880,table:2880,cart:4320,workbench:4320});
function repair(previous,locationId,now,{maintained=false}={}){
if(!maintained||!validLocation(locationId)||!Number.isFinite(now)||!Object.hasOwn(previous||{},locationId))return previous;
const s=previous[locationId];if(s?.version!==1||!Array.isArray(s.objects)||!s.changedAt)return previous;
let changed=false;const stamps={...s.changedAt};
const objects=s.objects.map(o=>{
const spec=E.objects[o.objectId],delay=repairMinutes[o.objectId],since=stamps[o.instanceId];
if(!spec||!Object.hasOwn(repairMinutes,o.objectId)||!Number.isFinite(since)||now-since<delay)return o;
if(o.state==="intact"&&o.hp===spec.hp&&o.disabled!==true&&o.lit!==false)return o;
const fixed={...o,hp:spec.hp,state:"intact"};if(o.disabled===true)fixed.disabled=false;if(o.objectId==="lantern")fixed.lit=true;
if(JSON.stringify(fixed)===JSON.stringify(o))return o;
changed=true;stamps[o.instanceId]=now;return fixed;
});
return changed?{...previous,[locationId]:{...s,objects,changedAt:stamps,updatedAt:now}}:previous;
}
const maintainedOverrides=new Set(["STE-003","STE-006","STE-036","GOS-004","GOS-013","GOS-030","GOS-103"]);
const abandonedOverrides=new Set(["ARK-074","MES-033","GOS-015","GOS-036","GOS-043","GOS-046","TIE-011","TIE-023"]);
// Local registry-derived protection; DM-facing location selection omits quest metadata.
const protectedSites=new Set(["KRH-003","KRH-008","KRH-024","KRH-028","ARK-022","ARK-023","ARK-037","ARK-042","ARK-043","ARK-045","GIL-018","GOS-001","HAF-022","HAF-025","HAF-026","HAF-027","TIE-001","KRH-006","KRH-029","KRH-030","KRH-031","KRH-032","ARK-044","ARK-046","ARK-050","MES-001","MES-007","MES-008","MES-010","MES-012","GIL-017","STE-008","STE-009","STE-010","STE-011","STE-012","STE-013","STE-030","KIR-016","KIR-017","GOS-010","GOS-033","HAF-009","HAF-024","HAI-001","HAI-004","TIE-012","TIE-014"]);
function protectedSite(place){return !validLocation(place?.id)||!!place.blocked||protectedSites.has(place.id)||!!place.questCandidates?.length;}
function maintainedSite(place,district){
if(protectedSite(place))return false;
if(abandonedOverrides.has(place.id)||/verlassen|ruine|verschütt|zerstört/i.test(place.n||place.name||""))return false;
if(maintainedOverrides.has(place.id))return true;
return ["kronhuegel","arkanum","messing","gildenring","tempel","hafen"].includes(district);
}
function narrative(previous,locationId,{max=6}={}){
if(!validLocation(locationId)||!Object.hasOwn(previous||{},locationId))return "";
const s=previous[locationId];if(s?.version!==1||!Array.isArray(s.objects))return "";
const counts=new Map();
for(const o of s.objects){
if(!o||o.hidden===true||o.discovered===false)continue;
const spec=Object.hasOwn(E.objects,o.objectId)?E.objects[o.objectId]:null;if(!spec)continue;
const status=o.hp===0||["destroyed","ash","broken"].includes(o.state)?"zerstört":o.disabled===true?"deaktiviert":o.state==="charred"?"verkohlt":o.state==="overturned"?"umgeworfen":o.lit===false?"erloschen":Number.isFinite(o.hp)&&spec.hp!==null&&o.hp<spec.hp?"beschädigt":null;
if(!status)continue;
const label=spec.name+" "+status;counts.set(label,(counts.get(label)||0)+1);
}
return [...counts].sort((a,b)=>a[0].localeCompare(b[0],"de")).slice(0,Number.isInteger(max)?Math.max(0,Math.min(10,max)):6).map(([label,n])=>(n>1?n+"× ":"")+label).join("; ");
}
return Object.freeze({capture,store,restore,planEncounter,repair,repairMinutes,maintainedSite,protectedSite,narrative});
});
