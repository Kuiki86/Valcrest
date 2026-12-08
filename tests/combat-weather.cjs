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

const X=require("../data/combat-elements.js");
const fireArena={seed:0,round:1,weather:storm,tiles,objects:[{...E.instantiate("crate",0,0,"source"),state:"burning"},E.instantiate("hay",1,0,"near"),E.instantiate("hay",2,0,"far"),E.instantiate("hay",3,0,"later")],zones:[]};
const states=a=>X.tick(a).state.objects.map(o=>o.state);
A.deepEqual(states(fireArena).slice(1),["burning","burning","intact"]);
A.deepEqual(states({...fireArena,weather:inside}).slice(1),["burning","intact","intact"]);
A.deepEqual(states({...fireArena,zones:[zone(1,0,"wet")]}).slice(1),["intact","intact","intact"]);
A.deepEqual(states({...fireArena,zones:[zone(1,0,"ice")]}).slice(1),["intact","intact","intact"]);
A.deepEqual(states({...fireArena,tiles:tiles.map(t=>t.x===1?{...t,blocksSight:true}:t)}).slice(1),["intact","intact","intact"]);
A.deepEqual(states({...fireArena,objects:[...fireArena.objects,E.instantiate("wall",1,0,"barrier")]}).slice(1,4),["intact","intact","intact"]);
const fireOnly={...fireArena,objects:fireArena.objects.slice(1),zones:[zone(0,0,"fire")]};
A.deepEqual(states(fireOnly),["burning","burning","intact"]);
const wetTarget={...fireArena,objects:fireArena.objects.map((o,i)=>i===2?{...o,state:"wet"}:o)};
A.equal(states(wetTarget)[2],"wet");
console.log("Directional storm fire propagation and barriers passed");

const thunder={exposed:true,weather:"gewitter"};
const circuit={weather:thunder,tiles,objects:[E.instantiate("water",0,0,"pool"),E.instantiate("pipe",2,0,"pipe"),E.instantiate("pipe",3,0,"pipe2")],zones:[]};
const soaked=W.apply(circuit,thunder);
A.deepEqual(soaked.zones,[zone(0,0,"wet",2),zone(1,0,"wet",2)]);
A.deepEqual(W.apply(soaked,thunder),soaked);
const discharge=a=>X.apply(a,{element:"lightning",x:0,y:0,power:4});
const conducted=discharge(soaked);
A.deepEqual(conducted.events.filter(e=>e.type==="conduct").map(e=>[e.x,e.power]),[[0,5],[1,5],[2,5],[3,5]]);
A.equal(conducted.state.zones.find(z=>z.type==="electric").duration,2);
A.equal(discharge({...soaked,weather:inside}).state.zones.find(z=>z.type==="electric").duration,1);
A.equal(discharge({...soaked,zones:[...soaked.zones,zone(1,0,"ice")]}).events.filter(e=>e.type==="conduct").length,1);
A.equal(discharge({...soaked,objects:[...soaked.objects,E.instantiate("wall",1,0,"wall")]}).events.filter(e=>e.type==="conduct").length,1);
A.equal(discharge({...circuit,objects:circuit.objects.map((o,i)=>i===0?{...o,state:"frozen"}:o)}).events.filter(e=>e.type==="conduct").length,0);
A.equal(W.apply(circuit,inside),circuit);
console.log("Thunderstorm runoff, electrical conduction and insulation passed");

const heat={exposed:true,weather:"hitze"};
const hotArena={weather:heat,round:1,tiles,objects:[{...E.instantiate("water",0,0,"frozenPool"),state:"frozen"},{...E.instantiate("crate",1,0,"dampCrate"),state:"wet"},{...E.instantiate("hay",3,0,"burningHay"),state:"burning"},E.instantiate("ice",4,0,"iceObject")],zones:[zone(0,0,"ice"),zone(1,0,"wet",2),zone(2,0,"steam",3)]};
const hotBefore=JSON.stringify(hotArena),hot=X.tick(hotArena).state;
A.equal(JSON.stringify(hotArena),hotBefore);
A.equal(hot.round,2);
A.equal(hot.objects[0].state,"intact");
A.equal(hot.objects[1].state,"intact");
A.equal(hot.objects[2].hp,1);
A.equal(hot.objects[3].state,"destroyed");
A.ok(!hot.zones.some(z=>z.type==="ice"));
A.ok(!hot.zones.some(z=>z.type==="wet"&&z.x===1));
A.equal(hot.zones.find(z=>z.type==="steam").duration,1);
A.equal(hot.zones.find(z=>z.type==="wet"&&z.x===0).duration,2);
const sheltered=X.tick({...hotArena,weather:inside}).state;
A.equal(sheltered.objects[0].state,"frozen");
A.equal(sheltered.objects[1].state,"wet");
A.equal(sheltered.objects[2].hp,2);
A.equal(sheltered.objects[3].state,"intact");
console.log("Heat drying, thawing, burn acceleration and shelter passed");

const B=require("../data/combat-reaction-bridge.js");
const stressTiles=Array.from({length:36},(_,i)=>({x:i%6,y:Math.floor(i/6)}));
const weatherNames=["klar","bewoelkt","regen","gewitter","nebel","schnee","hitze","sturm"];
const spellNames=["feuer","wasser","frost","blitz","wind","erde","licht","schatten","arkan"];
let scenarios=0,transitions=0,maxZones=0;
const started=Date.now();
for(let seed=0;seed<100;seed++)for(const name of weatherNames)for(const exposed of [true,false]){
 const weather={exposed,weather:exposed?name:null};
 let a={seed,round:0,weather,tiles:stressTiles,objects:E.generate({tiles:stressTiles,context:{district:"hafen"},seed,limit:8}),zones:[]};
 for(let round=0;round<100;round++){
  const x=(seed+round)%6,y=(seed+Math.floor(round/6))%6;
  const before=JSON.stringify(a);
  const prepared=W.drift(W.apply(a,weather),weather);
  const reacted=B.react(prepared,{element:spellNames[(seed+round)%spellNames.length],cells:[{x,y}],origin:{x:(x+5)%6,y}}).arena;
  const next=B.tick(reacted).arena;
  A.equal(JSON.stringify(a),before);
  A.equal(next.round,round+1);
  const seen=new Set();
  for(const z of next.zones){
   A.ok(Number.isInteger(z.x)&&Number.isInteger(z.y)&&z.x>=0&&z.x<6&&z.y>=0&&z.y<6);
   A.ok(Number.isFinite(z.duration)&&z.duration>0);
   const id=z.x+","+z.y+":"+z.type;A.ok(!seen.has(id),id);seen.add(id);
  }
  for(const o of next.objects)A.ok(o.hp===null||Number.isFinite(o.hp)&&o.hp>=0);
  A.ok(next.zones.length<=36*12);
  maxZones=Math.max(maxZones,next.zones.length);
  if(round===49){
   const restored=JSON.parse(JSON.stringify(next));
   A.deepEqual(B.tick(W.drift(W.apply(restored,weather),weather)),B.tick(W.drift(W.apply(next,weather),weather)));
   a=restored;
  }else a=next;
  transitions++;
 }
 scenarios++;
}
A.equal(scenarios,1600);A.equal(transitions,160000);
console.log("Weather stress: "+scenarios+" scenarios, "+transitions+" rounds, peak "+maxZones+" zones, "+(Date.now()-started)+" ms");
