'use strict';
// Pure bounded optical planner. F-036 cast lifecycle lives in optical_cast.js.
const {ok,int,id}=require('./modular_transaction'),g=require('./ray_engine'),z=require('./nullzone_engine');
const {EPS,unit,dot,key,cell,point}=g;
const SPELL=require('./spellcraft').pairKey('heiligeslicht','umlenkfeld');
const rules=rank=>{ok(int(rank,1,4),'INVALID_RANK');return {range:2+2*rank,nodes:rank,duration:rank+1};};
const index=n=>Number.isFinite(n)&&n>=1&&n<=4;
const fraction=n=>Number.isFinite(n)&&n>=0&&n<=1;
function incidence(direction,normal){const d=unit(direction),n=unit(normal),c=-dot(d,n);ok(c>=-EPS,'WRONG_SURFACE_NORMAL');return {d,n,c:Math.max(0,Math.min(1,c))};}
function reflect(direction,normal){const {d,n,c}=incidence(direction,normal);return unit({x:d.x+2*c*n.x,y:d.y+2*c*n.y});}
function refract(direction,normal,n1,n2){ok(index(n1)&&index(n2),'INVALID_REFRACTIVE_INDEX');const {d,n,c}=incidence(direction,normal),eta=n1/n2,k=1-eta*eta*(1-c*c);if(k< -EPS)return {tir:true,direction:reflect(d,n)};return {tir:false,direction:unit({x:eta*d.x+(eta*c-Math.sqrt(Math.max(0,k)))*n.x,y:eta*d.y+(eta*c-Math.sqrt(Math.max(0,k)))*n.y})};}
function validateNode(n,rank,arena){ok(n&&id(n.id)&&cell(n.position,arena)&&typeof n.magical==='boolean'&&['reflect','refract','disperse','split','focus'].includes(n.kind)&&fraction(n.transmission),'INVALID_OPTIC_NODE');const min={reflect:1,refract:2,split:2,disperse:3,focus:3}[n.kind];ok(!n.magical||rank>=min,'OPTIC_RANK_REQUIRED');if(n.kind==='reflect'||n.kind==='refract'||n.kind==='disperse')unit(n.normal);if(n.kind==='refract'||n.kind==='disperse')ok(index(n.n1),'INVALID_REFRACTIVE_INDEX');if(n.kind==='refract')ok(index(n.n2),'INVALID_REFRACTIVE_INDEX');if(n.kind==='focus')unit(n.direction);if(n.kind==='split'||n.kind==='disperse'){ok(Array.isArray(n.branches)&&n.branches.length>=2&&n.branches.length<=3&&n.branches.every(b=>b&&fraction(b.weight)&&b.weight>0),'INVALID_BRANCHES');ok(n.branches.reduce((a,b)=>a+b.weight,0)<=1+EPS,'ENERGY_CREATION');for(const b of n.branches)if(n.kind==='split')unit(b.direction);else ok(index(b.n2),'INVALID_REFRACTIVE_INDEX');}}
function outputs(n,d,e,rank){const power=e*n.transmission;if(n.kind==='reflect')return [{direction:reflect(d,n.normal),energy:power}];if(n.kind==='focus')return [{direction:unit(n.direction),energy:power}];if(n.kind==='split')return n.branches.map(b=>({direction:unit(b.direction),energy:power*b.weight}));const rs=(n.kind==='disperse'?n.branches:[{n2:n.n2,weight:1}]).map(b=>({...refract(d,n.normal,n.n1,b.n2),energy:power*b.weight}));ok(rs.every(b=>!b.tir||!n.magical||rank===4),'TIR_RANK_REQUIRED');return rs;}
// All inputs are authoritative/private host snapshots. No caller-supplied visible flags from client.
// Whole-tree budget counts entered cells and encountered active optical nodes across branches.
function plan(s,{rank,source,nodes=[],hostCheck}={}){require('./cast_engine').validateState(s);const q=rules(rank);ok(hostCheck?.authorized===true&&source&&id(source.id)&&cell(source.position,s.arena)&&Number.isFinite(source.energy)&&source.energy>0&&source.energy<=1000000,'OPTICAL_SOURCE_REQUIRED');ok(Array.isArray(hostCheck.accessibleCells)&&hostCheck.accessibleCells.every(p=>cell(p,s.arena)),'OPTICAL_ACCESS_REQUIRED');const access=new Set(hostCheck.accessibleCells.map(key));ok(access.has(key(source.position))&&!g.terrain(s,source.position),'OPTICAL_SOURCE_UNAVAILABLE');const direction=unit(source.direction);ok(Array.isArray(nodes)&&nodes.length<=32,'INVALID_OPTIC_NODES');const byCell=new Map(),ids=new Set();for(const n of nodes){validateNode(n,rank,s.arena);ok(access.has(key(n.position))&&!g.terrain(s,n.position)&&key(n.position)!==key(source.position)&&!byCell.has(key(n.position))&&!ids.has(n.id),'OPTIC_NODE_UNAVAILABLE');byCell.set(key(n.position),n);ids.add(n.id);}ok(nodes.filter(n=>n.magical).length<=q.nodes,'OPTICAL_NODE_BUDGET');
 let steps=0,usedNodes=0,absorbed=0;const segments=[],ends=[],queue=[{origin:source.position,direction,energy:source.energy,seen:new Set()}];const terminal=(b,p,reason)=>ends.push({position:p,energy:b.energy,reason});
 const obstacle=p=>g.terrain(s,p)||(!access.has(key(p))?'unavailable':null);
 while(queue.length){const b=queue.shift();let last=point(b.origin.x,b.origin.y),continued=false;const cells=[];if(b.energy<=0)continue;for(const step of g.walk(s.arena,b.origin,b.direction,q.range-steps)){const hit=step.sides.map(obstacle).find(Boolean)||obstacle(step.cell);if(hit){terminal(b,last,hit);continued=true;break;}steps++;last=step.cell;cells.push(last);const n=byCell.get(key(last));if(!n||n.magical&&z.contains(s,last))continue;if(b.seen.has(n.id)||usedNodes>=q.nodes){terminal(b,last,b.seen.has(n.id)?'cycle':'node-budget');continued=true;break;}usedNodes++;const next=outputs(n,b.direction,b.energy,rank);const outEnergy=next.reduce((a,x)=>a+x.energy,0);ok(outEnergy<=b.energy+EPS*Math.max(1,b.energy),'ENERGY_CREATION');absorbed+=Math.max(0,b.energy-outEnergy);for(const x of next)if(x.energy>0)queue.push({origin:last,direction:x.direction,energy:x.energy,seen:new Set([...b.seen,n.id])});continued=true;break;}
 if(cells.length)segments.push({from:point(b.origin.x,b.origin.y),cells,energy:b.energy});if(!continued)terminal(b,last,'range-budget');}
 const remaining=ends.reduce((a,b)=>a+b.energy,0);ok(Math.abs(remaining+absorbed-source.energy)<=EPS*Math.max(1,source.energy),'ENERGY_LEDGER_MISMATCH');return {steps,usedNodes,segments,ends,sourceEnergy:source.energy,absorbed,remaining};}
