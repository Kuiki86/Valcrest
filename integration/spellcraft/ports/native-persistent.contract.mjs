import test from 'node:test';
import A from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import port from './native-persistent.js';
import catalog from './catalog.js';
const require=createRequire(import.meta.url),h=require(resolve(process.argv[3],'tests/helpers/host.cjs'));
const discovery={...await import(pathToFileURL(resolve(process.argv[2],'revocation.mjs'))),
 ...await import(pathToFileURL(resolve(process.argv[2],'spellcraft-bridge.mjs')))};
const names=['newGame','startCombat','C','H','CORES','teachSpell','spellStats','payCost','cast','tickPersist','heroAct','heroTurnStart','enemyTurn','heroCond','heroCleanse','maybeInjure','injTick','advMin','spellcraftDiseaseAdd','spellcraftHeroStatusWrite','spellcraftHeroClearStage','spellcraftHeroClearCommit','spellcraftEnemyWrite','spellcraftShieldAdd','spellcraftShieldConsume','gCombat2Reaction','gCombat2Tick','eCells','hurtHero','hitEnemy','condDur','M','makeItem','autoPlace','persistInit','persistValid','tx','saveOriginal:save','flush','loadSave','vcSaveBaseline','lkey'];
const cp=structuredClone,scope={ownerId:'hero',discoveryId:'trial',profileId:'experiment1',discoveryRevision:3};
function fixture(){
 const g=h.load(names,{seed:7}),c=h.combat(g),s=g.S(),e=c.en[0];
 g.persistInit();s.spellcraft={revision:0,experimental:{trial:{...scope,rank:3}},progress:{fusionMastery:{test:2}}};
 c.target=e.id;e.hp=e.max=10000;e.ac=0;e.res={};e.cond={};g.H().mana=100;
 const core='funke';
 if(!g.H().cores.includes(core))g.H().cores.push(core);
 g.teachSpell(core);
 const sp=s.spells.find(x=>x.core===core);A.ok(sp);sp.form='wirbel';sp.runes=[];sp.traits=[];
 // The actual native cast appends and ticks the native effect.
 g.math.random=()=>0.99;
 const cast=()=>{g.H().mana=100;A.ok(g.payCost(g.spellStats(sp),sp));g.cast(sp,0);};
 cast();A.equal(c.persist.length,1);
 const before=cp(s);cast();A.equal(c.persist.length,2);
 const tag=port.bindAppended(before,s,scope,'cast2');A.equal(port.inventory(s,scope)[0].instanceId,tag.instanceId);
 A.equal(c.persist[0].spellcraftOrigin,undefined);
 return {g,s,c,tag};
}
function reload(s,storage){
 const g=h.load(names,{seed:7,storage});h.combat(g);
 const to=g.S();for(const k of Object.keys(to))delete to[k];Object.assign(to,JSON.parse(JSON.stringify(s)));
 A.ok(g.persistValid(to));return g;
}
function connect(g,reason,patch={}){
 let saves=0;
 const api=port.createLocalPersistentRevocation({game:{...g,save:()=>{saves++;}},discovery,
  resolveDecision:(s,q,b)=>({...scope,confirmed:true,decisionId:q.requestId,requestId:q.requestId,runId:b.runId,reason}),
  readCoverage:(s,b)=>({verified:true,complete:true,nativePersistentOnly:true,binding:b}),...patch});
 return {api,saves:()=>saves};
}
const request=(g,id='stop')=>({kind:'revoke',discoveryId:'trial',requestId:id,expectedRunId:g.S().persist.run_id,expectedRevision:g.S().persist.revision});
for(const slot of ['combat','suspendedCombat'])for(const reason of ['balance','exploit'])test(slot+' '+reason+' native persistent D04 via native tx',()=>{
 const x=fixture();if(slot==='suspendedCombat'){x.s.suspendedCombat=x.c;x.s.combat=null;}
 const g=reload(x.s),s=g.S(),before=cp(s),q=request(g),a=connect(g,reason);
 const result=a.api.transact(q),r=result.receipt,critical=reason==='exploit';
 A.equal(result.persistence,'existing-save-scheduled');A.equal(a.saves(),1);
 A.equal(s.persist.revision,before.persist.revision+1);A.equal(s.persist.ledger.length,before.persist.ledger.length+1);
 A.deepEqual(s.hero,before.hero);A.deepEqual(s.spells,before.spells);A.deepEqual(s.inv,before.inv);
 A.deepEqual(s.spellcraft.progress,before.spellcraft.progress);A.equal(s.spellcraft.experimental.trial.rank,3);
 A.deepEqual(s[slot].en,before[slot].en);A.deepEqual(s[slot].persist[0],before[slot].persist[0]);
 A.equal(r.ended,critical?1:0);A.equal(port.inventory(s,scope).length,critical?0:1);
 A.equal(s.spellcraft.experimental.trial.revocation.critical,critical);
 const restored=reload(s),b=connect(restored,reason),stored=cp(restored.S());
 A.ok(b.api.transact(q).replayed);A.equal(b.saves(),0);A.deepEqual(restored.S(),stored);
 if(slot==='suspendedCombat'){restored.S().combat=restored.S().suspendedCombat;delete restored.S().suspendedCombat;}
 const active=restored.C(),hp=active.en[0].hp;
 // No terminated effect ever ticks again; an ordinary revocation leaves its
 // native countdown intact. The original official row still ticks.
 for(let i=0;i<2;i++){
  for(const row of active.persist)if(row.left>0)restored.tickPersist(row);
  active.persist=active.persist.filter(row=>row.left>0);
  if(i===0)A.equal(port.inventory(restored.S(),scope).length,critical?0:1);
 }
 A.ok(active.en[0].hp<hp);
 A.equal(port.inventory(restored.S(),scope).length,0);
});
test('native coverage, stale run and foreign decision fail before mutation',()=>{
 const x=fixture(),g=reload(x.s),before=cp(g.S()),q=request(g);
 for(const patch of [
  {readCoverage:()=>({verified:true,complete:false})},
  {readCoverage:(s,b)=>({verified:true,complete:true,nativePersistentOnly:true,binding:{...b,saveRevision:999}})},
  {resolveDecision:(s,q,b)=>({...scope,ownerId:'foreign',confirmed:true,decisionId:q.requestId,requestId:q.requestId,runId:b.runId,reason:'exploit'})}
 ]){
  const a=connect(g,'exploit',patch);A.throws(()=>a.api.transact(q));A.equal(a.saves(),0);A.deepEqual(g.S(),before);
 }
 const a=connect(g,'exploit');A.throws(()=>a.api.transact({...q,expectedRunId:'other'}),/NATIVE_REVOCATION_CONTEXT/);
 A.throws(()=>a.api.transact({...q,expectedRevision:q.expectedRevision+1}),/STALE_REVISION/);
 A.deepEqual(g.S(),before);
});
test('malformed or duplicate origin and non-native snapshot cannot be considered empty',()=>{
 const x=fixture(),s=cp(x.s);s.combat.persist[1].spellcraftOrigin.instanceId='other';
 A.throws(()=>port.inventory(s,scope),/NATIVE_EFFECT_PROVENANCE/);
 const t=cp(x.s);t.suspendedCombat=cp(t.combat);A.throws(()=>port.inventory(t,scope),/NATIVE_EFFECT_PROVENANCE/);
 const u=cp(x.s);u.combat={actors:{}};A.throws(()=>port.inventory(u,scope),/NATIVE_EFFECT_SHAPE/);
 const v=cp(x.s);A.throws(()=>port.bindAppended(v,v,scope,'again'),/NATIVE_EFFECT_NOT_APPENDED/);
});
test('different discovery and earlier profile revision stay intact on native cleanup',()=>{
 const x=fixture(),s=x.s,other=cp(x.c.persist[1]),p=other.spellcraftOrigin;
 p.discoveryRevision=2;p.requestId='old';p.instanceId=catalog.hash([p.runId,p.ownerId,p.discoveryId,p.profileId,p.discoveryRevision,p.requestId]);x.c.persist.push(other);
 const g=reload(s),q=request(g),a=connect(g,'exploit');a.api.transact(q);
 A.deepEqual(g.C().persist.at(-1),other);A.equal(port.inventory(g.S(),{...scope,discoveryRevision:2}).length,1);
 A.throws(()=>connect(g,'balance').api.transact(q),/REQUEST_REUSED/);
});
test('routine may escalate without a second effect cost or reward',()=>{
 const x=fixture(),g=reload(x.s),before=cp(g.S()),a=connect(g,'balance');
 a.api.transact(request(g));A.equal(port.inventory(g.S(),scope).length,1);
 const b=connect(g,'exploit');b.api.transact(request(g,'urgent'));
 A.equal(port.inventory(g.S(),scope).length,0);A.deepEqual(g.S().hero,before.hero);A.equal(g.S().persist.revision,before.persist.revision+2);
});

for(const slot of [1,2,3])test('T1b old save()/flush()/loadSave() slot '+slot+'; replay after readback',async()=>{
 const x=fixture(),data=new Map(),storage={
  getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)
 };
 const g=reload(x.s,storage),s=g.S(),q=request(g),before=cp(s);
 g.U().slot=slot;
 for(const n of [1,2,3])data.set(g.lkey(n),n===slot?JSON.stringify(s):'unrelated-slot-'+n);
 g.vcSaveBaseline(g.lkey(slot),true);
 // The existing native newGame/migrate path may create legacy backup keys.
 // Freeze the actual pre-transaction storage, not an invented key whitelist.
 const originalStorage=new Map(data);
 const a=port.createLocalPersistentRevocation({game:{...g,save:g.saveOriginal},discovery,
  resolveDecision:(state,req,b)=>({...scope,confirmed:true,decisionId:req.requestId,requestId:req.requestId,runId:b.runId,reason:'exploit'}),
  readCoverage:(state,b)=>({verified:true,complete:true,nativePersistentOnly:true,binding:b})});
 const r=a.transact(q);
 A.equal(JSON.parse(data.get(g.lkey(slot))).persist.revision,before.persist.revision);
 await g.flush();
 const persisted=JSON.parse(await g.loadSave(slot));
 A.equal(persisted.persist.revision,r.receipt.revision);
 A.equal(persisted.spellcraft.experimental.trial.revocation.critical,true);
 A.deepEqual(persisted.spellcraft.portReceipts[catalog.hash(['hero',q.requestId])],r.receipt);
 A.equal(port.inventory(persisted,scope).length,0);
 A.deepEqual(persisted.combat.en,before.combat.en);
 A.equal(persisted.hero.xp,before.hero.xp);
 A.equal(persisted.hero.mana,before.hero.mana);
 A.deepEqual([...data.keys()].sort(),[...originalStorage.keys()].sort());
 for(const [k,v] of originalStorage)if(k!==g.lkey(slot))A.equal(data.get(k),v,k);
 const restored=reload(persisted,storage),b=connect(restored,'exploit');
 A.ok(b.api.transact(q).replayed);A.equal(b.saves(),0);
});

test('critical replay checks actual effect inventory and marker again',()=>{
 const x=fixture(),g=reload(x.s),q=request(g),a=connect(g,'exploit'),effect=cp(g.C().persist[1]);
 a.api.transact(q);const stored=cp(g.S());
 g.C().persist.push(effect);
 A.throws(()=>a.api.transact(q),/NATIVE_REVOCATION_UNCONFIRMED/);
 g.C().persist.pop();
 A.throws(()=>connect(g,'exploit',{readCoverage:()=>({verified:false})}).api.transact(q),/NATIVE_EFFECT_COVERAGE_REQUIRED/);
 g.S().spellcraft.experimental.trial.revocation.decisionId='other';
 A.equal(g.S().spellcraft.portReceipts[catalog.hash(['hero',q.requestId])].marker.decisionId,'stop');
 A.throws(()=>a.api.transact(q),/LOCAL_EPOCH_MARKER/);
 A.equal(a.saves(),1);A.equal(g.S().persist.revision,stored.persist.revision);
});
test('native termination plan cannot be changed or replayed on another revision',()=>{
 const x=fixture(),s=x.s,epoch=s.spellcraft.revision,saveRevision=s.persist.revision;
 const plan=discovery.planRevocation({...scope,confirmed:true,decisionId:'stop',reason:'exploit'},
  {complete:true,epoch,saveRevision,effects:port.inventory(s,scope)});
 const before=cp(s);
 A.throws(()=>port.project(s,{...plan,saveRevision:saveRevision+1}),/NATIVE_CLEANUP_PLAN/);
 A.throws(()=>port.project(s,{...plan,actions:[{...plan.actions[0],instanceId:'other'}]}),/NATIVE_CLEANUP_SCOPE/);
 A.deepEqual(s,before);
 const result=port.project(s,plan);A.equal(result.results.length,1);A.equal(port.inventory(result.save,scope).length,0);
 A.deepEqual(s,before);
});

for(const failure of ['fork','quota'])test('old flush refuses '+failure+'; no durable receipt falsely created',async()=>{
 const x=fixture(),data=new Map();let rejectWrites=false;
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>{if(rejectWrites)throw Error('quota');data.set(k,String(v));},removeItem:k=>data.delete(k)};
 const g=reload(x.s,storage),s=g.S(),q=request(g),before=cp(s);
 g.U().slot=3;
 const key=g.lkey(3);
 data.set(key,JSON.stringify(before));g.vcSaveBaseline(key,true);
 const a=port.createLocalPersistentRevocation({game:{...g,save:g.saveOriginal},discovery,
  resolveDecision:(state,req,b)=>({...scope,confirmed:true,decisionId:req.requestId,requestId:req.requestId,runId:b.runId,reason:'exploit'}),
  readCoverage:(state,b)=>({verified:true,complete:true,nativePersistentOnly:true,binding:b})});
 const r=a.transact(q);
 A.equal(r.persistence,'existing-save-scheduled');A.equal(s.persist.revision,before.persist.revision+1);
 if(failure==='fork'){
  const newer=cp(before);newer.hero.name='Other checkpoint';
  data.set(key,JSON.stringify(newer)); // same revision, divergent history
 }else rejectWrites=true;
 const preserved=data.get(key);
 await g.flush();
 A.equal(data.get(key),preserved); // legacy native guard or quota failure
 const loaded=JSON.parse(await g.loadSave(3));
 A.equal(loaded.persist.revision,before.persist.revision);
 A.equal(loaded.spellcraft.portReceipts?.[catalog.hash(['hero',q.requestId])],undefined);
 A.equal(port.inventory(loaded,scope).length,1);
 if(failure==='fork'){
  A.ok(g.U().saveConflict);
  A.throws(()=>a.transact(q),/NATIVE_REVOCATION_CONTEXT/);
 }else A.equal(g.U().saveConflict,undefined);
 rejectWrites=false;
});

