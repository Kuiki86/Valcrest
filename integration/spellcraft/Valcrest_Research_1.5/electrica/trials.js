'use strict';
// The same pure optics functions run in browser and combat. See build.py.
const reflected=typeof module==='object'?require('../../valcrest_spellcraft_work/engine_1.7.12/optics_engine').reflect:globalThis.valcrestReflect;
const fulcrum=typeof module==='object'?require('../core').models.lever:science.models.lever;
const circuitReading=typeof module==='object'?require('./lesson').measure:measure;
const loads=[[2,2,1],[3,2,2],[2,3,3]];
function weigh(stage,slot){
 if(!Number.isInteger(stage)||!loads[stage]||![1,2,3,4].includes(slot))throw Error('Ungültiger Haken');
 const [left,arm,right]=loads[stage],a=fulcrum({force:left,arm}),b=fulcrum({force:right,arm:slot});
 return {left,arm,right,slot,a,b,sign:Math.sign(b-a),win:b===a};
}
function mirror(stage,slot){
 if(![0,1,2].includes(stage)||![1,2,3,4,5].includes(slot))throw Error('Ungültige Spiegelstellung');
 const alpha=(15*slot)*Math.PI/180,n={x:-Math.cos(alpha),y:-Math.sin(alpha)};
 const out=reflected({x:1,y:0},n),goal=[-90,-30,-120][stage]*Math.PI/180;
 const target={x:Math.cos(goal),y:Math.sin(goal)};
 return {out,n,target,win:Math.hypot(out.x-target.x,out.y-target.y)<1e-8};
}
function nodeRead(stage){
 if(![0,1,2].includes(stage))throw Error('Ungültiger Knoten');
 const m=circuitReading(2,[8,12,4][stage]);
 return {all:Math.round(4*m.total),lamp:Math.round(4*m.lampI),other:Math.round(4*m.i)};
}
if(typeof module==='object')module.exports={weigh,mirror,nodeRead};
