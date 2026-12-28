'use strict';
// Group A host adapter only. No encounter hook, no gameplay activation.
// Shared actor-local equipment functions live in #454; this package never recreates them.
const catalog=require('./variants.json');
const {selectPlan}=require('./equipment-plan.cjs');
// Exact labels to intended IDs. Never use proposedExistingItemId as substitute.
const EXACT=Object.freeze({
 'Holzknüppel':'holzknueppel','Improvisierte Waffe':'improvisierte_waffe','Streitkolben':'streitkolben',
 'Wurfmesser':'wurfmesser','Hellebarde':'hellebarde','Zweihänder':'zweihaender','Lanze':'lanze',
 'Handarmbrust':'handarmbrust','Zweihandaxt':'zweihandaxt','Schwerer Knüppel':'schwerer_knueppel',
 'Entersäbel':'entersaebel','Langspeer':'langspeer','Pike':'pike','Kriegsgabel':'kriegsgabel',
 'Rapier':'rapier','Säbel':'saebel','Parierdolch':'parierdolch'
});
const BOUND_GEAR=Object.freeze({'Wurfmesser':'wurfmesser','Flasche':'flasche','Rauchbombe':'rauchbombe','Blendpulver':'blendpulver','Rumflasche':'rumflasche','Kraftsteigernder Trank':'krafttrank','Enterhaken':'enterhaken','Parierdolch':'parierdolch'});
function weaponBinding(w,host){
 const id=w.binding==='pending'?EXACT[w.label]:w.primaryItemId;
 if(w.binding==='unarmed')return {ok:true,id:null,hands:0};
 if(!id)return {ok:false,id:null,reason:'unknown-exact-id'};
 const d=host.definition?.(id);
 if(d?.k!=='waffe')return {ok:false,id,reason:'missing-native-definition'};
 if(d.fixed||d.rc11||d.fr>=3)return {ok:false,id,reason:'restricted-definition'};
 const hands=host.hands?.(id),expected=id==='handarmbrust'?1:w.hands; // author 28.12.2026
 if(hands!==expected)return {ok:false,id,reason:'native-hand-rule-not-matched'};
 if(w.offhandItemId&&(hands!==1||host.hands?.(w.offhandItemId)!==1||host.definition?.(w.offhandItemId)?.k!=='waffe'))return {ok:false,id,reason:'illegal-offhand'};
 return {ok:true,id,hands};
}
function auditWeaponPaths(host){
 return catalog.families.map(f=>{
  const rows=f.variants.flatMap(v=>v.weapons.map(w=>({variantId:v.id,label:w.label,weight:w.weight,...weaponBinding(w,host)})));
  return {familyId:f.id,rows,boundWeight:rows.filter(r=>r.ok).reduce((a,r)=>a+r.weight,0),blockedWeight:rows.filter(r=>!r.ok).reduce((a,r)=>a+r.weight,0)};
 });
}
// Trusted host must supply all runtime capabilities. No fallback from missing registry/adapter.
function planNativeEquipment(familyId,opt,host){
 const f=catalog.families.find(q=>q.id===familyId);if(!f)throw new RangeError('unknown family');
 const p=selectPlan(familyId,{
  rng:opt.rng,weaponRoll:opt.weaponRoll,armorRoll:opt.armorRoll,
  hasItem:id=>!!host.definition?.(id),
  bindWeapon:w=>weaponBinding(w,host),
  bindGear:g=>{const id=BOUND_GEAR[g.label];return {ok:!!id&&!!host.definition?.(id)&&host.gearEffectReady?.(id)===true,id};},
  armorAllowed:(a,f)=>host.armorAllowed?.(a,f)===true,
  shieldCompatible:id=>host.hands?.(id)===1,
  ammoId:id=>host.ammoRule?.(id)?.ids?.find(i=>host.definition?.(i)?.k==='munition'),
  ammoCompatible:(id,ammo)=>host.ammoRule?.(id)?.ids?.includes(ammo)===true&&host.definition?.(ammo)?.k==='munition',
  coatSupported:host.coatSupported===true
 });
 const row=f.variants.find(v=>v.id===p.variantId).weapons.find(w=>w.label===p.weaponLabel);
 const bind=weaponBinding(row,host),problems=[...p.problems];
 if(!bind.ok)problems.push('native weapon: '+bind.reason);
 // DM authorization requires a separate event; never synthesize a generic city key.
 const deferred=p.optional.filter(x=>x.startsWith('host authorization:'));
 problems.push(...p.optional.filter(x=>!x.startsWith('host authorization:')));
 if(p.items.filter(i=>i.slot==='offhand').length>1)problems.push('exclusive offhand');
 const specs=p.items.map(x=>{
  if(x.slot!=='ammo')return {...x};
  const units=host.ammoUnits?.(familyId,bind.id,x.itemId);
  if(!Number.isSafeInteger(units)||units<=0)problems.push('NPC ordinary ammunition amount not authorized');
  return {...x,units:Number.isSafeInteger(units)&&units>0?units:null};
 });
 return {...p,status:problems.length?'blocked':'gear-candidate',problems:[...new Set(problems)],deferred,items:specs,weapon:bind,runtimeReady:false};
}
// Native preparation only: build a detached actor-local gear state. Never mutate the
// actual enemy, hero inventory, encounter, or save. Caller still needs RK/AI/spawn approval.
function prepareNativeGear(actor,familyId,opt,host){
 if(!actor||typeof actor.id!=='string'||!actor.id||actor.tier!=='normal'||actor.npcGear!==undefined)return {ok:false,reason:'actor'};
 const p=planNativeEquipment(familyId,opt,host);
 if(p.status!=='gear-candidate')return {ok:false,reason:'blocked-plan',plan:p};
 if(typeof host.makeItem!=='function'||typeof host.initGear!=='function'||typeof host.ownedIds!=='function')return {ok:false,reason:'shared-adapter-unavailable',plan:p};
 const used=new Set(host.ownedIds()),items=[],slots={main:null,off:null,armor:null};
 for(const x of p.items){
  if(!Number.isSafeInteger(x.quantity)||x.quantity<=0||x.quantity>20)return {ok:false,reason:'quantity',plan:p};
  const slot={primary:'main',offhand:'off',armor:'armor'}[x.slot];
  if(slot&&(x.quantity!==1||slots[slot]!==null))return {ok:false,reason:'slot',plan:p};
  for(let i=0;i<x.quantity;i++){
   const it=host.makeItem(x.itemId,0);
   if(!it||it.def!==x.itemId||typeof it.uid!=='string'||!it.uid||used.has(it.uid)||it.rar!==0||it.placed)return {ok:false,reason:'instance',plan:p};
   if(x.slot==='ammo')it.units=x.units;
   used.add(it.uid);items.push(it);if(slot)slots[slot]=it.uid;
  }
 }
 const draft={id:actor.id,tier:'normal'};
 if(host.initGear(draft,items,slots)!==true||!draft.npcGear)return {ok:false,reason:'native-gear-rejected',plan:p};
 return {ok:true,plan:p,npcGear:draft.npcGear,runtimeReady:false};
}
module.exports={EXACT,weaponBinding,auditWeaponPaths,planNativeEquipment,prepareNativeGear};