function deferredFixture(form,runes){
 const x=fixture(),{g,s,c}=x;
 const sp=s.spells.find(x=>x.core==='funke');
 sp.form=form;sp.runes=runes;g.H().mana=100;
 for(const rune of runes)if(!g.H().runes.includes(rune))g.H().runes.push(rune);
 const before=cp(s);A.ok(g.payCost(g.spellStats(sp),sp));g.cast(sp,0);
 const tags=port.bindCastAppended(before,s,scope,'deferred');
 return {...x,tags};
}
function covered(g,reason){
 return connect(g,reason,{readCoverage:(s,b)=>({verified:true,complete:true,nativeDeferredOnly:true,binding:b})});
}
for(const [form,runes,expected] of [
 ['geschoss',['echo'],['nativeQueued']],
 ['geschoss',['verzoegerung'],['nativeQueued']],
 ['falle',[],['nativeTrap']],
 ['wirbel',['echo'],['nativePersistent','nativeQueued']],
 ['falle',['echo'],['nativeQueued','nativeTrap']]
])for(const slot of ['combat','suspendedCombat'])test('native '+form+' '+runes.join('+')+' '+slot+' critical pending effect cleanup',()=>{
 const x=deferredFixture(form,runes);
 A.equal(x.tags.length,expected.length);
 A.deepEqual(port.inventory(x.s,scope).filter(r=>r.instanceId!==x.tag.instanceId).map(r=>r.engineId).sort(),expected.sort());
 if(slot==='suspendedCombat'){x.s.suspendedCombat=x.c;x.s.combat=null;}
 const g=reload(x.s),s=g.S(),q=request(g),before=cp(s);
 // Old persist-only coverage cannot certify the newly added stores.
 A.throws(()=>connect(g,'exploit').api.transact(q),/NATIVE_EFFECT_COVERAGE_REQUIRED/);
 A.deepEqual(s,before);
 const a=covered(g,'exploit'),r=a.api.transact(q);
 A.equal(r.receipt.ended,expected.length+1);A.equal(port.inventory(s,scope).length,0);
 A.deepEqual(s.hero,before.hero);A.deepEqual(s[slot].en,before[slot].en);
 A.deepEqual(s[slot].persist,[before[slot].persist[0]]);
 A.equal(s[slot].queue.length,0);A.equal(s[slot].traps.length,0);
 const restored=reload(s);A.ok(covered(restored,'exploit').api.transact(q).replayed);
});
test('routine pending echo remains until existing native heroTurnStart consumes it',()=>{
 const x=deferredFixture('geschoss',['echo']),g=reload(x.s),s=g.S(),q=request(g),before=cp(s);
 const a=covered(g,'balance'),r=a.api.transact(q);
 A.equal(r.receipt.paused,false);A.equal(r.receipt.ended,0);A.deepEqual(s.combat,before.combat);
 g.math.random=()=>0.99;g.H().hp=10000;
 g.heroTurnStart();
 A.equal(g.C().queue.length,0);A.equal(port.inventory(s,scope).some(r=>r.engineId==='nativeQueued'),false);
});
test('native trap has no round countdown; existing review policy blocks new use and supports escalation',()=>{
 const x=deferredFixture('falle',[]),g=reload(x.s),s=g.S(),q=request(g),before=cp(s);
 const a=covered(g,'balance'),r=a.api.transact(q);
 A.equal(r.receipt.status,'review-required');A.equal(r.receipt.paused,true);A.deepEqual(s.combat,before.combat);
 A.equal(s.spellcraft.experimental.trial.revocation.paused,true);
 A.ok(covered(reload(s),'balance').api.transact(q).replayed);
 const b=covered(g,'exploit'),done=b.api.transact(request(g,'urgent'));
 A.equal(done.receipt.paused,false);A.equal(done.receipt.ended,2);
 A.equal(s.combat.traps.length,0);A.deepEqual(s.hero,before.hero);
});
test('native pending row cannot be relabelled, moved to another store or duplicated',()=>{
 const x=deferredFixture('falle',['echo']),before=cp(x.s);
 A.throws(()=>port.bindCastAppended(x.s,x.s,scope,'again'),/NATIVE_EFFECT_NOT_APPENDED/);
 const moved=cp(x.s);moved.combat.traps.push(moved.combat.queue.pop());
 A.throws(()=>port.inventory(moved,scope),/NATIVE_EFFECT_PROVENANCE/);
 const duplicate=cp(x.s);duplicate.combat.queue.push(cp(duplicate.combat.queue[0]));
 A.throws(()=>port.inventory(duplicate,scope),/NATIVE_EFFECT_PROVENANCE/);
 A.deepEqual(x.s,before);
});

function shieldFixture(){
 const x=fixture(),{g,s,c}=x;
 g.H().mana=100;g.math.random=()=>0.99;
 A.equal(c.shield,0);if(!g.H().cores.includes('arkanschild'))g.H().cores.push('arkanschild');
 g.teachSpell('arkanschild');
 const sp=s.spells.find(x=>x.core==='arkanschild');sp.runes=[];sp.traits=['refl_mag'];
 const before=cp(s);A.ok(g.payCost(g.spellStats(sp),sp));g.cast(sp,0);
 const shield=port.bindExclusive(before,s,scope,'shieldCast',{store:'shield'});
 return {...x,shield,sp};
}
function exclusive(g,reason){
 return connect(g,reason,{readCoverage:(s,b)=>({verified:true,complete:true,nativeExclusiveOnly:true,binding:b})});
}
for(const slot of ['combat','suspendedCombat'])test('exclusive native shield '+slot+' partial native absorption and critical withdrawal',()=>{
 const x=shieldFixture(),{g,s,c,shield}=x,original=c.shield;
 A.ok(original>1);const before=cp(s);g.hurtHero(1,'phys');
 A.ok(c.shield<original&&c.shield>0);
 A.equal(port.observeExclusive(before,s,{instanceId:shield.instanceId,kind:'consume'}).status,'active');
 if(slot==='suspendedCombat'){s.suspendedCombat=c;s.combat=null;}
 const n=reload(s),saved=cp(n.S()),q=request(n);
 A.throws(()=>covered(n,'exploit').api.transact(q),/NATIVE_EFFECT_COVERAGE_REQUIRED/);
 const result=exclusive(n,'exploit').api.transact(q);
 A.equal(result.receipt.ended,2);A.equal(n.S()[slot].shield,0);
 A.deepEqual(n.S()[slot].shieldTr,before.combat.spellcraftExclusive[0].priorTraits);
 A.deepEqual(n.S().hero,saved.hero);A.deepEqual(n.S()[slot].en,saved[slot].en);
 A.ok(exclusive(reload(n.S()),'exploit').api.transact(q).replayed);
});
test('native shield with no turn limit follows review policy and can escalate',()=>{
 const x=shieldFixture(),g=reload(x.s),q=request(g),before=cp(g.S());
 const r=exclusive(g,'balance').api.transact(q);
 A.equal(r.receipt.paused,true);A.equal(r.receipt.status,'review-required');A.deepEqual(g.C(),before.combat);
 const done=exclusive(g,'exploit').api.transact(request(g,'urgent'));
 A.equal(done.receipt.ended,2);A.equal(g.C().shield,0);A.deepEqual(g.S().hero,before.hero);
});
test('complete native shield consumption removes only tracking, not damage or traits',()=>{
 const x=shieldFixture(),before=cp(x.s);x.g.H().hp=10000;
 x.g.hurtHero(x.c.shield+1,'phys');
 A.equal(x.c.shield,0);const h=cp(x.g.H()),traits=cp(x.c.shieldTr);
 A.equal(port.observeExclusive(before,x.s,{instanceId:x.shield.instanceId,kind:'consume'}).status,'expired');
 A.deepEqual(x.g.H(),h);A.deepEqual(x.c.shieldTr,traits);
 A.equal(port.inventory(x.s,scope).some(r=>r.engineId==='nativeShield'),false);
});
test('shared shield pool and equal-value outside writes never imply ownership',()=>{
 const x=shieldFixture(),{s,c,shield}=x;
 const before=cp(s);c.shield+=4;
 const after=cp(s);
 A.throws(()=>port.bindExclusive(before,s,scope,'other',{store:'shield'}),/NATIVE_EXCLUSIVE_OVERLAP/);
 A.deepEqual(s,after);
 A.equal(port.observeExclusive(before,s,{instanceId:shield.instanceId,kind:'other-write'}).status,'review-required');
 A.throws(()=>port.inventory(s,scope),/NATIVE_EXCLUSIVE_UNCERTAIN/);
 const y=shieldFixture(),b=cp(y.s);
 A.equal(port.observeExclusive(b,y.s,{instanceId:y.shield.instanceId,kind:'other-write'}).status,'review-required');
 A.throws(()=>exclusive(y.g,'exploit').api.transact(request(y.g)),/NATIVE_EXCLUSIVE_UNCERTAIN/);
 A.equal(y.c.shield,b.combat.shield);
});
for(const conditionId of ['slowed','blinded'])test('native '+conditionId+' isolated condition, native countdown and targeted revoke',()=>{
 const x=fixture(),{g,s,c}=x,e=c.en[0];e.cond={poisoned:2};
 const before=cp(s);g.hitEnemy(e,1,'phys',{cond:conditionId,src:'Test'});
 A.ok(e.cond[conditionId]>0);
 const tag=port.bindExclusive(before,s,scope,'condCast',{store:'condition',targetId:e.id,conditionId});
 const b=cp(s); // original enemyTurn decrements the conditions listed in _dec
 e._dec=[conditionId];g.H().hp=10000;
 g.enemyTurn();
 A.ok(e.cond[conditionId]<b.combat.en[0].cond[conditionId]);
 A.equal(port.observeExclusive(b,s,{instanceId:tag.instanceId,kind:'consume'}).status,'active');
 const n=reload(s),old=cp(n.S()),q=request(n),r=exclusive(n,'exploit').api.transact(q);
 A.equal(r.receipt.ended,2);A.equal(n.C().en[0].cond[conditionId],undefined);
 A.equal(n.C().en[0].cond.poisoned,old.combat.en[0].cond.poisoned);
 A.equal(n.C().en[0].hp,old.combat.en[0].hp);
 A.deepEqual(n.S().hero,old.hero);
});
test('native condition source overlap and unsupported state rejected without mutation',()=>{
 const x=fixture(),e=x.c.en[0];e.cond.blinded=1;
 const b=cp(x.s);x.g.hitEnemy(e,1,'phys',{cond:'blinded',src:'Test'});const a=cp(x.s);
 A.throws(()=>port.bindExclusive(b,x.s,scope,'same',{store:'condition',targetId:e.id,conditionId:'blinded'}),/NATIVE_EXCLUSIVE_OVERLAP/);
 A.throws(()=>port.bindExclusive(b,x.s,scope,'other',{store:'condition',targetId:e.id,conditionId:'burning'}),/NATIVE_DOT_SHARED_REQUIRED/);
 A.deepEqual(x.s,a);
});

function mixed(g,reason){
 return connect(g,reason,{readCoverage:(s,b)=>({verified:true,complete:true,nativeSharedOnly:true,binding:b})});
}
const shieldLoc={store:'shield'};
function addShield(x,scopeArg=null,requestId='shield2',traits=['dornen']){
 const {g,s,c,sp}=x,b=cp(s);g.H().mana=100;sp.traits=traits;
 A.ok(g.payCost(g.spellStats(sp),sp));g.cast(sp,0);
 const delta=c.shield-b.combat.shield;A.ok(delta>0);
 const r=port.sharedWrite(b,s,shieldLoc,{kind:'add',scope:scopeArg,requestId,amount:delta,traitsWritten:true});
 return {delta,tag:r.tag};
}
for(const slot of ['combat','suspendedCombat'])test('mixed native shield '+slot+' exact additions preserve official amount and traits',()=>{
 const x=shieldFixture(),{s,c}=x,personal=c.shield;
 const official=addShield(x);A.equal(c.shield,personal+official.delta);
 if(slot==='suspendedCombat'){s.suspendedCombat=c;s.combat=null;}
 const g=reload(s),q=request(g),before=cp(g.S());
 A.throws(()=>exclusive(g,'exploit').api.transact(q),/NATIVE_EFFECT_COVERAGE_REQUIRED/);
 const r=mixed(g,'exploit').api.transact(q);
 A.equal(r.receipt.ended,2);A.equal(g.S()[slot].shield,official.delta);
 A.deepEqual(g.S()[slot].shieldTr,['dornen']);A.deepEqual(g.S().hero,before.hero);
 A.deepEqual(g.S()[slot].en,before[slot].en);
 A.ok(mixed(reload(g.S()),'exploit').api.transact(q).replayed);
});
test('mixed native shield official baseline and experimental addition restore prior traits',()=>{
 const x=shieldFixture(),{g,s,c}=x;
 // Existing shield is made an official baseline in this fixture.
 delete c.spellcraftExclusive;
 const old=c.shield,traits=cp(c.shieldTr);
 const added=addShield(x,scope);A.equal(c.shield,old+added.delta);
 const r=mixed(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,2);A.equal(c.shield,old);A.deepEqual(c.shieldTr,traits);
});
test('mixed pooled absorption with ambiguous ownership persists critical review, not destructive cleanup',()=>{
 const x=shieldFixture(),{g,s,c}=x;addShield(x);
 const b=cp(s);g.hurtHero(1,'phys');
 const loss=b.combat.shield-c.shield;A.ok(loss>0);
 port.sharedWrite(b,s,shieldLoc,{kind:'consume',amount:loss});
 const q=request(g),before=cp(s),r=mixed(g,'exploit').api.transact(q);
 A.equal(r.receipt.status,'review-required');A.equal(r.receipt.paused,true);A.equal(r.receipt.critical,true);
 A.equal(r.receipt.ended,0);A.deepEqual(c,before.combat);A.deepEqual(s.hero,before.hero);
 A.ok(mixed(reload(s),'exploit').api.transact(q).replayed);
});
test('all pooled contributions of one experimental scope can be removed after native absorption',()=>{
 const x=shieldFixture(),{g,s,c}=x;
 addShield(x,scope);
 const b=cp(s);g.hurtHero(1,'phys');port.sharedWrite(b,s,shieldLoc,{kind:'consume',amount:b.combat.shield-c.shield});
 const r=mixed(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,3);A.equal(c.shield,0);A.deepEqual(c.shieldTr,[]);
});
test('official additive shield after ambiguous historical consumption stays protected',()=>{
 const x=shieldFixture(),{g,s,c}=x;addShield(x);
 const b=cp(s);g.hurtHero(1,'phys');port.sharedWrite(b,s,shieldLoc,{kind:'consume',amount:b.combat.shield-c.shield});
 const extra=addShield(x);A.ok(extra.delta>0);
 const r=mixed(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.paused,true);A.ok(c.shield>=extra.delta);
});
function statusFixture(conditionId='blinded'){
 const x=fixture(),{g,s,c}=x,e=c.en[0];e.cond={poisoned:2,[conditionId]:2};
 const loc={store:'condition',targetId:e.id,conditionId};
 return {...x,e,loc};
}
for(const mode of ['set','max'])test('native overlapping '+mode+' status follows actual write semantics',()=>{
 const x=statusFixture(),{g,s,e,loc}=x;
 const b=cp(s);e.cond.blinded=mode==='set'?4:Math.max(e.cond.blinded,4);
 port.sharedWrite(b,s,loc,{kind:mode,amount:4,scope,requestId:'status'});
 const before=cp(s),q=request(g),r=mixed(g,'exploit').api.transact(q);
 A.equal(r.receipt.ended,2);
 A.equal(g.C().en[0].cond.blinded,mode==='set'?undefined:2);
 A.equal(g.C().en[0].cond.poisoned,2);A.equal(g.C().en[0].hp,before.combat.en[0].hp);
 A.deepEqual(g.H(),before.hero);
});
test('native max refresh retains weaker official source through countdown and reload',()=>{
 const x=statusFixture('slowed'),{s,e,loc}=x;
 let b=cp(s);e.cond.slowed=Math.max(e.cond.slowed,4);
 port.sharedWrite(b,s,loc,{kind:'max',amount:4,scope,requestId:'status'});
 b=cp(s);e.cond.slowed--;port.sharedWrite(b,s,loc,{kind:'tick',amount:1});
 const g=reload(s),r=mixed(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,2);A.equal(g.C().en[0].cond.slowed,1);
});
test('equal-value official overwrite removes prior experimental status provenance',()=>{
 const x=statusFixture(),{g,s,e,loc}=x;
 let b=cp(s);e.cond.blinded=3;port.sharedWrite(b,s,loc,{kind:'set',amount:3,scope,requestId:'status'});
 b=cp(s);port.sharedWrite(b,s,loc,{kind:'set',amount:3});
 A.equal(port.inventory(s,scope).some(r=>r.engineId==='nativeCondition'),false);
 const r=mixed(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,1);A.equal(g.C().en[0].cond.blinded,3);
});
test('invalid shared observation fails before provenance mutation',()=>{
 const x=statusFixture(),{s,e,loc}=x,b=cp(s);e.cond.blinded=4;
 const after=cp(s);
 A.throws(()=>port.sharedWrite(b,s,loc,{kind:'max',amount:3,scope,requestId:'bad'}),/NATIVE_SHARED_WRITE/);
 A.deepEqual(s,after);
});

