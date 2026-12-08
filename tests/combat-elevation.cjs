"use strict";
// Vertical Warfare: elevation rules (author decisions 08.12.2026) as module and in the real host combat code.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const EV=require("../data/combat-elevation.js");
const root=path.join(__dirname,"..");
let n=0;const test=(name,fn)=>{fn();n++;console.log("PASS "+name)};
const grid={z:{"2,2":1,"2,1":2,"3,3":1},links:[{a:[2,3],b:[2,2],k:"treppe"},{a:[2,2],b:[2,1],k:"leiter"}]};
test("numbers come from the balance table",()=>{const B=require("../data/combat-balance.js").elevation;assert.equal(EV.MAX,B.maxLevel);assert.equal(EV.FALL,B.fallDie);assert.deepEqual(EV.KINDS,B.connectors);assert.equal(EV.spellCritRange(grid,[[2,2]],[[0,0]]),B.spellCritFromAbovePct/5);assert.ok(Object.isFrozen(B)&&Object.isFrozen(B.connectors.treppe))});
test("levels 0-2, missing = 0",()=>{assert.equal(EV.level(grid,0,0),0);assert.equal(EV.level(grid,2,2),1);assert.equal(EV.level(grid,2,1),2);assert.equal(EV.level({z:{"0,0":3}},0,0),0);assert.equal(EV.MAX,2)});
test("stairs/ramp +1, ladder ends movement, no connector blocks, two levels block",()=>{
 assert.deepEqual(EV.step(grid,[0,0],[1,0]),{extra:0,ends:false});
 assert.deepEqual(EV.step(grid,[2,3],[2,2]),{extra:1,ends:false,kind:"treppe"});
 assert.deepEqual(EV.step(grid,[2,2],[2,3]),{extra:1,ends:false,kind:"treppe"},"down the stairs too");
 assert.deepEqual(EV.step({...grid,links:[{a:[2,3],b:[2,2],k:"rampe"}]},[2,3],[2,2]),{extra:1,ends:false,kind:"rampe"});
 assert.deepEqual(EV.step(grid,[2,2],[2,1]),{extra:0,ends:true,kind:"leiter"});
 assert.equal(EV.step(grid,[1,2],[2,2]),null,"edge without connector");
 assert.equal(EV.step(grid,[2,0],[2,1]),null,"two levels");
});
test("multi-field units only on even ground",()=>{const g={z:{"1,1":1}};assert.equal(EV.step(g,[0,0],[1,0],2),null);assert.deepEqual(EV.step(g,[3,3],[2,3],2),{extra:0,ends:false});assert.equal(EV.footprint(g,0,0,2),null);assert.equal(EV.footprint(g,2,2,2),0)});
test("ranged from at least one level above: +1",()=>{assert.equal(EV.highGround(grid,[[2,2]],[[0,0]]),1);assert.equal(EV.highGround(grid,[[2,1]],[[2,2]]),1);assert.equal(EV.highGround(grid,[[0,0]],[[2,2]]),0);assert.equal(EV.highGround(grid,[[2,2]],[[3,3]]),0);assert.equal(EV.highGround({},[[0,0]],[[1,1]]),0)});
test("sanitize drops invalid levels and connectors",()=>{const s=EV.sanitize({z:{"0,0":1,"9,9":1,"1,1":3,"2,2":-1,"1,0":2},links:[{a:[0,0],b:[0,1],k:"treppe"},{a:[0,0],b:[2,0],k:"treppe"},{a:[1,0],b:[0,1],k:"leiter"},{a:[0,0],b:[0,1],k:"seil"},{a:[1,0],b:[1,1],k:"leiter"}]},{width:5,height:5});assert.deepEqual(s.z,{"0,0":1,"1,0":2});assert.deepEqual(s.links,[{a:[0,0],b:[0,1],k:"treppe"}])});
// Host harness (same extraction as rc11-combat-simulation.cjs)
function host(){
 const html=fs.readFileSync(path.join(root,"index.html"),"utf8");let s=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].at(-1)[2];s=s.slice(0,s.indexOf("/* ============ Start ============ */"))+"\nreturn {newGame,startCombat,C,H,gReach,gMoveEnemyToward,gPush,gHigh,gLv,gSpellCritRange,gRangedHighGround,gCoverPenalty,gLegacyCoverActive,gEnsure,gBlast,gCombat2Finale,getState:()=>S,U,prepare:()=>{save=()=>{};render=()=>{};dm=()=>{};sfx=()=>{};toast=()=>{};U.sim=true;}};\n}";
 const noop=()=>{},window={addEventListener:noop},node={addEventListener:noop,style:{},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false}},document={addEventListener:noop,querySelector:()=>node,getElementById:()=>node,querySelectorAll:()=>[],body:node,documentElement:{style:{setProperty:noop}}},storage={getItem:()=>null,setItem:noop,removeItem:noop};
 for(const f of ["rc11-rules.js","rc11-assets.js","sq.js","pz.js","combat-narration.js","combat-host-bridge.js","combat-balance.js","combat-dm-rules.js","combat-arena-geometry.js","combat-elevation.js","combat-environment.js","combat-arena-adapter.js","combat-tactical.js","combat-elements.js","combat-reaction-bridge.js","combat-element-geometry.js","combat-hazards.js","combat-interactions.js","combat-interaction-bridge.js","combat-intent.js","combat-ai.js","combat-enemy-tactics.js","combat-dm-context.js","combat-creative-context.js"])new Function("window","globalThis",fs.readFileSync(path.join(root,"data",f),"utf8"))(window,window);
 let seed=7;const math=Object.create(Math);math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const env={window,globalThis:window,VC_RC11:window.VC_RC11,document,localStorage:storage,sessionStorage:storage,Math:math,addEventListener:noop,setTimeout:noop,clearTimeout:noop,requestAnimationFrame:noop,MutationObserver:class{observe(){}},navigator:{},location:{},console:{warn:noop,log:noop,error:noop}};
 const api=new Function(...Object.keys(env),s)(...Object.values(env));api.prepare();
 api.newGame({name:"Höhe",gender:"m",origin:"gosse",st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
 api.startCombat([{name:"Wache",level:1,tier:"normal"}]);const c=api.C();c.g.t={};c.g.combat2=undefined;c.g.cp=undefined;return {api,c};
}
const {api,c}=host();
const place=(e,x,y)=>{e.x=x;e.y=y};
test("host: flat grid unchanged (no z = old movement)",()=>{c.g.z=undefined;c.g.links=undefined;c.g.h=[2,4];place(c.en[0],0,0);const r=api.gReach(2,4,2,"hero");assert.equal(r["2,2"],2);assert.equal(r["0,2"],2);assert.equal(api.gHigh([[2,4]],[[0,0]]),0)});
test("host: hero reach respects edges, stairs +1 and ladder end",()=>{
 c.g.z={"2,3":1,"2,2":2,"3,3":1,"1,1":2};c.g.links=[{a:[2,4],b:[2,3],k:"treppe"},{a:[2,3],b:[2,2],k:"leiter"}];c.g.h=[2,4];place(c.en[0],0,0);
 const r=api.gReach(2,4,3,"hero");
 assert.equal(r["2,3"],2,"stairs up: 1 + 1");assert.equal(r["3,3"],3,"level 1 neighbour via stairs: 2 + 1");
 assert.equal(r["2,2"],3,"ladder ends movement (cost = budget)");assert.equal(r["1,1"],undefined,"level-2 neighbour only reachable past the ladder: not this turn");
 assert.equal(api.gReach(2,4,8,"hero")["1,1"],undefined,"even with a big budget the ladder ends the move");
 assert.equal(r["1,3"],1,"flat move");assert.equal(api.gReach(1,3,2,"hero")["2,3"],undefined,"edge without connector not walkable (stairs detour costs 3)");
 assert.equal(api.gLv(2,2),2);
});
test("host: enemy walks via stairs, not over edges",()=>{
 c.g.z={"2,2":1,"2,3":1,"1,3":1,"3,3":1,"1,2":1,"3,2":1};c.g.links=[{a:[0,1],b:[1,2],k:"treppe"}];c.g.h=[2,3];place(c.en[0],0,0);c.en[0].sz=1;
 api.gMoveEnemyToward(c.en[0],6);assert.equal(api.gLv(c.en[0].x,c.en[0].y),1,"enemy reached the platform "+[c.en[0].x,c.en[0].y]);
 assert.ok(Math.max(Math.abs(c.en[0].x-2),Math.abs(c.en[0].y-3))<=1,"adjacent to hero");
 c.g.links=[];place(c.en[0],0,0);api.gMoveEnemyToward(c.en[0],6);assert.equal(api.gLv(c.en[0].x,c.en[0].y),0,"no connector: stays below");
});
test("host: push up an edge stops, push down falls with 1W6 per level",()=>{
 c.g.z={"2,1":1};c.g.links=[];c.g.h=[2,3];place(c.en[0],2,2);c.en[0].hp=c.en[0].max=500;api.gPush(c.en[0],1,"Test");assert.deepEqual([c.en[0].x,c.en[0].y],[2,2],"cannot be pushed up");assert.equal(c.en[0].hp,500,"no damage when blocked upward");
 const falls=[];for(let i=0;i<200;i++){c.g.z={"2,2":2};place(c.en[0],2,2);c.en[0].hp=500;c.en[0].cond={};api.gPush(c.en[0],1,"Test");assert.deepEqual([c.en[0].x,c.en[0].y],[2,1],"pushed down two levels");falls.push(500-c.en[0].hp)}
 assert.ok(falls.every(d=>d>=1),"fall always hurts");assert.ok(Math.max(...falls)>6,"2 levels = 2W6 (above 6 possible)");assert.ok(Math.min(...falls)<=12);
 const one=[];for(let i=0;i<200;i++){c.g.z={"2,2":1};place(c.en[0],2,2);c.en[0].hp=500;c.en[0].cond={};api.gPush(c.en[0],1,"Test");one.push(500-c.en[0].hp)}
 assert.ok(one.every(d=>d>=1)&&Math.max(...one)<=12,"1 level = 1W6 (resistances may modify)");
});
test("host: fall is narrated by injury category and reaches the finale with its glossary",()=>{
 api.U.sim=false;c.combat2ActionHighlights=[];c.g.z={"2,2":2};c.g.links=[];c.g.h=[2,3];place(c.en[0],2,2);c.en[0].hp=c.en[0].max=40;c.en[0].cond={};
 api.gPush(c.en[0],1,"Test");const h=c.combat2ActionHighlights.at(-1);assert.equal(h.kind,"fall");assert.equal(h.name,"Sturz über 2 Ebenen");
 const D=require("../data/combat-dm-rules.js");assert.equal(h.result,D.severity(40-Math.max(0,c.en[0].hp),40,c.en[0].hp).key);
 const fin=api.gCombat2Finale(c);assert.ok(fin.actions.some(a=>a.kind==="fall"));assert.ok(fin.rules.includes(D.GLOSSARY.fall),"fall glossary");assert.ok(fin.rules.includes(D.GLOSSARY.height),"height glossary");
 api.U.sim=true;c.combat2ActionHighlights=undefined;
});
test("host: ranged bonus and spell crit chance from above",()=>{
 c.g.h=[2,3];place(c.en[0],2,2);
 c.g.z={"2,3":1};assert.equal(api.gHigh([c.g.h],[[2,2]]),1);assert.equal(api.gHigh([[2,2]],[c.g.h]),0);
 assert.equal(api.gSpellCritRange(c.en[0]),1,"+5 % from above");c.g.z={"2,2":1};assert.equal(api.gSpellCritRange(c.en[0]),0,"no bonus from below");c.g.z=undefined;assert.equal(api.gSpellCritRange(c.en[0]),0,"flat: no spell crits as before");
});
test("host AI: ranged enemy climbs to reachable high ground, keeps distance; flat or melee unchanged",()=>{
 const e=c.en[0];c.g.h=[2,4];
 c.g.z={"1,1":1,"0,1":1};c.g.links=[{a:[1,2],b:[1,1],k:"treppe"}];place(e,1,2);e.ranged=true;e.sz=1;
 assert.equal(api.gRangedHighGround(e),true);assert.equal(api.gLv(e.x,e.y),1,"on the platform "+[e.x,e.y]);assert.ok(Math.max(Math.abs(e.x-2),Math.abs(e.y-4))>1);
 place(e,1,2);c.g.links=[];assert.equal(api.gRangedHighGround(e),false,"no connector, no climb");assert.deepEqual([e.x,e.y],[1,2]);
 c.g.links=[{a:[1,2],b:[1,1],k:"treppe"}];e.ranged=false;assert.equal(api.gRangedHighGround(e),false,"melee ignores high ground");e.ranged=true;
 c.g.z=undefined;assert.equal(api.gRangedHighGround(e),false,"flat arena unchanged");e.ranged=false;
});
test("host cover: one rule, never legacy and line-of-sight together",()=>{
 const e=c.en[0];c.g.z=undefined;c.g.h=[2,4];c.g.t={"2,3":"deckung"};c.g.combat2=undefined;e.ranged=true;
 assert.equal(api.gLegacyCoverActive(),true);assert.equal(api.gCoverPenalty(e,null),2,"legacy +2 without arena");
 assert.equal(api.gCoverPenalty(e,{attackPenalty:4}),4,"line decides, no stacking");assert.equal(api.gCoverPenalty(e,{attackPenalty:0}),0);
 e.ranged=false;assert.equal(api.gCoverPenalty(e,null),0,"melee: no ranged cover");e.ranged=true;
 c.g.combat2={tiles:[],objects:[]};assert.equal(api.gLegacyCoverActive(),false,"arena present: legacy rule off (also in the AC display)");assert.equal(api.gCoverPenalty(e,null),0);
 c.g.combat2=undefined;c.g.t={};assert.equal(api.gCoverPenalty(e,null),0);e.ranged=false;
});
test("host migration: running combat from an old save gets its legacy terrain as arena objects",()=>{
 const keep={...c.g};c.g.combat2=undefined;c.g.z=undefined;c.g.h=[2,4];c.g.t={"1,1":"deckung","3,2":"fass","0,2":"wasser"};place(c.en[0],4,0);
 api.gEnsure();const a=c.g.combat2;assert.ok(a,"arena created");
 assert.deepEqual(a.objects.map(o=>o.objectId+"@"+o.x+","+o.y).sort(),["barrel@3,2","crate@1,1","water@0,2"]);assert.deepEqual(c.g.t,{"1,1":"deckung","3,2":"fass","0,2":"wasser"},"same terrain as before");
 api.gEnsure();assert.equal(c.g.combat2,a,"migration runs once");
 api.gBlast(3,2,"Test");assert.equal(c.g.t["3,2"],undefined,"exploded barrel leaves the projection");assert.equal(a.objects.find(o=>o.objectId==="barrel").state,"destroyed");
 Object.assign(c.g,keep);
});
test("host wiring: weapon and enemy ranged attacks use the bonus, line of sight gets elevation",()=>{
 const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
 assert.ok(html.includes("+(rng?(dHero(t)>1?1:-2)+gHigh([c.g.h],eCells(t)):0)+"));
 assert.ok(html.includes("+(c.g&&e.ranged?gHigh(eCells(e),[c.g.h]):0);"));
 assert.ok(html.includes("else if(gRangedHighGround(e))"),"AI hook in the enemy turn");
 assert.ok(html.includes("tiles:c.g.z?a.tiles.map(t=>({...t,elevation:globalThis.ValcrestElevation?.level(c.g,t.x,t.y)||0})):a.tiles"));
 assert.ok(html.indexOf('src="data/combat-elevation.js"')>0);
 assert.ok(html.includes("const spCrit=sp.form!=='beruehrung'&&nat>=21-gSpellCritRange(t0)"),"touch spells excluded");
 assert.ok(html.includes("dealt+=impact(t0,roll()*pw*(spCrit?2:1),opt)"));
});
console.log(n+" elevation tests passed");
