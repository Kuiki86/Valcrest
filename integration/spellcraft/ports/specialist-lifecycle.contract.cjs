'use strict';
// W13c: independent, isolated lifecycle evidence. No personal entitlement.
const A=require('node:assert/strict'),test=require('node:test');
const c=require('./catalog'),runtime=require('./runtime'),scenarios=require('./scenarios'),specialist=require('./specialist');
const engine=name=>require('../valcrest_spellcraft_work/'+name);
const r=engine('reaction_engine'),t=engine('treatment_engine'),sc=engine('spellcraft'),j=engine('combat_chronicle');
const copy=s=>JSON.parse(JSON.stringify(s));
function call(fn,s,q){const before=copy(s),x=fn(s,q);A.deepEqual(s,before);A.ok(x.ok,x.code);A.equal(x.replayed,undefined);return x;}
function deny(fn,s,q,code){const before=copy(s),x=fn(s,q);A.equal(x.ok,false);A.equal(x.code,code);A.deepEqual(x.events,[]);A.deepEqual(s,before);A.equal(x.state,s);}
function replay(fn,x,q){const saved=copy(x.state),y=fn(saved,q);A.ok(y.ok&&y.replayed,y.code);A.deepEqual(y.state,saved);A.deepEqual(y.receipt,x.receipt);A.deepEqual(y.events,[]);}
function actor(){const F=[r.COUNTER,r.REDIRECT,sc.pairKey('011','schwebefeld'),t.HEAL,t.CURSE];const progress={characterLevel:20,coreMastery:{},fusionMastery:{}};for(const k of F){sc.inspect(k).cores.forEach(p=>progress.coreMastery[p]=5);progress.fusionMastery[k]=4;}return {mana:100,actions:3,hp:100,maxHp:100,position:{x:1,y:1},harmony:75,learnedFusions:F,progress,herbs:8,living:true};}
function combat(){const foe=actor();foe.position.x=2;return j.start({revision:0,mode:'combat',arena:{width:8,height:8,blocked:[],protected:[],nullzone:[]},actors:{hero:actor(),foe},effects:{},receipts:{},outbox:[]},'battle');}
function world(){return {mode:'world',revision:0,minute:100,actors:{hero:actor(),other:actor()},conditions:{wound:{id:'wound',targetId:'hero',kind:'injury',original:4,remaining:4},flu:{id:'flu',targetId:'hero',kind:'disease',original:5,remaining:5}},curses:{hex:{id:'hex',targetId:'sword',active:true,known:true,removable:true,protected:false,quest:false,boss:false,kind:'item',strength:2}},rituals:{},receipts:{},cooldowns:{},events:[]};}
const q=(s,id,fields)=>({id,expectedRevision:s.revision,...fields});
function preview(s,req,fn){const {actorId,rank,id:requestId,spellId:effectId,expectedRevision:revision,...inputs}=req;const entry=c.spellSnapshot().entries.find(e=>e.id===effectId);const proof=specialist.preview(s,{actorId,rank,effectId,catalogRevision:c.revision,profile:entry.draft.profile},{actorId,rank,effectId,requestId,revision,authorized:true,inputs});const x=call(fn,s,req);A.equal(proof.stateDigest,c.hash(x.state));A.equal(proof.receiptDigest,c.hash(x.receipt));replay(fn,x,req);return x;}
for(const spellId of [r.COUNTER,r.REDIRECT])for(let rank=1;rank<=4;rank++)test(`${spellId} rank ${rank}: escrow, reload, cancellation, trigger`,()=>{
 const s=combat(),p=q(s,'prep',{actorId:'hero',spellId,rank}),x=preview(s,p,r.prepare),prepared=copy(x.state),a=prepared.actors.hero,cost=sc.quoteFusion(spellId,75,rank);
 A.equal(a.mana,100-cost);A.equal(a.actions,2);A.equal(a.reaction.reserved,cost);
 for(const reason of ['released','next-own-turn','combat-ended']){const k=q(prepared,'cancel',{actorId:'hero',reason}),v=call(r.cancel,prepared,k);A.equal(v.state.actors.hero.mana,100);A.equal(v.state.actors.hero.actions,2);A.equal(v.state.actors.hero.reaction,undefined);replay(r.cancel,v,k);}
 deny(r.cancel,prepared,q(prepared,'bad',{actorId:'hero',reason:'revoked'}),'NO_REACTION_OR_REASON');
 let active=prepared,fn,fields;const check={actorId:'hero',round:1,perceived:true,lineOfSight:true,roll:20,skillBonus:2,sourceInt:1};
 if(spellId===r.COUNTER){active=call(r.open,active,q(active,'open',{castId:'castFoe',sourceId:'foe',spellId:'funke',mastery:rank,brilliance:false,magical:true,interruptible:true})).state;fn=r.attempt;fields={castId:'castFoe',...check};}
 else{fn=r.redirectHit;fields={attack:q(active,'hit',{sourceId:'foe',targetId:'hero',spellId:'funke',element:'feuer',damage:40,delivery:'projectile',magical:true,canContinue:false,counterSucceeded:false,path:[{x:2,y:1},{x:1,y:1}]}),mastery:rank,brilliance:false,...check};}
 for(const roll of [1,20]){const k=q(active,'trigger',{...fields,roll}),v=call(fn,copy(active),k);A.equal(v.receipt.success,roll===20);A.equal(v.state.actors.hero.mana,100-cost);A.equal(v.state.actors.hero.reaction,undefined);replay(fn,v,k);}
});
const host={authorized:true,touch:true,accessible:true,concentration:true,diagnosed:true};
for(const spellId of [t.HEAL,t.CURSE])for(let rank=1;rank<=4;rank++)test(`${spellId} rank ${rank}: world lifecycle, reload, competing order`,()=>{
 const s=world(),instanceId=spellId===t.HEAL?'wound':'hex',p=q(s,'ritual',{actorId:'hero',spellId,rank,instanceId,hostCheck:host}),x=preview(s,p,t.begin),active=copy(x.state),rule=t.rules(spellId,rank),paid=active.actors.hero;
 A.equal(paid.mana,100-sc.quoteFusion(spellId,75,rank));A.equal(paid.herbs,8-rule.herbs);A.equal(x.receipt.end,100+rule.minutes);A.deepEqual(active.conditions,s.conditions);A.deepEqual(active.curses,s.curses);
 deny(t.begin,active,q(active,'second',{actorId:'other',spellId,rank,instanceId,hostCheck:host}),'TARGET_RITUAL_RUNNING');
 const finish=(state,success)=>q(state,'finish',{ritualId:'ritual',hostCheck:{...host,roll:success?20:1,skillBonus:0,success}});
 deny(t.finish,active,finish(active,true),'RITUAL_NOT_READY');
 const i=q(active,'interrupt',{ritualId:'ritual',hostCheck:{authorized:true}}),aborted=call(t.interrupt,active,i);replay(t.interrupt,aborted,i);A.equal(aborted.state.rituals.ritual.state,'interrupted');A.deepEqual(aborted.state.actors.hero,paid);
 const interrupted=copy(aborted.state);interrupted.minute=x.receipt.end;deny(t.finish,interrupted,finish(interrupted,true),'RITUAL_NOT_READY');
 const ready=copy(active);ready.minute=x.receipt.end;
 for(const success of [false,true]){const k=finish(ready,success),v=call(t.finish,ready,k);A.equal(v.receipt.outcome,success?'success':'failed');A.deepEqual(v.state.actors.hero,paid);replay(t.finish,v,k);A.equal(v.state.conditions.wound.remaining,spellId===t.HEAL&&success?4-rank:4);A.equal(v.state.curses.hex.active,!(spellId===t.CURSE&&success));}
});
const pending=c.spellSnapshot().entries.filter(e=>e.specialist?.previewOnly);
A.equal(pending.length,65);
for(const e of pending)test(`${e.id}: preview cannot authorize a personal cast or simulation`,()=>{
 A.equal(e.live,false);A.throws(()=>runtime.run({}, {effectId:e.id,profile:e.draft.profile},{},()=>1),/UNSUPPORTED_OPERATION/);A.throws(()=>scenarios.requirements(e.id),/UNKNOWN_SCENARIO_REQUIREMENTS/);
});
for(const slot of ['combat','suspendedCombat'])test(`${slot}: reaction inventory binds exact origin and critical end never refunds`,()=>{
 const s=combat(),p=q(s,'prep',{actorId:'hero',spellId:r.COUNTER,rank:3}),x=preview(s,p,r.prepare),active=copy(x.state);
 const rev=require('./revocation'),life=engine('effect_engine'),origin={ownerId:'hero',discoveryId:'trial',profileId:'experiment',discoveryRevision:3},key=rev.originKey(origin);
 active.actors.hero.reaction.originKey=key;
 const foe=call(r.prepare,active,q(active,'otherPrep',{actorId:'foe',spellId:r.REDIRECT,rank:3})).state;
 const rows=rev.inventory({[slot]:foe},origin);A.equal(rows.length,1);A.equal(rows[0].engineId,'reaction');A.equal(rows[0].bounded,true);
 A.equal(rev.inventory({[slot]:foe},{...origin,discoveryRevision:4}).length,0);
 const before=copy(foe),next=copy(foe),events=[];
 life.end(next,life.list(next).find(e=>e.kind==='reaction'&&e.ownerId==='hero'),'revoked',(type,detail)=>events.push({type,...detail}));
 A.equal(next.actors.hero.mana,before.actors.hero.mana);A.equal(next.actors.hero.actions,before.actors.hero.actions);
 A.equal(next.actors.hero.reaction,undefined);A.deepEqual(next.actors.foe,before.actors.foe);
 A.equal(events[0].manaRefunded,0);A.equal(rev.inventory({[slot]:next},origin).length,0);
 A.equal(JSON.stringify(events).includes(key),false);
 A.throws(()=>life.end(next,life.list(next).find(e=>e.kind==='reaction'&&e.ownerId==='foe'),'revoked',()=>{}),/REACTION_ORIGIN_REQUIRED/);
 A.deepEqual(next.actors.foe,before.actors.foe);
});
for(const effectId of [r.COUNTER,r.REDIRECT,t.HEAL,t.CURSE])test(`${effectId}: personal lifecycle staging lends rank only and binds source`,()=>{
 const entry=c.spellSnapshot().entries.find(e=>e.id===effectId),isWorld=entry.specialist.mode==='world',s=isWorld?world():combat(),actor=s.actors.hero;
 actor.learnedFusions=actor.learnedFusions.filter(x=>x!==effectId);delete actor.progress.fusionMastery[effectId];
 const before=copy(s),binding={actorId:'hero',effectId,rank:2,mastery:2,catalogRevision:c.revision,profile:entry.draft.profile,discoveryId:'trial',profileId:'experiment',discoveryRevision:3};
 const action={actorId:'hero',effectId,rank:2,requestId:'stage',revision:s.revision,authorized:true,inputs:isWorld?{instanceId:effectId===t.HEAL?'wound':'hex',hostCheck:host}:{}};
 const x=specialist.stagePersonalLifecycle(s,binding,action);A.deepEqual(s,before);
 A.deepEqual(x.state.actors.hero.progress,actor.progress);A.deepEqual(x.state.actors.hero.learnedFusions,actor.learnedFusions);
 const key=require('./revocation').originKey({...binding,ownerId:'hero'}),instance=isWorld?x.state.rituals.stage:x.state.actors.hero.reaction;
 A.equal(instance.originKey,key);A.equal(JSON.stringify(x.events).includes(key),false);
 A.throws(()=>specialist.stagePersonalLifecycle(s,{...binding,mastery:1},action),/INVALID_PERSONAL_LIFECYCLE/);
 A.throws(()=>specialist.stagePersonalLifecycle(s,{...binding,profileId:'bad key'},action),/INVALID_PERSONAL_LIFECYCLE/);
 A.throws(()=>specialist.stagePersonalLifecycle(s,binding,{...action,authorized:false}),/INVALID_SPECIALIST_CONTEXT/);
 A.deepEqual(s,before);
});
const perception=engine('perception_engine'),cast=engine('cast_engine'),life=engine('effect_engine'),rev=require('./revocation');
for(const effectId of [perception.ANALYSIS,perception.SENSOR,perception.TRACK])for(let rank=1;rank<=4;rank++)test(`${effectId} rank ${rank}: personal perception, private knowledge and lifecycle`,()=>{
 let s=combat();s.actors.hero.progress.coreMastery={'ERK-01':5,'ERK-02':5,'ERK-03':5};delete s.actors.hero.progress.coreMastery[effectId];
 if(effectId===perception.TRACK)s=call(perception.learnAnchor,s,q(s,'learn',{actorId:'hero',anchorId:'sig1',kind:'encounter',hostCheck:{authorized:true,actuallyAcquired:true}})).state;
 const entry=c.spellSnapshot().entries.find(e=>e.id===effectId),origin={ownerId:'hero',discoveryId:'trial',profileId:'experiment',discoveryRevision:3},binding={actorId:'hero',effectId,rank,mastery:rank,catalogRevision:c.revision,profile:entry.draft.profile,...origin};
 const inputs=effectId===perception.ANALYSIS?{targetId:'ring',hostCheck:{authorized:true,targetAccessible:true,safeResolution:true,fields:{material:{value:'SECRET',revision:'r1'}}}}:effectId===perception.TRACK?{anchorId:'sig1',hostCheck:{authorized:true}}:{hostCheck:{authorized:true}};
 const action={actorId:'hero',effectId,rank,requestId:'perceive',revision:s.revision,authorized:true,inputs},before=copy(s),x=specialist.stagePersonalLifecycle(s,binding,action),saved=copy(x.state);
 A.deepEqual(s,before);A.deepEqual(saved.actors.hero.progress,s.actors.hero.progress);A.deepEqual(saved.actors.hero.learnedFusions,s.actors.hero.learnedFusions);A.equal(saved.actors.hero.mana,100-sc.inspect(effectId).mana);A.equal(saved.actors.hero.actions,2);
 cast.validateState(saved);A.equal(JSON.stringify([x.events,saved.chronicle]).includes('SECRET'),false);
 if(effectId===perception.ANALYSIS){A.deepEqual(perception.readItem(saved,'hero','ring',{material:'r1'}),{material:'SECRET'});A.deepEqual(perception.readItem(saved,'foe','ring',{material:'r1'}),{});A.deepEqual(perception.readItem(saved,'hero','ring',{material:'r2'}),{});A.equal(rev.inventory({combat:saved},origin).length,0);}
 else{
  const instanceId='percept-perceive',row=rev.inventory({combat:saved},origin);A.equal(row.length,1);A.equal(row[0].engineId,'perception');A.equal(rev.inventory({suspendedCombat:saved},origin).length,1);A.equal(rev.inventory({combat:saved},{...origin,discoveryRevision:4}).length,0);
  const measurement={signalId:'signal1',position:{x:2,y:1},ageMinutes:0,kind:'active',detected:true,samePlane:true,school:'arcana',element:'fire',bearing:90,strength:'strong',anchorId:'sig1',uncertainty:90,secret:'SECRET'};
  const req=q(saved,'sample',{actorId:'hero',effectId:instanceId,hostCheck:{authorized:true,signals:[measurement]}}),sample=call(perception.sample,saved,req);replay(perception.sample,sample,req);
  A.ok(perception.readSample(sample.state,'hero',instanceId).length);A.equal(perception.readSample(sample.state,'foe',instanceId),null);A.equal(JSON.stringify([sample.events,sample.state.chronicle,perception.readSample(sample.state,'hero',instanceId)]).includes('SECRET'),false);
  const ended=copy(sample.state),events=[];life.end(ended,life.list(ended).find(e=>e.instanceId===instanceId),'revoked',(type,detail)=>events.push({type,...detail}));A.equal(perception.readSample(ended,'hero',instanceId),null);A.equal(rev.inventory({combat:ended},origin).length,0);A.equal(ended.actors.hero.mana,saved.actors.hero.mana);A.equal(JSON.stringify(events).includes('sig1'),false);
 }
 A.throws(()=>specialist.stagePersonalLifecycle(s,binding,{...action,actorId:'foe'}),/INVALID_SPECIALIST_CONTEXT/);
});
const acoustic=engine('acoustic_engine');
for(const effectId of acoustic.spells)for(let rank=1;rank<=4;rank++)test(`${effectId} rank ${rank}: acoustic staging, expiry and provenance`,()=>{
 const s=combat();s.actors.hero.position={x:1,y:3};s.actors.foe.position={x:3,y:3};
 const hero=s.actors.hero;Object.assign(hero.progress.coreMastery,{'G-034':5,'ERK-02':5,kraftstoss:5,arkanschild:5});
 const entry=c.spellSnapshot().entries.find(e=>e.id===effectId),origin={ownerId:'hero',discoveryId:'trial',profileId:'experiment',discoveryRevision:3},binding={actorId:'hero',effectId,rank,mastery:rank,catalogRevision:c.revision,profile:entry.draft.profile,...origin};
 if(entry.kind==='core')delete hero.progress.coreMastery[effectId];
 const inputs=effectId===acoustic.BOOM?{direction:{x:1,y:0},hostCheck:{authorized:true,medium:true,rolls:Array(rank+1).fill(3),targets:{foe:{authorized:true,visible:true,constitutionPassed:false,force:{authorized:true,resisted:false,immune:false,protected:false,singleCell:true}}}}}:effectId===acoustic.ECHO?{direction:{x:1,y:0},hostCheck:{authorized:true,medium:true,echoCells:[{x:1,y:4}]}}:{anchor:{x:2,y:3},hostCheck:{authorized:true,medium:true,lineOfSight:true}};
 const action={actorId:'hero',effectId,rank,requestId:'acoustic',revision:s.revision,authorized:true,inputs},before=copy(s),x=specialist.stagePersonalLifecycle(s,binding,action),saved=copy(x.state);
 A.deepEqual(s,before);A.deepEqual(saved.actors.hero.progress,hero.progress);A.deepEqual(saved.actors.hero.learnedFusions,hero.learnedFusions);A.equal(saved.actors.hero.actions,2);A.equal(100-saved.actors.hero.mana,x.receipt.manaSpent);
 A.throws(()=>specialist.stagePersonalLifecycle(s,binding,{...action,inputs:{...inputs,hostCheck:{...inputs.hostCheck,medium:false}}}),/NO_SOUND_MEDIUM/);A.deepEqual(s,before);
 const rows=rev.inventory({combat:saved},origin);A.equal(rev.inventory({combat:saved},{...origin,discoveryRevision:4}).length,0);A.equal(JSON.stringify(x.events).includes(rev.originKey(origin)),false);
 if(effectId===acoustic.SILENCE){
  A.equal(rows.length,1);A.equal(rows[0].engineId,'silenceField');A.equal(acoustic.propagation(saved,{x:1,y:3},{x:3,y:3},{medium:true}).strength,100-25*rank);
  let tick=copy(saved);for(let n=0;n<rank+1;n++)tick=call(cast.advanceRound,tick,q(tick,'round'+n,{})).state;A.equal(rev.inventory({combat:tick},origin).length,0);
 }else if(effectId===acoustic.BOOM){
  A.equal(rows.length,1);A.equal(rows[0].engineId,'acousticStatus');A.equal(saved.actors.foe.hp,100-3*(rank+1));A.equal(acoustic.modifier(saved,'foe').remaining,acoustic.boomRules(rank).duration);
  let tick=copy(saved);for(let n=0;n<acoustic.boomRules(rank).duration;n++)tick=call(acoustic.targetTurn,tick,q(tick,'turn'+n,{targetId:'foe',hostCheck:{authorized:true}})).state;A.equal(rev.inventory({combat:tick},origin).length,0);
  const overlap=copy(s);overlap.acousticStatuses={foe:{castId:'official',sourceId:'foe',remaining:2}};const old=copy(overlap);A.throws(()=>specialist.stagePersonalLifecycle(overlap,binding,action),/ACOUSTIC_OVERLAP_REVIEW/);A.deepEqual(overlap,old);
 }else{A.equal(rows.length,0);A.equal(saved.actors.foe.hp,100);}
});