// Only visible cells, no directions, hidden IDs, termination reasons or unseen coordinates.
function visibleCells(result,isVisible){ok(typeof isVisible==='function','VIEWER_FILTER_REQUIRED');const seen=new Set(),out=[];for(const seg of result.segments)for(const p of seg.cells)if(isVisible(p)===true&&!seen.has(key(p))){seen.add(key(p));out.push(point(p.x,p.y));}return out;}
// Direct ray to a selected surface. Blocking endpoints only for confirmed structural work.
function direct(s,from,to,rank,accessibleCells,surface=false){
 ok(cell(from,s.arena)&&cell(to,s.arena)&&Array.isArray(accessibleCells)&&accessibleCells.every(p=>cell(p,s.arena)),'INVALID_FOCUS_PATH');
 const allowed=new Set(accessibleCells.map(key)),path=[point(from.x,from.y)];
 const clear=p=>allowed.has(key(p))&&!g.terrain(s,p,{barriers:true})&&!z.contains(s,p);
 ok(clear(from),'FOCUS_BLOCKED');
 for(const step of g.walk(s.arena,from,{x:to.x-from.x,y:to.y-from.y},rules(rank).range)){
  const p=step.cell,last=key(p)===key(to);
  ok(step.inside&&step.sides.every(clear)&&(clear(p)||last&&surface&&allowed.has(key(p))&&
   g.terrain(s,p)==='terrain'&&!z.contains(s,p)&&!require('./cast_engine').activeBarriers(s).some(b=>key(b)===key(p))),'FOCUS_BLOCKED');
  path.push(p);if(last)return path;
 }
 throw Error('FOCUS_RANGE');
}
module.exports={direct,SPELL,rules,reflect,refract,plan,visibleCells};
