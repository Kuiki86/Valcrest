'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..');
const basis=fs.readFileSync(path.join(root,'data/app/01-basis.js'),'utf8'),combat=fs.readFileSync(path.join(root,'data/app/04-kampf.js'),'utf8').replace('function mkEnemy(e)',fs.readFileSync(path.join(root,'data/app/04i-npc-ausruestung.js'),'utf8')+'\nfunction mkEnemy(e)');
const range=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i);return s.slice(i,j)};
let c,hero,flying=false,gTerrain=null,blocked=false,seen=[],die=[],roll=19,damage=0,logs=[],roleCalls=0,redirected=[],conds=[],random=.5,blockDamage=false,resist=false,moveLegal=true,order=[];
const no=()=>{},falseFn=()=>false;
const math=Object.create(Math);math.random=()=>random;
const env={Math:math,C:()=>c,H:()=>hero,M:()=>({}),gW:()=>7,gH:()=>7,gCombat2Line:()=>blocked===null?null:{blocked,attackPenalty:0},gUnitAt:(x,y)=>c.g.h[0]===x&&c.g.h[1]===y||c.en.some(e=>e.hp>0&&e.x===x&&e.y===y),spellcraftFormFlying:()=>flying,gFree:(x,y)=>x>=0&&y>=0&&x<7&&y<7&&!env.gUnitAt(x,y)&&gTerrain!=='deckung',rc11MoveBudget:()=>2,gReach:(x,y,b,skip,paths)=>{if(!moveLegal)return {};paths['2,0']=[[2,0]];paths['3,0']=[[2,0],[3,0]];return {'2,0':1,'3,0':2}},gTer:()=>null,gOpp:()=>order.push('opportunity'),
 spellcraftTurnPreflight:no,combatRun:no,gEnsure:no,compAct:no,wardTick:no,gWetTick:no,rc11StormTick:no,combatEnemyTurnStart:falseFn,gCombat2Exposure:no,
 bossAct:falseFn,roleAct:()=>{roleCalls++;return false},gCombat2EnemyTactic:falseFn,gMoveEnemyToward:()=>0,alive:()=>c.en.filter(e=>e.hp>0),hitEnemy:(e,n,el)=>{redirected.push([e.id,n,el]);e.hp-=n},
 rnd:()=>roll,heldAtk:()=>2,AC:()=>13,wmAC:()=>0,gFlankHero:falseFn,gHigh:()=>0,gCoverPenalty:()=>0,
 spellcraftInNullzone:falseFn,spellcraftCounterAttack:falseFn,spellcraftWatch:no,cev:no,e2:no,rc11DuelCounter:no,gCombat2EnemyHighlight:no,clog:x=>logs.push(x),
 dice:(n,d)=>{die.push([n,d]);return n*d},elMult:()=>1,wxMul:()=>1,rolleWeicht:falseFn,heldWeichtAus:falseFn,hurtHero:(n,el,e)=>{order.push('hurt');if(blockDamage)return 0;damage+=n;seen.push([el,e.ranged]);hero.hp-=n;return n},fireProcs:no,ELCOND:{},EL:{phys:['phys']},COND:{blinded:'Geblendet'},
 heroCond:(k,n,e)=>{conds.push([k,n,e.id]);if(resist)return false;hero.hc[k]=n;return true},S:{inv:{items:[]}}};
const context=vm.createContext(env);
vm.runInContext(range(basis,'const IT={','/* Icons: game-icons.net')+'\n'+range(combat,'const gk=','const gTer=')+'\n'+range(combat,'const NPC_GEAR_LEGACY_HANDS=','function mkEnemy(e)')+'\n'+range(combat,'function rbTake(','function heroCond(')+'\n'+range(combat,'function gHeroMove(','function gBlast(')+'\n'+range(combat,'function enemyTurn(){','function endCheck()')+'\n globalThis.api={IT,npcGearInit,npcGearApply,npcGearBottlePossession,npcGearBottleOpening,npcGearConsumableTurn,npcGearRumExpire,npcGearRumDamage,npcGearTrapTurn,npcGearTrapOnHeroPath,npcGearTrapStateValid,gHeroMove,enemyTurn};',context);
// Isolate contact/effect tests; W10 covers sensing with the actual movement hooks.
vm.runInContext('npcGearTrapBeforeStep=()=>false;',context);
const E=context.api,copy=x=>JSON.parse(JSON.stringify(x));let checks=0;const eq=(a,b)=>{assert.deepEqual(copy(a),copy(b));checks++},ok=(a,v=true)=>{assert.equal(a,v);checks++};

