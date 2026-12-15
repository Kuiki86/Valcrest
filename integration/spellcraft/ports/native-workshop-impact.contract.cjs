'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const {load}=require('../../../tests/helpers/host.cjs');
const {createNativeWorkshopImpact}=require('./native-workshop-impact');
const names=['newGame','persistInit','persistValid','payCost','hasMats','addMat','MATS','gainXP','xpNeed'];
function open(base){
 const g=load(names);
 g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
 g.persistInit();const s=g.S();
 if(base){for(const k of Object.keys(s))delete s[k];Object.assign(s,structuredClone(base));}
 else{s.combat=null;s.hero.mana=20;s.hero.mats.staub=3;}
 return g;
}
function fixture(){
 const g=open(),base=structuredClone(g.S()),order={actorId:'hero',requestId:'trial1',taskId:'MEC-001',runId:base.persist.run_id,expectedSaveRevision:base.persist.revision};
 return {g,base,order};
}
// These values exercise the adapter only; they are not research balance rules.
const rule=(o,kind,patch={})=>({...o,verified:true,kind,mana:kind==='launch'?2:0,materials:kind==='launch'?{staub:1}:{},xp:kind==='complete-success'?3:0,...patch});
const adapter=(patch={},factory=open)=>createNativeWorkshopImpact({openIsolated:factory,readRule:(_base,o,kind)=>rule(o,kind,patch)});
test('native cost projection is exactly the original payCost and addMat result; input/ledger untouched',()=>{
 const {base,order}=fixture(),before=structuredClone(base),reference=open(base);
 A.equal(reference.payCost({mana:2},null),true);reference.addMat('staub',-1);
 const result=adapter()(base,order,'launch');
 A.deepEqual(result.hero,reference.S().hero);A.deepEqual(result.inv,base.inv);
 A.equal(result.costApplied,true);A.equal(result.rewardApplied,false);A.deepEqual(base,before);
 result.hero.mats.staub=99;A.equal(base.hero.mats.staub,3);
});
test('native XP projection preserves canonical level-up and pending choices',()=>{
 const {base,order,g}=fixture();base.hero.xp=g.xpNeed(base.hero.level)-1;
 const before=structuredClone(base),reference=open(base);reference.gainXP(3,[]);
 const result=adapter()(base,order,'complete-success');
 A.deepEqual(result.hero,reference.S().hero);A.ok(result.hero.level>base.hero.level);
 A.equal(result.rewardApplied,true);A.equal(result.costApplied,false);A.deepEqual(base,before);
});
test('incorrect and abort without approved cost have no gameplay mutation',()=>{
 const {base,order}=fixture(),before=structuredClone(base);
 for(const kind of ['complete-incorrect','abort']){
  const r=adapter()(base,order,kind);A.deepEqual(r.hero,base.hero);A.deepEqual(r.inv,base.inv);
  A.equal(r.costApplied,false);A.equal(r.rewardApplied,false);
 }
 A.deepEqual(base,before);
});
test('denied rules, wrong bindings and insufficient resources fail closed',()=>{
 const {base,order}=fixture(),before=structuredClone(base);
 for(const [patch,err] of [
  [{verified:false},/WORKSHOP_NATIVE_RULE/],[{actorId:'other'},/WORKSHOP_NATIVE_RULE/],
  [{requestId:'other'},/WORKSHOP_NATIVE_RULE/],[{taskId:'OPT-001'},/WORKSHOP_NATIVE_RULE/],
  [{expectedSaveRevision:order.expectedSaveRevision+1},/WORKSHOP_NATIVE_RULE/],
  [{mana:-1},/WORKSHOP_NATIVE_RULE/],[{xp:1},/WORKSHOP_NATIVE_RULE/],
  [{materials:{staub:-1}},/WORKSHOP_NATIVE_MATERIAL/],
  [{materials:{not_a_material:1}},/WORKSHOP_NATIVE_MATERIAL/],
  [{materials:{staub:4}},/WORKSHOP_NATIVE_RESOURCES/],[{mana:21},/WORKSHOP_NATIVE_RESOURCES/]
 ]){
  A.throws(()=>adapter(patch)(base,order,'launch'),err);A.deepEqual(base,before);
 }
 A.throws(()=>adapter()(base,{...order,runId:'wrong'},'launch'),/WORKSHOP_NATIVE_SCOPE/);
 A.throws(()=>adapter()(base,{...order,expectedSaveRevision:order.expectedSaveRevision+1},'launch'),/WORKSHOP_NATIVE_SCOPE/);
 A.throws(()=>adapter()({...base,suspendedCombat:{}},order,'launch'),/WORKSHOP_NATIVE_SCOPE/);
 A.throws(()=>adapter()({...base,persistPending:true},order,'launch'),/WORKSHOP_NATIVE_SCOPE/);
 A.deepEqual(base,before);
});
test('rejects non-isolated or unrelated native writes',()=>{
 const {base,order}=fixture(),before=structuredClone(base);
 A.throws(()=>adapter({},()=>open())(base,order,'launch'),/WORKSHOP_NATIVE_ISOLATION/);
 A.throws(()=>adapter({},b=>{const g=open(b),pay=g.payCost;g.payCost=(...a)=>{const r=pay(...a);g.S().hero.cu++;return r};return g})(base,order,'launch'),/WORKSHOP_NATIVE_COST_MISMATCH/);
 A.throws(()=>adapter({},b=>{const g=open(b),xp=g.gainXP;g.gainXP=(...a)=>{xp(...a);g.S().loc='hafen'};return g})(base,order,'complete-success'),/WORKSHOP_NATIVE_UNRELATED_CHANGE/);
 A.deepEqual(base,before);
});
