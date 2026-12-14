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
 if(op?.family==='summon'){
  const profile=op.id==='G-026'?'rat':op.id;
  Object.assign(state.actors.hero.progress.coreMastery,{'G-026':5,rattenschwarm:5});
  state.actors.hero.progress.characterLevel=20;
  state.originalCreatureCatalog={[profile]:{creatureId:'fixture',revision:'test',hp:40,movement:5,ac:12,attack:5,
   shield:4,dice:[2,6],damageBonus:2,statusIds:[],abilityIds:[]}};
  Object.assign(action,{targets:['hero'],creatureProfile:profile,position:{x:1,y:2},placementAllowed:true,command:'hold'});
 }
 if(op?.family==='transform'){
  Object.assign(state.actors.hero.progress.coreMastery,{'G-023':5,tiergeist:5,steinhaut:5});
  state.actors.hero.progress.characterLevel=20;
  Object.assign(action,{form:op.id==='G-023'?'cat':op.id==='pair:G-023:sturmruf'?'raven':'wolf',
   targets:['hero'],formFits:true,returnFits:true,questAllowed:true,singleCell:true});
 }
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
 if(op?.family==='command'){
  action.command='halt';action.choiceId='option';
  action.commandCheck={targetId:'foe',channel:op.effect,[op.effect+'Confirmed']:true,pathClear:true,registered:true,
   eventId:'alarm1',nextRegularTurn:true,resistanceConfirmed:true,targetPerceived:true,understands:true,hasWill:true,
   targetHostile:true,resisted:false,immune:false,hidden:false,
   options:[{id:'option',command:'halt',safe:true,accessAuthorized:true,allowed:true,available:true}]};
 }
 if(op?.family==='seal'||op?.effect==='anchor'){
  state.corpseSiteId='hall';
  Object.assign(action,{objectId:'box',position:{x:1,y:2},objectPresent:true,canInscribe:true,touchConfirmed:true,
   gameMinute:1,lockMinutes:3,anchorConfirmed:true,targets:['box']});
 }
 if(op&&require('./extended').construct(op)){
  Object.assign(state.actors.hero.progress.coreMastery,{kraftstoss:5,kraftzug:5,jaegermal:5});
  if(!op.cores)state.actors.hero.progress.coreMastery[op.id]=5;
  Object.assign(action,{position:{x:1,y:2},distanceMeters:5,placementAllowed:true,targets:['hero']});
  if(op.route==='weapon'||op.id==='010')action.form='sword';
 }
 if(op?.family==='blade')Object.assign(action,{position:{x:1,y:2},distanceMeters:5,form:'sword',placementAllowed:true});
 if(op?.effect==='anchor'||op?.effect==='grip'){
  const hand=op.effect==='grip';
  state.actors.hero.progress.characterLevel=20;Object.assign(state.actors.hero.progress.coreMastery,{runenwall:5,kraftstoss:5,kraftzug:5});
  const setup=fusion.cast(state,{id:'prerequisite',expectedRevision:0,actorId:'hero',spellId:hand?'006':'009',rank:1,
   ...(hand?{units:[{position:{x:1,y:2}}]}:{position:action.position,objectId:'box'}),
   hostCheck:{authorized:true,objectPresent:true,canInscribe:true,touchConfirmed:true,gameMinute:1,placementAllowed:true,distanceMeters:[5]}});
  if(!setup.ok)throw Error(setup.code);
  for(const key of ['controlledConstructs','sealRunes'])if(setup.state[key])state[key]=setup.state[key];
 }
 if(op?.effect==='shield'){
  state.actors.hero.elementShield=require('../valcrest_spellcraft_work/shield_engine').make('pair:arkanschild:funke',4,'shield');
  state.actors.hero.elementShield.points=1;action.shieldId='shield';action.visible=true;
 }
 if(['blade','astral'].includes(op?.family)||['grip','shield'].includes(op?.effect))action.targets=['hero'];
 if(op?.form){
  state.actors.hero.progress.characterLevel=20;
  const base={maxPoints:40,points:20,material:'organic-glass',blocking:false,protected:false,quest:false,artifact:false,resonant:false,missingMatter:false};
  state.structures={box:{...base,id:'box',position:{x:1,y:2}},gate:{...base,id:'gate',position:{x:0,y:1}}};
  Object.assign(action,{targets:['box','gate'],visible:true,resistanceConfirmed:true,
   allocations:['box','gate'].map(id=>({id,amount:op.effect==='repair'?1:2,resolved:2}))});
 }
 if(op?.effect==='preserve'){state.structures.box.points=10;action.amount=2;}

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
