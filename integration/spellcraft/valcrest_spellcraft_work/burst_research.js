'use strict';
// Research-only projections. No spell registration or equipment writes.
const sc=require('./spellcraft'),{ok,int,id}=require('./modular_transaction');
const art=require('./VFX_VARIANT_PROFILES_1.7.8a.json').additionalConcepts;
const core='leichenexplosion';
const proposals={
 feuerball:{name:'Methanexplosion',motif:art.methanexplosion.motif,topics:['fire','burning','force','environment']},
 giftklinge:{name:'Korrosionsexplosion',motif:art.korrosionsexplosion.motif,topics:['corrosion','equipment','armorClass']}
};
function preview(partner,harmony,rank,{master=false}={}){
 ok(Object.hasOwn(proposals,partner),'UNKNOWN_RESEARCH_PARTNER');
 const key=sc.pairKey(core,partner),catalog=require('./registry.json');
 ok(sc.inspect(key)?.name===proposals[partner].name&&!catalog.pendingProfiles.some(p=>p.suggested_cores?.length===2&&
 p.suggested_cores.includes(core)&&p.suggested_cores.includes(partner)),'RESEARCH_PAIR_CONFLICT');
 const mana=sc.fusionMana(sc.inspect(core).mana,sc.inspect(partner).mana,harmony,rank,{master});
 return {key,...structuredClone(proposals[partner]),cores:[core,partner],mana,rank,active:false,rendered:false};
}
// One hypothetical turn against exactly one host-selected piece. Base AC must be unmodified.
function corrosionPreview({itemId,baseAC,durability,maximum,level,remaining,materialAllowed,immune}){
 ok(id(itemId)&&int(baseAC,0,10000)&&int(maximum,1,10000000)&&int(durability,0,maximum)&&
 int(level,1,5)&&int(remaining,0,3)&&typeof materialAllowed==='boolean'&&typeof immune==='boolean','INVALID_EQUIPMENT_PREVIEW');
 const applies=remaining>0&&materialAllowed&&!immune&&durability>0;
 const loss=applies?require('./equipment_engine').loss({durability,maximum,material:'normal',corrosion:{level}}):0;
 return {itemId,active:false,loss,after:durability-loss,temporaryPenalty:applies?level:0,
  projectedAC:applies?Math.max(0,baseAC-level):baseAC,
  needsHostRecalculation:durability-loss===0,remaining:Math.max(0,remaining-1)};
}
module.exports={preview,corrosionPreview};