for(const conditionId of ['blinded','slowed','marked','chilled','cursed','madness'])test('mixed native explicit '+conditionId+' write preserves original SET semantics',()=>{
 const x=statusFixture(conditionId),{g,s,e,loc}=x;g.math.random=()=>0.99;
 e.cond[conditionId]=1;const before=cp(s);
 g.hitEnemy(e,1,'phys',{cond:conditionId,bind:true,src:'Test'});
 A.equal(e.cond[conditionId],g.condDur(true));
 port.sharedWrite(before,s,loc,{kind:'set',amount:g.condDur(true),scope,requestId:'setActual'});
 const hp=e.hp,r=mixed(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,2);A.equal(g.C().en[0].cond[conditionId],undefined);
 A.equal(g.C().en[0].hp,hp);A.equal(g.C().en[0].cond.poisoned,2);
});
test('native elemental MAX and enemyTurn countdown keep independent status contribution',()=>{
 const x=statusFixture('slowed'),{g,s,e,loc}=x;
 const amount=Math.min(5,g.condDur(false)+(g.M().durPlus?.slowed||0));
 A.ok(amount>=2);
 // Existing official source lasts longer than the personal elemental proc.
 e.cond.slowed=amount+2;const before=cp(s);g.math.random=()=>0;
 g.hitEnemy(e,1,'erde',{src:'Test'});
 A.equal(e.cond.slowed,amount+2);
 port.sharedWrite(before,s,loc,{kind:'max',amount,scope,requestId:'maxActual'});
 A.equal(port.inventory(s,scope).some(r=>r.engineId==='nativeCondition'),true);
 e._dec=['slowed'];g.H().hp=10000;g.math.random=()=>0.99;const b=cp(s);g.enemyTurn();
 A.equal(e.cond.slowed,amount+1);
 port.sharedWrite(b,s,loc,{kind:'tick',amount:1});
 const n=reload(s),r=mixed(n,'exploit').api.transact(request(n));
 A.equal(r.receipt.ended,2);A.equal(n.C().en[0].cond.slowed,amount+1);
});
test('native elemental removal of chilled clears all tracked sources without undoing damage',()=>{
 const x=statusFixture('chilled'),{g,s,e,loc}=x;
 let b=cp(s);e.cond.chilled=4;port.sharedWrite(b,s,loc,{kind:'max',amount:4,scope,requestId:'chill'});
 b=cp(s);g.math.random=()=>0.99;g.hitEnemy(e,1,'feuer',{src:'Test'});
 A.equal(e.cond.chilled,undefined);
 port.sharedWrite(b,s,loc,{kind:'clear'});
 const hp=e.hp,r=mixed(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,1);A.equal(g.C().en[0].cond.chilled,undefined);A.equal(g.C().en[0].hp,hp);
});
test('pooled shield attribution bounds protect official points for every small consumption amount',()=>{
 for(let loss=0;loss<=5;loss++){
  const x=fixture(),{s,c}=x;
  c.shield=2;c.shieldTr=['refl_phys'];let before=cp(s);
  c.shield+=3;c.shieldTr=['dornen'];
  port.sharedWrite(before,s,shieldLoc,{kind:'add',scope,requestId:'personal',amount:3,traitsWritten:true});
  if(loss){before=cp(s);c.shield-=loss;port.sharedWrite(before,s,shieldLoc,{kind:'consume',amount:loss});}
  before=cp(s);c.shield+=1;port.sharedWrite(before,s,shieldLoc,{kind:'add',amount:1});
  const old=cp(s),plan=discovery.planRevocation({...scope,confirmed:true,decisionId:'stop',reason:'exploit'},
   {complete:true,epoch:s.spellcraft.revision,saveRevision:s.persist.revision,effects:port.inventory(s,scope)});
  const min=Math.max(0,3-loss),max=Math.min(3,5-loss);
  if(min===max){
   const result=port.project(s,plan);A.equal(result.save.combat.shield,old.combat.shield-min);
   A.deepEqual(result.save.combat.shieldTr,['refl_phys']);
  }else A.throws(()=>port.project(s,plan),/NATIVE_SHARED_ALLOCATION_REVIEW/);
  A.deepEqual(s,old);
 }
});

for(const conditionId of ['bleeding','poisoned','burning'])test('native '+conditionId+' explicit DOT and critical revoke do not reverse damage',()=>{
 const x=statusFixture(conditionId),{g,s,e,loc}=x;g.math.random=()=>0.99;
 e.cond[conditionId]=1;const b=cp(s);
 g.hitEnemy(e,1,'phys',{cond:conditionId,bind:true,src:'DOT Test'});
 port.sharedWrite(b,s,loc,{kind:'set',amount:g.condDur(true),scope,requestId:'dot'});
 e._dec=[conditionId];g.H().hp=10000;
 const before=cp(s);g.enemyTurn();
 A.ok(e.hp<before.combat.en[0].hp);
 port.sharedWrite(before,s,loc,{kind:'tick',amount:1});
 const restored=reload(s),saved=cp(restored.S()),r=mixed(restored,'exploit').api.transact(request(restored));
 A.equal(r.receipt.ended,2);A.equal(restored.C().en[0].cond[conditionId],undefined);
 A.equal(restored.C().en[0].hp,saved.combat.en[0].hp);A.deepEqual(restored.H(),saved.hero);
});
test('native B20 official item poison survives removal of personal MAX contribution',()=>{
 const x=statusFixture('poisoned'),{g,s,e,loc}=x;
 e.rc11B20Poison=2;const b=cp(s);e.cond.poisoned=4;
 port.sharedWrite(b,s,loc,{kind:'max',amount:4,scope,requestId:'personalPoison'});
 const r=mixed(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,2);A.equal(g.C().en[0].cond.poisoned,2);A.equal(g.C().en[0].rc11B20Poison,2);
});
test('B20 coupled to sole personal poison pauses critical review rather than silently erase official stack',()=>{
 const x=statusFixture('poisoned'),{g,s,e,loc}=x;e.cond.poisoned=1;
 let b=cp(s);e.cond.poisoned=4;port.sharedWrite(b,s,loc,{kind:'set',amount:4,scope,requestId:'personalPoison'});
 b=cp(s);e.rc11B20Poison=2;port.sharedWrite(b,s,loc,{kind:'aux'});
 const saved=cp(s),r=mixed(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.status,'review-required');A.equal(r.receipt.paused,true);A.equal(r.receipt.ended,0);
 A.deepEqual(g.C(),saved.combat);
});
test('B20 native tick uses existing rule and unobserved auxiliary mutation is rejected',()=>{
 const x=statusFixture('poisoned'),{g,s,e,loc}=x;e.rc11B20Poison=2;
 let b=cp(s);e.cond.poisoned=4;port.sharedWrite(b,s,loc,{kind:'max',amount:4,scope,requestId:'personalPoison'});
 e._dec=[];g.H().hp=10000;g.math.random=()=>0.99;
 const before=cp(s);g.enemyTurn();
 A.equal(e.rc11B20Poison,1);A.equal(e.cond.poisoned,4);A.ok(e.hp<before.combat.en[0].hp);
 A.throws(()=>port.inventory(s,scope),/NATIVE_DOT_AUX_UNOBSERVED/);
 port.sharedWrite(before,s,loc,{kind:'aux'});
 A.equal(port.inventory(s,scope).length,2);
 const r=mixed(g,'exploit').api.transact(request(g));A.equal(r.receipt.ended,2);A.equal(g.C().en[0].rc11B20Poison,1);
});
test('personal OwnBurn provenance removed without erasing official remaining burn',()=>{
 const x=statusFixture('burning'),{g,s,e,loc}=x;delete e.rc11OwnBurn;
 const b=cp(s);e.cond.burning=4;e.rc11OwnBurn=true;
 port.sharedWrite(b,s,loc,{kind:'max',amount:4,scope,requestId:'ownBurn',burnWrite:true});
 const r=mixed(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,2);A.equal(g.C().en[0].cond.burning,2);A.equal(g.C().en[0].rc11OwnBurn,undefined);
});
test('official same-value OwnBurn refresh survives experimental removal',()=>{
 const x=statusFixture('burning'),{g,s,e,loc}=x;let b=cp(s);
 e.cond.burning=4;e.rc11OwnBurn=true;
 port.sharedWrite(b,s,loc,{kind:'max',amount:4,scope,requestId:'ownBurn',burnWrite:true});
 b=cp(s);port.sharedWrite(b,s,loc,{kind:'max',amount:2,burnWrite:true});
 const r=mixed(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,2);A.equal(g.C().en[0].cond.burning,2);A.equal(g.C().en[0].rc11OwnBurn,true);
});
test('native OwnBurn expiration clears marker without restoring prior damage',()=>{
 const x=statusFixture('burning'),{g,s,e,loc}=x;let b=cp(s);
 e.cond.burning=1;e.rc11OwnBurn=true;
 port.sharedWrite(b,s,loc,{kind:'set',amount:1,scope,requestId:'ownBurn',burnWrite:true});
 b=cp(s);e._dec=['burning'];g.H().hp=10000;g.math.random=()=>0.99;g.enemyTurn();
 A.equal(e.cond.burning,undefined);A.equal(e.rc11OwnBurn,undefined);
 port.sharedWrite(b,s,loc,{kind:'tick',amount:1});
 A.equal(port.inventory(s,scope).some(r=>r.origin==='experimental'&&r.engineId==='nativeCondition'),false);
});
test('native DOT extension follows existing duration, no invented new independent stack',()=>{
 const x=statusFixture('bleeding'),{g,s,e,loc}=x;
 let b=cp(s);e.cond.bleeding=4;port.sharedWrite(b,s,loc,{kind:'max',amount:4,scope,requestId:'bleed'});
 b=cp(s);e.cond.bleeding++;port.sharedWrite(b,s,loc,{kind:'extend',amount:1});
 const r=mixed(g,'exploit').api.transact(request(g));A.equal(r.receipt.ended,2);A.equal(g.C().en[0].cond.bleeding,3);
});

test('B20 native proc expiry permits a later critical review resolution',()=>{
 const x=statusFixture('poisoned'),{g,s,e,loc}=x;
 let b=cp(s);e.cond.poisoned=4;port.sharedWrite(b,s,loc,{kind:'set',amount:4,scope,requestId:'poison'});
 b=cp(s);
 const plan=g.window.VC_RC11.poisonStackPlan({adjacent:true,manual:true,alive:true,poisoned:true},()=>0);
 A.equal(plan.ticks,2);e.rc11B20Poison=plan.ticks;
 port.sharedWrite(b,s,loc,{kind:'aux'});
 const review=mixed(g,'exploit').api.transact(request(g));
 A.equal(review.receipt.paused,true);
 g.H().hp=10000;g.math.random=()=>0.99;
 for(let ticks=1;ticks>=0;ticks--){
  const live=g.C().en[0];live._dec=[];
  b=cp(s);g.enemyTurn();A.equal(live.rc11B20Poison,ticks);
  port.sharedWrite(b,s,loc,{kind:'aux'});
 }
 const hp=g.C().en[0].hp,done=mixed(g,'exploit').api.transact(request(g,'retryReview'));
 A.equal(done.receipt.paused,false);A.equal(done.receipt.ended,2);
 A.equal(g.C().en[0].cond.poisoned,undefined);A.equal(g.C().en[0].hp,hp);
});
test('native A15 burn bonus no longer fires on official burn after personal OwnBurn removal',()=>{
 const x=statusFixture('burning'),{g,s,e,loc}=x;
 s.inv.rows=12;s.inv.items=[];const it=g.makeItem('IX-A15',4);s.inv.items.push(it);
 g.autoPlace(it);A.ok(it.placed);A.ok(g.window.VC_RC11.activeArmor(s.inv.items,'A15'));
 let b=cp(s);e.cond.burning=4;e.rc11OwnBurn=true;
 port.sharedWrite(b,s,loc,{kind:'max',amount:4,scope,requestId:'ownBurn',burnWrite:true});
 const ctrl=reload(s);ctrl.H().hp=10000;ctrl.math.random=()=>0.99;ctrl.C().en[0]._dec=[];ctrl.enemyTurn();
 A.equal(ctrl.C().rc11A15,true);
 const result=mixed(g,'exploit').api.transact(request(g));A.equal(result.receipt.ended,2);
 A.equal(g.C().en[0].cond.burning,2);A.equal(g.C().en[0].rc11OwnBurn,undefined);
 g.H().hp=10000;g.math.random=()=>0.99;g.C().en[0]._dec=[];g.enemyTurn();
 A.ok(!g.C().rc11A15);A.ok(g.C().en[0].cond.burning>0);
});

