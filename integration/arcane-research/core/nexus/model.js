(function(root){'use strict';
// Isolated teaching lab based on the unchanged historical hex/relations/connected functions.
const core=typeof module!=='undefined'?require('../core-reference'):root.Valcrest;
const revision='nexus-teaching-001',tiles=[...new Set(core.relations.flat())].filter(x=>x!=='Feuer'&&x!=='Frost');
const key=([q,r])=>`${q},${r}`,parse=k=>k.split(',').map(Number),distance=(a,b)=>{const [q,r]=parse(a),[Q,R]=parse(b);return Math.max(Math.abs(q-Q),Math.abs(r-R),Math.abs(q-Q+r-R));};
function rotate(pair,n){let [q,r]=pair;for(let i=0;i<n;i++)[q,r]=[-r,q+r];return [q,r];}
function generate(tier,seed){if(![1,2,3].includes(tier)||!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error('BAD_NEXUS_SPEC');
 const rotation=seed%6,turn=k=>key(rotate(k,rotation)),radius=tier===1?1:2,short=!!(Math.floor(seed/6)%2);
 const start=turn(tier===1?[-1,0]:[-2,0]),goal=turn(tier===1?[1,0]:[2,0]);
 const goals={[goal]:tier===1?'Temperatur':'Frost'};if(tier===3)goals[turn(short?[1,1]:[0,2])]='Materie';
 const possible=tier===1?[[0,0],[0,-1],[0,1]]:[[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1],[-1,-1]];
 const cells=possible.map(turn).filter(k=>!Object.hasOwn(goals,k)&&k!==start),fixed={[start]:'Feuer',...goals},budget=tier===1?1:tier===2?4:short?3:4;
 const p={revision,tier,seed,radius,start,goals,fixed,cells,tiles:[...tiles],budget,minimum:tier===3};
 // Geometric teaching bounds: one bridge at radius 1; four hex steps to Frost;
 // Materie at distance 2 from the straight bridge needs an extra tile.
 return p;
}
function inputValid(p,answer){return !!answer&&typeof answer==='object'&&!Array.isArray(answer)&&Object.keys(answer).every(k=>p.cells.includes(k)&&p.tiles.includes(answer[k]));}
function evaluate(p,answer){if(!inputValid(p,answer))return {valid:false,ok:false,used:0,reached:[],feedback:'Ungültige Platzierung.'};const used=Object.keys(answer).length,board={...p.fixed,...answer};const reached=Object.keys(p.goals).map(goal=>core.connected(board,p.start,goal));const ok=used<=p.budget&&reached.every(Boolean);return {valid:true,ok,used,reached,feedback:used>p.budget?'Zu viele Plättchen.':ok?'Alle Zielaspekte sind verbunden.':'Noch nicht alle Zielaspekte sind verbunden.'};}
// Independent DFS reachability over the occupied graph, not core.connected.
function reachable(p,board){const occupied=Object.keys(board),seen=new Set();function visit(k){if(seen.has(k))return;seen.add(k);for(const n of occupied){if(!seen.has(n)&&distance(k,n)===1&&core.relations.some(([a,b])=>(a===board[k]&&b===board[n])||(b===board[k]&&a===board[n])))visit(n);}}visit(p.start);return Object.keys(p.goals).every(k=>seen.has(k));}
// Enumerate exact tile counts, stop at first successful count, collect every minimum solution.
function solve(p){for(let size=0;size<=p.budget;size++){const solutions=[];function search(i,remaining,a){if(remaining===0){if(reachable(p,{...p.fixed,...a}))solutions.push({...a});return;}if(p.cells.length-i<remaining)return;const k=p.cells[i];search(i+1,remaining,a);for(const tile of p.tiles){a[k]=tile;search(i+1,remaining-1,a);delete a[k];}}search(0,size,{});if(solutions.length)return {minimum:size,solutions};}return {minimum:null,solutions:[]};}
const api={revision,generate,evaluate,solve};if(typeof module!=='undefined')module.exports=api;else root.NexusTeaching=api;
})(typeof globalThis!=='undefined'?globalThis:this);
