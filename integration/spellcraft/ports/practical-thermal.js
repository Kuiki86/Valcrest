'use strict';
// THE-010 (decision 55) isolated Feuer-Frost test vessel. The original #163
// ice/water lesson remains the complete teaching assessment. The vessel runs
// every heat mark through the actual Combat 2.0 element engine via the
// canonical environmental adapter: one instrumented cell per teaching mark
// (4 mass units x 6 marks = 24 cells). Fire melts an ice cell to water;
// heat beyond the 24-mark limit can only turn water into steam; frost
// refreezes water. Cell marks are station coordinates, not damage, status or
// temperature values; no Feuer/Frost damage rule is used or changed.
const env=require('../valcrest_spellcraft_work/environmental_engine');
const journal=require('../valcrest_spellcraft_work/combat_chronicle');
const elements=require('../../../data/combat-elements.js');
const {ok,int}=require('../valcrest_spellcraft_work/modular_transaction');
const stamps=require('./practical-research-policy').engineStamps;
const taskId='THE-010',revision=stamps[taskId],MARKS=6,MASS=4,CELLS=MASS*MARKS,WIDTH=6;
const cell=i=>({x:i%WIDTH,y:Math.floor(i/WIDTH),z:0});
const host=Object.freeze({elements});
function vessel(initial){
 const s=journal.start({mode:'combat',revision:0,arena:{width:WIDTH,height:CELLS/WIDTH,blocked:[],protected:[],nullzone:[]},
  actors:{instrument:{hp:10,maxHp:10,mana:0,actions:0,position:{x:0,y:0,z:0},progress:{coreMastery:{},characterLevel:1},learnedFusions:[],harmony:50}},effects:{},receipts:{},outbox:[]},'the010-vessel');
 const tiles=Array.from({length:CELLS},(_,i)=>{const p=cell(i);return {x:p.x,y:p.y};});
 const zones=tiles.map((p,i)=>({x:p.x,y:p.y,type:i<initial?'wet':'ice',duration:3}));
 return {s,arena:{tiles,objects:[],zones,round:0}};
}
const typeAt=(arena,i)=>{const p=cell(i),z=arena.zones.filter(z=>z.x===p.x&&z.y===p.y);ok(z.length<=1,'THERMAL_CELL_AMBIGUOUS');return z[0]?.type??'empty';};
const count=(arena,type)=>Array.from({length:CELLS},(_,i)=>typeAt(arena,i)).filter(t=>t===type).length;
function apply(s,arena,element,i){
 const r=env.plan(s,arena,{hostConfirmed:true,element,position:cell(i),power:1},host);
 ok(r.changes.every(c=>c.kind==='zone'),'THERMAL_UNEXPECTED_CHANGE');
 return r.arena;
}
function execute(spec,answer){
 ok(spec?.taskId===taskId&&spec.practice===false&&spec.mass===MASS&&int(spec.initial,0,CELLS)&&spec.initial%3===0&&
  answer&&Object.keys(answer).sort().join(',')==='fire,frost'&&int(answer.fire,0,24)&&answer.fire%3===0&&int(answer.frost,0,12)&&answer.frost%3===0,'THERMAL_INPUT');
 let {s,arena}=vessel(spec.initial),steam=0,starved=0;
 for(let n=0;n<answer.fire;n++){
  const ice=Array.from({length:CELLS},(_,i)=>i).find(i=>typeAt(arena,i)==='ice');
  // Past the 24-mark limit the only native target left is liquid water.
  const i=ice??Array.from({length:CELLS},(_,i)=>i).reverse().find(i=>typeAt(arena,i)==='wet');
  if(i===undefined){steam++;continue;}
  const before=typeAt(arena,i);arena=apply(s,arena,'feuer',i);
  const after=typeAt(arena,i);ok(before==='ice'?after==='wet':after==='steam','THERMAL_NATIVE_HEAT');
  if(after==='steam')steam++;
 }
 const peak=count(arena,'wet');
 for(let n=0;n<answer.frost;n++){
  const i=Array.from({length:CELLS},(_,i)=>i).reverse().find(i=>typeAt(arena,i)==='wet');
  if(i===undefined){starved++;continue;}
  arena=apply(s,arena,'frost',i);ok(typeAt(arena,i)==='ice','THERMAL_NATIVE_FROST');
 }
 const liquid=count(arena,'wet');
 return {passed:steam===0&&starved===0&&liquid===MARKS*spec.target,revision,peakLiquidMarks:peak,liquidMarks:liquid,steam,frostWithoutWater:starved,
  authorizing:false,engine:'environmental_engine.plan/combat-elements.apply'};
}
module.exports=Object.freeze({taskId,revision,execute});
