'use strict';
// Separate metered stations; no claim of a continuous cast beyond native
// range/node limits. Original lab owns the teaching solution; actual rays
// are measured by the existing optics planner. No live spell or grant.
const optics=require('../valcrest_spellcraft_work/optics_engine');
const {ok,int}=require('../valcrest_spellcraft_work/modular_transaction');
const taskId='OPT-014',revision='opt014-chamber-v1',pt=(x,y)=>({x,y,z:0});
const diff=(a,b)=>({x:b.x-a.x,y:b.y-a.y}),eq=(a,b)=>a.x===b.x&&a.y===b.y;
function fixture(width,height){
 const actor={position:pt(0,0),hp:20,maxHp:20,mana:20,actions:3,progress:{coreMastery:{},fusionMastery:{},characterLevel:20},harmony:50,learnedFusions:[]};
 return {mode:'combat',revision:0,arena:{width,height,blocked:[],protected:[],nullzone:[]},actors:{instrument:actor},effects:{},receipts:{},outbox:[]};
}
function run(s,source,nodes,accessibleCells){
 const result=optics.plan(s,{rank:4,source,nodes,hostCheck:{authorized:true,accessibleCells}});
 ok(Math.abs(result.remaining+result.absorbed-source.energy)<1e-8,'PRACTICAL_OPTICS_ENERGY');return result;
}
function rectangle(x2,y2){const r=[];for(let y=0;y<=y2;y++)for(let x=0;x<=x2;x++)r.push(pt(x,y));return r;}
function mirrorStage(before,at,after,orientation){
 const direction=diff(before,at);
 let normal=orientation===0?{x:1,y:1}:{x:1,y:-1};
 if(direction.x*normal.x+direction.y*normal.y>0)normal={x:-normal.x,y:-normal.y};
 const r=run(fixture(8,7),{id:'meter',position:before,direction,energy:8},[{id:'mirror',position:at,kind:'reflect',magical:false,transmission:1,normal}],rectangle(7,6));
 return r.usedNodes===1&&r.segments.length>=2&&r.segments[1].cells.some(p=>eq(p,after));
}
function execute(spec,answer){
 ok(spec?.taskId===taskId&&spec.practice===false&&[1,2].includes(spec.x)&&[4,5].includes(spec.x2)&&[1,2,4,5].includes(spec.y)&&
  [2,4].includes(spec.target)&&[2,4].includes(spec.second)&&int(spec.focus,1,3)&&
  answer&&Object.keys(answer).sort().join(',')==='f,s1,s2,s3,s4,split'&&['s1','s2','s3','s4'].every(k=>[0,1].includes(answer[k]))&&
  [.25,.5,.75].includes(answer.split)&&int(answer.f,1,3),'PRACTICAL_OPTICS_INPUT');
 const points=[pt(0,3),pt(spec.x,3),pt(spec.x,spec.y),pt(spec.x2,spec.y),pt(spec.x2,3),pt(7,3)];
 const mirrors=[1,2,3,4].map(i=>mirrorStage(points[i-1],points[i],points[i+1],answer['s'+i]));
 const split=run(fixture(5,7),{id:'input',position:pt(0,3),direction:{x:1,y:0},energy:8},
  [{id:'divider',position:pt(2,3),kind:'split',magical:false,transmission:1,branches:[{direction:{x:0,y:-1},weight:answer.split},{direction:{x:0,y:1},weight:1-answer.split}]}],rectangle(4,6));
 const powerAt=(x,y)=>split.ends.filter(e=>eq(e.position,pt(x,y))).reduce((n,e)=>n+e.energy,0);
 const first=powerAt(2,0),second=powerAt(2,6),receiver=pt(2+spec.focus,2);
 const focused=[1,3].map(y=>run(fixture(8,5),{id:'lens-meter-'+y,position:pt(1,y),direction:{x:1,y:0},energy:second/2},
  [{id:'focus-'+y,position:pt(2,y),kind:'focus',magical:false,transmission:1,direction:{x:answer.f,y:2-y}}],rectangle(receiver.x,4)));
 const received=focused.reduce((n,r)=>n+r.ends.filter(e=>eq(e.position,receiver)).reduce((a,e)=>a+e.energy,0),0);
 return {passed:mirrors.every(Boolean)&&split.usedNodes===1&&first>=spec.target&&second>=spec.second&&
  focused.every(r=>r.usedNodes===1&&r.ends.some(e=>eq(e.position,receiver)))&&Math.abs(received-second)<1e-8,
  first,second,received,mirrorChecks:mirrors,engine:'optics_engine.plan',revision};
}
module.exports=Object.freeze({taskId,revision,execute});
