"use strict";
const assert=require("node:assert/strict");
const E=require("../data/combat-environment.js");
const T=require("../data/combat-tactical.js");
const a={x:0,y:2}, b={x:6,y:2};
const o=(id,x=3,y=2)=>E.instantiate(id,x,y,id);
const p=(objects=[],extra={})=>T.preview({attacker:a,target:b,objects,...extra});
assert.equal(p().attackPenalty,0);
assert.equal(p([o("crate")]).attackPenalty,4);
assert.equal(p([o("wall")]).blocked,true);
assert.equal(p([o("wall")],{mode:"area"}).blocked,false);
assert.equal(p([o("wall")],{mode:"area"}).requiresAreaPropagation,true);
assert.equal(p([o("crate"),o("barrel",4)]).attackPenalty,4);
assert.equal(p([o("crate",3,1)]).attackPenalty,0);
assert.equal(p([{...o("crate"),state:"destroyed"}]).attackPenalty,0);
assert.equal(p([{...o("crate"),state:"charred"}]).attackPenalty,2);
assert.equal(p([o("crate")],{attacker:{...a,elevation:3}}).attackPenalty,0);
assert.equal(p([{instanceId:"smoke",objectId:"smoke",x:3,y:2,height:3}]).concealment,true);
assert.equal(p([{...o("wall"),height:0.5}]).blocked,false);
assert.equal(p([],{tiles:[{x:3,y:2,blocksSight:true}]}).blocked,true);
assert.equal(T.interval({x:0,y:0},{x:2,y:2},1,0),null);
assert.throws(()=>T.preview({attacker:a,target:a}));
for(let x=1;x<6;x++)for(let y=0;y<5;y++){const objects=[o("crate",x,y)];assert.equal(p(objects).attackPenalty,T.preview({attacker:b,target:a,objects}).attackPenalty);}
console.log("Tactical geometry tests passed");

const dark={lighting:{"6,2":{dark:true}}};
assert.equal(p([],{visibility:dark}).attackPenalty,2);
assert.equal(p([],{visibility:{...dark,darkvision:true}}).attackPenalty,0);
assert.equal(p([],{visibility:{lighting:{"6,2":{dark:false}}}}).attackPenalty,0);
assert.equal(p([],{target:{x:1,y:2},visibility:{lighting:{"1,2":{dark:true}}}}).attackPenalty,0);
const fog={weather:{exposed:true,weather:"nebel"}};
assert.equal(p([],{visibility:fog}).attackPenalty,4);
assert.equal(p([],{target:{x:3,y:2},visibility:fog}).attackPenalty,2);
assert.equal(p([],{target:{x:2,y:2},visibility:fog}).attackPenalty,0);
assert.equal(p([],{visibility:{weather:{exposed:false,weather:"nebel"}}}).attackPenalty,0);
assert.equal(p([],{visibility:{...fog,...dark}}).attackPenalty,4);
assert.equal(p([o("crate")],{visibility:{...fog,...dark}}).attackPenalty,4);
assert.equal(p([o("wall")],{visibility:fog}).blocked,true);
for(const type of ["smoke","steam"]){
for(const x of [0,3,6])assert.equal(p([],{visibility:{zones:[{x,y:2,type,duration:1}]}}).attackPenalty,2);
assert.equal(p([],{visibility:{zones:[{x:3,y:2,type,duration:0}]}}).attackPenalty,0);
}
assert.equal(p([],{mode:"spell",visibility:dark}).attackPenalty,2);
assert.equal(p([],{mode:"melee",visibility:dark}).attackPenalty,0);
assert.equal(p([],{mode:"area",visibility:fog}).attackPenalty,null);
console.log("Visibility regression: darkness, darkvision, fog, zones and stacking passed");