(async()=>{
env.JAG=await import('../../../integration/squire/jaegerhandwerk.mjs');
const ids=['giftfalle','blendfalle','eisenfalle','schlingenfalle','brandfalle','netzfalle'];
for(const id of ids){ok(Object.hasOwn(E.IT,id),false);E.IT[id]={n:id,k:'werkzeug'}}
const item=(uid,def)=>({uid,def,rar:0,rot:0,placed:false,bonus:{dmg:0,ac:0}});
function setup(def='giftfalle',familyId='NPC-017'){
 hero={hp:100,hc:{}};const a={id:'a',hp:12,tier:'normal',name:'Test',familyId,x:2,y:1,sz:1,cond:{},el:'phys',atk:2,ac:12,dmg:[1,6],db:1,ranged:false};c={en:[a],round:1,g:{h:[1,0]},traps:[]};die=[];seen=[];damage=0;logs=[];conds=[];roleCalls=0;order=[];resist=false;flying=false;moveLegal=true;gTerrain=null;ok(E.npcGearInit(a,[item('t1',def)]));return a;
}
function intent(a,x=2,y=0,revision=a.npcGear.revision){a.npcTrapIntent={uid:'t1',x,y,revision}}
let a=setup();intent(a);E.enemyTurn();eq(roleCalls,0);eq(damage,0);eq(a.npcGear.items.length,0);eq(a.npcGear.revision,1);eq(c.npcTraps,[{uid:'t1',def:'giftfalle',owner:'a',x:2,y:0,state:'armed'}]);eq(c.traps,[]);
c=copy(c);a=c.en[0];E.gHeroMove(3,0,true);eq(damage,4);eq(die,[[1,4]]);eq(conds,[['poisoned',3,'a']]);eq(c.npcTraps[0].state,'spent');eq(c.g.h,[3,0]);E.gHeroMove(2,0,true);eq(damage,4);eq(conds.length,1);ok(E.npcGearTrapStateValid(c));
a=setup('blendfalle','NPC-015');intent(a);ok(E.npcGearTrapTurn(c,a));hero.hc.blinded=3;E.gHeroMove(2,0,true);eq(damage,0);eq(die,[]);eq(conds,[['blinded',3,'a']]);eq(c.npcTraps[0].state,'spent');
a=setup();intent(a);ok(E.npcGearTrapTurn(c,a));a.hp=0;resist=true;E.gHeroMove(2,0,true);eq(damage,4);eq(hero.hc,{});eq(c.npcTraps[0].state,'spent');
a=setup();intent(a);ok(E.npcGearTrapTurn(c,a));flying=true;E.gHeroMove(2,0,true);eq(c.npcTraps[0].state,'armed');eq(damage,0);
a=setup();intent(a);ok(E.npcGearTrapTurn(c,a));moveLegal=false;ok(E.gHeroMove(2,0,true),false);eq(c.npcTraps[0].state,'armed');
for(const [x,y,rev] of [[6,6,0],[1,0,0],[2,1,0],[2,0,1],[2.5,0,0]]){a=setup();intent(a,x,y,rev);ok(E.npcGearTrapTurn(c,a),false);eq(a.npcGear.items.length,1)}
a=setup();gTerrain='deckung';intent(a);ok(E.npcGearTrapTurn(c,a),false);eq(a.npcGear.items.length,1);
a=setup('giftfalle','NPC-002');intent(a);ok(E.npcGearTrapTurn(c,a),false);
a=setup();intent(a);const native=env.JAG;env.JAG=null;ok(E.npcGearTrapTurn(c,a),false);eq(a.npcGear.items.length,1);env.JAG=native;
a=setup();intent(a);ok(E.npcGearTrapTurn(c,a));c.npcTraps.push(copy(c.npcTraps[0]));ok(E.npcGearTrapStateValid(c),false);eq(E.npcGearTrapOnHeroPath(c,[[2,0]]),0);eq(damage,0);
a=setup();intent(a);ok(E.npcGearTrapTurn(c,a));env.JAG={kampfFallenTrigger:()=>({kind:'native-trap-trigger'})};eq(E.npcGearTrapOnHeroPath(c,[[2,0]]),0);eq(c.npcTraps[0].state,'armed');env.JAG=native;
console.log(JSON.stringify({checks,scope:'native enemyTurn and gHeroMove, actual JAG.hunting receipt, two fixture trap effects; not browser, spawn or production registry'},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
