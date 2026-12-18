'use strict';
// Review alternatives for the open positions. Nothing here changes the 203
// profile register, existing lesson links, tier, count, or runtime rules.
const C=require('../nexus2/catalog'),N=require('../nexus2/model'),R=require('../NEXUS_RESEARCH_ASSIGNMENTS_REVIEW.json');
const {audit,candidates,fit,qualifySpec,allAspects}=require('./nexus-themed-candidate-audit.cjs'),{generateThemedReview:gen}=require('./nexus-themed-review.cjs');
const rows=new Map(C.aspects.map(a=>[a.id,a])),seeds=[0,7,23],entries=new Map(R.entries.map(e=>[e.id,e]));
const otherTypes=[...C.types.keys()],cache=new Map();
const measures=p=>({placements:N.solve(p).minimum,targets:p.targets.length,required:p.requireSlots.length,optimal:p.optimal===true,advanced:p.advanced===true,routeChoice:new Set(N.solve(p).solutions.map(a=>Object.keys(a).sort().join(';'))).size>1});
const requirements=(type,tier)=>{const a=seeds.map(seed=>measures(N.generate(type,tier,seed)));return {placements:Math.max(...a.map(x=>x.placements)),targets:Math.max(...a.map(x=>x.targets)),required:Math.max(...a.map(x=>x.required)),optimal:a.some(x=>x.optimal),advanced:a.some(x=>x.advanced),routeChoice:a.some(x=>x.routeChoice)};};
const sufficient=(m,r)=>m.placements>=r.placements&&m.targets>=r.targets&&m.required>=r.required&&(!r.optimal||m.optimal)&&(!r.advanced||m.advanced)&&(!r.routeChoice||m.routeChoice);
function alternatives(row){
 const sourceType=C.types.indexOf(row.type),key=sourceType+':'+row.tier+':'+row.disciplines.join(',');
 if(cache.has(key))return cache.get(key);
 const required=requirements(sourceType,row.tier),sameTier=[];
 for(const type of otherTypes.filter(t=>t!==sourceType&&N.minTiers[t]<=row.tier)){
  const spec=fit(type,row.tier,row.disciplines).qualified;if(!spec)continue;
  const measured=seeds.map(seed=>measures(gen({...spec,seed})));
  if(measured.every(m=>sufficient(m,required)))sameTier.push({type:C.types[type],spec,minimum:Math.min(...measured.map(m=>m.placements)),targets:measured[0].targets});
 }
 // Second review lane: retain original type/tier, allow at most ONE additional
 // proposed discipline only where majority (or exactly half) of distinct
 // aspects remain in the original lesson fields. This is a review candidate,
 // never a fabricated lesson or proof of thematic fit to a spell.
 const expansions=[];
 const allCandidates=candidates(sourceType,row.tier);
 for(const added of Object.keys(C.disciplines).filter(x=>!row.disciplines.includes(x))){
  const valid=allCandidates.filter(spec=>{
   const ids=[...new Set(allAspects(spec))],ds=ids.map(id=>rows.get(id).discipline),base=ds.filter(d=>row.disciplines.includes(d)).length;
   if(base*2<ids.length||!ds.includes(added)||ds.some(d=>d!==added&&!row.disciplines.includes(d)))return false;
   // Actual cross-disciplinary directed edge on the selected topology, not
   // just a different-discipline distractor or coincidental prefix.
   return C.relations.some(e=>ids.includes(e.from)&&ids.includes(e.to)&&rows.get(e.from).discipline!==rows.get(e.to).discipline&&[rows.get(e.from).discipline,rows.get(e.to).discipline].includes(added));
  }).sort((a,b)=>{const score=s=>allAspects(s).filter(id=>row.disciplines.includes(rows.get(id).discipline)).length/allAspects(s).length;return score(b)-score(a);});
  // Bounded per discipline; report candidate counts rather than assuming
  // a fruitless bounded search proves impossibility.
  let attempts=0,selected=null;
  for(const spec of valid.slice(0,32)){attempts++;if(qualifySpec(spec)&&seeds.map(seed=>measures(gen({...spec,seed}))).every(m=>sufficient(m,required))){selected=spec;break;}}
  if(selected)expansions.push({addedDiscipline:added,spec:selected,attempts,structuralOptions:valid.length});
 }
 const result={required,sameTier,expansions};cache.set(key,result);return result;
}
// Determine maximum number of non-duplicating proposed replacement types per
// effect. Existing qualified task types are never changed. Ties follow stable
// existing type order; this is merely a review shortlist.
function chooseNonDuplicate(open,occupied){
 let best=[];
 function dfs(i,used,choices){
  if(i===open.length){if(choices.length>best.length)best=[...choices];return;}
  for(const c of open[i].sameTier)if(!used.has(c.type)){
   const next=new Set(used);next.add(c.type);dfs(i+1,next,[...choices,{position:open[i].position,...c}]);
  }
  dfs(i+1,used,choices);
 }
 dfs(0,new Set(occupied),[]);return best;
}
function buildReview(){
 const a=audit(),openById=new Map(),output=[];
 for(const row of a.uncoveredRows){const r={...row,...alternatives(row)};if(!openById.has(row.effectId))openById.set(row.effectId,[]);openById.get(row.effectId).push(r);}
 for(const [id,open] of openById){
  const occupied=entries.get(id).tasks.filter((_,i)=>!open.some(r=>r.position===i+1)).map(x=>x.type);
  const proposals=chooseNonDuplicate(open,occupied);
  for(const row of open){const equivalent=proposals.find(x=>x.position===row.position)??null;output.push({...row,equivalent,decision:equivalent?'equivalent-type-review':row.expansions.length?'expanded-discipline-review':'blocked-review'});}
 }
 const stats={};for(const r of output)stats[r.decision]=(stats[r.decision]??0)+1;
 const byType={};for(const r of output){const s=byType[r.type]??={positions:0,equivalent:0,expanded:0,blocked:0};s.positions++;s[r.decision==='equivalent-type-review'?'equivalent':r.decision==='expanded-discipline-review'?'expanded':'blocked']++;}
 return {status:'REVIEW_ONLY_NOT_RUNTIME',positions:output.length,stats,byType,rows:output};
}
if(require.main===module)console.log(JSON.stringify(buildReview(),null,2));
module.exports=Object.freeze({buildReview,requirements,sufficient,chooseNonDuplicate});
