'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const C=require('../nexus2/catalog'),N=require('../nexus2/model');
const {generateThemedAdvanced:gen,checkThemedAdvanced:check}=require('./nexus-themed-advanced-review.cjs');
const ids=C.legacyAspects.map(a=>a.id),out=new Map(ids.map(id=>[id,C.legacyRelations.filter(e=>e.from===id).map(e=>e.to)]));
const outgoing=(id,excluded)=>out.get(id).filter(x=>!excluded.includes(x));
function specs(tier){
 const len=tier===4?6:8,diamond=len-2,result=[];
 function dfs(path){
  if(path.length===len){
   if(new Set(path.map(a=>a.slice(0,3))).size<2)return;
   const goals=outgoing(path.at(-1),path);
   for(const alternate of outgoing(path[diamond-1],path).filter(x=>N.link(x,path[diamond+1])))for(const target of goals)if(target!==alternate)for(const branch of goals)if(branch!==target&&branch!==alternate)result.push({chain:[...path,target],alternate,branch});
   return;
  }
  for(const x of outgoing(path.at(-1),path))dfs([...path,x]);
 }
 for(const id of ids)dfs([id]);return result;
}
const byTier=new Map([4,5].map(t=>[t,specs(t)]));
for(const type of [0,1,4,9])test('advanced type '+type+': two genuine spatial and conceptual routes, tiers 4/5',()=>{
 let qualified=0,rejected=0;
 for(const [tier,all] of byTier){
  A.ok(all.length>0);let perTier=0;
  // Bounded reproducible sample; the actual allowed path and alternative are
  // explicit, not selected by replacing a generic random topic.
  for(const x of all.filter((_,i)=>i%Math.max(1,Math.floor(all.length/8))===0).slice(0,10))for(const seed of [0,9,23]){
   const {branch,...rest}=x,spec={type,tier,seed,...rest,...([1,9].includes(type)?{branch}:{})};let p;
   try{p=gen(spec);}catch(e){if(!/NEXUS_ADVANCED_THEME_(SHORTCUT|NO_DISTRACTOR|QUALIFICATION|ALTERNATE)/.test(e.message))throw e;rejected++;continue;}
   const s=N.solve(p),routes=new Set(s.solutions.map(a=>Object.keys(a).sort().join(';')));
   A.ok(routes.size>=2);A.ok(s.solutions.every(a=>check(spec,a).ok));A.deepEqual(gen(spec),p);
   A.equal(p.fixed[p.sources[0]].aspect,x.chain[0]);A.equal(p.fixed[p.targets[0]].aspect,x.chain.at(-1));if([1,9].includes(type))A.equal(p.fixed[p.targets[1]].aspect,branch);
   A.ok(s.solutions.some(a=>Object.values(a).includes(x.alternate)));
   A.ok(s.solutions.some(a=>Object.entries(a).some(([k,v])=>p.slots[k].allowed.some(y=>y!==v&&check(spec,{...a,[k]:y}).valid&&!check(spec,{...a,[k]:y}).ok))));
   if([4,9].includes(type))A.equal(p.budget,s.minimum);
   if(type===9)A.ok(s.solutions.every(a=>p.requireSlots.every(k=>Object.hasOwn(a,k))));
   qualified++;perTier++;
  }
  A.ok(perTier>0,'no accepted advanced instance for type '+type+' tier '+tier);
 }
 console.log('advanced type',type,'qualified',qualified,'rejected structural candidates',rejected);
});
test('rejects invalid theme and conceptual diamonds instead of changing the selected theme',()=>{
 const x=byTier.get(4)[0];
 A.throws(()=>gen({type:0,tier:4,seed:1,chain:x.chain,alternate:x.chain[0]}),/NEXUS_ADVANCED_THEME_DIAMOND/);
 A.throws(()=>gen({type:1,tier:4,seed:1,chain:x.chain,alternate:x.alternate,branch:x.chain[0]}),/NEXUS_ADVANCED_THEME_BRANCH/);
 A.throws(()=>gen({type:0,tier:3,seed:1,chain:x.chain,alternate:x.alternate}),/NEXUS_ADVANCED_THEME_SPEC/);
 A.throws(()=>gen({type:0,tier:4,seed:1,chain:[...x.chain].reverse(),alternate:x.alternate}),/NEXUS_ADVANCED_THEME_/);
});
