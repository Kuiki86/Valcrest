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
// ---- Decision 145: the planner above in the real game, and the consecration as a daily ritual of the squires. ----
const F=Object.freeze;
export const REGEL=F({burnRounds:2,corrosionRounds:3,armorReduction:1,resistanceReductionPP:20}),WURF=F([2,6]);
export const WEIHE=F({mana:3,minuten:30});
/** Demons burn as well, but the acid only eats what is dead. */
export const DAEMON=/dämon|teufel|\bimp\b/i;
/** The strongest natural resistance goes first; without one the armour suffers. */
export function abwehr(res){const l=Object.entries(res||{}).filter(([,v])=>Number(v)>0).sort((a,b)=>b[1]-a[1]);return l.length?{defenseKind:"natural-resistance",resistanceId:l[0][0]}:{defenseKind:"armor"}}
/** Vials of one day: one per passed stage of „Die Weihe des Wassers“, as far as the glass lasts. */
export function weihe(e){
 const n=Math.min(3,e.stufen|0,e.glas|0),nein=grund=>({ok:false,grund});
 if(!(e.stufen>0))return nein("lehre");if(e.verstummt)return nein("verstummt");if(e.letzter===e.tag)return nein("heute");if(n<1)return nein("glas");if(!(e.mana>=WEIHE.mana))return nein("mana");
 return {ok:true,n,glas:n,...WEIHE}}
