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
const names=['newGame','startCombat','C','H','CORES','teachSpell','spellStats','payCost','cast','tickPersist','heroTurnStart','enemyTurn','hurtHero','hitEnemy','persistInit','persistValid','tx','saveOriginal:save','flush','loadSave','vcSaveBaseline','lkey'];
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
 A.throws(()=>a.api.transact(q),/NATIVE_REVOCATION_UNCONFIRMED/);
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
 A.throws(()=>port.bindExclusive(b,x.s,scope,'other',{store:'condition',targetId:e.id,conditionId:'burning'}),/NATIVE_CONDITION_SCOPE/);
 A.deepEqual(x.s,a);
});
