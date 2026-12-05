/* Valcrest DM V2: read-only shadow diagnostics. No authorization or state mutation. */
(function(root){
 'use strict';
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const normalize=x=>String(x).normalize('NFC').trim().toLowerCase();
 function inspect(response,context){
  const flags=new Set();
  if(!obj(response)||typeof response.narration!=='string')return ['format'];
  const a=context||{},kind=a.kind||'',known=Array.isArray(a.npcs)?a.npcs:[];
  if(!own(response,'options'))flags.add('options_omission');
  else if(!Array.isArray(response.options))flags.add('options_type');
  if(!own(response,'safe'))flags.add('safe_omission');
  if(own(response,'gold'))flags.add('legacy_gold');
  if(own(response,'time'))flags.add('legacy_time');
  if(kind==='work'&&(response.gold||obj(response.geld)&&Object.values(response.geld).some(v=>typeof v==='number'&&v!==0)))flags.add('work_payment_review');
  if(['combatEnd','parley','surrender'].includes(kind)&&response.combat)flags.add('post_combat_review');
  if(response.szene_abgeschlossen)flags.add('scene_completion_review');
  if(response.artefakt||response.geheimfund||response.echoSlot||response.loot||response.auftrag||response.heist)flags.add('indirect_effect_review');
  if(Array.isArray(response.npcs)){
   const seen=new Set();
   for(const n of response.npcs){
    if(!obj(n)||typeof n.name!=='string'||!n.name.trim()){flags.add('npc_shape');continue}
    const k=normalize(n.name);
    if(seen.has(k))flags.add('npc_duplicate');seen.add(k);
    if(!known.includes(n.name)){
     const bare=normalize(n.name).replace(/^(meister|meisterin|schmied|schmiedin)\s+/,'');
     if(known.some(x=>normalize(x)===k||normalize(x)===bare))flags.add('npc_alias_review');
     else flags.add('npc_new_review');
    }
   }
  }
  if(a.spellCount===0&&a.mana===0&&kind==='free'&&response.check)flags.add('zero_magic_check_review');
  return [...flags].sort();
 }
 function create(){
  let count=0,last=[];const totals=Object.create(null);
  return Object.freeze({observe(r,c){const f=inspect(r,c);count++;last=f;for(const k of f)totals[k]=(totals[k]||0)+1;return f.slice()},summary(){return {count,last:last.slice(),totals:{...totals}}},reset(){count=0;last=[];for(const k of Object.keys(totals))delete totals[k]}});
 }
 const api=Object.freeze({inspect,create});
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.ValcrestDMV2Shadow=api;
})(typeof globalThis==='object'?globalThis:this);
