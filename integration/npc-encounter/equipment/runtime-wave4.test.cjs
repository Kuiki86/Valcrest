'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
(async()=>{
const root=path.resolve(__dirname,'../../..'),JAG=await import('../../squire/jaegerhandwerk.mjs');
const basis=fs.readFileSync(path.join(root,'data/app/01-basis.js'),'utf8'),combat=fs.readFileSync(path.join(root,'data/app/04-kampf.js'),'utf8').replace('function mkEnemy(e)',fs.readFileSync(path.join(root,'data/app/04i-npc-ausruestung.js'),'utf8')+'\nfunction mkEnemy(e)');
const range=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i);return s.slice(i,j)};
let c,hero,blocked=false,seen=[],die=[],roll=19,damage=0,logs=[],roleCalls=0,redirected=[],armor=null,conds=[],random=.1,blockDamage=false;
const no=()=>{},falseFn=()=>false;
const math=Object.create(Math);math.random=()=>random;
const env={JAG,Math:math,C:()=>c,H:()=>hero,M:()=>({}),gW:()=>7,gH:()=>7,gCombat2Line:()=>blocked===null?null:{blocked,attackPenalty:0},gUnitAt:()=>false,
 spellcraftTurnPreflight:no,combatRun:no,gEnsure:no,compAct:no,wardTick:no,gWetTick:no,rc11StormTick:no,combatEnemyTurnStart:falseFn,gCombat2Exposure:no,
 bossAct:falseFn,roleAct:()=>{roleCalls++;return false},gCombat2EnemyTactic:falseFn,gMoveEnemyToward:()=>0,alive:()=>c.en.filter(e=>e.hp>0),hitEnemy:(e,n,el)=>{redirected.push([e.id,n,el]);e.hp-=n},
 rnd:()=>roll,heldAtk:()=>2,AC:()=>13,wmAC:()=>0,gFlankHero:falseFn,gHigh:()=>0,gCoverPenalty:()=>0,
 spellcraftInNullzone:falseFn,spellcraftCounterAttack:falseFn,spellcraftWatch:no,cev:no,e2:no,rc11DuelCounter:no,gCombat2EnemyHighlight:no,clog:x=>logs.push(x),
 dice:(n,d)=>{die.push([n,d]);return n*d},elMult:()=>1,wxMul:()=>1,rolleWeicht:falseFn,heldWeichtAus:falseFn,hurtHero:(n,el,e)=>{if(blockDamage)return 0;damage+=n;seen.push([el,e.ranged]);hero.hp-=n;return n},fireProcs:no,ELCOND:{},EL:Object.fromEntries(['phys','feuer','frost','blitz','schatten'].map(x=>[x,[x]])),COND:{poisoned:'Gift',slowed:'Langsam',marked:'Markiert',bleeding:'Blutung'},
 heroCond:(k,n,e)=>{conds.push([k,n,e.id]);hero.hc[k]=n;return true},rkTraegt:()=>armor,S:{inv:{items:[]}}};
