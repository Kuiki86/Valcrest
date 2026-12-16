'use strict';
// OPT-007: separate controlled in-game test instrument, not a second lens
// solver, live spell cast or combat action. Original lab evaluates the
// optical theory; the global engine executes two beam paths in this rack.
// Fixed instrument capacity IV is NOT player mastery or a fusion grant.
const optics=require('../valcrest_spellcraft_work/optics_engine');
const {ok,int}=require('../valcrest_spellcraft_work/modular_transaction');
const taskId='OPT-007',revision='opt007-rack-v1',pt=(x,y)=>({x,y,z:0});
function fixture(){
 const actor={position:pt(0,0),hp:20,maxHp:20,mana:20,actions:3,progress:{coreMastery:{},fusionMastery:{},characterLevel:20},harmony:50,learnedFusions:[]};
 return {mode:'combat',revision:0,arena:{width:8,height:5,blocked:[],protected:[],nullzone:[]},actors:{instrument:actor},effects:{},receipts:{},outbox:[]};
}
function execute(spec,answer){
 ok(spec?.taskId===taskId&&spec.practice===false&&int(spec.target,1,4)&&[2,4,6].includes(spec.beam)&&
  answer&&Object.keys(answer).sort().join(',')==='f,x'&&int(answer.f,1,4)&&int(answer.x,1,4),'PRACTICAL_OPTICS_INPUT');
 const screenX=2+answer.x,receiver=pt(2+spec.target,2),s=fixture(),accessibleCells=[];
 for(let y=0;y<5;y++)for(let x=0;x<=screenX;x++)accessibleCells.push(pt(x,y));
 // Two separately metered unit beams enter fixed upper/lower steering
 // elements. The chosen focal setting determines their convergence.
 // Real ray traversal, occlusion, node/range budgets and energy accounting
 // come only from the canonical optics planner.
 const beams=[1,3].map(y=>optics.plan(s,{rank:4,source:{id:'lamp-'+y,position:pt(1,y),direction:{x:1,y:0},energy:1},
  nodes:[{id:'focus-'+y,position:pt(2,y),kind:'focus',magical:false,transmission:1,direction:{x:answer.f,y:2-y}}],
  hostCheck:{authorized:true,accessibleCells}}));
 const hit=e=>e.position.x===receiver.x&&e.position.y===receiver.y;
 const received=beams.reduce((n,r)=>n+r.ends.filter(hit).reduce((a,e)=>a+e.energy,0),0);
 const total=beams.reduce((n,r)=>n+r.remaining+r.absorbed,0);
 ok(Math.abs(total-2)<1e-8,'PRACTICAL_OPTICS_ENERGY');
 return {passed:screenX===receiver.x&&beams.every(r=>r.usedNodes===1&&r.ends.some(hit))&&Math.abs(received-2)<1e-8,
  receiver,screenX,received,total,paths:beams.map(r=>r.segments),engine:'optics_engine.plan',revision};
}
module.exports=Object.freeze({taskId,revision,execute});