function loc(e,conditionId){return {store:'condition',targetId:e.id,conditionId};}
function step(e,conditionId,kind,amount,scopeArg=null,requestId='coupled'){
 return {location:loc(e,conditionId),operation:{kind,amount,scope:scopeArg,requestId},value:{amount:e.cond[conditionId]??0}};
}
for(const [el,result] of [['blitz','stunned'],['frost','frozen']])test('native '+el+' consumes wet and binds '+result+' atomically',()=>{
 const x=statusFixture('wet'),{g,s,e}=x;
 let b=cp(s);e.cond.wet=4;port.sharedWrite(b,s,loc(e,'wet'),{kind:'set',amount:4,scope,requestId:'wet'});
 b=cp(s);g.math.random=()=>el==='frost'?0:0.99;g.hitEnemy(e,1,el,{src:'Coupled'});
 A.equal(e.cond.wet,undefined);A.equal(e.cond[result],1);
 const hp=e.hp;
 port.observeConditionBatch(b,s,[step(e,'wet','clear'),step(e,result,'set',1,scope)]);
 A.equal(port.inventory(s,scope).filter(r=>r.engineId==='nativeCondition').length,1);
 const n=reload(s),r=mixed(n,'exploit').api.transact(request(n));
 A.equal(r.receipt.ended,2);A.equal(n.C().en[0].cond[result],undefined);A.equal(n.C().en[0].cond.wet,undefined);A.equal(n.C().en[0].hp,hp);
});
test('native double control expiry consumes both rows and preserves already applied turn skip',()=>{
 const x=fixture(),{g,s,c}=x,e=c.en[0];let b=cp(s);
 e.cond.stunned=1;e.cond.frozen=1;e.charging=1;
 port.observeConditionBatch(b,s,[step(e,'stunned','set',1,scope),step(e,'frozen','set',1,scope)]);
 b=cp(s);g.H().hp=10000;g.math.random=()=>0.99;g.enemyTurn();
 A.equal(e.cond.stunned,undefined);A.equal(e.cond.frozen,undefined);A.equal(e.cprot,1);A.equal(e.charging,0);
 port.observeConditionBatch(b,s,[step(e,'stunned','clear'),step(e,'frozen','clear')]);
 A.equal(port.inventory(s,scope).length,1);
 const r=mixed(g,'exploit').api.transact(request(g));A.equal(r.receipt.ended,1);
 A.equal(g.C().en[0].cprot,1);A.equal(g.C().en[0].charging,0);
});
test('incomplete coupled batch cannot remove the wet origin while leaving an unvalidated tracked state',()=>{
 const x=fixture(),{s,c}=x,e=c.en[0];let b=cp(s);e.cond.wet=2;e.cond.stunned=1;
 port.observeConditionBatch(b,s,[step(e,'wet','set',2,scope),step(e,'stunned','set',1,scope)]);
 b=cp(s);delete e.cond.wet;delete e.cond.stunned;const after=cp(s);
 A.throws(()=>port.observeConditionBatch(b,s,[step(e,'wet','clear')]),/NATIVE_SHARED_CONDITION/);
 A.deepEqual(s,after);
});
test('native disease has no combat countdown and follows existing D04 review',()=>{
 const x=fixture(),{g,s,c}=x,e=c.en[0],b=cp(s);e.cond.diseased=2;
 port.sharedWrite(b,s,loc(e,'diseased'),{kind:'set',amount:2,scope,requestId:'disease'});
 A.equal(port.inventory(s,scope).find(r=>r.engineId==='nativeCondition').bounded,false);
 const r=mixed(g,'balance').api.transact(request(g));A.equal(r.receipt.paused,true);
 const done=mixed(g,'exploit').api.transact(request(g,'criticalDisease'));A.equal(done.receipt.ended,2);
 A.equal(g.C().en[0].cond.diseased,undefined);
});
test('native fear preserves official oath marker and refuses destructive dependency removal',()=>{
 const x=fixture(),{g,s,c}=x,e=c.en[0],b=cp(s);e.cond.feared=3;
 port.sharedWrite(b,s,loc(e,'feared'),{kind:'set',amount:3,scope,requestId:'fear'});
 e.rc11OathFear=1;
 const r=mixed(g,'exploit').api.transact(request(g));A.equal(r.receipt.paused,true);A.equal(e.rc11OathFear,1);
 A.equal(e.cond.feared,3);
});

function ritualFixture(effectId){
 const x=fixture(),{s}=x;
 const t=require('../valcrest_spellcraft_work/treatment_engine'),c=catalog;
 const actor=()=>({mana:100,herbs:8,living:true,learnedFusions:[],progress:{coreMastery:{'004':5,heiligeslicht:5,natur_heilung:5},fusionMastery:{},characterLevel:20},harmony:50});
 const w={mode:'world',revision:0,minute:100,actors:{hero:actor(),other:actor()},conditions:{wound:{id:'wound',targetId:'hero',kind:'injury',original:4,remaining:4}},curses:{hex:{id:'hex',targetId:'sword',active:true,known:true,removable:true,protected:false,quest:false,boss:false,kind:'item',strength:2}},rituals:{},receipts:{},cooldowns:{},events:[]};
 const entry=c.spellSnapshot().entries.find(e=>e.id===effectId);
 const binding={actorId:'hero',effectId,rank:2,mastery:2,catalogRevision:c.revision,profile:entry.draft.profile,discoveryId:scope.discoveryId,profileId:scope.profileId,discoveryRevision:scope.discoveryRevision};
 const action={actorId:'hero',effectId,rank:2,requestId:'ritual',revision:0,authorized:true,inputs:{instanceId:effectId===t.HEAL?'wound':'hex',hostCheck:{authorized:true,touch:true,accessible:true,concentration:true,diagnosed:true}}};
 const result=require('./specialist').stagePersonalLifecycle(w,binding,action);
 s.spellcraft.treatmentWorld=cp(result.state);
 return x;
}
function worldCovered(g,reason){
 return connect(g,reason,{readCoverage:(s,b)=>({verified:true,complete:true,nativeSharedOnly:true,nativeTreatmentWorld:true,binding:b})});
}
for(const effectId of ['pair:004:heiligeslicht','pair:heiligeslicht:natur_heilung'])for(const reason of ['balance','exploit'])test('same-save ritual '+effectId+' '+reason+' via original treatment engine and native tx',()=>{
 const x=ritualFixture(effectId);x.s.combat=null;
 const g=reload(x.s),s=g.S(),before=cp(s),q=request(g),a=worldCovered(g,reason);
 A.throws(()=>mixed(g,reason).api.transact(q),/NATIVE_WORLD_COVERAGE_REQUIRED/);
 A.deepEqual(s,before);
 const result=a.api.transact(q),w=s.spellcraft.treatmentWorld,b=before.spellcraft.treatmentWorld;
 A.equal(w.rituals.ritual.state,reason==='exploit'?'interrupted':'running');
 A.equal(result.receipt.ended,reason==='exploit'?1:0);
 A.deepEqual(w.actors,b.actors);A.deepEqual(w.conditions,b.conditions);A.deepEqual(w.curses,b.curses);A.deepEqual(w.cooldowns,b.cooldowns);
 A.deepEqual(s.hero,before.hero);A.equal(s.persist.revision,before.persist.revision+1);
 A.equal(w.revision,b.revision+(reason==='exploit'?1:0));
 A.ok(worldCovered(reload(s),reason).api.transact(q).replayed);
});
test('native combat and running ritual cleanup share one ledger transaction and preserve foreign ritual',()=>{
 const x=ritualFixture('pair:004:heiligeslicht'),w=x.s.spellcraft.treatmentWorld;
 const foreign=cp(w.rituals.ritual);foreign.id='foreign';foreign.actorId='other';delete foreign.originKey;
 w.rituals.foreign=foreign;
 const g=reload(x.s),q=request(g),before=cp(g.S()),r=worldCovered(g,'exploit').api.transact(q);
 A.equal(r.receipt.ended,2);A.equal(g.S().persist.revision,before.persist.revision+1);
 A.equal(g.S().spellcraft.treatmentWorld.rituals.ritual.state,'interrupted');
 A.deepEqual(g.S().spellcraft.treatmentWorld.rituals.foreign,foreign);
 A.equal(port.inventory(g.S(),scope).length,0);
});
test('native malformed world snapshot cannot be read as no effects',()=>{
 const x=fixture();x.s.spellcraft.treatmentWorld={rituals:{}};
 const b=cp(x.s);A.throws(()=>worldCovered(x.g,'exploit').api.transact(request(x.g)),/INVALID_WORLD/);A.deepEqual(x.s,b);
});

function slotsCovered(g,reason){
 return connect(g,reason,{readCoverage:(s,b)=>({verified:true,complete:true,nativeSharedOnly:true,nativeReplacementSlots:true,binding:b})});
}
for(const [core,field] of [['schwebefeld','levR'],['umlenkfeld','deflR'],['giftklinge','coat']])test('native '+core+' replacement slot critical revoke after actual cast',()=>{
 const x=fixture(),{g,s,c}=x;
 if(!g.H().cores.includes(core))g.H().cores.push(core);g.teachSpell(core);
 const sp=s.spells.find(x=>x.core===core);sp.runes=[];sp.traits=[];g.H().mana=100;
 const b=cp(s);A.ok(g.payCost(g.spellStats(sp),sp));g.cast(sp,0);
 port.observeNativeSlot(b,s,field,{kind:'set',scope,requestId:'slotCast'});
 const before=cp(s),q=request(g);
 A.throws(()=>mixed(g,'exploit').api.transact(q),/NATIVE_SLOT_COVERAGE_REQUIRED/);
 const n=reload(s),r=slotsCovered(n,'exploit').api.transact(q);
 A.equal(r.receipt.ended,2);A.equal(n.C()[field],field==='coat'?null:0);
 A.deepEqual(n.S().hero,before.hero);A.deepEqual(n.C().en,before.combat.en);A.equal(n.C().range,before.combat.range);
 A.ok(slotsCovered(reload(n.S()),'exploit').api.transact(q).replayed);
});
for(const [field,val] of [['buff',{dmg:4,ac:-2,r:3}],['counter',2],['halve',2]])test('native '+field+' replacement countdown and official overwrite',()=>{
 const x=fixture(),{g,s,c}=x;let b=cp(s);c[field]=cp(val);
 port.observeNativeSlot(b,s,field,{kind:'set',scope,requestId:'nativeSlot'});
 b=cp(s);g.H().hp=10000;g.math.random=()=>0.99;g.heroTurnStart();
 port.observeNativeSlot(b,s,field,{kind:'consume',amount:1});
 b=cp(s);c[field]=cp(val);port.observeNativeSlot(b,s,field,{kind:'set'});
 const r=slotsCovered(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,1);A.deepEqual(c[field],val);
});
test('native buff withdrawal does not resurrect overwritten previous buff',()=>{
 const x=fixture(),{g,s,c}=x;c.buff={dmg:1,ac:1,r:2};
 const b=cp(s);c.buff={dmg:4,ac:-2,r:3};
 port.observeNativeSlot(b,s,'buff',{kind:'set',scope,requestId:'buff'});
 const r=slotsCovered(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,2);A.equal(c.buff,null);
});

test('native illusion pool preserves exact official images and refuses ambiguous consumption',()=>{
 const x=fixture(),{g,s,c}=x;c.decoy=2;let b=cp(s);c.decoy+=3;
 port.observeDecoys(b,s,{kind:'add',amount:3,scope,requestId:'illusion'});
 const clean=reload(s),r=slotsCovered(clean,'exploit').api.transact(request(clean));
 A.equal(r.receipt.ended,2);A.equal(clean.C().decoy,2);
 b=cp(s);c.decoy--;port.observeDecoys(b,s,{kind:'consume',amount:1});
 const review=slotsCovered(g,'exploit').api.transact(request(g));
 A.equal(review.receipt.paused,true);A.equal(c.decoy,4);
 b=cp(s);c.decoy=0;port.observeDecoys(b,s,{kind:'clear'});
 const done=slotsCovered(g,'exploit').api.transact(request(g,'retryIllusion'));
 A.equal(done.receipt.ended,1);A.equal(done.receipt.paused,false);
});
function heroCovered(g,reason){
 return connect(g,reason,{readCoverage:(s,b)=>({verified:true,complete:true,nativeSharedOnly:true,nativeHeroConditions:true,binding:b})});
}
for(const field of ['poisoned','burning','bleeding'])test('native hero '+field+' SET, countdown and critical revoke via same save',()=>{
 const x=fixture(),{g,s}=x;g.H().hp=10000;g.math.random=()=>0.99;g.H().hc[field]=1;
 const b=cp(s);A.equal(g.heroCond(field,4),true);
 port.observeHeroCondition(b,s,field,{kind:'set',amount:4,scope,requestId:'heroDot'});
 const before=cp(s);g.heroTurnStart();
 A.equal(g.H().hc[field],3);A.ok(g.H().hp<before.hero.hp);
 port.observeHeroCondition(before,s,field,{kind:'tick',amount:1});
 const n=reload(s),saved=cp(n.S()),q=request(n);
 A.throws(()=>mixed(n,'exploit').api.transact(q),/NATIVE_HERO_COVERAGE_REQUIRED/);
 const r=heroCovered(n,'exploit').api.transact(q);
 A.equal(r.receipt.ended,2);A.equal(n.H().hc[field],undefined);A.equal(n.H().hp,saved.hero.hp);
 A.deepEqual(n.H(),{...saved.hero,hc:Object.fromEntries(Object.entries(saved.hero.hc).filter(([k])=>k!==field))});
 A.ok(heroCovered(reload(n.S()),'exploit').api.transact(q).replayed);
});
test('native hero cleanse expires personal source and preserves later official SET',()=>{
 const x=fixture(),{g,s}=x;g.math.random=()=>0.99;let b=cp(s);
 A.equal(g.heroCond('poisoned',3),true);port.observeHeroCondition(b,s,'poisoned',{kind:'set',amount:3,scope,requestId:'heroDot'});
 b=cp(s);A.equal(g.heroCleanse('poisoned'),true);port.observeHeroCondition(b,s,'poisoned',{kind:'clear'});
 b=cp(s);A.equal(g.heroCond('poisoned',2),true);port.observeHeroCondition(b,s,'poisoned',{kind:'set',amount:2});
 const r=heroCovered(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,1);A.equal(g.H().hc.poisoned,2);
});
test('native hero hc persists out of combat without fabricated turn expiry',()=>{
 const x=fixture(),{g,s}=x;s.combat=null;g.H().hc.poisoned=0;const b=cp(s);
 g.H().hc.poisoned=4;port.observeHeroCondition(b,s,'poisoned',{kind:'set',amount:4,scope,requestId:'worldDot'});
 const n=reload(s);A.equal(port.inventory(n.S(),scope)[0].bounded,false);
 const r=heroCovered(n,'balance').api.transact(request(n));A.equal(r.receipt.paused,true);
 const done=heroCovered(n,'exploit').api.transact(request(n,'urgent'));
 A.equal(done.receipt.ended,1);A.equal(n.H().hc.poisoned,undefined);
});

