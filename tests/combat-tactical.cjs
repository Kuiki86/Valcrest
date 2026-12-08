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

/* Combined lighting / tactical regression: exhaustive bounded combinations. */
const L=require("../data/combat-lighting.js");
let combinations=0;
for(const distance of [1,2,3,4,5,6]){
 for(const mode of ["ranged","spell","melee","area"]){
  for(const darkness of [false,true]){
   for(const darkvision of [false,true]){
    for(const exposedFog of [false,true]){
     for(const coverType of ["none","crate","wall","destroyed"]){
      const target={x:distance,y:2};
      const hasCover=distance>1&&coverType!=="none"&&coverType!=="destroyed";
      const objects=distance>1&&coverType!=="none"?[{...o(coverType==="wall"?"wall":"crate",1,2),...(coverType==="destroyed"?{hp:0,state:"destroyed"}:{})}]:[];
      const visibility={lighting:{[distance+",2"]:{dark:darkness}},darkvision,weather:{exposed:exposedFog,weather:"nebel"}};
      const input={attacker:a,target,objects,mode,visibility};
      const snapshot=JSON.stringify(input);
      const result=T.preview(input);
      const directSight=mode==="ranged"||mode==="spell";
      const expectedVisibility=directSight?Math.max(darkness&&!darkvision&&distance>1?2:0,exposedFog&&distance>=3?(distance>=5?4:2):0):0;
      const blocked=hasCover&&coverType==="wall";
      assert.equal(result.visibilityPenalty,expectedVisibility);
      assert.equal(result.blocked,mode!=="area"&&blocked);
      assert.equal(result.attackPenalty,mode==="area"||blocked?null:Math.max(expectedVisibility,hasCover?4:0));
      assert.deepEqual(T.preview(input),result);
      assert.equal(JSON.stringify(input),snapshot);
      combinations++;
     }
    }
   }
  }
 }
}
const lightArena={tiles:Array.from({length:7},(_,x)=>({x,y:2})),objects:[{...o("lantern",6,2),lit:true}],zones:[]};
const checkLight=()=>T.preview({attacker:a,target:b,visibility:{lighting:L.calculate(lightArena,{dark:true})}});
assert.equal(checkLight().attackPenalty,0);
lightArena.objects[0].lit=false;
assert.equal(checkLight().attackPenalty,2);
lightArena.objects[0].lit=true;
assert.equal(checkLight().attackPenalty,0);
lightArena.objects[0].hp=0;
assert.equal(checkLight().attackPenalty,2);
lightArena.zones.push({x:6,y:2,type:"fire",duration:1});
assert.equal(checkLight().attackPenalty,0);
lightArena.zones[0].duration=0;
assert.equal(checkLight().attackPenalty,2);
console.log("Combined tactical regression: "+combinations+" scenarios plus 6 live lighting transitions passed");
