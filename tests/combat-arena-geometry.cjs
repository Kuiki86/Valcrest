"use strict";
// Vertical Warfare A: dimension contract. 5x5 must equal today's host formulas exactly.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const G=require("../data/combat-arena-geometry.js");
const host=require('./helpers/game-source.cjs').html();
const HB=require("./helpers/host.cjs"),hv=HB.load(["newGame","startCombat","C","gPos","gDims","gArenaFormat"]);HB.combat(hv);
let n=0;const test=(name,fn)=>{fn();n++;console.log("PASS "+name)};
test("legacy and missing dimensions are 5x5",()=>{
 for(const s of [undefined,null,{},{tiles:[]},{size:5},{width:5,height:5}])assert.equal(G.dims(s).id,"5x5");
});
test("only documented formats accepted",()=>{
 assert.deepEqual(G.FORMATS.map(f=>f.id),["5x5","6x6","7x7","8x8","8x10","10x10","12x12"]);
 for(const s of [{size:4},{size:9},{width:10,height:8},{width:5.5,height:5},{width:"8",height:8},{size:30}])assert.throws(()=>G.dims(s));
 assert.ok(Object.isFrozen(G.FORMATS)&&Object.isFrozen(G.FORMATS[2]));
});
test("5x5 projection equals host gPos and light map",()=>{
 // Flat field: the default host fight is in the Gosse and may get a height profile; raised fields are tested below.
 const keep=hv.C().g.z;delete hv.C().g.z;
 for(let y=0;y<5;y++)for(let x=0;x<5;x++)assert.equal(hv.gPos(x,y),`left:${50+(x-y)*10}%;top:${(x+y)*9.25+9.25}%`,"host gPos on 5x5 = legacy formula");
 hv.C().g.z={"1,0":1,"3,3":2};assert.equal(hv.gPos(1,0),"left:60%;top:10.175%","raised 1: lifted by 0.45 tile heights");assert.equal(hv.gPos(3,3),"left:50%;top:48.1%","raised 2");assert.equal(hv.gPos(0,0),"left:50%;top:9.25%","ground unchanged");
 if(keep)hv.C().g.z=keep;else delete hv.C().g.z;
 { const c8=HB.load(["newGame","startCombat","C","gPos","gDims"]);c8.window.VC_C2_FORCE_ARENA={width:8,height:8};HB.combat(c8);c8.window.VC_C2_FORCE_ARENA=null;const p=G.project(G.dims({width:8,height:8}),3,2);assert.equal(c8.gPos(3,2),`left:${p.left}%;top:${p.top}%`,"host gPos on 8x8 = projection");}
 const d=G.LEGACY;for(let y=0;y<5;y++)for(let x=0;x<5;x++){const p=G.project(d,x,y);assert.ok(Math.abs(p.left-(50+(x-y)*10))<1e-9);assert.ok(Math.abs(p.top-((x+y)*9.25+9.25))<1e-9);assert.equal(p.halfWidth,10);assert.equal(p.halfHeight,9.25)}
 assert.deepEqual(G.tileSize(d),{width:20,height:18.5});assert.ok(host.includes(".gt{position:absolute;width:var(--gt-w,20%);height:var(--gt-h,18.5%)"));
});
test("5x5 spawn, terrain rows and exits equal host and adapter",()=>{
 assert.deepEqual(G.heroStart(G.LEGACY),[2,4]);{const c=hv.C();assert.deepEqual(c.g.h,[2,4],"host hero start 5x5");assert.equal(c.g.aw,undefined,"5x5 grid keeps its old shape");}
 assert.deepEqual(G.terrainRows(G.LEGACY),[1,2,3]);for(let seed=1;seed<40;seed++){const h=HB.load(["newGame","startCombat","C"],{seed});const c=HB.combat(h,[{name:"Wache",level:1,tier:"normal"},{name:"Wache",level:1,tier:"normal"}]);for(const o of c.g.combat2.objects.filter(o=>o.instanceId.startsWith("legacy:")))assert.ok(o.y>=1&&o.y<=3,"legacy terrain rows 1..3: "+o.y)}
 assert.deepEqual(G.exits(G.LEGACY),[[0,4],[4,4]]);
 const adapter=fs.readFileSync(path.join(__dirname,"..","data","combat-arena-adapter.js"),"utf8");assert.ok(adapter.includes("exit:y===size-1&&(x===0||x===size-1)"));
});
test("every format: tiles inside board, unique centres, 2:1 tiles, hero on bottom edge",()=>{
 for(const d of G.FORMATS){const seen=new Set(),t=G.tileSize(d);
  assert.ok(Math.abs(t.width/t.height-200/185)<1e-9,"tile ratio constant -> 2:1 on the 2/1.08 board");
  for(let y=0;y<d.height;y++)for(let x=0;x<d.width;x++){const p=G.project(d,x,y);
   assert.ok(p.left-p.halfWidth>=-1e-9&&p.left+p.halfWidth<=100+1e-9,d.id+" x "+x+","+y);
   assert.ok(p.top-p.halfHeight>=-1e-9&&p.top+p.halfHeight<=100+1e-9,d.id+" y "+x+","+y);
   const k=p.left.toFixed(6)+"|"+p.top.toFixed(6);assert.ok(!seen.has(k),d.id+" overlap");seen.add(k)}
  const [hx,hy]=G.heroStart(d);assert.ok(G.inBounds(d,hx,hy)&&hy===d.height-1);
  for(const [x,y] of G.exits(d))assert.ok(G.inBounds(d,x,y));
  assert.ok(G.terrainRows(d).every(y=>y>0&&y<d.height-1));
  assert.ok(!G.inBounds(d,d.width,0)&&!G.inBounds(d,0,d.height)&&!G.inBounds(d,-1,0)&&!G.inBounds(d,0.5,0));
 }
});
test("host format choice: 5x5 by default, 8x8 for large outdoor places; old grids read as 5x5",()=>{
 {const c=hv.C();delete c.g.aw;delete c.g.ah;assert.equal(hv.gDims().id,"5x5","grid without size reads as 5x5 (old saves)");c.g.aw=8;c.g.ah=8;assert.equal(hv.gDims().id,"8x8");delete c.g.aw;delete c.g.ah;}
 const B=require("../data/combat-balance.js");assert.deepEqual([...B.arena.largeOutdoorProfiles],["market","arena","throne","library","warehouse","chapel","garden","farm","forest","cemetery"],"author decision 09.12.2026");assert.deepEqual({...B.arena.largeFormat},{width:7,height:7});assert.equal(B.arena.largeMinEnemies,3);

 assert.equal(B.arena.largeArenasEnabled,true,"09.12.2026: 7x7 an großen Orten bei vielen Gegnern");
 {const c=hv.C();assert.equal(hv.gArenaFormat(c).id,"5x5","wenige Gegner oder kein großer Ort: 5x5");hv.window.VC_C2_FORCE_ARENA={width:8,height:8};assert.equal(hv.gArenaFormat(c).id,"8x8","test override");hv.window.VC_C2_FORCE_ARENA=null;assert.equal(hv.gArenaFormat({...c,duel:true}).id,"5x5");}
 assert.deepEqual(JSON.parse(JSON.stringify(B.arena.enemyRows)),{melee:[3,4],meleeFar:[4,5],ranged:[5,6],late:[4,5]},"enemy rows relative to hero (author decision)");
 for(let seed=1;seed<30;seed++){const h=HB.load(["newGame","startCombat","C"],{seed});h.window.VC_C2_FORCE_ARENA={width:8,height:8};const c=HB.combat(h,[{name:"Wache",level:1,tier:"normal"},{name:"Schütze",level:1,tier:"normal",ranged:true}]);const hy=c.g.h[1];
  // Placement is relative to the hero (melee 3-4 rows); enemies may already have acted once when combat opens.
  for(const e of c.en){const d=hy-e.y;assert.ok(d>=2&&d<=6,"enemy starts away from the hero row on 8x8: "+d);assert.ok(Math.max(Math.abs(e.x-c.g.h[0]),Math.abs(e.y-hy))>1,"not adjacent at start")}}
 assert.ok(host.includes("(S.combatEnvironment[place.id]?.size??5)===gW()"),"stored environments of another size are not restored");

 assert.ok(!/\bGN\b/.test(host.replace(/const GN=5,/,"").replace(/\{width:GN,height:GN(,id:GN\+'x'\+GN)?\}/g,"")),"no remaining GN uses outside the 5x5 fallback");
 assert.ok(host.indexOf('src="data/combat-balance.js"')>0&&host.indexOf('src="data/combat-balance.js"')<host.indexOf('src="data/combat-arena-geometry.js"')&&host.indexOf('src="data/combat-arena-geometry.js"')<host.indexOf('src="data/combat-environment.js"'));
});
console.log(n+" arena geometry tests passed");