test('native inventory keeps absent combat slots and legacy saves readable without synthetic illusion fields',()=>{
 const x=fixture();x.s.combat=null;delete x.s.suspendedCombat;
 A.deepEqual(port.inventory(x.s,scope),[]);
 A.equal(port.inventory(reload(x.s).S(),scope).length,0);
});

test('native echo creates inherited persistent child after routine revocation, then critical cleanup removes it',()=>{
 const x=deferredFixture('wirbel',['echo']),{g,s,c}=x;
 const q=request(g),a=covered(g,'balance');a.api.transact(q);
 const parent=c.queue[0],parentId=parent.spellcraftOrigin.instanceId,b=cp(s);
 c.queue.shift();g.U().qSnap=parent.snap;try{g.cast(parent.sp,0,parent.mult,true)}finally{g.U().qSnap=null;}
 const added=port.observeDeferredContinuation(b,s,parentId);
 A.equal(added.length,1);A.equal(added[0].store,'persist');
 A.equal(c.queue.length,0);A.equal(port.inventory(s,scope).length,3);
 const r=covered(g,'exploit').api.transact(request(g,'urgent'));
 A.equal(r.receipt.ended,3);A.equal(c.persist.length,1);
});
test('native persistent tick inherits its status origin after ordinary revocation, preserving damage',()=>{
 const x=fixture(),{g,s,c}=x,e=c.en[0];g.math.random=()=>0.99;
 if(!g.H().cores.includes('trugbild'))g.H().cores.push('trugbild');g.teachSpell('trugbild');
 const sp=s.spells.find(x=>x.core==='trugbild');sp.form='wirbel';sp.runes=[];sp.traits=[];g.H().mana=100;
 const initial=cp(s);A.ok(g.payCost(g.spellStats(sp),sp));g.cast(sp,0);
 const [tag]=port.bindCastAppended(initial,s,scope,'persistentCast');
 // Existing status from the initial cast is treated as an official baseline in this fixture.
 e.cond.blinded=1;covered(g,'balance').api.transact(request(g));
 const b=cp(s),row=c.persist.find(r=>r.spellcraftOrigin?.instanceId===tag.instanceId);
 g.tickPersist(row);A.ok(e.cond.blinded>1);A.ok(e.hp<b.combat.en[0].hp);
 port.observeDeferredContinuation(b,s,tag.instanceId,[{location:loc(e,'blinded'),operation:{kind:'set',amount:e.cond.blinded},value:{amount:e.cond.blinded},inherited:true}]);
 const r=mixed(g,'exploit').api.transact(request(g,'urgent'));
 A.equal(r.receipt.ended,3);A.equal(g.C().en[0].cond.blinded,undefined);A.equal(g.C().en[0].hp,e.hp);
});
test('deferred continuation rejects missing progress or critical/paused access',()=>{
 const x=deferredFixture('wirbel',['echo']),{g,s,c}=x,id=c.queue[0].spellcraftOrigin.instanceId;
 const b=cp(s);
 A.throws(()=>port.observeDeferredContinuation(b,s,id),/NATIVE_CONTINUATION_PROGRESS/);
 A.deepEqual(s,b);
 s.spellcraft.experimental.trial.revocation={critical:true,paused:true};
 const before=cp(s);c.queue.shift();const after=cp(s);
 A.throws(()=>port.observeDeferredContinuation(before,s,id),/PERSONAL_ACCESS_REVOKED/);A.deepEqual(s,after);
});

test('native Hast revokes only pending extra action, never resets once-per-fight usage',()=>{
 const x=fixture(),{g,s,c}=x,core='hast';
 if(!g.H().cores.includes(core))g.H().cores.push(core);g.teachSpell(core);
 const sp=s.spells.find(x=>x.core===core);sp.runes=[];sp.traits=[];g.H().mana=100;
 const b=cp(s);A.ok(g.payCost(g.spellStats(sp),sp));g.cast(sp,0);
 A.equal(c.haste,1);A.equal(c.hasteUsed,1);
 port.observeNativeSlot(b,s,'haste',{kind:'set',scope,requestId:'haste'});
 const before=cp(s),r=slotsCovered(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,2);A.equal(c.haste,0);A.equal(c.hasteUsed,1);
 A.deepEqual(s.hero,before.hero);
 g.cast(sp,0);A.equal(c.haste,0);A.equal(c.hasteUsed,1);
});

function arenaFixture(){
 const x=fixture(),{g,c}=x;
 const E=g.window.ValcrestEnvironment;
 const tiles=Array.from({length:25},(_,i)=>({x:i%5,y:Math.floor(i/5)}));
 const a={tiles,objects:[E.instantiate('hay',2,2,'hay')],zones:[],terrain:{},round:0,weather:{exposed:false}};
 a.terrain=E.terrain(a.objects);c.g.combat2=a;c.g.t=cp(a.terrain);c.g.h=[0,0];
 for(const e of c.en){e.x=4;e.y=4;}
 return x;
}
function arenaCovered(g,reason){
 return connect(g,reason,{readCoverage:(s,b)=>({verified:true,complete:true,nativeSharedOnly:true,nativeArenaEffects:true,binding:b})});
}
test('native environmental wet MAX and countdown preserve official zone duration',()=>{
 const x=arenaFixture(),{g,s,c}=x,l={kind:'zone',type:'wet',x:1,y:1};let b=cp(s);
 g.gCombat2Reaction('wasser',[{x:1,y:1}]);
 port.observeArenaEffect(b,s,l,{kind:'max',amount:2});
 b=cp(s);g.gCombat2Tick();A.equal(c.g.combat2.zones[0].duration,1);
 b=cp(s);g.gCombat2Reaction('wasser',[{x:1,y:1}]);
 port.observeArenaEffect(b,s,l,{kind:'max',amount:2,scope,requestId:'wet'});
 const n=reload(s),q=request(n);
 A.throws(()=>mixed(n,'exploit').api.transact(q),/NATIVE_ARENA_COVERAGE_REQUIRED/);
 const r=arenaCovered(n,'exploit').api.transact(q);
 A.equal(r.receipt.ended,2);A.equal(n.C().g.combat2.zones[0].duration,1);
});
test('native temporary earth wall removal recomputes original terrain without destroying scenery',()=>{
 const x=arenaFixture(),{g,s,c}=x,b=cp(s);
 g.gCombat2Reaction('erde',[{x:1,y:1}]);
 const o=c.g.combat2.objects.find(o=>o.temporary);A.ok(o);A.equal(c.g.t['1,1'],'deckung');
 const l={kind:'object',id:o.instanceId};port.observeArenaEffect(b,s,l,{kind:'create',amount:o.duration,scope,requestId:'wall'});
 const old=cp(s),r=arenaCovered(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,2);A.equal(c.g.combat2.objects.some(o=>o.temporary),false);A.equal(c.g.t['1,1'],undefined);
 A.deepEqual(c.g.combat2.objects,old.combat.g.combat2.objects.filter(o=>!o.temporary));
 A.deepEqual(s.hero,old.hero);
});
test('native burning scenery blocks destructive zone-only cleanup',()=>{
 const x=arenaFixture(),{g,s,c}=x,b=cp(s);
 g.gCombat2Reaction('feuer',[{x:2,y:2}]);A.equal(c.g.combat2.objects[0].state,'burning');
 port.observeArenaEffect(b,s,{kind:'zone',type:'fire',x:2,y:2},{kind:'max',amount:3,scope,requestId:'fire'});
 const saved=cp(s),r=arenaCovered(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.paused,true);A.deepEqual(c.g,saved.combat.g);A.equal(r.receipt.ended,0);
});

function stormFixture(){
 const x=arenaFixture(),a=x.c.g.combat2;
 a.seed=0;a.weather={exposed:true,weather:'sturm'};
 return x;
}
function weatherStep(x,kind){
 const {g,c}=x,b=cp(x.s),W=g.window.ValcrestCombatWeather;
 c.g.combat2=W[kind](c.g.combat2,c.g.combat2.weather);
 port.observeArenaWeather(b,x.s,kind);
}
test('native storm drift merges personal smoke with blocked official smoke and retains official duration',()=>{
 const x=stormFixture(),{s,c,g}=x,a=c.g.combat2;
 a.tiles.find(t=>t.x===3&&t.y===1).blocked=true;
 a.zones=[{x:2,y:1,type:'smoke',duration:1}];
 const b=cp(s);a.zones.push({x:1,y:1,type:'smoke',duration:3});
 const old=port.observeArenaEffect(b,s,{kind:'zone',type:'smoke',x:1,y:1},{kind:'max',amount:3,scope,requestId:'smoke'});
 weatherStep(x,'drift');
 A.deepEqual(c.g.combat2.zones,[{x:2,y:1,type:'smoke',duration:3}]);
 const moved=port.inventory(s,scope).find(r=>r.engineId==='nativeArenaEffect');
 A.ok(moved);A.notEqual(moved.instanceId,old.instanceId);
 const check=cp(s);weatherStep(x,'drift');A.deepEqual(s,check);
 const n=reload(s),r=arenaCovered(n,'exploit').api.transact(request(n));
 A.equal(r.receipt.ended,2);A.deepEqual(n.C().g.combat2.zones,[{x:2,y:1,type:'smoke',duration:1}]);
});
test('native weather snow refresh adds official ice contribution even if duration unchanged',()=>{
 const x=arenaFixture(),{s,c,g}=x,a=c.g.combat2,E=g.window.ValcrestEnvironment;
 a.objects.push(E.instantiate('water',1,1,'pool'));a.weather={exposed:true,weather:'schnee'};
 const b=cp(s);a.zones.push({x:1,y:1,type:'ice',duration:2});
 port.observeArenaEffect(b,s,{kind:'zone',type:'ice',x:1,y:1},{kind:'max',amount:2,scope,requestId:'ice'});
 weatherStep(x,'apply');A.equal(c.g.combat2.objects.find(o=>o.instanceId==='pool').state,'frozen');
 const r=arenaCovered(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,2);A.deepEqual(c.g.combat2.zones,[{x:1,y:1,type:'ice',duration:2}]);
});
test('native rain extinguishes tracked fire and preserves actual physical change',()=>{
 const x=arenaFixture(),{s,c,g}=x,a=c.g.combat2;a.weather={exposed:true,weather:'regen'};
 const b=cp(s);g.gCombat2Reaction('feuer',[{x:2,y:2}]);
 port.observeArenaEffect(b,s,{kind:'zone',type:'fire',x:2,y:2},{kind:'max',amount:3,scope,requestId:'fire'});
 weatherStep(x,'apply');A.equal(c.g.combat2.objects[0].state,'wet');
 A.equal(c.g.combat2.zones.some(z=>z.type==='fire'),false);
 const r=arenaCovered(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,1);A.equal(c.g.combat2.objects[0].state,'wet');
});
test('native weather observer rejects different arena result atomically',()=>{
 const x=stormFixture(),{s,c,g}=x,b=cp(s);c.g.combat2.zones.push({x:1,y:1,type:'smoke',duration:3});
 port.observeArenaEffect(b,s,{kind:'zone',type:'smoke',x:1,y:1},{kind:'max',amount:3,scope,requestId:'smoke'});
 const before=cp(s);c.g.combat2=g.window.ValcrestCombatWeather.drift(c.g.combat2,c.g.combat2.weather);
 c.g.combat2.zones[0].duration++;
 const after=cp(s);A.throws(()=>port.observeArenaWeather(before,s,'drift'),/NATIVE_WEATHER_RESULT/);A.deepEqual(s,after);
});

