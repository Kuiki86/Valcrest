'use strict';
const {test}=require('node:test'),A=require('node:assert/strict');
const P=require('../nexus2/placement.js'),N=require('../nexus2/model.js');
const stash={staub:12,ess_bindung:2,tinte:2,arkankristall:2};
function fixture(tier){let puzzle=N.generate(0,tier,17),[key,slot]=Object.entries(puzzle.slots)[0];return {puzzle,key,aspect:slot.allowed[0],state:{answer:{...puzzle.initial},extraPaid:false,history:[]}};}
for(let tier=1;tier<=5;tier++)test('Tier '+tier+' first material once, dust per placement, reload and no refunds',()=>{
 let {puzzle,key,aspect,state}=fixture(tier);const input={...stash};const place={kind:'place',key,aspect};let r=P.plan(puzzle,state,input,place),cost=P.quote(tier);A.equal(r.status,'ok');A.deepEqual(r.cost,cost);for(const [id,n] of Object.entries(cost))A.equal(r.materials[id],input[id]-n);A.deepEqual(input,stash);A.equal(state.extraPaid,false);
 A.equal(P.plan(puzzle,r.state,r.materials,place).status,'unchanged');
 const remove=P.plan(puzzle,r.state,r.materials,{kind:'place',key,aspect:''});A.deepEqual(remove.materials,r.materials);A.equal(remove.state.extraPaid,true);
 let reload=JSON.parse(JSON.stringify(remove.state));let again=P.plan(puzzle,reload,remove.materials,place);A.deepEqual(again.cost,{staub:1});
 let undo=P.plan(puzzle,again.state,again.materials,{kind:'undo'});A.deepEqual(undo.materials,again.materials);A.equal(undo.state.extraPaid,true);let reset=P.plan(puzzle,undo.state,undo.materials,{kind:'reset'});A.deepEqual(reset.materials,again.materials);A.equal(reset.state.extraPaid,true);A.deepEqual(reset.state.answer,puzzle.initial);
});
test('invalid/fixed/identical or insufficient stock cannot change either record',()=>{let {puzzle,key,aspect,state}=fixture(4);const inventory={staub:2,tinte:0};const original=structuredClone(state);for(const change of [{kind:'place',key:Object.keys(puzzle.fixed)[0],aspect},{kind:'place',key,aspect:'bogus'}])A.equal(P.plan(puzzle,state,inventory,change).status,'invalid');A.equal(P.plan(puzzle,state,inventory,{kind:'place',key,aspect}).status,'insufficient');A.deepEqual(state,original);A.deepEqual(inventory,{staub:2,tinte:0});});
