/* Renderer-neutral projection; never mutates arena or gameplay state. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./visual_profiles.json'));else root.ValcrestSpellVisualBridge=factory(root.ValcrestSpellVisualProfiles);})(typeof globalThis!=='undefined'?globalThis:this,function(profiles){
'use strict';
const phases=new Set(['cast','travel','impact','persistent']);
const id=x=>typeof x==='string'&&x.length>0&&x.length<=200;
const cell=p=>p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.y>=0&&Number.isInteger(p.z??0)?{x:p.x,y:p.y,z:p.z??0}:null;
const clone=x=>JSON.parse(JSON.stringify(x));
function profile(spellId){return Object.hasOwn(profiles,spellId)?clone(profiles[spellId]):null;}
// Caller supplies authoritative committed, viewer-filtered events. No state inference.
function project(event,{isVisible}={}){
 if(!event||event.committed!==true||event.visible!==true||!id(event.id)||!phases.has(event.phase)||typeof isVisible!=='function')return null;
 const p=profile(event.spellId);if(!p||!p[event.phase])return null;
 const coords=Array.isArray(event.cells)?event.cells.map(cell):[];
 if(!coords.length||coords.some(x=>!x))return null;
 const seen=new Set(),cells=coords.filter(x=>{const k=`${x.x}:${x.y}:${x.z}`;if(seen.has(k)||isVisible(x)!==true)return false;seen.add(k);return true;});
 if(!cells.length)return null;
 // Concealed entities/targets cannot leak through actor IDs, paths, or text.
 if(event.spellId==='010'&&event.phase==='impact'&&Object.hasOwn(p.weapons??{},event.weaponForm)){
  const w=p.weapons[event.weaponForm];
  p.effectId=w.id;p.palette=w.palette;
  p.impact=w.impact+({1:'-split-left',2:'-split-right'}[event.splitIndex]??'');
  if(w.special&&event.abilityId===w.special.id&&event.splitIndex==null){p.effectId=w.id+'-special';p.impact=w.special.motif;}
 }
 return {id:event.id,effectId:p.effectId,spellId:event.spellId,phase:event.phase,motif:p[event.phase],palette:p.palette,cells,layer:'spell-effect',renderStatus:'not_integrated'};
}
function projectFrame(events,options){const out=[],seen=new Set();for(const e of events||[]){const p=project(e,options);if(!p||seen.has(p.id))continue;seen.add(p.id);out.push(p);}return out;}
// Existing CombatVisual.cell() still owns objects and environmental effects.
function composeCell(base,frame,x,y,z=0){return {...base,spellEffects:(frame||[]).filter(e=>e.cells.some(c=>c.x===x&&c.y===y&&c.z===z)).map(clone)};}
return Object.freeze({profile,project,projectFrame,composeCell});
});