function healthCovered(g,reason){
 return connect(g,reason,{readCoverage:(s,b)=>({verified:true,complete:true,nativeSharedOnly:true,nativeWorldHealth:true,binding:b})});
}
function diseaseAdd(x,personal=false,requestId='ill'){
 const {g,s}=x,b=cp(s),h=g.H();
 if(!h.disease)h.disCase=(h.disCase||0)+1;
 h.disease=Math.min(5,(h.disease||0)+1);
 return port.observeWorldHealth(b,s,{kind:'disease-add',scope:personal?scope:null,requestId,ongoing:personal});
}
test('native disease contributions retain official stacks, case and hospital guards at cap',()=>{
 const x=fixture(),{s,g}=x;s.combat=null;g.H().disease=0;
 diseaseAdd(x);diseaseAdd(x,true);diseaseAdd(x);diseaseAdd(x);diseaseAdd(x);
 A.equal(g.H().disease,5);
 A.equal(diseaseAdd(x,true,'capped'),null);
 g.H().disFree=g.H().disCase;s.flags.disDay=s.day;
 const n=reload(s),saved=cp(n.S()),q=request(n);
 A.throws(()=>mixed(n,'exploit').api.transact(q),/NATIVE_WORLD_HEALTH_COVERAGE_REQUIRED/);
 const r=healthCovered(n,'exploit').api.transact(q);
 A.equal(r.receipt.ended,1);A.equal(n.H().disease,4);
 A.equal(n.H().disCase,saved.hero.disCase);A.equal(n.H().disFree,saved.hero.disFree);A.deepEqual(n.S().flags,saved.flags);
 A.deepEqual(n.H(),{...saved.hero,disease:4});A.ok(healthCovered(reload(n.S()),'exploit').api.transact(q).replayed);
});
test('native disease actual full cure expires provenance without restoring fees or prior case',()=>{
 const x=fixture(),{s,g}=x;s.combat=null;g.H().disease=0;
 diseaseAdd(x,true);const b=cp(s);g.H().disease=0;g.H().cu-=10;
 port.observeWorldHealth(b,s,{kind:'disease-clear'});
 const r=healthCovered(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,0);A.equal(g.H().cu,b.hero.cu-10);A.equal(g.H().disease,0);A.equal(g.H().disCase,b.hero.disCase);
});
test('native illness consequences cannot be reclassified as refundable personal effects',()=>{
 const x=fixture(),{s,g}=x;s.combat=null;g.H().disease=0;const b=cp(s);
 g.H().disease=1;g.H().disCase=(g.H().disCase||0)+1;const after=cp(s);
 A.throws(()=>port.observeWorldHealth(b,s,{kind:'disease-add',scope,requestId:'bloodTax'}),/NATIVE_WORLD_HEALTH_CONSEQUENCE/);A.deepEqual(s,after);
 port.observeWorldHealth(b,s,{kind:'disease-add'});
 A.equal(port.inventory(s,scope).length,0);
});
test('native injuries use original maybeInjure and injTick; remove only attributed ongoing row',()=>{
 const x=fixture(),{g,s}=x;s.combat=null;g.U().sim=false;g.H().inj=[];g.math.random=()=>0;
 let b=cp(s);g.maybeInjure(1);port.observeWorldHealth(b,s,{kind:'injury-add'});
 b=cp(s);g.maybeInjure(1);port.observeWorldHealth(b,s,{kind:'injury-add',scope,requestId:'injury',ongoing:true});
 A.equal(g.H().inj.length,2);
 const official=g.H().inj[0].k,personal=g.H().inj[1].k;A.notEqual(official,personal);
 g.U().sim=true;g.math.random=()=>0;
 b=cp(s);g.injTick();A.equal(g.H().inj[0].d,b.hero.inj[0].d-1);
 port.observeWorldHealth(b,s,{kind:'injury-tick',days:1});
 const n=reload(s),old=cp(n.S()),r=healthCovered(n,'exploit').api.transact(request(n));
 A.equal(r.receipt.ended,1);A.deepEqual(n.H().inj,old.hero.inj.filter(i=>i.k===official));
 A.deepEqual(n.H().scars,old.hero.scars);A.equal(n.H().hp,old.hero.hp);
});
test('native injury cure and later same-kind injury never resurrect old provenance',()=>{
 const x=fixture(),{g,s}=x;s.combat=null;g.H().inj=[];g.U().sim=false;g.math.random=()=>0;
 let b=cp(s);g.maybeInjure(1);port.observeWorldHealth(b,s,{kind:'injury-add',scope,requestId:'injury',ongoing:true});
 const k=g.H().inj[0].k;b=cp(s);g.H().inj=[];g.H().cu-=200;port.observeWorldHealth(b,s,{kind:'injury-clear'});
 b=cp(s);g.maybeInjure(1);A.equal(g.H().inj[0].k,k);port.observeWorldHealth(b,s,{kind:'injury-add'});
 const saved=cp(s),r=healthCovered(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,0);A.deepEqual(g.H(),saved.hero);
});

function elementTick(x){
 const {g,c}=x,b=cp(x.s);const B=g.window.ValcrestReactionBridge;
 c.g.combat2=B.tick(c.g.combat2).arena;c.g.t=cp(c.g.combat2.terrain);
 return port.observeArenaTick(b,x.s);
}
test('native tick projects multiple independent zone and wall countdowns atomically',()=>{
 const x=arenaFixture(),{s,c,g}=x;let b=cp(s);
 g.gCombat2Reaction('wasser',[{x:1,y:1}]);port.observeArenaEffect(b,s,{kind:'zone',type:'wet',x:1,y:1},{kind:'max',amount:2,scope,requestId:'wet'});
 b=cp(s);g.gCombat2Reaction('erde',[{x:3,y:1}]);
 const wall=c.g.combat2.objects.find(o=>o.temporary);
 port.observeArenaEffect(b,s,{kind:'object',id:wall.instanceId},{kind:'create',amount:3,scope,requestId:'wall'});
 const t=elementTick(x);A.equal(t.tracked,2);A.equal(t.review,0);
 A.equal(c.g.combat2.zones[0].duration,1);
 A.equal(c.g.combat2.objects.find(o=>o.temporary).duration,2);
 const r=arenaCovered(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,3);A.equal(c.g.combat2.zones.length,0);A.equal(c.g.combat2.objects.some(o=>o.temporary),false);
});
test('native physical spread retains dependency guard after original fire zone expires',()=>{
 const x=arenaFixture(),{g,s,c}=x,E=g.window.ValcrestEnvironment;
 c.g.combat2.objects.push(E.instantiate('crate',3,2,'crate'));
 let b=cp(s);g.gCombat2Reaction('feuer',[{x:2,y:2}]);
 port.observeArenaEffect(b,s,{kind:'zone',type:'fire',x:2,y:2},{kind:'max',amount:3,scope,requestId:'fire'});
 const tick=elementTick(x);A.ok(tick.events.some(e=>e.type==='spread'));A.ok(tick.review>0);
 A.ok(c.g.combat2.objects.find(o=>o.instanceId==='crate').state==='burning');
 const q=request(g),before=cp(s),r=arenaCovered(g,'exploit').api.transact(q);
 A.equal(r.receipt.paused,true);A.equal(r.receipt.ended,0);A.deepEqual(c.g,before.combat.g);
 A.ok(arenaCovered(reload(s),'exploit').api.transact(q).replayed);
 // Native rain removes the fires. Existing smoke may persist and must
 // finish naturally before a new critical request can be confirmed.
 c.g.combat2.weather={exposed:true,weather:'regen'};weatherStep(x,'apply');
 for(let i=0;i<5;i++)elementTick(x);
 A.equal(port.inventory(s,scope).some(r=>r.engineId==='nativeArenaGuard'),false);
 const done=arenaCovered(g,'exploit').api.transact(request(g,'retryFire'));
 A.equal(done.receipt.paused,false);A.equal(done.receipt.ended,1);
 A.equal(c.g.combat2.objects.find(o=>o.instanceId==='crate').state,'wet');
});
test('native heat thaw dependency survives the ice zone itself without reversing physical change',()=>{
 const x=arenaFixture(),{s,c,g}=x,a=c.g.combat2;a.weather={exposed:true,weather:'hitze'};
 const b=cp(s);a.zones.push({x:1,y:1,type:'ice',duration:2});
 port.observeArenaEffect(b,s,{kind:'zone',type:'ice',x:1,y:1},{kind:'max',amount:2,scope,requestId:'ice'});
 const t=elementTick(x);A.equal(t.review,1);A.ok(c.g.combat2.zones.some(z=>z.type==='wet'));
 const q=request(g),r=arenaCovered(g,'exploit').api.transact(q);A.equal(r.receipt.paused,true);
 for(let i=0;i<4;i++)elementTick(x);
 A.equal(port.inventory(s,scope).some(r=>r.engineId==='nativeArenaGuard'),false);
 A.equal(arenaCovered(g,'exploit').api.transact(request(g,'retryThaw')).receipt.paused,false);
});
test('native tick mismatch cannot discard tracked provenance',()=>{
 const x=arenaFixture(),{g,s,c}=x,b=cp(s);
 g.gCombat2Reaction('wasser',[{x:1,y:1}]);port.observeArenaEffect(b,s,{kind:'zone',type:'wet',x:1,y:1},{kind:'max',amount:2,scope,requestId:'wet'});
 const before=cp(s);c.g.combat2=g.window.ValcrestReactionBridge.tick(c.g.combat2).arena;
 c.g.combat2.zones[0].duration++;
 const after=cp(s);A.throws(()=>port.observeArenaTick(before,s),/NATIVE_ARENA_TICK_RESULT/);A.deepEqual(s,after);
});

test('actual native gCombat2Tick composes storm drift and countdown in one atomic observer',()=>{
 const x=stormFixture(),{s,c,g}=x,a=c.g.combat2;
 a.tiles.find(t=>t.x===3&&t.y===1).blocked=true;
 a.zones=[{x:2,y:1,type:'smoke',duration:2}];
 let b=cp(s);a.zones.push({x:1,y:1,type:'smoke',duration:3});
 port.observeArenaEffect(b,s,{kind:'zone',type:'smoke',x:1,y:1},{kind:'max',amount:3,scope,requestId:'smoke'});
 b=cp(s);g.gCombat2Tick();const t=port.observeArenaRound(b,s);
 A.equal(t.tracked,1);A.equal(t.review,0);A.deepEqual(c.g.combat2.zones,[{x:2,y:1,type:'smoke',duration:2}]);
 const r=arenaCovered(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.ended,2);A.deepEqual(c.g.combat2.zones,[{x:2,y:1,type:'smoke',duration:1}]);
});
test('actual native gCombat2Tick rejects tampered final terrain without partial metadata commit',()=>{
 const x=arenaFixture(),{s,c,g}=x;let b=cp(s);
 g.gCombat2Reaction('wasser',[{x:1,y:1}]);
 port.observeArenaEffect(b,s,{kind:'zone',type:'wet',x:1,y:1},{kind:'max',amount:2,scope,requestId:'wet'});
 b=cp(s);g.gCombat2Tick();c.g.t['0,0']='deckung';
 const after=cp(s);A.throws(()=>port.observeArenaRound(b,s),/NATIVE_ARENA_ROUND_RESULT/);A.deepEqual(s,after);
});
test('native continuation preflight rejects paused/critical parent before original tick can damage',()=>{
 const x=fixture(),{s,g,c}=x;
 A.equal(port.assertDeferredContinuationAllowed(s,x.tag.instanceId).instanceId,x.tag.instanceId);
 covered(g,'balance').api.transact(request(g));
 A.equal(port.assertDeferredContinuationAllowed(s,x.tag.instanceId).instanceId,x.tag.instanceId);
 s.spellcraft.experimental.trial.revocation.paused=true;const b=cp(s);
 A.throws(()=>{port.assertDeferredContinuationAllowed(s,x.tag.instanceId);g.tickPersist(c.persist[1]);},/PERSONAL_ACCESS_REVOKED/);
 A.deepEqual(s,b);
});

test('native remote official fire does not implicate independent personal flame or smoke',()=>{
 const x=arenaFixture(),{g,s,c}=x,a=c.g.combat2;
 g.gCombat2Reaction('feuer',[{x:2,y:2}]);
 for(const [type,x,y] of [['fire',0,0],['smoke',0,1]]){
  const b=cp(s);c.g.combat2.zones.push({x,y,type,duration:3});
  port.observeArenaEffect(b,s,{kind:'zone',type,x,y},{kind:'max',amount:3,scope,requestId:type});
 }
 const tick=elementTick(x);A.ok(tick.events.some(e=>e.type==='burnTick'));A.equal(tick.review,0);
 const physical=cp(c.g.combat2.objects),r=arenaCovered(g,'exploit').api.transact(request(g));
 A.equal(r.receipt.paused,false);A.equal(r.receipt.ended,3);
 A.deepEqual(c.g.combat2.objects,physical);
 A.ok(c.g.combat2.zones.some(z=>z.type==='fire'&&z.x===2&&z.y===2));
 A.equal(c.g.combat2.zones.some(z=>z.x===0),false);
});
test('native storm source is tracked even when the originating flame expires in the tick',()=>{
 const x=stormFixture(),{g,s,c}=x,E=g.window.ValcrestEnvironment;
 c.g.combat2.objects.push(E.instantiate('crate',2,0,'stormCrate'));
 const b=cp(s);c.g.combat2.zones.push({x:0,y:0,type:'fire',duration:1});
 port.observeArenaEffect(b,s,{kind:'zone',type:'fire',x:0,y:0},{kind:'max',amount:1,scope,requestId:'stormFire'});
 const tick=elementTick(x);A.equal(tick.review,1);A.ok(tick.events.some(e=>e.type==='spread'&&e.x===2&&e.y===0));
 A.ok(!c.g.combat2.zones.some(z=>z.type==='fire'&&z.x===0&&z.y===0));
 const saved=cp(s),n=reload(s),r=arenaCovered(n,'exploit').api.transact(request(n));
 A.equal(r.receipt.paused,true);A.equal(r.receipt.ended,0);A.deepEqual(n.C().g,saved.combat.g);
});
test('native blocked storm source is not implicated by a remote burn tick',()=>{
 const x=stormFixture(),{g,s,c}=x,E=g.window.ValcrestEnvironment,a=c.g.combat2;
 a.tiles.find(t=>t.x===1&&t.y===0).blocked=true;
 a.objects.push(E.instantiate('crate',2,0,'blockedCrate'));
 g.gCombat2Reaction('feuer',[{x:2,y:2}]);
 const b=cp(s);c.g.combat2.zones.push({x:0,y:0,type:'fire',duration:2});
 port.observeArenaEffect(b,s,{kind:'zone',type:'fire',x:0,y:0},{kind:'max',amount:2,scope,requestId:'blockedFire'});
 const tick=elementTick(x);A.equal(tick.review,0);
 A.equal(c.g.combat2.objects.find(o=>o.instanceId==='blockedCrate').state,'intact');
 A.equal(arenaCovered(g,'exploit').api.transact(request(g)).receipt.paused,false);
});
test('native redundant storm sources both retain review without inventing exclusive ownership',()=>{
 const x=stormFixture(),{g,s,c}=x,E=g.window.ValcrestEnvironment;
 c.g.combat2.objects.push(E.instantiate('crate',2,0,'sharedCrate'));
 for(const px of [0,1]){
  const b=cp(s);c.g.combat2.zones.push({x:px,y:0,type:'fire',duration:1});
  port.observeArenaEffect(b,s,{kind:'zone',type:'fire',x:px,y:0},{kind:'max',amount:1,scope,requestId:'fire'+px});
 }
 const tick=elementTick(x);A.equal(tick.review,2);
 A.equal(tick.events.filter(e=>e.type==='spread'&&e.x===2&&e.y===0).length,1);
 const r=arenaCovered(reload(s),'exploit').api.transact(request(g));A.equal(r.receipt.paused,true);A.equal(r.receipt.ended,0);
});

