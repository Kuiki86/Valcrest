'use strict';
// Candidate coverage audit, NOT a per-spell association or approval.
// Search explicit existing graph topologies, require every involved aspect's
// discipline to be among that profile's proposed lesson disciplines, then
// qualify one candidate across three seeds using the actual review dispatcher.
const C=require('../nexus2/catalog'),N=require('../nexus2/model'),R=require('../NEXUS_RESEARCH_ASSIGNMENTS_REVIEW.json');
const {expectedLength}=require('./nexus-themed-path-review.cjs'),{generateThemedReview:gen,checkThemedReview:check}=require('./nexus-themed-review.cjs');
const rows=new Map(C.legacyAspects.map(a=>[a.id,a])),ids=[...rows.keys()],out=new Map(ids.map(id=>[id,C.legacyRelations.filter(e=>e.from===id).map(e=>e.to)]));
const outgoing=(id,excluded)=>out.get(id).filter(x=>!excluded.includes(x));
const pathCache=new Map();
function paths(length,causal=false){
 const key=length+':'+causal;if(pathCache.has(key))return pathCache.get(key);
 const r=[];function dfs(a){if(a.length===length){r.push(a);return;}for(const x of outgoing(a.at(-1),a))if(!causal||N.link(a.at(-1),x,true))dfs([...a,x]);}
 for(const id of ids)dfs([id]);pathCache.set(key,r);return r;
}
function candidates(type,tier){
 const base={type,tier};
 if(type===3)return [['ARC7','ARC8','ARC6'],['ELE3','ELE4','ELE5']].map(aspects=>({...base,aspects}));
 if(type===6)return paths(3,true).map(chain=>({...base,chain}));
 if(type===7)return paths(3).filter(a=>N.link(a[2],a[0])).map(aspects=>({...base,aspects}));
 if(type===8)return ids.flatMap(c=>{const incoming=ids.filter(a=>a!==c&&N.link(a,c));return incoming.flatMap((a,i)=>incoming.slice(i+1).map(b=>({...base,aspects:[a,b,c]})));});
 const branched=[1,9].includes(type);
 if([0,1,4,9].includes(type)&&tier>=4){
  const len=tier===4?6:8,diamond=len-2,r=[];
  for(const path of paths(len)){
   if(new Set(path.map(a=>rows.get(a).discipline)).size<2)continue;
   const goals=outgoing(path.at(-1),path);if(goals.length<2)continue;
   for(const alternate of outgoing(path[diamond-1],path).filter(x=>N.link(x,path[diamond+1])))for(const target of goals)if(target!==alternate){
    const chain=[...path,target];
    if(branched)for(const branch of goals){if(branch!==alternate&&branch!==target)r.push({...base,chain,alternate,branch});}
    else r.push({...base,chain,alternate});
   }
  }
  return r;
 }
 return paths(expectedLength(type,tier)).flatMap(chain=>branched?outgoing(chain.at(-2),chain).map(branch=>({...base,chain,branch})):[{...base,chain}]);
}
const allAspects=s=>[...(s.aspects??s.chain),...(s.alternate?[s.alternate]:[]),...(s.branch?[s.branch]:[])];
const seeds=[0,7,23],maxAttempts=32;
const byPair=new Map(),qualification=new Map();
function qualifySpec(spec){
 for(const seed of seeds){try{
   const input={...spec,seed},p=gen(input),s=N.solve(p);
   if(!s.solutions.length||!s.solutions.every(a=>check(input,a).ok)||!s.solutions.some(a=>Object.entries(a).some(([k,v])=>p.slots[k].allowed.some(x=>x!==v&&check(input,{...a,[k]:x}).valid&&!check(input,{...a,[k]:x}).ok))))return false;
  }catch(e){if(!/^NEXUS_/.test(e.message))throw e;return false;}}
 return true;
}
function fit(type,tier,disciplines){
 const pair=type+':'+tier,key=pair+':'+disciplines.join(',');
 if(qualification.has(key))return qualification.get(key);
 if(!byPair.has(pair))byPair.set(pair,candidates(type,tier));
 const choices=byPair.get(pair).filter(spec=>allAspects(spec).every(id=>disciplines.includes(rows.get(id).discipline)));
 let attempts=0,qualified=null;
 for(const spec of choices.slice(0,maxAttempts)){
  attempts++;
  if(qualifySpec(spec)){qualified=spec;break;}
 }
 const result={candidateCount:choices.length,attempts,qualified,status:qualified?'qualified-discipline-candidate':choices.length?'no-qualified-candidate-in-bound':'no-structural-theme'};
 qualification.set(key,result);return result;
}
function audit(){
const entries=R.entries.filter(e=>['core','classic','fusion'].includes(e.kind)),stats={},uncovered=[],qualifiedRows=[];
for(const e of entries){
 const disciplines=[...new Set(e.lessons.map(id=>id.split('-')[0]))].sort();
 for(const [index,t] of e.tasks.entries()){
  const type=C.types.indexOf(t.type);if(type<0)throw Error('NEXUS_AUDIT_TYPE');
  const f=fit(type,t.tier,disciplines),row={effectId:e.id,position:index+1,type:t.type,tier:t.tier,disciplines,status:f.status,candidateCount:f.candidateCount};
  const stat=stats[t.type]??={positions:0,qualified:0,noStructuralTheme:0,noQualifiedInBound:0};stat.positions++;
  if(f.qualified){stat.qualified++;qualifiedRows.push({...row,reviewCandidate:f.qualified});}
  else {stat[f.candidateCount?'noQualifiedInBound':'noStructuralTheme']++;uncovered.push(row);}
 }
}
return {profiles:entries.length,positions:qualifiedRows.length+uncovered.length,qualified:qualifiedRows.length,uncovered:uncovered.length,affectedProfiles:new Set(uncovered.map(x=>x.effectId)).size,uniqueQualificationContexts:qualification.size,seedCount:seeds.length,maxAttempts,byType:stats,uncoveredRows:uncovered,qualifiedRows};
}
if(require.main===module)console.log(JSON.stringify(audit(),null,2));
module.exports=Object.freeze({audit,candidates,fit,qualifySpec,allAspects});
