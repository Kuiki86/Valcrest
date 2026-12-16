import {createHolyWaterPlanner} from './holy-water.mjs';
function runTests(create){
 const policy={burnRounds:2,corrosionRounds:3,armorReduction:1,resistanceReductionPP:10};
 const x=create(policy);let n=0;const t=(a,b)=>{if(a!==b)throw Error(`case ${n+1}: ${a} != ${b}`);n++};
 const e={verified:true,consumed:false,eventId:"evt",itemUid:"water-1",targetId:"enemy",consecrated:true,impactConfirmed:true,itemUseConfirmed:true,undead:true,defenseKind:"armor",defenseId:"armor-1"};
 const a=x.plan(e);t(a.ok,true);t(a.effects.length,2);t(a.effects[0].ref,"burning");t(a.effects[0].rounds,2);t(a.effects[1].target,"armor");t(a.effects[1].reduction,1);t(a.effects[1].rounds,3);
 const b=x.plan({...e,defenseKind:"natural-resistance",defenseId:"hide",resistanceId:"phys"});t(b.ok,true);t(b.effects.length,2);t(b.effects[1].target,"natural-resistance");t(b.effects[1].reductionPP,10);t(b.effects[1].resistanceId,"phys");t("reduction" in b.effects[1],false);
 t(x.plan({...e,defenseKind:"none"}).effects.length,1);t(x.plan({...e,undead:false}).effects.length,0);t(x.plan({...e,undead:false}).status,"no-approved-undead-effect");
 for(const bad of [{verified:false},{consumed:true},{eventId:""},{itemUid:""},{targetId:""},{consecrated:false},{impactConfirmed:false},{itemUseConfirmed:false},{undead:undefined},{defenseKind:"both"},{defenseId:""},{defenseKind:"natural-resistance",resistanceId:""}])t(x.plan({...e,...bad}).ok,false);
 for(const bad of [{burnRounds:0},{corrosionRounds:-1},{armorReduction:1.5},{resistanceReductionPP:101},{resistanceReductionPP:0}]){let rejected=false;try{create({...policy,...bad})}catch{rejected=true}t(rejected,true);}
 t(a.receipt.itemUid,"water-1");t(a.receipt.targetId,"enemy");t(a.effects.some(z=>z.kind==="damage"),false);
 policy.armorReduction=10;t(x.plan(e).effects[1].reduction,1);
 return n;
}
console.log(`${runTests(createHolyWaterPlanner)} holy water assertions passed`);
