'use strict';
const assert=require('node:assert/strict');

// Beide Hosttests müssen dieselbe vollständige Revisionsgrenze prüfen.
module.exports=function checkDmTransaction(html){
  const effectInput=html.includes('function dmChestEffects(')?'dmChestEffects(a,chest,j)':'j';
  const storeChest='dmWorldChestStore(chest,j.truheninhalt)';
  const storeObject=html.includes('function dmDoorRecord(')
   ? `{if(chest.kind==='tür')dmDoorRecord(chest,a,j.tuerzustand);else ${storeChest}}`
   : storeChest+';';
  const guarded=`tx(a._eid||(a._eid='dm:'+rid()),{response:j,action:a.kind||null},()=>{
   const chest=finaleKey||res.warn?null:dmWorldChestOpen(a);
   applyEffects(${effectInput},e,a);
   if(chest&&dmWorldChestTarget(a)?.id===chest.id)${storeObject}
   if(finaleKey){e.combatFinaleId=finaleKey;delete e.combatFinalePending;delete S.combat2PendingFinale;}
  },{rev:dmRev})`;
  const compactSource=text=>text.replace(/\s+/g,'');
  assert(compactSource(html).includes(compactSource(guarded)),
   'applyEffects and chest updates inside the revision-guarded transaction');
};
