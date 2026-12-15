'use strict';
// T1c / decision 52: stage only a host-approved existing resource and XP rule.
// No default prices, XP awards, spell grants, save calls or second transaction.
const {isDeepStrictEqual:same}=require('node:util');
const {ok,int,id}=require('../valcrest_spellcraft_work/modular_transaction');
const copy=structuredClone;
const kinds=new Set(['launch','complete-success','complete-incorrect','abort']);
function createNativeWorkshopImpact({openIsolated,readRule}){
 ok(typeof openIsolated==='function'&&typeof readRule==='function','WORKSHOP_NATIVE_IMPACT_PORTS');
 return (base,order,kind)=>{
  ok(kinds.has(kind)&&id(order?.requestId)&&id(order?.actorId)&&id(order?.taskId)&&
   order.runId===base?.persist?.run_id&&order.expectedSaveRevision===base.persist.revision&&
   int(base.persist.revision)&&!base.combat&&!base.suspendedCombat&&!base.persistPending,'WORKSHOP_NATIVE_SCOPE');
  const rule=readRule(copy(base),copy(order),kind);
  ok(rule?.verified===true&&rule.kind===kind&&['actorId','runId','requestId','taskId','expectedSaveRevision'].every(k=>rule[k]===order[k])&&
   int(rule.mana)&&int(rule.xp)&&rule.materials&&typeof rule.materials==='object'&&!Array.isArray(rule.materials)&&
   Object.getPrototypeOf(rule.materials)===Object.prototype&&(kind==='complete-success'||rule.xp===0),'WORKSHOP_NATIVE_RULE');
  const g=openIsolated(copy(base)),s=g?.S?.();
  ok(s&&s!==base&&same(s,base)&&['persistValid','payCost','hasMats','addMat','gainXP'].every(k=>typeof g[k]==='function')&&
   g.MATS&&g.persistValid(s),'WORKSHOP_NATIVE_ISOLATION');
  const mats=Object.entries(rule.materials),refund=rule.releaseMaterials??{};
  ok(refund&&Object.getPrototypeOf(refund)===Object.prototype&&(kind!=='launch'||Object.keys(refund).length===0),'WORKSHOP_NATIVE_RELEASE');
  const returned=Object.entries(refund);
  ok((!returned.length||typeof g.releaseMat==='function')&&returned.every(([k,n])=>Object.hasOwn(g.MATS,k)&&int(n,1)&&int((s.hero.mats[k]||0)+n)),'WORKSHOP_NATIVE_RELEASE');
  ok(mats.every(([k,n])=>Object.hasOwn(g.MATS,k)&&int(n,1)),'WORKSHOP_NATIVE_MATERIAL');
  // Preflight every cost before executing any native writer. Materials live
  // in hero.mats; use the existing inventory helpers, not a second balance.
  ok(Number.isFinite(s.hero.mana)&&s.hero.mana>=rule.mana&&g.hasMats(rule.materials),'WORKSHOP_NATIVE_RESOURCES');
  if(rule.mana)ok(g.payCost({mana:rule.mana},null)===true,'WORKSHOP_NATIVE_RESOURCES');
  for(const [k,n] of mats)g.addMat(k,-n);
  for(const [k,n] of returned)g.releaseMat(k,n);
  // A level-up can legitimately refill HP/mana and change pending choices.
  // Check resource deductions before calling the canonical XP writer.
  ok(s.hero.mana===base.hero.mana-rule.mana&&mats.every(([k,n])=>s.hero.mats[k]===(base.hero.mats[k]||0)-n+(refund[k]??0)),'WORKSHOP_NATIVE_COST_MISMATCH');
  const expected=copy(base.hero);expected.mana-=rule.mana;
  for(const [k,n] of mats)expected.mats[k]=(expected.mats[k]||0)-n;
  for(const [k,n] of returned)expected.mats[k]=(expected.mats[k]||0)+n;
  ok(same(s.hero,expected),'WORKSHOP_NATIVE_COST_MISMATCH');
  if(rule.xp)g.gainXP(rule.xp,[]);
  const rest=x=>Object.fromEntries(Object.entries(x).filter(([k])=>k!=='hero'));
  const nonProgress=x=>Object.fromEntries(Object.entries(x).filter(([k])=>!['xp','level','pend','hp','mana'].includes(k)));
  ok(g.S()===s&&g.persistValid(s)&&same(rest(s),rest(base))&&same(nonProgress(s.hero),nonProgress(expected))&&
   (rule.xp>0||same(s.hero,expected)),'WORKSHOP_NATIVE_UNRELATED_CHANGE');
  return {verified:true,kind,runId:order.runId,requestId:order.requestId,expectedRevision:base.persist.revision,
   hero:copy(s.hero),inv:copy(s.inv),costApplied:rule.mana>0||mats.length>0||returned.length>0,rewardApplied:rule.xp>0};
 };
}
module.exports={createNativeWorkshopImpact};
