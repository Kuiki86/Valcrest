(function(root){'use strict';
const C=typeof module==='object'?require('./catalog'):root.NexusCatalog,core=typeof module==='object'?require('../core-reference'):root.Valcrest;
// The existing revision historically used these contextual edges while selecting
// a branch path, even though its actual board uses only legacy relations.
// Preserve every previously valid seeded board. If that first choice cannot
// branch in the legacy graph, choose from valid legacy paths instead.
// Future contextual additions must never affect persisted generic puzzles.
const frozenBranchContexts=[C.dynamicsContext,C.loadContext,C.electricaContext];
const genericBranchRelations=C.relations.filter(e=>!e.context||frozenBranchContexts.includes(e.context));
const revision='W18-nexus-local-2',names=new Map(C.aspects.map(a=>[a.id,a])),edgeMap=new Map(C.legacyRelations.map(e=>[e.from+'>'+e.to,e])),contextMaps=new Map(C.contexts.map(context=>[context,new Map(C.relationsFor(context).map(e=>[e.from+'>'+e.to,e]))]));
const id=k=>k.join(','),coord=k=>k.split(',').map(Number),distance=(a,b)=>{let [x,y]=coord(a),[u,v]=coord(b);return Math.max(Math.abs(x-u),Math.abs(y-v),Math.abs(x+y-u-v));};
const link=(a,b,causal=false,context)=>{const map=context===undefined?edgeMap:contextMaps.get(context);const e=map?.get(a+'>'+b);return !!e&&(!causal||e.causal);};
const rotate=([q,r],n)=>{while(n--)[q,r]=[-r,q+r];return [q,r];};
const rng=seed=>{let s=seed>>>0;return n=>{s=(s+0x9e3779b9)>>>0;let x=s;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return ((x^(x>>>15))>>>0)%n;};};
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.values(o).forEach(freeze);Object.freeze(o);}return o;};
// Higher-tier network study: use only existing, directed catalogue relations.
// A genuine conceptual diamond (two different intermediate aspects) is embedded
// in a larger spatial network; optional placement routes add geometric choice.
const advancedTypes=new Set([0,1,4,9]);
const advancedPaths=new Map();
function advanced(type,tier,seed){
 const R=rng(seed),rotation=R(6),len=tier===4?6:8,paths=advancedPaths.get(len)??[];
 const outs=a=>C.legacyRelations.filter(e=>e.from===a).map(e=>e.to);
 function extend(path){if(path.length===len){const goals=outs(path.at(-1)).filter(v=>!path.includes(v));
  const i=path.findIndex((v,i)=>i>0&&i<path.length-1&&outs(path[i-1]).some(x=>x!==v&&!path.includes(x)&&link(x,path[i+1])));
  if(i===len-2&&goals.length>=2&&new Set(path.map(v=>names.get(v).discipline)).size>=2)paths.push({path,goals,i});return;}
  for(const v of outs(path.at(-1)))if(!path.includes(v))extend([...path,v]);}
 if(!advancedPaths.has(len)){for(const a of C.legacyAspects)extend([a.id]);advancedPaths.set(len,freeze(paths));}
 const {path,goals,i}=paths[R(paths.length)],k=(q,r)=>id(rotate([q,r],rotation));
 const coords=tier===4?[[-3,0],[-2,0],[-1,0],[0,0],[0,1],[1,1]]:[[-4,0],[-3,0],[-2,0],[-1,0],[0,0],[1,0],[1,1],[2,1]];
 const fixed={},slots={},witness={},sources=[],targets=[],requireSlots=[],pairs=[],initial={};
 const put=(q,r,kind,aspect)=>{const cell=k(q,r);fixed[cell]={kind,aspect};return cell;};
 const slot=(q,r,kind,allowed)=>{const cell=k(q,r),values=[...new Set(allowed)];for(let j=values.length-1;j>0;j--){const u=R(j+1);[values[j],values[u]]=[values[u],values[j]];}slots[cell]={kind,allowed:values};return cell;};
 sources.push(put(...coords[0],'source',path[0]));
 const diamond=outs(path[i-1]).filter(x=>link(x,path[i+1])&&(!path.includes(x)||x===path[i]));
 for(let j=1;j<len;j++){const v=path[j],other=C.legacyAspects.filter(a=>a.discipline===names.get(v).discipline&&a.id!==v&&!path.includes(a.id)).map(a=>a.id),options=j===i?diamond:[v,...(other.length?[other[R(other.length)]]:[])];
  const cell=slot(...coords[j],j===len-1&&type===9?'junction':j===i?'bridge':'free',options);witness[cell]=v;if(type===9&&j===len-1)requireSlots.push(cell);}
 // The two middle positions are equidistant from predecessor and successor.
 const [q,r]=coords[i-1];slot(q+1,r,'bridge',diamond);
 // Additional plausible, but non-mandatory, side studies. They cannot be counted
 // as a substitute for reaching the actual goals, and spend the same budget.
 const extra=tier===4?[[-2,1],[-1,1]]:[[-3,1],[-2,1],[-1,1]];
 for(let j=0;j<extra.length;j++){let v=path[j+1];slot(...extra[j],'free',[v]);}
 const [x,y]=coords.at(-1);const two=type===1||type===9;let gs=[...goals];if(R(2))gs.reverse();targets.push(put(x+1,y,'target',gs[0]));if(two)targets.push(put(x,y+1,'target',gs[1]));
 const p={revision,type,tier,seed,radius:tier,fixed,slots,sources,targets,requireSlots,pairs,cycle:false,causal:false,optimal:type===4||type===9,initial,budget:Object.keys(witness).length+2,advanced:true};
 const cells=core.hex(tier).map(id);if([...Object.keys(fixed),...Object.keys(slots)].some(x=>!cells.includes(x))||!raw(p,witness).pass)throw Error('NEXUS_ADVANCED_WITNESS');
 const s=solve(p);if(s.minimum===null)throw Error('NEXUS_ADVANCED_NO_SOLUTION');p.budget=s.minimum+(p.optimal?0:1);return freeze(p);
}
// Exact solver for the advanced network family: enumerate all simple directed
// source-to-target paths in the position/aspect graph, then join compatible
// assignments. Every connected solution contains such a path for each goal.
// Required slots must be on the union or supplied separately; currently only
// the shared junction is required and lies on every path to either target.
function solveAdvanced(p){
 const domains={...Object.fromEntries(Object.entries(p.fixed).map(([k,v])=>[k,[v.aspect]])),...Object.fromEntries(Object.entries(p.slots).map(([k,v])=>[k,v.allowed]))};
 const keys=Object.keys(domains),adj=Object.fromEntries(keys.map(k=>[k,keys.filter(x=>distance(k,x)===1)]));let checked=0,minimum=Infinity,solutions=new Map();
 function paths(target){let result=[];function dfs(k,v,seen,a){checked++;if(k===target){result.push({...a});return;}for(const n of adj[k])if(!seen.has(n))for(const w of domains[n])if(link(v,w,p.causal,p.context)){let next={...a};if(Object.hasOwn(p.slots,n))next[n]=w;if(Object.keys(next).length>p.budget)continue;dfs(n,w,new Set([...seen,n]),next);}}
  const start=p.sources[0];dfs(start,domains[start][0],new Set([start]),{});return result;}
 const all=p.targets.map(paths);function combine(i,a){checked++;if(i===all.length){if(!p.requireSlots.every(k=>Object.hasOwn(a,k))||Object.keys(a).length>p.budget)return;const used=Object.keys(a).length;if(used>minimum)return;if(used<minimum){minimum=used;solutions.clear();}const key=JSON.stringify(Object.entries(a).sort());solutions.set(key,{...a});return;}
  for(const b of all[i]){if(Object.entries(b).some(([k,v])=>Object.hasOwn(a,k)&&a[k]!==v))continue;const next={...a,...b};if(Object.keys(next).length<=Math.min(p.budget,minimum))combine(i+1,next);}}
 combine(0,{});return {minimum:Number.isFinite(minimum)?minimum:null,solutions:[...solutions.values()],checked};
}

