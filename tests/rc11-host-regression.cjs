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
 return results;
}

const root=path.resolve(__dirname,'..');
const results=run(fs.readFileSync(path.join(root,'index.html'),'utf8'),fs.readFileSync(path.join(root,'data/rc11-rules.js'),'utf8'));
for(const r of results) console.log((r.ok?'PASS ':'FAIL ')+r.name+(r.error?' '+r.error:''));
console.log(results.filter(r=>r.ok).length+'/'+results.length);if(results.some(r=>!r.ok))process.exitCode=1;