const context=vm.createContext(env);
vm.runInContext(range(basis,'const IT={','/* Icons: game-icons.net')+'\nObject.assign(IT,{'+basis.split('\n').find(l=>l.startsWith(' gambeson:{'))+'});\n'+range(combat,'const gk=','const gTer=')+'\n'+range(combat,'const NPC_GEAR_LEGACY_HANDS=','function mkEnemy(e)')+'\n'+range(combat,'function enemyTurn(){','function endCheck()')+'\n globalThis.api={IT,npcGearInit,npcGearApply,npcGearRangedPlan,npcGearRangedCommit,npcGearBoltBleedChance,enemyTurn};',context);
const E=context.api,copy=x=>JSON.parse(JSON.stringify(x));let checks=0;const eq=(a,b)=>{assert.deepEqual(copy(a),copy(b));checks++},ok=(a,v=true)=>{assert.equal(a,v);checks++};
const item=(uid,def,fields={})=>({uid,def,rar:0,rot:0,placed:false,bonus:{dmg:0,ac:0},...fields});
function reset(){die=[];seen=[];damage=0;logs=[];roll=19;roleCalls=0;redirected=[];conds=[];armor=null;random=.1;blockDamage=false;}
function setup(def='kurzbogen',ammo=[item('a1','pfeile',{units:2})],dist=3){hero={hp:100,hc:{}};const a={id:'a',hp:12,tier:'normal',name:'Test',x:0,y:0,sz:1,cond:{},el:'phys',atk:2,dmg:[3,20],db:1,ranged:false};c={en:[a],round:1,g:{h:[dist,0]},traps:[]};blocked=false;reset();ok(E.npcGearInit(a,[item('w',def),...ammo],{main:'w',off:null,armor:null}));return a;}
const stock=a=>a.npcGear.items.filter(i=>i.units).reduce((n,i)=>n+i.units,0);
let a=setup(),p=E.npcGearRangedPlan(c,a);eq(p.kind,'shot');eq(p.dice,[1,6]);E.enemyTurn();eq(die,[[2,6]]);eq(damage,13);eq(stock(a),1);ok(a.ranged,false);eq(roleCalls,0);ok(E.npcGearRangedCommit(c,a,p),false);
reset();roll=0;E.enemyTurn();eq(damage,0);eq(stock(a),0);reset();E.enemyTurn();eq(damage,0);eq(roleCalls,0);
a=setup();blocked=true;E.enemyTurn();eq(damage,0);eq(stock(a),2);blocked=null;E.enemyTurn();eq(stock(a),2);blocked=false;c.decoy=1;E.enemyTurn();eq(stock(a),1);eq(damage,0);
a=setup('pistole',[item('rune','kugel_frost',{units:1})]);E.enemyTurn();eq(seen,[['frost',true]]);eq(stock(a),0);eq(die,[[2,8]]);
a=setup('pistole');E.enemyTurn();eq(damage,0);eq(stock(a),2);
a=setup('pistole',[item('rune','kugel_schatten',{units:1})]);c.deflR=2;E.enemyTurn();eq(stock(a),0);eq(redirected,[['a',9,'schatten']]);ok(a.ranged,false);
for(const [id,k,n] of [['gift','poisoned',3],['fessel','slowed',3],['bann','marked',2]]){
 a=setup('kurzbogen',[item('sp','pfeile',{units:2,npcArrow:id})]);E.enemyTurn();eq(conds,[[k,n,'a']]);eq(stock(a),1);ok(!Object.hasOwn(hero,'pfeile'));reset();roll=0;E.enemyTurn();eq(conds,[]);eq(stock(a),0);
}
a=setup('kurzbogen',[item('sp','pfeile',{units:1,npcArrow:'saeure'})]);E.enemyTurn();eq(conds,[]);eq(stock(a),0);ok(damage>0);eq(c.acid,1);delete c.acid;delete c.heroCorr; // seit 29.12.2026: Säure senkt die RK des Helden wie der Schleim
a=setup('kurzbogen',[item('sp','pfeile',{units:1,npcArrow:'gift'})]);blockDamage=true;E.enemyTurn();eq(conds,[]);eq(stock(a),0);
env.JAG=null;a=setup('kurzbogen',[item('sp','pfeile',{units:1,npcArrow:'gift'})]);E.enemyTurn();eq(stock(a),1);eq(damage,0);env.JAG=JAG;
ok(E.npcGearInit({id:'invalid'},[item('bad','pfeile',{units:1,npcArrow:'invented'})]),false);ok(E.npcGearInit({id:'invalid'},[item('bad','pfeile',{units:10,npcArrow:'gift'})]),false);
// Existing crossbow may not silently use old arrow item.
a=setup('armbrust');E.enemyTurn();eq(stock(a),2);eq(damage,0);
ok(Object.hasOwn(E.IT,'bolzen'),false);ok(Object.hasOwn(E.IT,'handarmbrust'),false);
// explicit test-only fixtures: actual future definitions stay blocked.
E.IT.bolzen={n:'Bolzen',k:'munition'};E.IT.handarmbrust={n:'Handarmbrust',k:'waffe',ammo:1,dice:[1,6],npcEquipment:{hands:1}};
for(const w of ['armbrust','handarmbrust']){
 a=setup(w,[item('b','bolzen',{units:2})]);p=E.npcGearRangedPlan(c,a);eq(p.kind,'reload');E.enemyTurn();eq(stock(a),2);eq(damage,0);eq(a.npcGear.loaded.length,1);ok(E.npcGearRangedCommit(c,a,p),false);
 c=copy(c);a=c.en[0];reset();E.enemyTurn();eq(die,[[2,w==='armbrust'?10:6]]);eq(stock(a),1);eq(a.npcGear.loaded,[]);
 reset();E.enemyTurn();eq(damage,0);eq(stock(a),1);reset();roll=0;E.enemyTurn();eq(stock(a),0);eq(damage,0);reset();E.enemyTurn();eq(damage,0);
}
a=setup('handarmbrust',[item('b','bolzen',{units:1})],5);E.enemyTurn();eq(a.npcGear.loaded.length,1);E.enemyTurn();eq(stock(a),1);eq(damage,0);
for(const [def,prob] of [[null,30],['gambeson',30],['flickenwams',20],['lederwams',20],['kettenhemd',0],['wappenrock',0]])eq(E.npcGearBoltBleedChance(def?item('armor',def):null),prob);
for(const [def,percent,expect] of [['gambeson',29,true],['gambeson',30,false],['lederwams',19,true],['lederwams',20,false],['kettenhemd',0,false],['wappenrock',0,false],[null,29,true]]){
 a=setup('armbrust',[item('b','bolzen',{units:1,npcBolt:'durchschlagend'})]);E.enemyTurn();reset();armor=def?item('armor',def):null;random=percent/100;E.enemyTurn();eq(conds,expect?[['bleeding',2,'a']]:[]);eq(stock(a),0);
}
a=setup('armbrust',[item('b','bolzen',{units:1,npcBolt:'durchschlagend'})]);E.enemyTurn();reset();blockDamage=true;E.enemyTurn();eq(conds,[]);
a=setup('kurzbogen',[],1);delete a.npcGear;E.enemyTurn();eq(roleCalls,1);eq(die,[[6,20]]);
console.log(JSON.stringify({checks,scope:'native enemyTurn, gear state, actual JAG.schuss planner, test-only bolts/handarmbrust and controlled host hooks; not browser, spawn or player activation'},null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