function generate(type,tier,seed){if(!Number.isInteger(type)||type<0||type>9||!Number.isInteger(tier)||tier<1||tier>5||!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error('NEXUS_SPEC');
 if(tier>=4&&advancedTypes.has(type))return advanced(type,tier,seed);
 const R=rng(seed),rotation=R(6),prefix=Object.keys(C.groups)[R(8)],radius=tier;const minTier=[1,2,1,2,2,2,2,2,2,3][type];if(tier<minTier)throw Error('NEXUS_TIER');
 const k=(q,r)=>id(rotate([q,r],rotation));let fixed={},slots={},witness={},initial={},sources=[],targets=[],requireSlots=[],pairs=[],cycle=false,causal=type===6,optimal=type===4||type===9;
 const field=(q,r,kind,value)=>{let cell=k(q,r);fixed[cell]={kind,aspect:value};return cell;};
 const slot=(q,r,kind,correct,domain)=>{let cell=k(q,r),distractors=C.legacyAspects.filter(a=>a.discipline===names.get(correct).discipline&&a.id!==correct).map(a=>a.id);let opts=[...new Set([correct,...(domain??[distractors[R(distractors.length)],distractors[R(distractors.length)]])])]; // seed-dependent finite palette; no automatic reveal via order
 for(let i=opts.length-1;i>0;i--){let j=R(i+1);[opts[i],opts[j]]=[opts[j],opts[i]];}slots[cell]={kind,allowed:opts};witness[cell]=correct;return cell;};
 if(type===7){ // thermic water phase cycle; three distinct aspects, closed directed circuit
  const a=field(0,0,'source','THE6'),b=slot(1,0,'bridge','THE7',['THE2','THE3']),c=slot(0,1,'anchor','THE8',['THE4','THE5']);sources=[a];targets=[b,c];requireSlots=[b,c];cycle=true;
 }else if(type===8){ // two conceptual inputs to a joint node, both must reach it
  const branches=[['MEC3','MEC5','MEC6'],['ELE3','ELE4','ELE5'],['ALC2','ALC7','ALC8'],['THE2','THE3','THE5'],['MAT1','MAT7','MAT8'],['VIT2','VIT5','VIT6']].filter(([a,b,c])=>link(a,c)&&link(b,c));
  const [a,b,c]=branches[R(branches.length)];sources=[field(-1,0,'source',a),field(0,-1,'source',b)];let n=slot(0,0,'junction',c);targets=[n];requireSlots=[n];
 }else if(type===3){ // a specific stabilizing relation, not a new game stability stat
  const a=field(-1,0,'source','ARC7'),b=slot(0,0,'anchor','ARC8',['ARC4','ARC2']),c=field(1,0,'target','ARC6');sources=[a];targets=[c];requireSlots=[b];pairs=[[b,'ARC8']];
 }else if(type===6){ // consecutive causal arrows, never reverse conceptual arrows
  const chains=[['ARC4','ARC5','ARC6'],['THE1','THE2','THE3'],['THE6','THE7','THE8'],['OPT3','OPT4','OPT5']];let seq=chains[R(chains.length)];sources=[field(-1,0,'source',seq[0])];slot(0,0,'bridge',seq[1]);targets=[field(1,0,'target',seq[2])];
 }else{
  const n=Math.min(5,tier+1),len=type===2?Math.min(4,Math.max(3,tier)):Math.max(3,n+1);let paths=[];const branchNeeded=type===1||type===9;for(const group of Object.keys(C.groups))for(let off=0;off<=8-len;off++){let q=Array.from({length:len},(_,i)=>group+(off+i+1));if(!branchNeeded||genericBranchRelations.some(e=>e.from===q[len-2]&&!q.includes(e.to)))paths.push(q);}if(tier>=3){for(const e of C.legacyRelations.filter(e=>names.get(e.from).discipline!==names.get(e.to).discipline)){let before=[],after=[];for(let i=1;i<=8;i++){const a=names.get(e.from).discipline+i,b=names.get(e.to).discipline+i;if(link(a,e.from))before.push(a);if(link(e.to,b))after.push(b);}for(const a of before)for(const b of after){let q=[a,e.from,e.to,b];if(!branchNeeded&&len>=4&&!q.some((x,i)=>q.indexOf(x)!==i))paths.push(q);}}}let preferred=paths.filter(q=>q[0].startsWith(prefix));const choices=preferred.length?preferred:paths;let seq=choices[R(choices.length)];if(branchNeeded&&!C.legacyRelations.some(e=>e.from===seq[seq.length-2]&&!seq.includes(e.to))){const eligible=paths.filter(q=>C.legacyRelations.some(e=>e.from===q[q.length-2]&&!q.includes(e.to))),sameDiscipline=eligible.filter(q=>q[0].startsWith(prefix)),safe=sameDiscipline.length?sameDiscipline:eligible;seq=safe[R(safe.length)];}const left=-Math.floor((seq.length-1)/2);const size=seq.length,pos=i=>optimal&&i>=2?[left+i-1,1]:[left+i,0];
  sources=[field(...pos(0),'source',seq[0])];targets=[field(...pos(size-1),'target',seq[size-1])];
  for(let i=1;i<size-1;i++){if(type===2&&size===4&&i===1){field(...pos(i),'fixed',seq[i]);continue;}let kind=type===5&&i===1?'fault':type===2?'filter':type===9&&i===2?'junction':i===1?'bridge':'free';let cell=slot(...pos(i),kind,seq[i],seq.filter(x=>x!==seq[i]).slice(0,3));if(type===5&&i===1)initial[cell]=slots[cell].allowed.find(x=>x!==seq[i]);if(type===2)pairs.push([cell,seq[i]]);}
  if(type===1||type===9){ // secondary goal requiring a branch or shared path
    let parent=seq[size-2],out=C.legacyRelations.filter(e=>e.from===parent&&!seq.includes(e.to));
    let target=out[R(out.length)].to,[q,r]=pos(size-2);targets.push(field(q,r+1,'target',target));
    if(type===9)requireSlots.push(k(...pos(2)));
  }
  if(optimal){ // two equally short routes round a bend, with different placements
    const q=left,correct=seq[1];slot(q,1,'free',correct,seq.slice(0,4));delete witness[k(q,1)];
  }
 }
 const cells=core.hex(radius).map(id);if([...Object.keys(fixed),...Object.keys(slots)].some(x=>!cells.includes(x)))throw Error('NEXUS_GEOMETRY');
 let p={revision,type,tier,seed,radius,fixed,slots,sources,targets,requireSlots,pairs,cycle,causal,optimal,initial,budget:Object.keys(witness).length+(optimal?0:1)};
 if(!raw(p,witness).pass)throw Error('NEXUS_WITNESS '+type+' '+tier+' '+seed);const s=solve(p);if(!s.solutions.length)throw Error('NEXUS_NO_SOLUTION');if(optimal)p.budget=s.minimum;return freeze(p);
}
function valid(p,a){return a!==null&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).every(k=>Object.hasOwn(p.slots,k)&&p.slots[k].allowed.includes(a[k]));}
const board=(p,a)=>({...Object.fromEntries(Object.entries(p.fixed).map(([k,v])=>[k,v.aspect])),...a});
// Cache only geometry of frozen generated puzzles, never the player's board.
const neighborCache=new WeakMap();
function neighborPairs(p){let pairs=Object.isFrozen(p)?neighborCache.get(p):null;if(pairs)return pairs;const cells=[...new Set([...Object.keys(p.fixed),...Object.keys(p.slots)])];pairs=[];for(let i=0;i<cells.length;i++)for(let j=i+1;j<cells.length;j++)if(distance(cells[i],cells[j])===1)pairs.push([cells[i],cells[j]]);if(Object.isFrozen(p))neighborCache.set(p,pairs);return pairs;}
 // Tier IV may contain two disjoint, independently verified study networks.
 // No cross-network edges exist, even if adjacent aspects would otherwise link.
 function componentBoards(p){
   if(!p.advanced||![4,5].includes(p.tier)||!Array.isArray(p.components)||p.components.length!==2)throw Error('NEXUS_COMPONENTS');
  const all=[...Object.keys(p.fixed),...Object.keys(p.slots)],seen=new Set(),sources=[],targets=[];
  const parts=p.components.map(c=>{
   if(!Array.isArray(c.cells)||!Array.isArray(c.sources)||c.sources.length!==1||!Array.isArray(c.targets)||!c.targets.length||c.context!==undefined&&!C.contexts.includes(c.context))throw Error('NEXUS_COMPONENTS');
   for(const k of c.cells){if(!all.includes(k)||seen.has(k))throw Error('NEXUS_COMPONENTS');seen.add(k);}
   if([...c.sources,...c.targets].some(k=>!c.cells.includes(k)||!Object.hasOwn(p.fixed,k)))throw Error('NEXUS_COMPONENTS');
   sources.push(...c.sources);targets.push(...c.targets);
   const within=k=>c.cells.includes(k),{components,...base}=p;
   return {...base,context:c.context,fixed:Object.fromEntries(Object.entries(p.fixed).filter(([k])=>within(k))),slots:Object.fromEntries(Object.entries(p.slots).filter(([k])=>within(k))),sources:c.sources,targets:c.targets,requireSlots:p.requireSlots.filter(within),pairs:p.pairs.filter(([k])=>within(k)),initial:Object.fromEntries(Object.entries(p.initial).filter(([k])=>within(k)))};
  });
  if(seen.size!==all.length||JSON.stringify(sources)!==JSON.stringify(p.sources)||JSON.stringify(targets)!==JSON.stringify(p.targets))throw Error('NEXUS_COMPONENTS');
  return parts;
 }
 function rawComposite(p,a){
  const results=componentBoards(p).map(part=>raw(part,Object.fromEntries(Object.entries(a).filter(([k])=>Object.hasOwn(part.slots,k)))));
  return {pass:results.every(r=>r.pass),arrows:results.flatMap(r=>r.arrows),reached:results.flatMap(r=>r.reached),occupied:results.every(r=>r.occupied),exact:results.every(r=>r.exact),circle:results.every(r=>r.circle)};
 }
 function solveComposite(p){
  const results=componentBoards(p).map(solveAdvanced),checked=results.reduce((n,r)=>n+r.checked,0),minimum=results.reduce((n,r)=>n+(r.minimum??Infinity),0);
  if(!Number.isFinite(minimum)||minimum>p.budget)return {minimum:null,solutions:[],checked};
  const solutions=results[0].solutions.flatMap(x=>results[1].solutions.map(y=>({...x,...y})));
  if(!solutions.every(a=>evaluate(p,a).ok))throw Error('NEXUS_COMPONENT_SOLVER');
  return {minimum,solutions,checked:checked+solutions.length};
 }
 function raw(p,a){if(p.components!==undefined)return rawComposite(p,a);const b=board(p,a),arrows=[],adj=Object.create(null);for(const [x,y] of neighborPairs(p)){if(!Object.hasOwn(b,x)||!Object.hasOwn(b,y))continue;if(link(b[x],b[y],p.causal,p.context)){arrows.push([x,y]);(adj[x]??=[]).push(y);}if(link(b[y],b[x],p.causal,p.context)){arrows.push([y,x]);(adj[y]??=[]).push(x);}}
 // Keep the historical arrow ordering to avoid changing the UI output contract.
 const order=new Map(Object.keys(b).map((k,i)=>[k,i]));arrows.sort((x,y)=>order.get(x[0])-order.get(y[0])||order.get(x[1])-order.get(y[1]));
 const walk=start=>{let seen=new Set(),q=[start];for(let i=0;i<q.length;i++){let x=q[i];if(seen.has(x))continue;seen.add(x);for(const v of adj[x]??[])if(!seen.has(v))q.push(v);}return seen;};
 const visited=p.sources.map(walk),reached=p.targets.map(t=>Object.hasOwn(b,t)&&visited.every(s=>s.has(t)));
 const occupied=p.requireSlots.every(k=>Object.hasOwn(a,k)),exact=p.pairs.every(([k,v])=>a[k]===v);
 const circle=!p.cycle||p.targets.every(t=>walk(t).has(p.sources[0]))&&new Set([p.sources[0],...p.targets].map(k=>b[k])).size===p.targets.length+1;
 return {pass:reached.every(Boolean)&&occupied&&exact&&circle,arrows,reached,occupied,exact,circle};}

