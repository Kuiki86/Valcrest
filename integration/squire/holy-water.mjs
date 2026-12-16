// HOLY-02a: plan native burning and corrosion effects; no new damage engine.
export function createHolyWaterPlanner(policy){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 const positive=x=>Number.isSafeInteger(x)&&x>0;
 if(!positive(policy?.burnRounds)||!positive(policy?.corrosionRounds)||!positive(policy?.armorReduction)||!positive(policy?.resistanceReductionPP)||policy.resistanceReductionPP>100)throw TypeError("policy");
 const p={...policy};
 function plan(e){
  const no=reason=>({ok:false,reason});
  if(e?.verified!==true||e.consumed!==false||!id(e.eventId)||!id(e.itemUid)||!id(e.targetId)||e.consecrated!==true||e.impactConfirmed!==true||e.itemUseConfirmed!==true)return no("evidence");
  if(typeof e.undead!=="boolean")return no("classification");
  if(!e.undead)return {ok:true,status:"no-approved-undead-effect",effects:[]};
  if(!["armor","natural-resistance","none"].includes(e.defenseKind))return no("defense");
  const effects=[{kind:"status",ref:"burning",rounds:p.burnRounds}];
  if(e.defenseKind==="armor"){
   if(!id(e.defenseId))return no("armor");
   effects.push({kind:"corrosion",target:"armor",defenseId:e.defenseId,reduction:p.armorReduction,rounds:p.corrosionRounds});
  }else if(e.defenseKind==="natural-resistance"){
   if(!id(e.defenseId)||!id(e.resistanceId))return no("resistance");
   effects.push({kind:"corrosion",target:"natural-resistance",defenseId:e.defenseId,resistanceId:e.resistanceId,reductionPP:p.resistanceReductionPP,rounds:p.corrosionRounds});
  }
  return {ok:true,status:"planned",effects,receipt:{eventId:e.eventId,itemUid:e.itemUid,targetId:e.targetId}};
 }
 return Object.freeze({plan});
}
