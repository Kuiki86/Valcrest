'use strict';
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),h=require(path.join(root,'tests/helpers/host.cjs')),c=require('./catalog'),{createLocalDiscovery}=require('./local-discovery');
const cp=structuredClone;
async function fixture(qualified=false){
 const d=Object.assign({},...await Promise.all(['workflow','save-adapter','registry'].map(n=>import(path.join(root,'integration/discovery',n+'.mjs')))));
 const row=c.spellSnapshot().entries.find(e=>e.draft&&e.schoolId&&e.draft.profile.contexts.includes('combat')&&e.maxRank>=1);
 A.ok(row);
 // Test-only qualification fixture. The real registry stays incomplete and
 // prototype capabilities are never promoted by the grant adapter itself.
 const discovery=qualified?{...d,createRegistry:s=>d.createRegistry({...s,complete:true,capabilities:s.capabilities.map(x=>({...x,status:row.draft.profile.operations.some(o=>o.capabilityId===x.id)?'implemented':x.status}))})}:d;
 const names=['newGame','persistInit','persistValid','tx','save'];
 function open(){const g=h.load(names);g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=1;return g;}
 const g=open(),s=g.S(),runId=s.persist.run_id;
 const stamp={ownerId:'hero',discoveryId:'trial',discoveryRevision:3,catalogRevision:c.revision,profileId:'experiment1'};
 const state={schemaVersion:1,id:'trial',ownerId:'hero',revision:3,catalogRevision:c.revision,stage:'simulated',draft:{kind:row.kind==='fusion'?'fusion':'core',title:'Test',intent:'Testidee',primarySchoolId:row.schoolId,schoolKind:'magic',coreRoles:row.coreRoles,profile:cp(row.draft.profile)}};
 s.spellcraft={revision:0};s.discovery={schemaVersion:1,ownerId:'hero',runId,records:[state],receipts:[],proposals:[]};
 const policyVersion='test-policy',allowedModes=['combat'],proof={...stamp,policyVersion,allowedModes,researchComplete:true,qualityPassed:true,balancePassed:true,simulationPassed:true,safetyPassed:true,hostExecutionValidated:true};
 let called=0;
 const readPersonalQualification=async(_env,binding)=>{called++;return {verified:true,binding,effectId:row.id,profileDigest:c.hash(row.draft.profile),nativeExecutionValidated:true,nativeRevocationValidated:true,allowedModes,earned:{...stamp,verified:true,rank:1,lineageId:'lineage1'}};};
 const mk=(patch={})=>createLocalDiscovery({game:g,discovery,authenticate:async actorId=>({actorId}),authorize:async(base,a)=>({verified:a.actorId==='hero',ownerId:'hero',runId:base.persist.run_id}),readEpoch:()=>0,
  resolveEvidence:async()=>({proof,experimentalPolicy:{enabled:true,version:policyVersion,allowedModes}}),
  openIsolated:base=>{const n=open(),to=n.S();for(const k of Object.keys(to))delete to[k];Object.assign(to,cp(base));return n;},
  readPersonalQualification,...patch});
 const q={type:'grantExperiment',requestId:'grant1',discoveryId:'trial',expectedRunId:runId,expectedSaveRevision:s.persist.revision};
 return {s,g,mk,q,called:()=>called,readPersonalQualification};
}
test('real catalogue: a trusted port claim alone cannot grant (prototype capabilities stay unqualified)',async()=>{
 // Decision 59: the catalogue is complete; the remaining gate is the profile
 // qualification, which still requires implemented capabilities.
 const f=await fixture(),before=cp(f.s);
 await A.rejects(f.mk().execute('hero',f.q),/PERSONAL_PROFILE_UNQUALIFIED/);A.deepEqual(f.s,before);
 await A.rejects(f.mk({readPersonalQualification:undefined}).execute('hero',f.q),/LOCAL_DISCOVERY_ACTION_DISABLED/);
});
test('qualified fixture installs earned private entitlement once through original Discovery + native tx; no player grant fields',async()=>{
 const f=await fixture(true),before=cp(f.s);
 await A.rejects(f.mk().execute('hero',{...f.q,rank:4}),/COMMAND_FIELDS/);
 for(const patch of [{nativeRevocationValidated:false},{profileDigest:'wrong'},{nativeExecutionValidated:false}]){
  await A.rejects(f.mk({readPersonalQualification:async(...a)=>({...await f.readPersonalQualification(...a),...patch})}).execute('hero',f.q),/PERSONAL_PROFILE_UNQUALIFIED/);
  A.deepEqual(f.s,before);
 }
 const first=await f.mk().execute('hero',f.q);
 A.equal(first.replayed,false);A.equal(f.s.spellcraft.experimental.trial.rank,1);A.equal(f.s.spellcraft.experimental.trial.lineageId,'lineage1');
 A.equal(f.s.persist.ledger.length,1);A.deepEqual(f.s.hero,before.hero);A.deepEqual(f.s.spells,before.spells);
 A.equal((await f.mk().execute('hero',f.q)).replayed,true);A.equal(f.s.persist.ledger.length,1);
});
