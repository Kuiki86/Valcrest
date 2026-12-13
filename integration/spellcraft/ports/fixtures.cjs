'use strict';
// Synthetic fixtures, never installed as host services.
const catalog=require('./catalog'),{revision,hash}=catalog;
const journal=require('../valcrest_spellcraft_work/combat_chronicle');
const fusion=require('../valcrest_spellcraft_work/fusion_engine');
const plan={discoveryId:'trial',discoveryRevision:3,catalogRevision:revision};
const effect='pair:019:arkanschild';
function fixture(effectId='feuersturm',rank=1){
 const entry=catalog.spellSnapshot().entries.find(p=>p.id===effectId);
 const a={hp:150,maxHp:150,mana:100,actions:4,position:{x:1,y:1},harmony:50,
  ...fusion.migrate({hero:{cores:fusion.list().filter(x=>x.elements).map(x=>x.id),coreXp:{feuersturm:150,sternenfall:150,gewitter:150}},spells:[]}).spellcraft};
 a.progress.coreMastery={'015':5,'019':5,arkanschild:5,giftklinge:5,steinhaut:5,heiligeslicht:5,lebensband:5};
 for(const k of entry.coreRoles)a.progress.coreMastery[k]=5;
 const foe={...structuredClone(a),position:{x:2,y:1},resistances:{feuer:50}};
 const state=journal.start({mode:'combat',revision:0,arena:{width:10,height:10,blocked:[],protected:[],nullzone:[]},
  actors:{hero:a,foe},effects:{},receipts:{},outbox:[],
  equipment:{mail:{ownerId:'foe',maximum:100,durability:100,baseAC:5,equipped:true,visible:true,material:'normal'}}},'trial');
 const binding={...plan,effectId,profile:structuredClone(entry.draft.profile),rank,actorId:'hero',mastery:3,policyVersion:'test1',
  primarySchoolId:'bann',profileId:'experiment1',researchRevision:8,learningGoal:'lever',completionId:'c1'};
 const action={requestId:'cast1',targets:entry.draft.profile.target==='self'?['hero']:entry.draft.profile.target==='allies'?['hero','foe']:['foe'],range:3,
  consent:true,revision:0,actorId:'hero',effectId,rank,authorized:true,cooldownReady:true,cooldown:0,lineOfSight:true,applied:true,duration:2,
  exposureConfirmed:true,objectId:'mail'};
 const op=catalog.operation(effectId);
 if(op?.family==='insight'){
  if(entry.draft.profile.target==='subjects'){
   state.actors.other={...structuredClone(foe),position:{x:1,y:2}};
   action.targets.push('other');
  }
  action.samples=action.targets.map(subject=>({subject,readerId:'hero',released:true,channel:op.effect,lineOfSight:true,finding:'privateFact'}));
  if(op.effect==='knownLife')Object.assign(action,{knownId:'foe',signatureConfirmed:true});
 }
 if(entry.draft.profile.target==='structure'){
  state.structures={box:{id:'box',position:{x:1,y:2},maxPoints:40,points:40,material:'organic-glass',
   blocking:false,protected:false,quest:false,artifact:false,resonant:false,missingMatter:false,sealStructure:op.effect==='sealBreak'}};
  Object.assign(action,{targets:['box'],objectId:'box',amount:8,resolved:8,visible:true,materialResponse:op.effect,
   sealConfirmed:op.effect==='sealBreak',resistanceConfirmed:true});
 }
 if(op?.family==='boost')action.touchConfirmed=true;
 return {state,binding,action};
}
function hostContext(){
 const {state:combat,binding,action}=fixture(effect);
 const exp={ownerId:'hero',discoveryRevision:3,profileId:'experiment1',rank:3,assetId:'fx_licht'};
 const official=catalog.spellSnapshot().entries.find(x=>x.id===effect);
 const save={hero:{gold:8,xp:17},spells:[],worldTime:12,combat,spellcraft:{revision:1,experimental:{trial:exp},learnedFusions:[],progress:{fusionMastery:{}}}};
 return {save,actorId:'hero',revision:7,epoch:1,securityVerified:true,binding,bindingDigest:hash(binding),action,
  deployment:{verified:true,status:'implemented',kind:official.kind,id:effect,maxRank:official.maxRank,catalogRevision:revision,digest:hash(official)},
  approval:{...plan,...exp,confirmed:true,compatible:true,activeEffects:false,effectId:effect,officialDigest:hash(official)},
  research:{...plan,confirmed:true,success:true,actorId:'hero',effectId:effect,seed:9,helpLevel:1,revision:8,completionId:'c1',
   learningGoal:'lever',trial:'weigh',stage:0,answer:4}};
}
function services(ctx){
 return {authenticate:async session=>session,read:async()=>({...ctx,save:structuredClone(ctx.save)}),random:()=>2,
  commit:async x=>{
   if(ctx.revision!==x.expectedRevision||ctx.epoch!==x.epoch)return false;
   ctx.save=JSON.parse(JSON.stringify(x.save));ctx.revision=x.revision;ctx.epoch=x.nextEpoch;return true;
  }};
}
module.exports={plan,fixture,hostContext,services,effect};
