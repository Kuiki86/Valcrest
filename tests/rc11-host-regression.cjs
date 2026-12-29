require('./helpers/treffer.cjs');
const {ids:approvedReleaseIds}=require('./rc11-release-fixtures.cjs');
const fs = require('node:fs');
const {nativeWriters}=require('./helpers/native-writers.cjs');
// Combat 2 presentation hooks (action/artifact highlights for the narration ledger) are irrelevant for RC11 mechanics here.
globalThis.gCombat2ActionHighlight=()=>{};globalThis.gCombat2ArtifactHighlight=()=>{};globalThis.gCombat2EnemyHighlight=()=>{};globalThis.itemName=globalThis.itemName||(it=>String(it?.def||""));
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
 function counter({roll=.09,landed=true,ranged=false,guard=false,dist=1,attackRoll=18,bonus=0,mastery=0,gems=[],crit=20}={}){const hits=[],U={e2in:guard?1:0},m={crit,wcCrit:{},wcHit:{},wcDmg:{},wpn:{u:{dmg:bonus,gems}},wdmg:0,elDice:{},wEl:[]};const fn=new Function("C","H","U","dHero","globalThis","S","weaponsInBag","IT","Math","md","rnd","prof","hitEnemy","dice","itemEl","clog","M","wclass","mast","AC","gFlankFoe",line("rc11DuelCounter")+";function rc11EffectiveStat(h,k){return h.st[k]}return rc11DuelCounter")(()=>({}),()=>({hp:10,st:{STR:2},level:1}),U,()=>dist,{VC_RC11:rc},{inv:{items:armor("B14")}},()=>[{def:"w",uid:"u"}],{w:{tags:[],st:"STR",dice:[1,8]}},{random:()=>roll,floor:Math.floor,max:Math.max,ceil:Math.ceil,round:Math.round},x=>x,()=>attackRoll,()=>2,(e,n)=>hits.push(n),(n,s)=>n*s,()=>null,()=>{},()=>m,()=>"klinge",()=>mastery,()=>10,()=>false);return {result:fn({hp:10,ranged,ac:10,cond:{}},landed),hits,guard:U.e2in}}
 check("B14 hit 9%",()=>counter().hits[0]===10);
 check("B14 hit threshold",()=>!counter({roll:.10}).result);
 check("B14 miss 14%",()=>counter({roll:.14,landed:false}).hits[0]===5);
 check("B14 miss threshold",()=>!counter({roll:.15,landed:false}).result);
 check("B14 ranged",()=>!counter({ranged:true}).result);
 check("B14 recursion",()=>!counter({guard:true}).result);
 check("B14 out of reach",()=>!counter({dist:2}).result);
 check("B14 attack miss",()=>counter({attackRoll:0}).hits.length===0);
 check("B14 critical damage",()=>counter({attackRoll:19}).hits[0]===18);
 check("B14 passive weapon and mastery",()=>counter({bonus:3,mastery:4}).hits[0]===15);
 check("B14 socket resonance",()=>counter({gems:[["feuer",8,1.15]]}).hits.join(",")==="10,9");
 check("B14 half socket resonance",()=>counter({landed:false,gems:[["feuer",8,1.15]]}).hits.join(",")==="5,4");
 check("B14 guard restored",()=>counter().guard===0);
 check("A04 free",()=>rc.hexCostPlan({cost:2,mana:0,zero:true}).useZero);
 check("A04 spent",()=>rc.hexCostPlan({cost:2,mana:0,zero:true,zeroUsed:true})===null);
 check("A04 unlinked",()=>rc.hexCostPlan({cost:2,mana:0,zero:false})===null);

 function damage({roll=.09,hp=20,n=5,shield=0,el="phys",direct=true,guard=0,phoenix=false,negate=false,foreign=false,ranged=false,items=["A12"],near=true}={}){
 const h={hp,mana:0,hc:{}},a={id:"a",hp:20,dist:near?1:3,ranged,cond:{}},b={id:"b",hp:20,dist:1,cond:{}},far={id:"far",hp:20,dist:3,cond:{}},dead={id:"dead",hp:0,dist:1,cond:{}},c={g:{h:[0,0]},shield,en:[a,b,far,dead]},U={e2in:guard},S={flags:{},inv:{items:items.concat(negate?["B05"]:[]).flatMap(armor)}},hits=[],counters=[];
 const m={resist:[],elRes:{}},noop=()=>{},deps={techWall:n=>n,EL11:["feuer","frost","blitz","erde","wind","natur","licht","schatten","blut","leere","arkan"],maxMana:()=>10,C:()=>c,H:()=>h,M:()=>m,U,S,globalThis:{VC_RC11:rc},VC_RC11:rc,Math:{...Math,random:()=>roll,ceil:Math.ceil,min:Math.min,max:Math.max,sign:Math.sign},sfx:noop,cev:noop,clog:noop,maxHp:()=>20,nachSchutz:x=>x,e2:(k,x)=>x,rc11SpecialPlan:()=>null,dHero:e=>e.dist,maybeInjure:noop,concRoll:noop,hasRelic:()=>phoenix,rc11DuelCounter:(e,v)=>counters.push([e.id,v]),hitEnemy:(e,n,el)=>hits.push({id:e.id,n,el,guard:U.e2in}),dice:()=>4};
 const writers=nativeWriters(host,{C:()=>c,H:()=>h});Object.assign(deps,writers.deps);
 const f=new Function(...Object.keys(deps),host.slice(host.indexOf("function hurtHero("),host.indexOf("function weaponsInBag()"))+";return hurtHero")(...Object.values(deps));const got=f(n,el,foreign?{...a}:a,direct);return {h,c,hits,counters,got,guard:U.e2in,writes:writers.calls};
 }
 check("A12 adjacent living targets",()=>{const d=damage();return d.hits.length===2&&d.hits.every(x=>x.n===4&&x.el==="blitz"&&x.guard===1)&&d.guard===0});
 check("A12 threshold",()=>damage({roll:.10}).hits.length===0);
 check("A12 shield absorption",()=>{const d=damage({shield:5});return d.hits.length===0&&d.c.shield===0&&d.writes.length===1&&d.writes[0][0]==="spellcraftShieldConsume"&&d.writes[0][1]===d.c&&d.writes[0][2]===5});
 check("A12 partial absorption",()=>{const d=damage({shield:4});return d.hits.length===2&&d.c.shield===0&&d.writes.length===1&&d.writes[0][0]==="spellcraftShieldConsume"&&d.writes[0][1]===d.c&&d.writes[0][2]===4});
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


 // Deterministic stress runs; original host functions, mocked external dependencies.
 let seed=0x5eed1234;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const stats={damage:0,geometry:0,cost:0,counter:0,lighting:0};
 check("Stress: 10000 mixed damage events",()=>{for(let i=0;i<10000;i++){const roll=random(),hp=1+Math.floor(random()*20),n=1+Math.floor(random()*25),shield=Math.floor(random()*15),direct=random()<.8,guard=random()<.1?1:0,phoenix=random()<.3,near=random()<.5,el=random()<.4?"blitz":"phys",ranged=random()<.5,foreign=random()<.1;const d=damage({roll,hp,n,shield,direct,guard,phoenix,near,el,ranged,foreign});stats.damage++;if(!Number.isFinite(d.h.hp)||d.c.shield<0||d.guard!==guard||d.got<0||d.hits.some(x=>x.n!==4||x.guard!==1||!["a","b"].includes(x.id)))return false;const loss=Math.max(0,n-(el==="blitz"?4:0)-shield),eligible=direct&&!foreign&&!guard&&loss>0&&hp>loss&&roll<.1;if(d.hits.length!==(eligible?(near?2:1):0))return false;}return true});
 check("Stress: 10000 crystal layouts",()=>{for(let i=0;i<10000;i++){const items=[base],expected=new Set();for(let z=0;z<12;z++){const x=Math.floor(random()*9)-4,y=Math.floor(random()*9)-4,g=["ruby","ice","mana"][Math.floor(random()*3)],placed=random()<.8;items.push(j("g"+z,x,y,g,placed));if(placed&&g!=="mana"&&[[0,0],[1,0]].some(([a,b])=>Math.abs(a-x)+Math.abs(b-y)===1))expected.add(g==="ruby"?"feuer":"frost");}const actual=resonance(items);stats.geometry++;if(actual.size!==expected.size||[...actual].some(e=>!expected.has(e)))return false;}return true});
 check("Stress: 10000 resource plans",()=>{for(let i=0;i<10000;i++){const cost=Math.floor(random()*8),mana=Math.floor(random()*8),charges=Array(Math.floor(random()*4)).fill("feuer"),zero=random()<.5,zeroUsed=random()<.5,networkPaid=Math.floor(random()*9),linked=random()<.5,closed=random()<.5,b03=random()<.5,b03Used=random()<.5,overload=[0,50,75][Math.floor(random()*3)],overloadUsed=random()<.5;const p=rc.hexCostPlan({cost,mana,charges,zero,zeroUsed,networkPaid,linked,closed,b03,b03Used,overload,overloadUsed});stats.cost++;if(!p)continue;if(p.pay<0||p.pay>mana||p.used<0||p.used>charges.length||p.remaining.length+p.used!==charges.length||p.useZero&&(!zero||zeroUsed||mana!==0)||!Number.isFinite(p.mul))return false;}return true});
 check("Stress: 10000 counter events",()=>{for(let i=0;i<10000;i++){const roll=random(),landed=random()<.5,ranged=random()<.25,guard=random()<.1,dist=random()<.8?1:2,attackRoll=Math.floor(random()*20);const d=counter({roll,landed,ranged,guard,dist,attackRoll});stats.counter++;const valid=!ranged&&!guard&&dist<=1&&roll<(landed?.1:.15);if(d.result!==valid||d.guard!==(guard?1:0)||d.hits.length!==(valid&&(attackRoll+1===20||(attackRoll+1!==1&&attackRoll+1+4>=10))?1:0))return false;}return true});
 check("Stress: 10000 lighting states",()=>{for(let i=0;i<10000;i++){const dark=random()<.5,immune=random()<.5,pct=Math.floor(random()*161)-30;const d=lighting({lighting:{dark,spellPenaltyPct:pct}},immune?armor("B23"):[]);stats.lighting++;if(d.factor<0||d.factor>1||Math.abs(d.factor-(dark&&!immune?1-Math.max(0,Math.min(100,pct))/100:1))>1e-10)return false;}return true});

 const devSource=host.slice(host.indexOf("/*DEV1*/const DEV_NAME="),host.indexOf("function devUw()"));
 const createDev=(name,combat=null)=>{const S={hero:{name,cu:17},combat,inv:{items:[]}},IT={ordinary:{n:"Normal",k:"werkzeug"},locked:{n:"Locked",k:"ruestung",rc11:true,fr:4}};let serial=0;const api=new Function("S","H","IT","makeItem",devSource+";return {devIsHero,devFund,devShopOpen,devShopIds,devShopGrant}") (S,()=>S.hero,IT,(id,rar)=>({uid:++serial,def:id,rar:IT[id].fr??rar}));return {S,api}};
 check("Dev merchant: ordinary hero denied and balance unchanged",()=>{const {S,api}=createDev("normal");return !api.devFund()&&!api.devShopOpen()&&api.devShopIds().length===0&&!api.devShopGrant("ordinary",0)&&S.hero.cu===17&&S.inv.items.length===0});
 check("Dev merchant: exact name and combat guard",()=>{const a=createDev("admin_dev "),b=createDev("admin_dev",{});return !a.api.devIsHero()&&!b.api.devShopOpen()&&!b.api.devShopGrant("ordinary",0)});
 check("Dev merchant: all registered items and unlimited purchases",()=>{const {S,api}=createDev("admin_dev");if(api.devShopIds().length!==2||!api.devFund())return false;for(let i=0;i<100;i++){S.hero.cu=0;const it=api.devShopGrant("locked",0);if(!it||it.rar!==4||it.paid!==0||S.hero.cu!==1000000000000)return false}return new Set(S.inv.items.map(i=>i.uid)).size===100&&JSON.parse(JSON.stringify(S)).hero.cu===1000000000000});
 check("Dev merchant: invalid item and rarity rejected",()=>{const {S,api}=createDev("admin_dev");return !api.devShopGrant("__proto__",0)&&!api.devShopGrant("missing",0)&&!api.devShopGrant("ordinary",5)&&!api.devShopGrant("ordinary",NaN)&&S.inv.items.length===0});

 const regLine=line("rc11RegisterCandidates");
 const armorIT={};new Function("IT","globalThis",regLine+";rc11RegisterCandidates()")(armorIT,{VC_RC11:rc});
 check("RC11 all 24 armor definitions use canonical shape rarity and price",()=>{const ids=rc.ids.filter(id=>/^IX-B/.test(id));return ids.length===24&&ids.every(id=>{const d=rc.get(id),it=armorIT[id];return it&&it.k==="ruestung"&&it.fixed&&it.rc11&&it.fr===d.rarityIndex&&JSON.stringify(it.sh)===JSON.stringify(d.rectangularFootprint)&&it.v*50*[1,2,4,8,16][it.fr]===d.priceCopper})});
 check("RC11 armor acquisition matches explicit release",()=>rc.ids.filter(id=>/^IX-B/.test(id)).every(id=>rc.canAcquire(id)===approvedReleaseIds.includes(id)));
 check("B01 lamellar fixed armor and conditional initiative",()=>armorIT["IX-B01"].ac===4&&rc.armorContext(armor("B01"),{otherHeavyArmor:false}).init===1&&rc.armorContext(armor("B01"),{otherHeavyArmor:true}).init===0&&rc.armorContext([],{otherHeavyArmor:false}).init===0);
 check("RC11 all 23 Hextech definitions preserve canonical geometry rarity and price",()=>{const ids=rc.ids.filter(id=>/^IX-A/.test(id));return ids.length===23&&ids.every(id=>{const d=rc.get(id),it=armorIT[id];return it&&it.k==="werkzeug"&&it.fixed&&it.rc11&&it.fr===d.rarityIndex&&JSON.stringify(it.sh)===JSON.stringify(d.rectangularFootprint)&&Math.abs(it.v*50*[1,2,4,8,16][it.fr]-d.priceCopper)<1e-8})});
 check("RC11 Hextech acquisition matches explicit release",()=>rc.ids.filter(id=>/^IX-A/.test(id)).every(id=>rc.canAcquire(id)===approvedReleaseIds.includes(id)));
 check("RC11 nine single-instance synergy definitions preserve canonical geometry rarity and price",()=>{const ids=rc.ids.filter(id=>/^IX-D/.test(id)&&id!=="IX-D07");return ids.length===9&&ids.every(id=>{const d=rc.get(id),it=armorIT[id];return it&&it.k==="werkzeug"&&it.fixed&&it.rc11&&it.fr===d.rarityIndex&&JSON.stringify(it.sh)===JSON.stringify(d.rectangularFootprint)&&Math.abs(it.v*50*[1,2,4,8,16][it.fr]-d.priceCopper)<1e-8})});
 check("RC11 synergy acquisition matches explicit release and paired item exclusion",()=>rc.ids.filter(id=>/^IX-D/.test(id)).every(id=>rc.canAcquire(id)===approvedReleaseIds.includes(id))&&!armorIT["IX-D07"]);
 check("RC11 eleven legendary weapons preserve canonical geometry rarity price and usable class",()=>{const ids=rc.ids.filter(id=>/^IX-F/.test(id));return ids.length===11&&ids.every(id=>{const d=rc.get(id),it=armorIT[id];return it&&it.fixed&&it.rc11&&it.fr===4&&JSON.stringify(it.sh)===JSON.stringify(d.rectangularFootprint)&&Math.abs(it.v*800-d.priceCopper)<1e-8&&(id==="IX-F09"?it.k==="schild"&&it.ac===2:it.k==="waffe"&&it.dice?.length===2&&it.dice.every(n=>Number.isInteger(n)&&n>0)&&typeof it.st==="string")})});
 check("RC11 legendary ammunition and acquisition isolation",()=>rc.ids.filter(id=>/^IX-F/.test(id)).every(id=>rc.canAcquire(id)===approvedReleaseIds.includes(id)&&!!armorIT[id].ammo===["IX-F04","IX-F05","IX-F11"].includes(id)));
 check("RC11 all 30 artifact definitions preserve canonical geometry rarity and price",()=>{const ids=rc.ids.filter(id=>/^IX-C/.test(id));return ids.length===30&&ids.every(id=>{const d=rc.get(id),it=armorIT[id];return it&&it.k==="werkzeug"&&it.tags.includes("Artefakt")&&it.fixed&&it.rc11&&it.fr===d.rarityIndex&&JSON.stringify(it.sh)===JSON.stringify(d.rectangularFootprint)&&Math.abs(it.v*50*[1,2,4,8,16][it.fr]-d.priceCopper)<1e-8})});
 check("RC11 artifact production acquisition matches explicit release",()=>rc.ids.filter(id=>/^IX-C/.test(id)).every(id=>rc.canAcquire(id)===approvedReleaseIds.includes(id)));
 check("RC11 ten narrative tools preserve canonical geometry rarity and price",()=>{const ids=rc.ids.filter(id=>/^IX-H/.test(id));return ids.length===10&&ids.every(id=>{const d=rc.get(id),it=armorIT[id];return it&&it.k==="werkzeug"&&it.tags.includes("Werkzeug")&&!it.tags.includes("Hextech")&&it.fixed&&it.rc11&&it.fr===d.rarityIndex&&JSON.stringify(it.sh)===JSON.stringify(d.rectangularFootprint)&&Math.abs(it.v*50*[1,2,4,8,16][it.fr]-d.priceCopper)<1e-8})});
 check("RC11 narrative acquisition remains locked",()=>rc.ids.filter(id=>/^IX-H/.test(id)).every(id=>rc.canAcquire(id)===approvedReleaseIds.includes(id)));
 check("A07 movement readiness persists through round reset and is consumed on qualifying attack",()=>{const move=line("gHeroMove"),turn=line("heroTurnStart"),hit=host.split("\n").find(l=>l.includes("c.rc11A07Ready&&!c.rc11A07"));return move.includes("c.rc11A07Ready=true")&&!turn.includes("rc11A07Ready")&&!!hit&&hit.includes("c.rc11A07Ready=false")&&hit.includes("!rng&&dHero(t)<=1")&&hit.includes("rc11Neighbors('A07').some(i=>i.uid===it.uid)")});
 function chrono({placed=true,mana=2,used=false,pk='buff',nk='burning',buff=2,negative=1}={}){
 const c={buff:{r:buff},halve:2,rc11SpecialA24:used},h={hc:{burning:negative},mana},S={inv:{items:[{def:'IX-A24',placed}]}};
 const writers=nativeWriters(host,{C:()=>c,H:()=>h});
 const f=new Function("C","H","S","globalThis","rc11Special","clog","spellcraftHeroStatusWrite",line("rc11ChronometricOptions")+";"+line("rc11ChronometricAction")+";return rc11ChronometricAction")(()=>c,()=>h,S,{VC_RC11:rc},(id,cost,opts)=>{if(id!=='A24'||opts.numeric!==false||h.mana<cost||c.rc11SpecialA24)return null;h.mana-=cost;c.rc11SpecialA24=true;return {pay:cost}},()=>{},writers.deps.spellcraftHeroStatusWrite);
 const ok=f(pk,nk);return {ok,c,h,again:f(pk,nk),writes:writers.calls};
 }
 check("A24 host combined activation consumes once",()=>{const d=chrono();return d.ok&&!d.again&&d.c.buff.r===3&&!('burning' in d.h.hc)&&d.h.mana===0&&JSON.stringify(d.writes)===JSON.stringify([['spellcraftHeroStatusWrite','burning','clear']])});
 check("A24 host refuses unplaced, spent, unaffordable, or forged selections",()=>[{placed:false},{mana:1},{used:true},{pk:'haste'},{nk:'stunned'},{buff:0}].every(q=>{const d=chrono(q);return !d.ok&&!d.again&&d.c.buff.r===(q.buff??2)&&d.writes.length===0&&d.h.hc.burning===1&&d.h.mana===(q.mana??2)}));
 check("A24 host duration survives JSON roundtrip",()=>{const d=chrono({pk:'halve',nk:'burning',negative:3});const saved=JSON.parse(JSON.stringify(d));return saved.c.halve===3&&saved.h.hc.burning===2&&saved.c.rc11SpecialA24===true&&JSON.stringify(saved.writes)===JSON.stringify([['spellcraftHeroStatusWrite','burning','shorten',2]])});
 results.stress=stats;

 return results;
}

const root=path.resolve(__dirname,'..');
const results=run(require('./helpers/game-source.cjs').html(),fs.readFileSync(path.join(root,'data/rc11-rules.js'),'utf8'));
for(const r of results) console.log((r.ok?'PASS ':'FAIL ')+r.name+(r.error?' '+r.error:''));
console.log('Stress cases:',JSON.stringify(results.stress));
console.log(results.filter(r=>r.ok).length+'/'+results.length);if(results.some(r=>!r.ok))process.exitCode=1;
