'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const C=require('../nexus2/catalog'),N=require('../nexus2/model');
const {expectedLength,generateThemedPath:gen,checkThemedPath:check}=require('./nexus-themed-path-review.cjs');
// Historical generic paths cannot cross into the separately qualified dynamics context.
const ids=C.legacyAspects.map(a=>a.id),out=new Map(ids.map(id=>[id,C.legacyRelations.filter(e=>e.from===id).map(e=>e.to)]));
const outgoing=(id,excluded)=>out.get(id).filter(x=>!excluded.includes(x));
function paths(length){const r=[];function dfs(a){if(a.length===length){r.push(a);return;}for(const x of outgoing(a.at(-1),a))dfs([...a,x]);}for(const id of ids)dfs([id]);return r;}
for(const type of [0,1,2,4,5,9])test('type '+type+': canonical simple geometry, explicit catalogue paths, wrong answers and deterministic seeds',()=>{
 let qualified=0,rejected=0;
 for(let tier=N.minTiers[type];tier<=5;tier++){
  if(tier>=4&&[0,1,4,9].includes(type))break;
  const length=expectedLength(type,tier);
  const candidates=paths(length).flatMap(chain=>type===1||type===9?outgoing(chain.at(-2),chain).map(branch=>({chain,branch})):[{chain}]);
  A.ok(candidates.length>0);
  let perTier=0;
  // Bounded deterministic cross-catalogue sample. Explicitly record structural
  // rejections; no silent regeneration of a different path.
  for(const c of candidates.filter((_,i)=>i%Math.max(1,Math.floor(candidates.length/12))===0).slice(0,16))for(const seed of [0,7,23]){
   const spec={type,tier,seed,...c};let p;
   try{p=gen(spec);}catch(e){if(!/NEXUS_PATH_(SHORTCUT|NO_DISTRACTOR|UNUSED_SLOT|QUALIFICATION|NO_ALTERNATE_ROUTE)/.test(e.message))throw e;rejected++;continue;}
   const s=N.solve(p);A.ok(s.solutions.length);A.ok(s.solutions.every(a=>check(spec,a).ok));A.deepEqual(gen(spec),p);
   A.equal(p.fixed[p.sources[0]].aspect,c.chain[0]);A.equal(p.fixed[p.targets[0]].aspect,c.chain.at(-1));
   if(type===1||type===9)A.equal(p.fixed[p.targets[1]].aspect,c.branch);
   A.ok(s.solutions.some(a=>Object.entries(a).some(([k,v])=>p.slots[k].allowed.some(x=>x!==v&&check(spec,{...a,[k]:x}).valid&&!check(spec,{...a,[k]:x}).ok))));
   if(type===4||type===9)A.ok(new Set(s.solutions.map(a=>Object.keys(a).sort().join(';'))).size>=2);
   if(type===5){A.equal(Object.keys(p.initial).length,1);const a=s.solutions[0];A.equal(check(spec,{...a,...p.initial}).ok,false);}
   qualified++;perTier++;
  }
  A.ok(perTier>0,'no qualified path for type '+type+' tier '+tier);
 }
 console.log('type',type,'qualified',qualified,'rejected structural candidates',rejected);
});
test('rejects unknown / repeated or reversed path and advanced shapes rather than inventing relationships',()=>{
 for(const chain of [['THE3','THE2','THE1'],['ELE1','ELE1','ELE2'],['unknown','ELE2','ELE3']])A.throws(()=>gen({type:0,tier:1,seed:1,chain}),/NEXUS_PATH_/);
 A.throws(()=>gen({type:1,tier:2,seed:1,chain:['ELE1','ELE2','ELE3','ELE4'],branch:'MAT1'}),/NEXUS_PATH_BRANCH/);
 A.throws(()=>expectedLength(9,4),/NEXUS_PATH_ADVANCED_PENDING/);
 A.throws(()=>gen({type:0,tier:1,seed:-1,chain:['THE1','THE2','THE3']}),/NEXUS_PATH_SPEC/);
});