test('native local fire dependency expires while unrelated official tree still burns',()=>{
 const x=arenaFixture(),{g,s,c}=x,E=g.window.ValcrestEnvironment;
 c.g.combat2.objects.push(E.instantiate('tree',4,4,'remoteTree'));
 g.gCombat2Reaction('feuer',[{x:4,y:4}]);
 const b=cp(s);g.gCombat2Reaction('feuer',[{x:2,y:2}]);
 port.observeArenaEffect(b,s,{kind:'zone',type:'fire',x:2,y:2},{kind:'max',amount:3,scope,requestId:'hayFire'});
 const tick=elementTick(x);A.equal(tick.review,1);
 A.ok(c.spellcraftArenaGuards[0].frontier.some(l=>l.kind==='object'&&l.id==='hay'));
 A.ok(!c.spellcraftArenaGuards[0].frontier.some(l=>l.kind==='object'&&l.id==='remoteTree'));
 for(let i=0;i<4;i++)elementTick(x);
 A.equal(c.g.combat2.objects.find(o=>o.instanceId==='hay').state,'ash');
 A.equal(c.g.combat2.objects.find(o=>o.instanceId==='remoteTree').state,'burning');
 A.equal(port.inventory(s,scope).some(r=>r.engineId==='nativeArenaGuard'),false);
 const n=reload(s),before=cp(n.C().g.combat2),r=arenaCovered(n,'exploit').api.transact(request(n));
 A.equal(r.receipt.paused,false);A.deepEqual(n.C().g.combat2,before);
});
test('native fire frontier follows a second generation after its original object burns out',()=>{
 const x=arenaFixture(),{g,s,c}=x,E=g.window.ValcrestEnvironment;
 c.g.combat2.objects.push(E.instantiate('crate',3,2,'firstCrate'),E.instantiate('tree',4,2,'nextTree'));
 const b=cp(s);g.gCombat2Reaction('feuer',[{x:2,y:2}]);
 port.observeArenaEffect(b,s,{kind:'zone',type:'fire',x:2,y:2},{kind:'max',amount:3,scope,requestId:'chainFire'});
 elementTick(x);A.ok(c.spellcraftArenaGuards[0].frontier.some(l=>l.id==='firstCrate'));
 elementTick(x);A.equal(c.g.combat2.objects.find(o=>o.instanceId==='hay').state,'ash');
 A.ok(c.spellcraftArenaGuards[0].frontier.some(l=>l.id==='nextTree'));
 const n=reload(s),before=cp(n.C().g),r=arenaCovered(n,'exploit').api.transact(request(n));
 A.equal(r.receipt.paused,true);A.deepEqual(n.C().g,before);
});
test('native fire frontier follows smoke through original storm drift after the source turns to ash',()=>{
 const x=arenaFixture(),{g,s,c}=x,b=cp(s);
 g.gCombat2Reaction('feuer',[{x:2,y:2}]);
 port.observeArenaEffect(b,s,{kind:'zone',type:'fire',x:2,y:2},{kind:'max',amount:3,scope,requestId:'smokeSource'});
 elementTick(x);elementTick(x);A.equal(c.g.combat2.objects[0].state,'ash');
 c.g.combat2.seed=0;c.g.combat2.weather={exposed:true,weather:'sturm'};
 weatherStep(x,'drift');
 const frontier=c.spellcraftArenaGuards[0].frontier;
 A.ok(frontier.some(l=>l.kind==='zone'&&l.type==='smoke'&&l.x===3&&l.y===2));
 A.ok(!frontier.some(l=>l.kind==='zone'&&l.type==='smoke'&&l.x===2&&l.y===2));
 const n=reload(s);A.deepEqual(n.C().spellcraftArenaGuards[0].frontier,frontier);
});
test('native legacy fire witness is not narrowed retroactively after loading old metadata',()=>{
 const x=arenaFixture(),{g,s,c}=x,E=g.window.ValcrestEnvironment;
 c.g.combat2.objects.push(E.instantiate('tree',4,4,'remoteTree'));
 g.gCombat2Reaction('feuer',[{x:4,y:4}]);
 const b=cp(s);g.gCombat2Reaction('feuer',[{x:2,y:2}]);
 port.observeArenaEffect(b,s,{kind:'zone',type:'fire',x:2,y:2},{kind:'max',amount:3,scope,requestId:'oldFire'});
 elementTick(x);delete c.spellcraftArenaGuards[0].frontier;
 const n=reload(s);A.equal(n.C().spellcraftArenaGuards[0].frontier,undefined);
 for(let i=0;i<4;i++)elementTick(x);
 A.equal(c.spellcraftArenaGuards.length,1);A.equal(c.spellcraftArenaGuards[0].frontier,undefined);
 A.equal(arenaCovered(g,'exploit').api.transact(request(g)).receipt.paused,true);
});
test('native single-zone reaction without full provenance conservatively widens an existing fire witness',()=>{
 const x=arenaFixture(),{g,s,c}=x,E=g.window.ValcrestEnvironment;
 c.g.combat2.objects.push(E.instantiate('tree',4,4,'remoteTree'));
 let b=cp(s);g.gCombat2Reaction('feuer',[{x:2,y:2}]);
 port.observeArenaEffect(b,s,{kind:'zone',type:'fire',x:2,y:2},{kind:'max',amount:3,scope,requestId:'fire'});
 elementTick(x);A.ok(c.spellcraftArenaGuards[0].frontier);
 b=cp(s);g.gCombat2Reaction('feuer',[{x:4,y:4}]);
 port.observeArenaEffect(b,s,{kind:'zone',type:'fire',x:4,y:4},{kind:'max',amount:3});
 A.equal(c.spellcraftArenaGuards[0].frontier,undefined);
 A.equal(arenaCovered(g,'exploit').api.transact(request(g)).receipt.paused,true);
});

function directReaction(x,element,cells,options={}){
 const {g,c,s}=x,b=cp(s),[hx,hy]=c.g.h;
 const occupied=[{x:hx,y:hy},...(c.g.cp?[{x:c.g.cp[0],y:c.g.cp[1]}]:[]),...c.en.filter(e=>e.hp>0).flatMap(e=>g.eCells(e).map(([x,y])=>({x,y})))];
 g.gCombat2Reaction(element,cells);
 return port.observeArenaReaction(b,s,{element,cells,origin:{x:hx,y:hy},occupied},options);
}
test('direct native wind carries personal smoke duration into an independently owned destination',()=>{
 const x=arenaFixture(),{s,c,g}=x,a=c.g.combat2;
 a.zones.push({x:2,y:0,type:'smoke',duration:1});
 const b=cp(s);a.zones.push({x:1,y:0,type:'smoke',duration:3});
 port.observeArenaEffect(b,s,{kind:'zone',type:'smoke',x:1,y:0},{kind:'max',amount:3,scope,requestId:'smoke'});
 const r=directReaction(x,'wind',[{x:1,y:0}]);A.equal(r.tracked,1);
 A.deepEqual(c.g.combat2.zones,[{x:2,y:0,type:'smoke',duration:3}]);
 const n=reload(s),q=arenaCovered(n,'exploit').api.transact(request(n));
 A.equal(q.receipt.paused,false);A.deepEqual(n.C().g.combat2.zones,[{x:2,y:0,type:'smoke',duration:1}]);
});
test('direct native wind ignition tracks the personal fire source and physical descendant',()=>{
 const x=arenaFixture(),{s,c,g}=x,E=g.window.ValcrestEnvironment;
 c.g.combat2.objects.push(E.instantiate('crate',2,0,'windCrate'));
 const b=cp(s);c.g.combat2.zones.push({x:1,y:0,type:'fire',duration:1});
 port.observeArenaEffect(b,s,{kind:'zone',type:'fire',x:1,y:0},{kind:'max',amount:1,scope,requestId:'fire'});
 const r=directReaction(x,'wind',[{x:1,y:0}]);A.ok(r.events.some(e=>e.type==='windIgnite'));A.ok(r.review>0);
 A.ok(c.spellcraftArenaGuards.some(g=>g.frontier?.some(l=>l.id==='windCrate')));
 elementTick(x);A.ok(c.g.combat2.objects.some(o=>o.instanceId==='windCrate'&&o.state==='burning'));
 const n=reload(s),before=cp(n.C().g),q=arenaCovered(n,'exploit').api.transact(request(n));
 A.equal(q.receipt.paused,true);A.deepEqual(n.C().g,before);
});
test('direct native official frost preserves its ice contribution when personal wetness is consumed',()=>{
 const x=arenaFixture(),{s,c,g}=x;
 directReaction(x,'wasser',[{x:1,y:1}],{scope,requestId:'wet'});
 const r=directReaction(x,'frost',[{x:1,y:1}]);A.equal(r.tracked,1);
 A.deepEqual(c.g.combat2.zones,[{x:1,y:1,type:'ice',duration:3}]);
 const n=reload(s),q=arenaCovered(n,'exploit').api.transact(request(n));
 A.equal(q.receipt.paused,false);A.deepEqual(n.C().g.combat2.zones,[{x:1,y:1,type:'ice',duration:3}]);
});
test('direct native personal earth reaction binds actual temporary walls without removing scenery',()=>{
 const x=arenaFixture(),{s,c,g}=x;
 const r=directReaction(x,'erde',[{x:1,y:1},{x:1,y:1}],{scope,requestId:'wall'});
 A.equal(r.tracked,1);A.equal(c.g.combat2.objects.filter(o=>o.temporary).length,1);
 const q=arenaCovered(g,'exploit').api.transact(request(g));
 A.equal(q.receipt.paused,false);A.equal(c.g.combat2.objects.some(o=>o.temporary),false);
 A.ok(c.g.combat2.objects.some(o=>o.instanceId==='hay'));
});
test('direct native electrical propagation retains official duration across connected wet cells',()=>{
 const x=arenaFixture(),{s,c,g}=x;
 directReaction(x,'wasser',[{x:1,y:1}],{scope,requestId:'wet'});
 directReaction(x,'wasser',[{x:2,y:1}]);
 const r=directReaction(x,'blitz',[{x:1,y:1}]);A.equal(r.tracked,3);
 A.equal(c.g.combat2.zones.filter(z=>z.type==='electric').length,2);
 const q=arenaCovered(g,'exploit').api.transact(request(g));A.equal(q.receipt.paused,false);
 A.equal(c.g.combat2.zones.filter(z=>z.type==='electric').length,2);
 A.ok(!c.g.combat2.zones.some(z=>z.type==='wet'&&z.x===1));
});
test('direct native reaction mismatch rejects before committing any provenance',()=>{
 const x=arenaFixture(),{s,c,g}=x,b=cp(s);
 g.gCombat2Reaction('wasser',[{x:1,y:1}]);c.g.combat2.zones[0].duration++;
 const after=cp(s);
 A.throws(()=>port.observeArenaReaction(b,s,{element:'wasser',cells:[{x:1,y:1}],origin:{x:0,y:0},occupied:[]},{scope,requestId:'wrong'}),/NATIVE_ARENA_REACTION_RESULT/);
 A.deepEqual(s,after);
});
test('direct native reaction trace does not change original arena or event results',()=>{
 const x=arenaFixture(),B=x.g.window.ValcrestReactionBridge,a=x.c.g.combat2;
 for(const element of ['feuer','wasser','frost','blitz','wind','erde','licht','schatten','arkan']){
  const action={element,cells:[{x:1,y:1},{x:2,y:2},{x:1,y:1}],origin:{x:0,y:0},occupied:[]},steps=[];
  A.deepEqual(B.react(a,action,step=>steps.push(step)),B.react(a,action));
  A.equal(steps.length,2);
 }
});

test('browser native identity primitives match existing Node hashes and exact data comparison',()=>{
 const x=arenaFixture(),p=x.g.window.ValcrestSpellcraftNativePrimitives;
 const native=require('node:util').isDeepStrictEqual;
 for(const v of [[],[null,1,'Überschwemmung 🔥'],{x:'a'.repeat(10000),y:'ä'},x.s,Array.from({length:200},(_,i)=>'z'.repeat(i))])
  A.equal(p.hash(v),catalog.hash(v));
 for(const [i,[a,b]] of [[{x:undefined},{}],[[,1],[undefined,1]],[0,-0],[NaN,NaN],[x.s,cp(x.s)],[{a:1,b:2},{b:2,a:1}],
  [new Map([[{id:'a'},4],[{id:'b'},2]]),new Map([[{id:'b'},2],[{id:'a'},4]])],
  [new Set([{id:'a'}]),new Set([{id:'b'}])]].entries())
  A.equal(p.same(a,b),native(a,b),'deep comparison fixture '+i);
});
test('installed arena host follows native wind and round without externally injected observation',()=>{
 const x=arenaFixture(),{s,c,g}=x,a=c.g.combat2;
 a.zones.push({x:2,y:0,type:'smoke',duration:1});
 const b=cp(s);a.zones.push({x:1,y:0,type:'smoke',duration:4});
 port.observeArenaEffect(b,s,{kind:'zone',type:'smoke',x:1,y:0},{kind:'max',amount:4,scope,requestId:'smoke'});
 s.spellcraft.nativeArenaHostVersion=1;
 g.gCombat2Reaction('wind',[{x:1,y:0}]);
 A.equal(c.spellcraftArena[0].location.x,2);A.equal(c.g.combat2.zones[0].duration,4);
 A.deepEqual(g.window.ValcrestSpellcraftNativeEffects.inventory(s,scope),port.inventory(s,scope));
 g.gCombat2Tick();A.equal(c.spellcraftArena[0].current.duration,3);
 A.deepEqual(g.window.ValcrestSpellcraftNativeEffects.inventory(s,scope),port.inventory(s,scope));
 const n=reload(s);n.gCombat2Tick();A.equal(n.C().spellcraftArena[0].current.duration,2);
 A.deepEqual(n.window.ValcrestSpellcraftNativeEffects.inventory(n.S(),scope),port.inventory(n.S(),scope));
});
test('installed arena host refuses invalid provenance before changing arena or narration',()=>{
 const x=arenaFixture(),{s,c,g}=x,b=cp(s);
 g.gCombat2Reaction('wasser',[{x:1,y:1}]);
 port.observeArenaEffect(b,s,{kind:'zone',type:'wet',x:1,y:1},{kind:'max',amount:2,scope,requestId:'wet'});
 s.spellcraft.nativeArenaHostVersion=1;c.spellcraftArena[0].parts[0].tag.instanceId='invalid';
 const before=cp(s);
 A.throws(()=>g.gCombat2Reaction('frost',[{x:1,y:1}]),/NATIVE_EFFECT_PROVENANCE/);
 A.deepEqual(s,before);
 A.throws(()=>g.gCombat2Tick(),/NATIVE_EFFECT_PROVENANCE/);A.deepEqual(s,before);
});
test('installed arena host preserves real existing save and reload lifecycle for tracked arena',async()=>{
 const x=arenaFixture(),{s,c,g}=x,b=cp(s);
 g.gCombat2Reaction('wasser',[{x:1,y:1}]);
 port.observeArenaEffect(b,s,{kind:'zone',type:'wet',x:1,y:1},{kind:'max',amount:2,scope,requestId:'wet'});
 s.spellcraft.nativeArenaHostVersion=1;
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 const n=reload(s,storage);n.U().slot=2;
 for(const i of [1,2,3])data.set(n.lkey(i),i===2?JSON.stringify(n.S()):'other-'+i);
 n.vcSaveBaseline(n.lkey(2),true);const initial=new Map(data);
 n.gCombat2Tick();n.saveOriginal();await n.flush();
 const persisted=JSON.parse(await n.loadSave(2));
 A.equal(persisted.spellcraft.nativeArenaHostVersion,1);
 A.equal(persisted.combat.spellcraftArena[0].current.duration,1);
 A.deepEqual([...data.keys()].sort(),[...initial.keys()].sort());
 for(const [k,v] of initial)if(k!==n.lkey(2))A.equal(data.get(k),v,k);
 // The VM reload helper creates a newGame fixture first. It must not be
 // given the measured storage, because that setup writes a legacy backup.
 const restored=reload(persisted);restored.gCombat2Tick();
 A.equal(restored.C().spellcraftArena.length,0);
});

