const fs = require('node:fs');
const path = require('node:path');

function run(host,rules){
 const results=[];function check(name,fn){try{if(!fn())throw Error("assertion failed");results.push({name,ok:true})}catch(e){results.push({name,ok:false,error:String(e)})}}
 const root={};new Function("window",rules)(root);const rc=root.VC_RC11;
 for(const [i,m] of [...host.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].entries())if(m[2].trim())check("Host script "+i+" syntax",()=>{new Function(m[2]);return true});
 const line=n=>{const x=host.match(new RegExp("function "+n+"\\([^\\n]+"));if(!x)throw Error(n);return x[0]};
 const lighting=new Function("globalThis",line("rc11SpellLighting")+";return rc11SpellLighting")({VC_RC11:rc});
 const armor=id=>[{def:"IX-"+id,placed:true}];
 for(const [name,c,items,v] of [["neutral",{},[],1],["dark",{lighting:{dark:true,spellPenaltyPct:20}},[],.8],["immune",{lighting:{dark:true,spellPenaltyPct:20}},armor("B23"),1],["light",{lighting:{dark:false,spellPenaltyPct:20}},[],1],["invalid",{lighting:{dark:true,spellPenaltyPct:NaN}},[],1],["clamp",{lighting:{dark:true,spellPenaltyPct:200}},[],0]])check("B23 "+name,()=>Math.abs(lighting(c,items).factor-v)<1e-9);
 const gem=new Function("IT","GEMS",host.slice(host.indexOf("function gemFx("),host.indexOf("/* ============ Modifikatoren"))+";return gemFx")({a:{k:"ruestung"},w:{k:"waffe"},f:{k:"foliant"}},{ruby:["ruby","feuer"],ice:["ice","frost"],mana:["mana",null]});
 function gm(k,g,t,els){const m={gemMult:1,rc11GemElements:new Set(els),wpn:{u:{gems:[],dmg:0}},elRes:{},elPct:{},mana:0};gem(m,{def:k,uid:"u"},{g,t});return m}
 check("B19 armor matched",()=>gm("a","ruby",2,["feuer"]).elRes.feuer===23);
 check("B19 armor unmatched",()=>gm("a","ice",2,["feuer"]).elRes.frost===20);
 check("B19 weapon factor",()=>gm("w","ruby",2,["feuer"]).wpn.u.gems[0][2]===1.15);
 check("B19 foliant",()=>gm("f","ruby",4,["feuer"]).elPct.feuer===23);
 check("B19 mundane",()=>gm("f","mana",2,["feuer"]).mana===4);
 check("B19 cap",()=>gm("a","ruby",8,["feuer"]).elRes.feuer===60);
 function counter({roll=.09,landed=true,ranged=false,guard=false,dist=1,attackRoll=19}={}){const hits=[],U={e2in:guard?1:0};const fn=new Function("C","H","U","dHero","globalThis","VC_RC11","S","weaponsInBag","IT","Math","md","rnd","prof","hitEnemy","dice","itemEl","clog",line("rc11DuelCounter")+";return rc11DuelCounter")(()=>({}),()=>({hp:10,st:{STR:2}}),U,()=>dist,{VC_RC11:rc},rc,{inv:{items:armor("B14")}},()=>[{def:"w"}],{w:{tags:[],st:"STR",dice:[1,8]}},{random:()=>roll,floor:Math.floor,max:Math.max},x=>x,()=>attackRoll,()=>2,(e,n)=>hits.push(n),()=>8,()=>null,()=>{});return {result:fn({hp:10,ranged,ac:10},landed),hits,guard:U.e2in}}
 check("B14 hit 9%",()=>counter().hits[0]===10);
 check("B14 hit threshold",()=>!counter({roll:.10}).result);
 check("B14 miss 14%",()=>counter({roll:.14,landed:false}).hits[0]===5);
 check("B14 miss threshold",()=>!counter({roll:.15,landed:false}).result);
 check("B14 ranged",()=>!counter({ranged:true}).result);
 check("B14 recursion",()=>!counter({guard:true}).result);
 check("B14 out of reach",()=>!counter({dist:2}).result);
 check("B14 attack miss",()=>counter({attackRoll:0}).hits.length===0);
 check("B14 guard restored",()=>counter().guard===0);
 check("A04 free",()=>rc.hexCostPlan({cost:2,mana:0,zero:true}).useZero);
 check("A04 spent",()=>rc.hexCostPlan({cost:2,mana:0,zero:true,zeroUsed:true})===null);
 check("A04 unlinked",()=>rc.hexCostPlan({cost:2,mana:0,zero:false})===null);

 function damage({roll=.09,hp=20,n=5,shield=0,el="phys",direct=true,guard=0,phoenix=false,negate=false,foreign=false,ranged=false,items=["A12"],near=true}={}){
 const h={hp,mana:0,hc:{}},a={id:"a",hp:20,dist:near?1:3,ranged,cond:{}},b={id:"b",hp:20,dist:1,cond:{}},far={id:"far",hp:20,dist:3,cond:{}},dead={id:"dead",hp:0,dist:1,cond:{}},c={g:{h:[0,0]},shield,en:[a,b,far,dead]},U={e2in:guard},S={flags:{},inv:{items:items.concat(negate?["B05"]:[]).flatMap(armor)}},hits=[],counters=[];
 const m={resist:[],elRes:{}},noop=()=>{},deps={C:()=>c,H:()=>h,M:()=>m,U,S,globalThis:{VC_RC11:rc},VC_RC11:rc,Math:{...Math,random:()=>roll,ceil:Math.ceil,min:Math.min,max:Math.max,sign:Math.sign},sfx:noop,cev:noop,clog:noop,maxHp:()=>20,e2:(k,x)=>x,rc11SpecialPlan:()=>null,dHero:e=>e.dist,maybeInjure:noop,concRoll:noop,hasRelic:()=>phoenix,rc11DuelCounter:(e,v)=>counters.push([e.id,v]),hitEnemy:(e,n,el)=>hits.push({id:e.id,n,el,guard:U.e2in}),dice:()=>4};
 const f=new Function(...Object.keys(deps),host.slice(host.indexOf("function hurtHero("),host.indexOf("function weaponsInBag()"))+";return hurtHero")(...Object.values(deps));const got=f(n,el,foreign?{...a}:a,direct);return {h,c,hits,counters,got,guard:U.e2in};
 }
 check("A12 adjacent living targets",()=>{const d=damage();return d.hits.length===2&&d.hits.every(x=>x.n===4&&x.el==="blitz"&&x.guard===1)&&d.guard===0});
 check("A12 threshold",()=>damage({roll:.10}).hits.length===0);
 check("A12 shield absorption",()=>damage({shield:5}).hits.length===0);
 check("A12 partial absorption",()=>damage({shield:4}).hits.length===2);
 check("A12 indirect",()=>damage({direct:false}).hits.length===0);
 check("A12 recursive",()=>damage({guard:1}).hits.length===0);
 check("A12 foreign source",()=>damage({foreign:true}).hits.length===0);
 check("A12 ranged attacker",()=>damage({ranged:true,near:false}).hits.map(x=>x.id).join()==="b");
 check("A12 lethal",()=>damage({hp:4}).hits.length===0);
 check("A12 lethal phoenix",()=>{const d=damage({hp:4,phoenix:true});return d.h.hp===1&&d.hits.length===0&&d.counters.length===0});
 check("A12 negated",()=>damage({negate:true}).hits.length===0);
 check("A12 first lightning mitigation",()=>{const d=damage({el:"blitz",n:4});return d.got===0&&d.c.rc11A12&&d.hits.length===0});
 check("A12 no equipment",()=>damage({items:[]}).hits.length===0);
 function order({own=9,enemy=10,mana=0,used=false,ev="start"}={}){
 const c={rc11Initiative:{own,enemy},rc11A04:used};
 const items=[{uid:"z",def:"IX-A04",placed:true,x:0,y:0,cells:[[0,0]]},{uid:"near",def:"IX-A06",placed:true,x:1,y:0,cells:[[0,0]],hexModule:true},{uid:"far",def:"IX-A08",placed:true,x:5,y:0,cells:[[0,0]],hexModule:true}];
 const f=new Function("C","H","globalThis","e2def",line("rc11EventOrder")+";return rc11EventOrder")(()=>c,()=>({mana}),{VC_RC11:rc},k=>({on:{start:true},I:{u:k}}));
 return f(ev,{rc11HexItems:items},["far","near"]).join(",");
 }
 check("A04 initiative priority",()=>order()==="near,far");
 check("A04 normal initiative unchanged",()=>order({own:10})==="far,near");
 check("A04 mana present unchanged",()=>order({mana:1})==="far,near");
 check("A04 consumed unchanged",()=>order({used:true})==="far,near");
 check("A04 other event unchanged",()=>order({ev:"turn"})==="far,near");


 const resonance=new Function("globalThis","IT","GEMS","shapeOf",line("rc11GemResonance")+";return rc11GemResonance")({VC_RC11:rc},{"IX-B19":{},juwel:{},w:{}},{ruby:["ruby","feuer"],ice:["ice","frost"],mana:["mana",null]},i=>({cells:i.cells}));
 const base={uid:"a",def:"IX-B19",placed:true,x:0,y:0,cells:[[0,0],[1,0]]};
 const j=(uid,x,y,g="ruby",placed=true)=>({uid,def:"juwel",placed,x,y,cells:[[0,0]],gem:{g,t:2}});
 check("B19 geometry orthogonal",()=>resonance([base,j("b",2,0)]).has("feuer"));
 check("B19 geometry diagonal excluded",()=>resonance([base,j("b",2,1)]).size===0);
 check("B19 geometry unplaced excluded",()=>resonance([base,j("b",2,0,"ruby",false)]).size===0);
 check("B19 geometry duplicate nonstacking",()=>resonance([base,j("b",2,0),j("c",0,1)]).size===1);
 check("B19 geometry two elements",()=>resonance([base,j("b",2,0),j("c",0,1,"ice")]).size===2);
 check("B19 geometry mundane excluded",()=>resonance([base,j("b",2,0,"mana")]).size===0);
 check("B19 geometry inactive armor",()=>resonance([{...base,placed:false},j("b",2,0)]).size===0);
 const lightInit=new Function(line("rc11CombatLighting")+";return rc11CombatLighting")();
 check("B23 lighting explicit",()=>lightInit("dark").spellPenaltyPct===10);
 check("B23 lighting neutral fallback",()=>lightInit({dark:true}).spellPenaltyPct===0);
 check("B23 lighting integration",()=>lighting({lighting:lightInit("dark")},armor("B23")).factor===1);

 return results;
}

const root=path.resolve(__dirname,'..');
const results=run(fs.readFileSync(path.join(root,'index.html'),'utf8'),fs.readFileSync(path.join(root,'data/rc11-rules.js'),'utf8'));
for(const r of results) console.log((r.ok?'PASS ':'FAIL ')+r.name+(r.error?' '+r.error:''));
console.log(results.filter(r=>r.ok).length+'/'+results.length);if(results.some(r=>!r.ok))process.exitCode=1;
