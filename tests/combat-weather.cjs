"use strict";
const A=require("node:assert/strict"),E=require("../data/combat-environment.js"),W=require("../data/combat-weather.js");
const rain=W.select({district:"arkanum",locationId:"ARK-021",weather:"regen"}),inside=W.select({district:"arkanum",locationId:"ARK-009",weather:"regen"});
A.deepEqual(rain,{exposed:true,weather:"regen"});A.deepEqual(inside,{exposed:false,weather:null});
A.equal(W.select({district:"tiefe",locationId:"TIE-029",weather:"gewitter"}).exposed,false);A.equal(W.select({district:"hain",weather:"schnee"}).exposed,true);A.equal(W.select({district:"hafen",weather:"regen"}).exposed,false);A.equal(W.select({district:"hain",weather:"invalid"}).weather,null);
const a={objects:[{...E.instantiate("crate",1,1,"crate"),state:"burning"},E.instantiate("hay",2,1,"hay"),E.instantiate("wall",3,1,"wall"),{...E.instantiate("crate",4,1,"dead"),hp:0,state:"destroyed"}],zones:[{x:1,y:1,type:"fire",duration:2},{x:1,y:1,type:"smoke",duration:2}]};
const before=JSON.stringify(a),r=W.apply(a,rain);A.equal(r.objects[0].state,"wet");A.equal(r.objects[1].state,"wet");A.equal(r.objects[2].state,"intact");A.equal(r.objects[3].state,"destroyed");A.ok(!r.zones.some(z=>z.type==="fire"));A.ok(r.zones.some(z=>z.type==="smoke"));A.equal(JSON.stringify(a),before);A.equal(W.apply(a,inside),a);A.deepEqual(W.apply(r,rain),r);console.log("Weather exposure, shelter, extinguishing and state invariance passed");

const storm={exposed:true,weather:"sturm"}, snow={exposed:true,weather:"schnee"};
const zone=(x,y,type,duration=3)=>({x,y,type,duration});
const tiles=Array.from({length:5},(_,x)=>({x,y:0}));
const windy={seed:0,round:1,objects:[],tiles,zones:[zone(0,0,"smoke"),zone(1,0,"steam"),zone(2,0,"fire")]};
const snapshot=JSON.stringify(windy), moved=W.drift(windy,storm);
A.deepEqual(moved.zones,[zone(1,0,"smoke"),zone(2,0,"steam"),zone(2,0,"fire")]);
A.equal(JSON.stringify(windy),snapshot);
A.equal(W.drift(moved,storm),moved);
A.equal(W.drift(windy,inside),windy);
A.equal(W.drift({...moved,round:2},storm).zones[0].x,2);
A.deepEqual([0,1,2,3,-1].map(seed=>W.windDirection({seed})),[{dx:1,dy:0},{dx:0,dy:1},{dx:-1,dy:0},{dx:0,dy:-1},{dx:0,dy:-1}]);
for(const obstruction of [{blocked:true},{blocksSight:true}]){
 const b={...windy,tiles:tiles.map(t=>t.x===1?{...t,...obstruction}:t)};
 A.equal(W.drift(b,storm).zones[0].x,0);
}
A.equal(W.drift({...windy,objects:[E.instantiate("wall",1,0,"wall")]},storm).zones[0].x,0);
A.equal(W.drift({...windy,zones:[zone(4,0,"smoke")]},storm).zones[0].x,4);
const overlap=W.drift({...windy,tiles:tiles.filter(t=>t.x!==2),zones:[zone(0,0,"smoke",2),zone(1,0,"smoke",4)]},storm);
A.deepEqual(overlap.zones,[zone(1,0,"smoke",4)]);
const waterId=Object.keys(E.objects).find(id=>E.objects[id].material==="water");
A.ok(waterId,"water object required");
const winter={objects:[E.instantiate(waterId,0,0,"water"),E.instantiate("crate",1,0,"crate")],zones:[]};
const frozen=W.apply(winter,snow);
A.equal(frozen.objects[0].state,"frozen");
A.equal(frozen.objects[1].state,"intact");
A.deepEqual(frozen.zones,[zone(0,0,"ice",2)]);
A.deepEqual(W.apply(frozen,snow),frozen);
A.equal(W.apply(winter,inside),winter);
console.log("Snow and storm drift regression passed");