test('installed host preflights a denied native persistent source before action, enemy turn or round mutations',()=>{
 const x=arenaFixture(),{s,c,g}=x;
 s.spellcraft.nativeArenaHostVersion=1;s.spellcraft.experimental.trial.revocation={critical:true,paused:true};
 const before=cp(s);let ran=false;
 for(const f of [()=>g.heroAct(()=>{ran=true;g.H().mana--;return true;}),()=>g.heroTurnStart(),()=>g.enemyTurn(),()=>g.tickPersist(c.persist[1])]){
  A.throws(f,/PERSONAL_ACCESS_REVOKED/);A.deepEqual(s,before);
 }
 A.equal(ran,false);
});
test('installed host preflight rejects denied queue and trap before original arrays are consumed',()=>{
 for(const store of ['queue','traps']){
  const x=arenaFixture(),{s,c,g}=x;const sp=cp(c.persist[1].sp);
  delete c.persist[1].spellcraftOrigin;const before=cp(s);
  c[store].push(store==='queue'?{sp,mult:.5,label:'Echo'}:{sp,pw:1});
  port.bindCastAppended(before,s,scope,'pending-'+store);
  s.spellcraft.nativeArenaHostVersion=1;s.spellcraft.experimental.trial.revocation={critical:true,paused:true};
  const snapshot=cp(s);
  A.throws(()=>store==='queue'?g.heroTurnStart():g.enemyTurn(),/PERSONAL_ACCESS_REVOKED/);
  A.deepEqual(s,snapshot);
 }
});

test('installed native hero status writes observe equal official replacement and native cleansing',()=>{
 const x=fixture(),{s,g}=x;s.combat=null;
 g.math.random=()=>0.99;let b=cp(s);A.ok(g.heroCond('poisoned',3));
 port.observeHeroCondition(b,s,'poisoned',{kind:'set',amount:3,scope,requestId:'poison'});
 s.spellcraft.nativeArenaHostVersion=1;A.ok(g.heroCond('poisoned',3));
 A.equal(s.hero.hc.poisoned,3);A.equal(s.spellcraft.heroConditions.length,0);
 s.spellcraft.nativeArenaHostVersion=0;b=cp(s);A.ok(g.heroCond('burning',2));
 port.observeHeroCondition(b,s,'burning',{kind:'set',amount:2,scope,requestId:'burn'});
 s.spellcraft.nativeArenaHostVersion=1;A.ok(g.heroCleanse('burning'));
 A.equal(s.hero.hc.burning,undefined);A.equal(s.spellcraft.heroConditions.length,0);
});
test('installed native hero duration shortening retains origin and bulk clear removes only active conditions',()=>{
 const x=fixture(),{s,g}=x;s.combat=null;g.math.random=()=>0.99;
 for(const [k,n] of [['slowed',3],['poisoned',4]]){
  const b=cp(s);A.ok(g.heroCond(k,n));port.observeHeroCondition(b,s,k,{kind:'set',amount:n,scope,requestId:k});
 }
 s.spellcraft.nativeArenaHostVersion=1;g.spellcraftHeroStatusWrite('slowed','shorten',2);
 A.equal(s.hero.hc.slowed,2);A.equal(s.spellcraft.heroConditions.find(r=>r.tag.field==='slowed').current,2);
 g.spellcraftHeroClearCommit(g.spellcraftHeroClearStage());A.deepEqual(s.hero.hc,{});A.deepEqual(s.spellcraft.heroConditions,[]);
});
test('installed native disease addition preserves independent official stack, case and prior personal origin',()=>{
 const x=fixture(),{s,g}=x;s.combat=null;g.H().disease=0;
 diseaseAdd(x,true);const old=g.H().disCase;s.spellcraft.nativeArenaHostVersion=1;
 g.spellcraftDiseaseAdd();A.equal(g.H().disease,2);A.equal(g.H().disCase,old);
 const n=reload(s),q=healthCovered(n,'exploit').api.transact(request(n));
 A.equal(q.receipt.paused,false);A.equal(n.H().disease,1);A.equal(n.H().disCase,old);
});
test('installed native injury countdown updates tracked world health through original injTick',()=>{
 const x=fixture(),{s,g}=x;s.combat=null;g.U().sim=false;g.math.random=()=>0;
 const b=cp(s);g.maybeInjure(1);
 const first=g.H().inj[0];A.ok(first&&first.d>0);
 port.observeWorldHealth(b,s,{kind:'injury-add',scope,requestId:'injury',ongoing:true});
 s.spellcraft.nativeArenaHostVersion=1;
 const n=reload(s);n.math.random=()=>0;n.injTick();
 const current=n.H().inj.find(r=>r.k===first.k);
 A.equal(n.S().spellcraft.worldHealth.injuries[0]?.days,current?.d);
 A.deepEqual(n.window.ValcrestSpellcraftNativeEffects.inventory(n.S(),scope),port.inventory(n.S(),scope));
});

test('installed native shield cast and actual hit preserve separate official shield contribution',()=>{
 const x=shieldFixture(),{s,g,c,sp}=x,old=c.shield;
 s.spellcraft.nativeArenaHostVersion=1;g.H().mana=100;sp.traits=['dornen'];
 A.ok(g.payCost(g.spellStats(sp),sp));g.cast(sp,0);
 const delta=c.shield-old;A.ok(delta>0);A.equal(c.spellcraftShared.length,1);
 A.deepEqual(g.window.ValcrestSpellcraftNativeEffects.inventory(s,scope),port.inventory(s,scope));
 const n=reload(s),q=mixed(n,'exploit').api.transact(request(n));
 A.equal(q.receipt.paused,false);A.equal(n.C().shield,delta);A.deepEqual(n.C().shieldTr,['dornen']);
});
test('installed native shield consumption keeps ambiguous pooled allocation for review',()=>{
 const x=shieldFixture(),{s,g,c}=x;s.spellcraft.nativeArenaHostVersion=1;
 g.spellcraftShieldAdd(c,4);g.spellcraftShieldConsume(c,1);
 const n=reload(s),before=cp(n.C()),q=mixed(n,'exploit').api.transact(request(n));
 A.equal(q.receipt.paused,true);A.equal(n.C().shield,before.shield);
});
test('installed native enemy max and equal set are distinct official writes',()=>{
 const x=fixture(),{s,g,c}=x,e=c.en[0];let b=cp(s);e.cond.blinded=3;
 port.sharedWrite(b,s,{store:'condition',targetId:e.id,conditionId:'blinded'},{kind:'set',amount:3,scope,requestId:'blind'});
 s.spellcraft.nativeArenaHostVersion=1;g.spellcraftEnemyWrite(e,'blinded','max',2);
 A.equal(e.cond.blinded,3);
 g.spellcraftEnemyWrite(e,'blinded','set',3);
 A.ok(!port.inventory(s,scope).some(r=>r.engineId==='nativeCondition'));
 A.equal(e.cond.blinded,3);
});
test('installed native enemy burn tick clears sticky owner at expiry without restoring damage',()=>{
 const x=fixture(),{s,g,c}=x,e=c.en[0],b=cp(s);
 e.cond.burning=1;e.rc11OwnBurn=true;
 port.sharedWrite(b,s,{store:'condition',targetId:e.id,conditionId:'burning'},{kind:'max',amount:1,burnWrite:true,scope,requestId:'burn'});
 s.spellcraft.nativeArenaHostVersion=1;g.spellcraftEnemyWrite(e,'burning','tick',1);
 A.equal(e.cond.burning,undefined);A.equal(e.rc11OwnBurn,undefined);
 A.ok(!port.inventory(s,scope).some(r=>r.engineId==='nativeCondition'));
});

test('native D04 review stops actual round and world time before unrelated native effects mutate; critical resolution restores progression',()=>{
 const x=fixture(),{g,s,c}=x,e=c.en[0],b=cp(s);
 // Remove the delayed origin to isolate the non-deferred status gate.
 delete c.persist[1].spellcraftOrigin;
 const beforeDisease=cp(s);e.cond.diseased=2;
 port.sharedWrite(beforeDisease,s,loc(e,'diseased'),{kind:'set',amount:2,scope,requestId:'reviewDisease'});
 s.spellcraft.nativeArenaHostVersion=1;
 const r=mixed(g,'balance').api.transact(request(g));
 A.equal(r.receipt.paused,true);
 const paused=cp(s);let ran=false;
 for(const fn of [()=>g.heroAct(()=>{ran=true;return true;}),()=>g.heroTurnStart(),()=>g.enemyTurn(),()=>g.tickPersist(c.persist[0]),()=>g.advMin(10)]){
  A.throws(fn,/REVOCATION_PENDING/);A.deepEqual(s,paused);
 }
 A.equal(ran,false);
 // Reload a paused checkpoint, then resolve through the same native D04 port.
 const n=reload(s),saved=cp(n.S());
 A.throws(()=>n.advMin(10),/REVOCATION_PENDING/);A.deepEqual(n.S(),saved);
 const done=mixed(n,'exploit').api.transact(request(n,'resolveDisease'));
 A.equal(done.receipt.paused,false);A.equal(n.C().en[0].cond.diseased,undefined);
 const minute=n.S().min;n.advMin(10);A.notEqual(n.S().min,minute);
});
test('native D04 refuses a slot switch during decision or coverage, including historical replay',()=>{
 const {g,s}=fixture();g.U().slot=1;
 const before=cp(s),q=request(g);
 const decision=(base,req,binding)=>({...scope,confirmed:true,decisionId:req.requestId,requestId:req.requestId,runId:binding.runId,reason:'exploit'});
 const changed=connect(g,'exploit',{resolveDecision:(...args)=>{g.U().slot=2;return decision(...args);}});
 A.throws(()=>changed.api.transact(q),/STALE_NATIVE_SAVE/);A.deepEqual(s,before);A.equal(changed.saves(),0);
 g.U().slot=1;
 const changedCoverage=connect(g,'exploit',{readCoverage:(base,binding)=>{g.U().slot=2;return {verified:true,complete:true,nativePersistentOnly:true,binding};}});
 A.throws(()=>changedCoverage.api.transact(q),/STALE_NATIVE_SAVE/);A.deepEqual(s,before);A.equal(changedCoverage.saves(),0);
 g.U().slot=1;const good=connect(g,'exploit');A.equal(good.api.transact(q).replayed,false);
 const after=cp(s);A.throws(()=>changed.api.transact(q),/STALE_NATIVE_SAVE/);A.deepEqual(s,after);A.equal(changed.saves(),0);
});

test('native D04 uses the same durable revocation epoch as local world transport, independent of research revision',async()=>{
 const {localEpoch}=await import('./local-save.mjs');
 const {g,s}=fixture();s.spellcraft.revision=41;
 A.equal(localEpoch(s,'hero'),0);
 const a=connect(g,'balance'),q=request(g),first=a.api.transact(q).receipt;
 A.equal(first.requestEpoch,0);A.equal(first.marker.epoch,1);A.equal(s.spellcraft.revision,42);A.equal(localEpoch(s,'hero'),1);
 s.spellcraft.revision+=7;
 const n=reload(s);A.equal(localEpoch(n.S(),'hero'),1);
 const second=connect(n,'exploit').api.transact(request(n,'critical')).receipt;
 A.equal(second.requestEpoch,1);A.equal(second.marker.epoch,2);A.equal(localEpoch(n.S(),'hero'),2);
 A.equal(n.S().spellcraft.revision,50);
 const broken=cp(n.S());delete broken.spellcraft.portReceipts[catalog.hash(['hero',q.requestId])];
 A.throws(()=>localEpoch(broken,'hero'),/LOCAL_EPOCH_HISTORY/);
});

test('native review pause guards direct world entry points before resources, sleep or draft changes',()=>{
 const g=harness.load(['newGame','persistInit','castOutside','sleep','respawn','sendFree','reveal','spellcraftWorldActionAllowed','spellcraftReviewPaused']);
 g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
 const s=g.S();g.persistInit();s.combat=null;s.spellcraft={revision:1,nativeArenaHostVersion:1,experimental:{trial:{revocation:{paused:true}}}};
 g.U().draft='Ein Schritt weiter';const before=cp(s);
 A.equal(g.spellcraftReviewPaused(),true);A.equal(g.spellcraftWorldActionAllowed(),false);
 A.equal(g.castOutside(null,'Test'),false);g.sleep();g.respawn();g.reveal('unknown');g.sendFree();
 A.deepEqual(s,before);A.equal(g.U().draft,'Ein Schritt weiter');
 s.spellcraft.experimental.trial.revocation.paused=false;
 A.equal(g.spellcraftReviewPaused(),false);A.equal(g.spellcraftWorldActionAllowed(),true);
});