const speech=engine('animal_speech');
for(let rank=1;rank<=4;rank++)test('animal speech rank '+rank+': personal staging, clock expiry and scoped end',()=>{
 const s=combat(),entry=c.spellSnapshot().entries.find(e=>e.id===speech.SPELL);
 s.actors.hero.progress.coreMastery.tiergeist=2;
 const origin={ownerId:'hero',discoveryId:'trial',profileId:'experiment',discoveryRevision:3};
 const binding={...origin,actorId:'hero',effectId:speech.SPELL,rank,mastery:rank,catalogRevision:c.revision,profile:entry.draft.profile};
 const action={actorId:'hero',effectId:speech.SPELL,rank,requestId:'speech',revision:s.revision,authorized:true,inputs:{minute:100,hostCheck:{authorized:true,clockConfirmed:true}}};
 const before=copy(s),x=specialist.stagePersonalLifecycle(s,binding,action),saved=copy(x.state);
 A.deepEqual(s,before);A.deepEqual(saved.actors.hero.progress,s.actors.hero.progress);
 A.equal(saved.actors.hero.mana,100-speech.MANA);A.equal(saved.actors.hero.animalSpeech.endsAt,100+speech.duration(rank));
 A.equal(rev.inventory({combat:saved},origin).length,1);A.equal(rev.inventory({suspendedCombat:saved},origin).length,1);
 A.equal(rev.inventory({combat:saved},{...origin,discoveryRevision:4}).length,0);
 const expiry=call(speech.advance,saved,q(saved,'expiry',{minute:100+speech.duration(rank),hostCheck:{authorized:true,clockConfirmed:true}}));
 A.equal(expiry.state.actors.hero.animalSpeech,undefined);A.equal(rev.inventory({combat:expiry.state},origin).length,0);
 const ended=copy(saved),events=[];life.end(ended,life.list(ended).find(e=>e.kind==='animalSpeech'),'revoked',(type,detail)=>events.push({type,...detail}));
 A.equal(ended.actors.hero.animalSpeech,undefined);A.equal(ended.actors.hero.mana,saved.actors.hero.mana);
 A.equal(JSON.stringify(events).includes(rev.originKey(origin)),false);
 A.throws(()=>specialist.stagePersonalLifecycle(saved,binding,{...action,requestId:'overlap',revision:saved.revision}),/SPEECH_OVERLAP_REVIEW/);
});
const signalFusion=engine('signal_fusion_engine');
for(const effectId of signalFusion.spells)for(let rank=1;rank<=4;rank++)test(`${effectId} rank ${rank}: personal signal, private samples and expiry`,()=>{
 const f=signalFusion,p=perception,origin={ownerId:'hero',discoveryId:'trial',profileId:'experiment',discoveryRevision:3};
 let s=combat();s.actors.hero.position={x:2,y:2};s.actors.foe.position={x:4,y:4};
 Object.assign(s.actors.hero.progress.coreMastery,Object.fromEntries(sc.inspect(effectId).cores.map(k=>[k,5])),{'ERK-01':5});
 for(const [anchorId,kind] of [['sig','mark'],['itemSig','object']])s=call(p.learnAnchor,s,q(s,'learn-'+anchorId,{actorId:'hero',anchorId,kind,hostCheck:{authorized:true,actuallyAcquired:true}})).state;
 s=call(cast.cast,s,q(s,'analysis',{actorId:'hero',spellId:p.ANALYSIS,rank:1,targetId:'ring',hostCheck:{authorized:true,targetAccessible:true,safeResolution:true,fields:{material:{value:'iron',revision:'r1'}}}})).state;
 const entry=c.spellSnapshot().entries.find(e=>e.id===effectId),binding={...origin,actorId:'hero',effectId,rank,mastery:rank,catalogRevision:c.revision,profile:entry.draft.profile};
 const inputs={stations:effectId===f.EARLY||effectId===f.EYE?[{x:3,y:2}]:effectId===f.NET?[{x:2,y:2},{x:4,y:2}]:[],anchorId:effectId===f.EARLY?null:effectId===f.ARTIFACT?'itemSig':'sig',hostCheck:{authorized:true,placementAllowed:true,targetAccessible:true,resisted:false,eyeAuthorized:true,crossPlaneAuthorized:true,materialAnchorConfirmed:true,itemId:'ring',materialRevision:'r1'}};
 const action={actorId:'hero',effectId,rank,requestId:'signal',revision:s.revision,authorized:true,inputs},before=copy(s),x=specialist.stagePersonalLifecycle(s,binding,action),saved=copy(x.state),key='signal-signal';
 A.deepEqual(s,before);A.deepEqual(saved.actors.hero.progress,s.actors.hero.progress);A.deepEqual(saved.actors.hero.learnedFusions,s.actors.hero.learnedFusions);
 A.equal(saved.actors.hero.mana,s.actors.hero.mana-sc.quoteFusion(effectId,s.actors.hero.harmony,rank));A.equal(saved.actors.hero.actions,s.actors.hero.actions-1);
 A.equal(rev.inventory({combat:saved},origin).length,1);A.equal(rev.inventory({suspendedCombat:saved},origin).length,1);A.equal(rev.inventory({combat:saved},{...origin,discoveryRevision:4}).length,0);
 const rule=f.rules(effectId,rank),signal={signalId:'s1',kind:[f.TRAIL,f.PATH].includes(effectId)?'trace':'active',ageMinutes:0,position:{x:3,y:3},anchorId:inputs.anchorId??'sig',detected:true,samePlane:true,bearing:135,uncertainty:rule.angle,magical:true,entered:true,tagStillAttached:true,bothStationsDetected:true,measurements:[{bearing:135,uncertainty:rule.angle},{bearing:225,uncertainty:rule.angle}],eyeDetected:true,materialMatch:true,secret:'SECRET'};
 const req=q(saved,'sample',{actorId:'hero',effectId:key,hostCheck:{authorized:true,signals:[signal],eyeAuthorized:true,crossPlaneAuthorized:true,materialRevision:'r1'}});
 const sample=call(f.sample,saved,req);replay(f.sample,sample,req);A.ok(f.read(sample.state,'hero',key).length);A.equal(f.read(sample.state,'foe',key),null);
 A.equal(JSON.stringify([sample.events,sample.state.chronicle,f.read(sample.state,'hero',key)]).includes('SECRET'),false);A.ok(f.read(sample.state,'hero',key).every(row=>!Object.hasOwn(row,'position')));
 deny(f.sample,sample.state,q(sample.state,'foreign',{...req,actorId:'foe',id:'foreign',expectedRevision:sample.state.revision}),'SIGNAL_SAMPLE_UNAUTHORIZED');
 const ended=copy(sample.state);life.end(ended,life.list(ended).find(e=>e.instanceId===key),'revoked',()=>{});A.equal(f.read(ended,'hero',key),null);A.equal(rev.inventory({combat:ended},origin).length,0);A.equal(ended.actors.hero.mana,saved.actors.hero.mana);
 let tick=copy(sample.state);for(let n=0;n<rule.duration;n++)tick=call(cast.advanceRound,tick,q(tick,'round'+n,{})).state;A.equal(rev.inventory({combat:tick},origin).length,0);
 if(effectId===f.TAG){const resisted=specialist.stagePersonalLifecycle(s,binding,{...action,inputs:{...inputs,hostCheck:{...inputs.hostCheck,resisted:true}}});A.equal(resisted.receipt.applied,false);A.equal(rev.inventory({combat:resisted.state},origin).length,0);A.equal(resisted.state.actors.hero.mana,saved.actors.hero.mana);}
 if(effectId===f.EARLY)A.throws(()=>specialist.stagePersonalLifecycle(saved,binding,{...action,requestId:'overlap',revision:saved.revision}),/SIGNAL_OVERLAP_REVIEW/);
});
const illusion=engine('illusion_engine');
for(const effectId of [illusion.DOUBLE,illusion.SCENE,illusion.VEIL])for(let rank=1;rank<=4;rank++)test(`${effectId} rank ${rank}: personal illusion, visibility and expiry`,()=>{
 const s=combat(),parent=effectId===illusion.VEIL?illusion.DOUBLE:effectId,hero=s.actors.hero;
 hero.position={x:3,y:3};hero.progress.coreMastery.trugbild=4;
 if(effectId===illusion.VEIL)hero.progress.coreMastery[parent]=rank;
 const entry=c.spellSnapshot().entries.find(e=>e.id===effectId),origin={ownerId:'hero',discoveryId:'trial',profileId:'experiment',discoveryRevision:3},binding={...origin,actorId:'hero',effectId,rank,mastery:rank,catalogRevision:c.revision,profile:entry.draft.profile};
 const inputs={hostCheck:{authorized:true,decoyPlacement:true},...(effectId===illusion.DOUBLE?{decoys:[{x:3,y:4}]}:effectId===illusion.SCENE?{center:{x:4,y:4}}:{})};
 const action={actorId:'hero',effectId,rank,requestId:'illusion',revision:s.revision,authorized:true,inputs},before=copy(s);
 if(effectId===illusion.VEIL&&rank===1){A.throws(()=>specialist.stagePersonalLifecycle(s,binding,action),/VEIL_PARENT_MASTERY_REQUIRED/);A.deepEqual(s,before);return;}
 if(effectId===illusion.VEIL){const unlearned=copy(s);delete unlearned.actors.hero.progress.coreMastery[parent];A.throws(()=>specialist.stagePersonalLifecycle(unlearned,binding,action),/VEIL_PARENT_MASTERY_REQUIRED/);}
 const x=specialist.stagePersonalLifecycle(s,binding,action),saved=copy(x.state),key='illusion-illusion';
 A.deepEqual(s,before);A.deepEqual(saved.actors.hero.progress,hero.progress);A.deepEqual(saved.actors.hero.learnedFusions,hero.learnedFusions);A.equal(saved.actors.hero.mana,100-sc.inspect(parent).mana);A.equal(saved.actors.hero.actions,2);
 const rows=rev.inventory({combat:saved},origin);A.equal(rows.length,1);A.equal(rows[0].engineId,'illusion');A.equal(rev.inventory({suspendedCombat:saved},origin).length,1);A.equal(rev.inventory({combat:saved},{...origin,discoveryRevision:4}).length,0);
 const view={authorized:true,recognized:false,isVisible:()=>true};const own=illusion.projection(saved,'hero',key,view),other=illusion.projection(saved,'foe',key,view);
 A.equal(own.appearance,'recognized-illusion');A.equal(own.nonmaterial,true);A.equal(JSON.stringify(x.events).includes(rev.originKey(origin)),false);
 if(effectId===illusion.VEIL){A.equal(other,null);A.equal(illusion.visibility(saved,'foe','hero',{authorized:true,lineOfSight:true,detected:false}).opticalStealthBonus,rank);const active=copy(saved);illusion.beforeAction(active,'hero',()=>{});A.equal(rev.inventory({combat:active},origin).length,0);}
 else{A.equal(other.appearance,'apparent-scene');A.equal(other.spellId,undefined);}
 A.equal(illusion.projection(saved,'hero',key,{...view,isVisible:()=>false}),null);
 const cells=life.list(saved).find(e=>e.instanceId===key).cells;
 const suppressed=call(life.transition,saved,q(saved,'zone',{kind:'nullzone',cells})).state;A.equal(illusion.projection(suppressed,'hero',key,view),null);
 if(effectId===illusion.DOUBLE){const move=q(saved,'move',{actorId:'hero',effectId:key,index:0,position:{x:4,y:3},hostCheck:{authorized:true,decoyPlacement:true}});if(rank===1)deny(illusion.moveDecoy,saved,move,'DECOY_MOVE_NOT_ALLOWED');else{const moved=call(illusion.moveDecoy,saved,move);A.equal(rev.inventory({combat:moved.state},origin).length,1);replay(illusion.moveDecoy,moved,move);}}
 let tick=copy(saved);for(let n=0;n<illusion.rules(effectId,rank).rounds;n++)tick=call(cast.advanceRound,tick,q(tick,'round'+n,{})).state;A.equal(rev.inventory({combat:tick},origin).length,0);
 const ended=copy(saved);life.end(ended,life.list(ended).find(e=>e.instanceId===key),'revoked',()=>{});A.equal(rev.inventory({combat:ended},origin).length,0);A.equal(ended.actors.hero.mana,saved.actors.hero.mana);
});
const rune=engine('rune_permission');
for(const effectId of rune.spells)for(let rank=1;rank<=4;rank++)test(`${effectId} rank ${rank}: personal rune, rights and retirement`,()=>{
 const s=combat(),hero=s.actors.hero;hero.progress.coreMastery.runenwall=2;
 const entry=c.spellSnapshot().entries.find(e=>e.id===effectId),origin={ownerId:'hero',discoveryId:'trial',profileId:'experiment',discoveryRevision:3},binding={...origin,actorId:'hero',effectId,rank,mastery:rank,catalogRevision:c.revision,profile:entry.draft.profile};
 const ward=effectId==='002',hostCheck={authorized:true,objectPresent:true,canInscribe:true,touchConfirmed:true,gameMinute:100,reusable:false},inputs={objectId:'door',position:{x:1,y:2},hostCheck,...(ward?{filter:rank>=3?'hostile':'any',...(rank>=4?{networkId:'net'}:{})}:{grants:rank>=2?[{kind:'person',subject:'foe',...(rank>=4?{from:100,until:110}:{})}]:[]})};
 const action={actorId:'hero',effectId,rank,requestId:'bind',revision:s.revision,authorized:true,inputs},before=copy(s),x=specialist.stagePersonalLifecycle(s,binding,action),saved=copy(x.state),key='rune-bind';
 A.deepEqual(s,before);A.deepEqual(saved.actors.hero.progress,hero.progress);A.deepEqual(saved.actors.hero.learnedFusions,hero.learnedFusions);A.equal(saved.actors.hero.mana,100-sc.inspect(effectId).mana);A.equal(saved.actors.hero.actions,2);
 const rows=rev.inventory({combat:saved},origin);A.equal(rows.length,1);A.equal(rows[0].bounded,false);A.equal(rows[0].engineId,ward?'ward':'seal');A.equal(rev.inventory({suspendedCombat:saved},origin).length,1);A.equal(rev.inventory({combat:saved},{...origin,discoveryRevision:4}).length,0);
 A.throws(()=>specialist.stagePersonalLifecycle(s,binding,{...action,inputs:{...inputs,hostCheck:{...hostCheck,mineId:'mine'}}}),/PERSONAL_MINE_REVIEW/);
 if(ward){const trigger=q(saved,'trigger',{effectId:key,eventId:'step',actorId:'foe',mode:'enter',position:inputs.position,hostCheck:{authorized:true,objectPresent:true,triggerConfirmed:true,gameMinute:100,conditionSatisfied:true,entered:true,relation:'hostile'}});const y=call(rune.trigger,saved,trigger);replay(rune.trigger,y,trigger);A.equal(rev.inventory({combat:y.state},origin).length,0);A.equal(y.state.runeRetirements[key].reason,'triggered');
  if(rank>=4){const net=call(rune.trigger,saved,{...trigger,mode:'network',hostCheck:{...trigger.hostCheck,networkConfirmed:true}});A.equal(rev.inventory({combat:net.state},origin).length,0);}
 }else{const access=(principalId,nativeAccess=true,gameMinute=100)=>rune.access(saved,{objectId:'door',principalId,gameMinute,hostCheck:{authorized:true,suppressed:false,nativeAccess}});A.equal(access('hero').allowed,true);A.equal(access('hero',false).allowed,false);A.equal(access('foe').allowed,rank>=2);if(rank>=4)A.equal(access('foe',true,110).allowed,false);A.equal(rune.structureMax(saved,'door',100),100+rank*10);}
 const remove=q(saved,'remove',{effectId:key,actorId:'hero',reason:'released',hostCheck:{authorized:true}}),ended=call(rune.remove,saved,remove);replay(rune.remove,ended,remove);A.equal(rev.inventory({combat:ended.state},origin).length,0);A.equal(ended.state.actors.hero.mana,saved.actors.hero.mana);A.equal(JSON.stringify(x.events).includes(rev.originKey(origin)),false);
});
const auraEffects=engine('fusion_effects'),auraEngine=engine('aura_engine');
const auraIds=c.spellSnapshot().entries.filter(e=>e.specialist?.target==='aura').map(e=>e.id);
A.equal(auraIds.length,5);
for(const effectId of auraIds)for(let rank=1;rank<=4;rank++)test(`${effectId} rank ${rank}: personal aura, fallback and expiry`,()=>{
 const s=combat(),hero=s.actors.hero;Object.assign(hero.progress.coreMastery,Object.fromEntries(sc.inspect(effectId).cores.map(k=>[k,5])));s.actors.foe.hp=60;
 const entry=c.spellSnapshot().entries.find(e=>e.id===effectId),origin={ownerId:'hero',discoveryId:'trial',profileId:'experiment',discoveryRevision:3},binding={...origin,actorId:'hero',effectId,rank,mastery:rank,catalogRevision:c.revision,profile:entry.draft.profile};
 const action={actorId:'hero',effectId,rank,requestId:'aura',revision:s.revision,authorized:true,inputs:{hostCheck:{authorized:true,effectId}}},before=copy(s),x=specialist.stagePersonalLifecycle(s,binding,action),saved=copy(x.state),key='aura-aura',category=auraEffects.route(effectId);
 A.deepEqual(s,before);A.deepEqual(saved.actors.hero.progress,hero.progress);A.deepEqual(saved.actors.hero.learnedFusions,hero.learnedFusions);A.equal(saved.actors.hero.mana,100-sc.quoteFusion(effectId,hero.harmony,rank));A.equal(saved.actors.hero.actions,2);
 const rows=rev.inventory({combat:saved},origin);A.equal(rows.length,1);A.equal(rows[0].engineId,'fusionAura');A.equal(rows[0].bounded,true);A.equal(rev.inventory({suspendedCombat:saved},origin).length,1);A.equal(rev.inventory({combat:saved},{...origin,discoveryRevision:4}).length,0);
 const query=(state,id='refresh',trigger='refresh')=>q(state,id,{targetId:'foe',sources:[],trigger,hostCheck:{authorized:true,snapshotConfirmed:true,round:state.chronicle.round,turnOwner:'foe',auraChecks:Object.fromEntries(Object.keys(state.fusionAuras??{}).map(k=>[k,{targetId:'foe',confirmed:true,eligible:true,relation:'ally',reachable:true}]))}});
 A.equal(auraEngine.modifiers(saved,query(saved))[category],rank);
 const masked=call(life.transition,saved,q(saved,'zone',{kind:'nullzone',cells:[hero.position]})).state;A.equal(auraEngine.modifiers(masked,query(masked))[category],undefined);
 const distant=copy(saved);distant.actors.foe.position={x:7,y:7};A.equal(auraEngine.modifiers(distant,query(distant))[category],undefined);
 const active=copy(saved);active.fusionAuras['zz-official']={id:'zz-official',spellId:effectId,rank:1,ownerId:'hero',remaining:3};
 const resolved=call(auraEngine.resolve,active,query(active,'tick','target-turn'));replay(auraEngine.resolve,resolved,query(active,'tick','target-turn'));A.deepEqual(resolved.receipt.now,[key]);A.equal(resolved.state.actors.foe.hp,60+(category==='healing'?rank:0));
 const ended=copy(resolved.state),events=[];A.equal(auraEffects.endAura(ended,key,'revoked',(type,detail)=>events.push({type,...detail})),true);A.equal(auraEffects.endAura(ended,key,'revoked',()=>{}),false);A.equal(rev.inventory({combat:ended},origin).length,0);A.deepEqual(ended.auraMembership.foe,[]);A.deepEqual(ended.auraUsed,resolved.state.auraUsed);A.equal(auraEngine.modifiers(ended,query(ended))[category],1);
 const fallback=call(auraEngine.resolve,ended,query(ended,'fallback','target-turn'));A.equal(fallback.state.actors.foe.hp,resolved.state.actors.foe.hp);A.deepEqual(fallback.receipt.now,['zz-official']);A.equal(JSON.stringify(events).includes(rev.originKey(origin)),false);
 let tick=copy(saved);for(let n=0;n<2+rank;n++)tick=call(cast.advanceRound,tick,q(tick,'round'+n,{})).state;A.equal(rev.inventory({combat:tick},origin).length,0);
});
const spatial=engine('spatial_engine');
const spatialChecks={authorized:true,visible:true,lineOfSight:true,localTransition:true,sameMap:true,explored:true,supported:true,movementAllowed:true,singleCell:true};
for(const effectId of spatial.spells)for(let rank=1;rank<=4;rank++)test(`${effectId} rank ${rank}: personal spatial resolution and lifecycle`,()=>{
 const s=combat(),hero=s.actors.hero;hero.position={x:1,y:3};hero.progress.coreMastery.leerenblick=5;hero.progress.coreMastery.schwebefeld=5;
 const isJump=effectId===spatial.JUMP;if(isJump)hero.progress.coreMastery[spatial.CORE]=5;
 const entry=c.spellSnapshot().entries.find(e=>e.id===effectId),origin={ownerId:'hero',discoveryId:'trial',profileId:'experiment',discoveryRevision:3},binding={...origin,actorId:'hero',effectId,rank,mastery:rank,catalogRevision:c.revision,profile:entry.draft.profile};
 const inputs=isJump?{destination:{x:rank+2,y:3},hostCheck:spatialChecks,resolution:{authorized:true,interrupted:false,postCheck:spatialChecks}}:{hostCheck:{authorized:true}};
 const action={actorId:'hero',effectId,rank,requestId:'spatial',revision:s.revision,authorized:true,inputs},before=copy(s),x=specialist.stagePersonalLifecycle(s,binding,action),saved=copy(x.state);
 A.deepEqual(s,before);A.deepEqual(saved.actors.hero.progress,hero.progress);A.deepEqual(saved.actors.hero.learnedFusions,hero.learnedFusions);A.equal(saved.actors.hero.actions,2);A.equal(saved.actors.hero.mana,100-(isJump?sc.quoteFusion(effectId,hero.harmony,rank):sc.inspect(effectId).mana));
 A.deepEqual(saved.actors.foe,s.actors.foe);A.equal(JSON.stringify(x.events).includes(rev.originKey(origin)),false);
 if(isJump){
  A.equal(x.receipt.moved,true);A.equal(saved.actors.hero.position.x,rank+2);A.equal(rev.inventory({combat:saved},origin).length,0);
  for(const resolution of [{...inputs.resolution,interrupted:true},{...inputs.resolution,postCheck:{...spatialChecks,supported:false}}]){
   const failed=specialist.stagePersonalLifecycle(s,binding,{...action,inputs:{...inputs,resolution}});A.equal(failed.receipt.moved,false);A.deepEqual(failed.state.actors.hero.position,hero.position);A.equal(failed.state.actors.hero.mana,saved.actors.hero.mana);
  }
  for(const field of ['blocked','protected','nullzone']){const blocked=copy(s);blocked.arena[field]=[{x:2,y:3}];A.throws(()=>specialist.stagePersonalLifecycle(blocked,binding,action),/INVALID_SPATIAL_DESTINATION/);}
  A.throws(()=>specialist.stagePersonalLifecycle(s,binding,{...action,inputs:{...inputs,hostCheck:{...spatialChecks,sameMap:false}}}),/INVALID_SPATIAL_DESTINATION/);
 }else{
  const key='astral-spatial',e=saved.astral[key];A.equal(e.stability,spatial.rules(rank).stability);A.equal(saved.actors.hero.hp,hero.hp);A.equal(spatial.policy(saved,'hero').physicalAction,false);
  A.equal(rev.inventory({combat:saved},origin).length,1);A.equal(rev.inventory({suspendedCombat:saved},origin).length,1);A.equal(rev.inventory({combat:saved},{...origin,discoveryRevision:4}).length,0);
  const move=q(saved,'move',{actorId:'hero',position:{x:4,y:4},hostCheck:{authorized:true,samePlane:true,routeAllowed:true,distanceMeters:50}}),v=call(spatial.moveProjection,saved,move);replay(spatial.moveProjection,v,move);
  A.deepEqual(v.state.actors.hero.position,hero.position);A.equal(spatial.projection(v.state,'foe','hero',{authorized:true}),null);A.equal(spatial.projection(v.state,'hero','hero',{authorized:true}).position.x,4);
  const z=call(life.transition,v.state,q(v.state,'zone',{kind:'nullzone',cells:[{x:4,y:4}]})).state;A.equal(rev.inventory({combat:z},origin).length,0);
  let tick=copy(saved);for(let n=0;n<5;n++)tick=call(cast.advanceRound,tick,q(tick,'round'+n,{})).state;A.equal(rev.inventory({combat:tick},origin).length,0);
  const ended=copy(v.state);life.end(ended,life.list(ended).find(e=>e.instanceId===key),'revoked',()=>{});A.equal(rev.inventory({combat:ended},origin).length,0);A.equal(spatial.policy(ended,'hero').physicalAction,true);A.deepEqual(ended.actors.hero,saved.actors.hero);
 }
});
const temporal=engine('temporal_engine'),gravity=engine('gravity_engine'),magnetism=engine('magnetism_engine');
for(const effectId of [temporal.STASIS,gravity.SPELL,magnetism.SPELL])for(let rank=1;rank<=4;rank++)test(`${effectId} rank ${rank}: personal field lifecycle and retained consequences`,()=>{
 const s=combat(),hero=s.actors.hero;Object.assign(hero.progress.coreMastery,Object.fromEntries(sc.inspect(effectId).cores.map(k=>[k,5])));
 hero.position={x:1,y:1};s.actors.foe.position={x:2,y:2};
 s.magneticObjects={iron:{uid:'iron',massGrams:3000,location:'loose',position:{x:4,y:3},protected:false,quest:false,material:{kind:'iron',ferromagnetic:true,conductive:true,pole:'none'}}};
 const entry=c.spellSnapshot().entries.find(e=>e.id===effectId),origin={ownerId:'hero',discoveryId:'trial',profileId:'experiment',discoveryRevision:3},binding={...origin,actorId:'hero',effectId,rank,mastery:rank,catalogRevision:c.revision,profile:entry.draft.profile};
 const inputs=effectId===temporal.STASIS?{targetId:'foe',hostCheck:{lineOfSight:true,protected:false,immune:false,resisted:false}}:effectId===gravity.SPELL?{origin:{x:2,y:2},direction:'east',hostCheck:{authorized:true,lineOfSight:true}}:{anchor:{x:2,y:2},hostCheck:{authorized:true,lineOfSight:true}};
 const action={actorId:'hero',effectId,rank,requestId:'field',revision:s.revision,authorized:true,inputs},before=copy(s),x=specialist.stagePersonalLifecycle(s,binding,action),saved=copy(x.state);
 A.deepEqual(s,before);A.deepEqual(saved.actors.hero.progress,hero.progress);A.deepEqual(saved.actors.hero.learnedFusions,hero.learnedFusions);A.equal(saved.actors.hero.mana,100-sc.quoteFusion(effectId,hero.harmony,rank));A.equal(saved.actors.hero.actions,2);
 const rows=rev.inventory({combat:saved},origin);A.equal(rows.length,1);A.equal(rows[0].bounded,true);A.equal(rev.inventory({suspendedCombat:saved},origin).length,1);A.equal(rev.inventory({combat:saved},{...origin,discoveryRevision:4}).length,0);
 let active=saved;
 if(effectId===temporal.STASIS){
  A.equal(temporal.policy(saved,'foe').action,false);A.equal(temporal.policy(saved,'foe').cooldownTick,true);
  const resisted=specialist.stagePersonalLifecycle(s,binding,{...action,inputs:{...inputs,hostCheck:{...inputs.hostCheck,resisted:true}}});A.equal(rev.inventory({combat:resisted.state},origin).length,0);A.equal(resisted.state.actors.hero.mana,saved.actors.hero.mana);A.deepEqual(resisted.state.temporal.used,[]);
  const tick=call(cast.advanceRound,saved,q(saved,'round',{})).state;A.equal(tick.temporal.active.field.remaining,rank>=3?2:1);
  let t=copy(saved);for(let n=0;n<(rank>=3?2:1);n++){const req=q(t,'skip'+n,{targetId:'foe'}),v=call(temporal.skipTurn,t,req);replay(temporal.skipTurn,v,req);t=v.state;}A.equal(rev.inventory({combat:t},origin).length,0);A.deepEqual(t.temporal.used,['foe']);
 }else if(effectId===gravity.SPELL){
  const req=q(saved,'force',{targetId:'foe',fields:[],hostCheck:{authorized:true,resisted:false,immune:false,protected:false,singleCell:true}}),v=call(gravity.resolve,saved,req);replay(gravity.resolve,v,req);active=copy(v.state);A.equal(active.gravityTicks.foe,1);deny(gravity.resolve,active,q(active,'again',{...req,id:'again',expectedRevision:active.revision}),'GRAVITY_ALREADY_TICKED');
 }else{
  const req=q(saved,'move',{fieldId:'field',objectId:'iron',mode:'attract',hostCheck:{authorized:true,identified:true,visible:true}}),v=call(magnetism.resolve,saved,req);replay(magnetism.resolve,v,req);active=v.state;A.ok(v.receipt.distance>0);A.equal(active.magneticFields.field.massUsed,3000);deny(magnetism.resolve,active,q(active,'again',{...req,id:'again',expectedRevision:active.revision}),'MAGNETIC_OBJECT_ALREADY_USED');
 }
 if(effectId!==temporal.STASIS){let t=copy(saved);for(let n=0;n<rank+1;n++)t=call(cast.advanceRound,t,q(t,'round'+n,{})).state;A.equal(rev.inventory({combat:t},origin).length,0);}
 const ended=copy(active),events=[];life.end(ended,life.list(ended).find(e=>e.instanceId==='field'),'revoked',(type,detail)=>events.push({type,...detail}));A.equal(rev.inventory({combat:ended},origin).length,0);A.deepEqual(ended.actors,active.actors);A.deepEqual(ended.magneticObjects,active.magneticObjects);A.deepEqual(ended.gravityTicks,active.gravityTicks);A.deepEqual(ended.temporal?.used,active.temporal?.used);A.equal(JSON.stringify(events).includes(rev.originKey(origin)),false);
});