function evaluate(p,a){if(!valid(p,a))return {valid:false,ok:false,used:0,reached:[],arrows:[]};let r=raw(p,a),used=Object.keys(a).length;return {valid:true,ok:r.pass&&used<=p.budget,used,...r};}
// Independent transitive closure over adjacency matrix; exhaustive finite domains.
function solve(p){if(p.components!==undefined)return solveComposite(p);if(p.advanced)return solveAdvanced(p);const keys=Object.keys(p.slots);let minimum=Infinity,solutions=[],checked=0;function search(i,a){if(i<keys.length){let k=keys[i];search(i+1,a);for(const v of p.slots[k].allowed){a[k]=v;search(i+1,a);delete a[k];}return;}
  checked++;let used=Object.keys(a).length;if(used>p.budget||used>minimum||!p.requireSlots.every(k=>a[k])||!p.pairs.every(([k,v])=>a[k]===v))return;let b=board(p,a),cells=Object.keys(b),n=cells.length,m=cells.map((x,i)=>cells.map((y,j)=>i===j||distance(x,y)===1&&link(b[x],b[y],p.causal,p.context)));for(let k=0;k<n;k++)for(let i=0;i<n;i++)if(m[i][k])for(let j=0;j<n;j++)m[i][j] ||= m[k][j];let reaches=(x,y)=>cells.includes(x)&&cells.includes(y)&&m[cells.indexOf(x)][cells.indexOf(y)];if(!p.targets.every(t=>p.sources.every(s=>reaches(s,t))))return;if(p.cycle&&(!p.targets.every(t=>reaches(t,p.sources[0]))||new Set([p.sources[0],...p.targets].map(k=>b[k])).size!==p.targets.length+1))return;
  if(used<minimum){minimum=used;solutions=[];}solutions.push({...a});}
 search(0,{});return {minimum:Number.isFinite(minimum)?minimum:null,solutions,checked};}
function check(p,a){if(p.revision!==revision||p.context!==undefined)throw Error('NEXUS_REVISION');return evaluate(generate(p.type,p.tier,p.seed),a);}
const api={revision,generate,evaluate,solve,check,distance,link,minTiers:[1,2,1,2,2,2,2,2,2,3]};if(typeof module==='object')module.exports=api;else root.Nexus2=api;
})(globalThis);
