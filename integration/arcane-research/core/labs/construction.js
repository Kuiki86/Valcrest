/* Optional local building experiments. Reuse original optical ray tracer and DC network kernel.
   These are not a second completion service and do not award research progress. */
(function(root){'use strict';const optics=typeof module==='object'?require('../core-reference'):root.Valcrest,hex=typeof module==='object'?require('./reference/hextech/circuit'):root.Hextech;
const validSeed=s=>Number.isInteger(s)&&s>=0&&s<=0xffffffff;
const mirrorAll=Array.from({length:6},(_,y)=>Array.from({length:8},(_,x)=>`${x},${y}`)).flat().filter(k=>!['0,3','7,3'].includes(k));
const parts=['wire','r2','r4','r8','r12','lamp','open','closed'];
function generate(kind,seed){if(!validSeed(seed)||!['optics','circuit'].includes(kind))throw Error('BAD_BUILD_SPEC');if(kind==='optics'){
 let x=1+(seed%2),x2=4+(Math.floor(seed/2)%2),y=[1,2,4,5][Math.floor(seed/4)%4],slots=[`${x},3`,`${x},${y}`,`${x2},${y}`,`${x2},3`,`${x+1},${y}`,`${x2+1},3`];return {kind,seed,slots,base:{},point:[x,y],budget:4};}
 const voltage=[6,8,12][seed%3],r=[2,4,8][Math.floor(seed/3)%3],base={'0-1':'wire','2-3':'lamp','3-8':'wire','8-13':'wire','13-18':'wire','17-18':'wire','16-17':'wire','15-16':'wire'};
 return {kind,seed,slots:['1-2','1-6','6-7','2-7'],base,voltage,target:voltage/(r+4),limit:3};}
function valid(p,a,free=false){if(!a||typeof a!=='object'||Array.isArray(a))return false;let allowed=free?(p.kind==='optics'?mirrorAll:hex.edges.map(e=>e.id)):p.slots,palette=p.kind==='optics'?[0,1]:free?parts:['wire','r2','r4','r8','r12','open'];return Object.keys(a).every(k=>allowed.includes(k)&&palette.includes(a[k]));}
function evaluate(p,a,free=false){if(!valid(p,a,free))return {valid:false,ok:false};if(p.kind==='optics'){const trace=optics.trace(a),object=trace.path.some(([x,y])=>x===p.point[0]&&y===p.point[1]),used=Object.keys(a).length;return {valid:true,ok:!free&&trace.hit&&object&&used<=p.budget,trace,object,used};}
 const b=free?a:{...p.base,...a},z=hex.solve(b,p.voltage,p.limit),lamp=z.parts['2-3'],current=lamp?.type==='lamp'?Math.abs(lamp.current):null;return {valid:true,ok:!free&&z.status==='ok'&&current!==null&&Math.abs(current-p.target)<1e-8,board:b,z,current};}
function solve(p){const palette=p.kind==='optics'?[0,1]:['wire','r2','r4','r8','r12','open'];let solutions=[],checked=0;function search(i,a){if(i===p.slots.length){checked++;if(evaluate(p,a).ok)solutions.push({...a});return;}search(i+1,a);const k=p.slots[i];for(const v of palette){a[k]=v;search(i+1,a);delete a[k];}}search(0,{});return {solutions,checked};}
const api={generate,evaluate,solve,mirrorAll,parts};if(typeof module==='object')module.exports=api;else root.ResearchConstruction=api;
})(globalThis);
