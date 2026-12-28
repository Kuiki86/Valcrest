'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..');
const world=fs.readFileSync(path.join(root,'data/app/03-fortschritt-welt.js'),'utf8'), ui=fs.readFileSync(path.join(root,'data/app/07-systeme-klang.js'),'utf8'), dispatch=fs.readFileSync(path.join(root,'data/app/08-oberflaeche.js'),'utf8');
const families=fs.readFileSync(path.join(root,'data/app/04b-spellcraft-familien.js'),'utf8');
const rollSource=fs.readFileSync(path.join(root,'data/app/08l-ausweichrolle.js'),'utf8');
const basis=fs.readFileSync(path.join(root,'data/app/01-basis.js'),'utf8'),combat=fs.readFileSync(path.join(root,'data/app/04-kampf.js'),'utf8').replace('function mkEnemy(e)',fs.readFileSync(path.join(root,'data/app/04i-npc-ausruestung.js'),'utf8')+'\nfunction mkEnemy(e)');
const range=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i);return s.slice(i,j)};
let c,hero,bonus=0,allowed=null,wardSteps=[],flying=false,gTerrain=null,blocked=false,seen=[],die=[],roll=19,damage=0,logs=[],roleCalls=0,redirected=[],conds=[],random=.5,blockDamage=false,resist=false,moveLegal=true,order=[];
const no=()=>{},falseFn=()=>false;
const math=Object.create(Math);math.random=()=>random;
const env={Math:math,C:()=>c,H:()=>hero,M:()=>({}),gW:()=>7,gH:()=>7,gCombat2Line:()=>blocked===null?null:{blocked,attackPenalty:0},gUnitAt:(x,y)=>c.g.h[0]===x&&c.g.h[1]===y||c.en.some(e=>e.hp>0&&e.x===x&&e.y===y),spellcraftFormFlying:()=>flying,gFree:(x,y)=>(!allowed||allowed.includes(x+','+y))&&!c.allies?.some(a=>a.x===x&&a.y===y)&&x>=0&&y>=0&&x<7&&y<7&&!env.gUnitAt(x,y)&&gTerrain!=='deckung',spellcraftWardMove:(c,rel,from,to)=>wardSteps.push([from,to]),gReach:(x,y,b,skip,paths)=>{if(!moveLegal)return {};paths['2,0']=[[2,0]];paths['3,0']=[[2,0],[3,0]];return {'2,0':1,'3,0':2}},gTer:()=>null,gOpp:()=>order.push('opportunity'),
 spellcraftTurnPreflight:no,combatRun:no,gEnsure:no,compAct:no,wardTick:no,gWetTick:no,rc11StormTick:no,combatEnemyTurnStart:falseFn,gCombat2Exposure:no,
 bossAct:falseFn,roleAct:()=>{roleCalls++;return false},gCombat2EnemyTactic:falseFn,gMoveEnemyToward:()=>0,alive:()=>c.en.filter(e=>e.hp>0),hitEnemy:(e,n,el)=>{redirected.push([e.id,n,el]);e.hp-=n},
 rnd:()=>roll,heldAtk:()=>2,AC:()=>13,wmAC:()=>0,gFlankHero:falseFn,gHigh:()=>0,gCoverPenalty:()=>0,
 spellcraftInNullzone:falseFn,spellcraftCounterAttack:falseFn,spellcraftWatch:no,cev:no,e2:no,rc11DuelCounter:no,gCombat2EnemyHighlight:no,clog:x=>logs.push(x),
 dice:(n,d)=>{die.push([n,d]);return n*d},elMult:()=>1,wxMul:()=>1,rolleWeicht:falseFn,heldWeichtAus:falseFn,hurtHero:(n,el,e)=>{order.push('hurt');if(blockDamage)return 0;damage+=n;seen.push([el,e.ranged]);hero.hp-=n;return n},fireProcs:no,spellcraftAstral:falseFn,EL:{phys:['phys']},COND:{blinded:'Geblendet'},
 heroCond:(k,n,e)=>{conds.push([k,n,e.id]);if(resist)return false;hero.hc[k]=n;return true},chkBonus:(sk,st,consume,context)=>{assert.equal(st,'GES');assert.equal(context,'trap');return {stat:st,bonus,used:[]}},sfx:no,hasRelic:falseFn,praekLvl:()=>3,sg:n=>String(n),STL:{GES:'Geschick'},S:{inv:{items:[]},flags:{}},spellcraftConstructRules:()=>({range:99})};
const context=vm.createContext(env);
vm.runInContext(range(basis,'const ELCOND=','const RAR=')+'\n'+range(basis,'const IT={','/* Icons: game-icons.net')+'\n'+range(combat,'const gk=','const gTer=')+'\n'+range(combat,'const ALLY_KINDS=','// Whom an enemy attacks')+'\n'+range(combat,'function gNb(','function gReachFlying(').split('\n')[0]+'\n'+range(combat,'const NPC_GEAR_LEGACY_HANDS=','function mkEnemy(e)')+'\n'+range(combat,'function rbTake(','function heroCond(')+'\n'+range(combat,'function rc11MoveBudget(','function gBlast(')+'\n'+range(combat,'function enemyTurn(){','function endCheck()')+'\n'+range(rollSource,'function rolleWeicht(','/* ---- Im Kampf')+'\n'+range(families,'function spellcraftJumpTargets(','function spellcraftJumpCast(')+'\n'+range(families,'function spellcraftConstructStep(','function spellcraftEyeSee(')+'\n'+range(families,'function spellcraftSummonStep(','function spellcraftSummonCommand(')+'\n'+range(world,'function tierSchritt(','function tierBiss(')+'\n'+range(world,'function check(skill,stat,dc,context)','/* ============ Vertiefung: Kampf')+'\n globalThis.api={IT,npcGearInit,npcGearApply,npcGearBottlePossession,npcGearBottleOpening,npcGearConsumableTurn,npcGearRumExpire,npcGearRumDamage,npcGearTrapTurn,npcGearTrapOnHeroPath,npcGearTrapStateValid,npcGearTrapRootTick,npcGearTrapCanStand,npcGearTrapStand,npcGearTrapOnAllyStep,spellcraftConstructStep,spellcraftSummonStep,tierSchritt,rc11MoveBudget,rolleWeicht,spellcraftJumpTargets,gHeroMove,enemyTurn};',context);
// Isolate contact/effect tests; W10 covers sensing with the actual movement hooks.
vm.runInContext('npcGearTrapBeforeStep=()=>false;',context);
const E=context.api,copy=x=>JSON.parse(JSON.stringify(x));let checks=0;const eq=(a,b)=>{assert.deepEqual(copy(a),copy(b));checks++},ok=(a,v=true)=>{assert.equal(a,v);checks++};

(async()=>{
env.JAG=await import('../../../integration/squire/jaegerhandwerk.mjs');
const ids=['giftfalle','blendfalle','eisenfalle','schlingenfalle','brandfalle','netzfalle'];
for(const id of ids){ok(Object.hasOwn(E.IT,id),false);E.IT[id]={n:id,k:'werkzeug'}}
const item=(uid,def)=>({uid,def,rar:0,rot:0,placed:false,bonus:{dmg:0,ac:0}});
function setup(def='giftfalle',familyId='NPC-017'){
 hero={hp:100,hc:{}};const a={id:'a',hp:12,tier:'normal',name:'Test',familyId,x:2,y:1,sz:1,cond:{},el:'phys',atk:2,ac:12,dmg:[1,6],db:1,ranged:false};c={en:[a],round:1,g:{h:[1,0]},traps:[]};die=[];seen=[];damage=0;logs=[];conds=[];roleCalls=0;order=[];resist=false;flying=false;moveLegal=true;gTerrain=null;wardSteps=[];random=.5;blockDamage=false;roll=19;bonus=0;allowed=null;c.allies=[];ok(E.npcGearInit(a,[item('t1',def)]));return a;
}
function intent(a,x=2,y=0,revision=a.npcGear.revision){a.npcTrapIntent={uid:'t1',x,y,revision}}


env.rolleChance=()=>100;env.rolleFelder=()=>{throw Error('prone actor must not reach roll target selection')};
let a=setup('schlingenfalle');intent(a);E.enemyTurn();roll=10;E.gHeroMove(3,0,true);eq(c.g.h,[2,0]);eq(damage,0);eq(conds,[['slowed',2,'a']]);eq(c.rc11SlowUntil,3);ok(c.npcTrapProne);eq(c.npcTraps[0].state,'spent');eq(E.rc11MoveBudget(),0);ok(!E.npcGearTrapCanStand(c));ok(!E.npcGearTrapStand(c));ok(!E.gHeroMove(3,0,true));ok(!E.rolleWeicht(c,a));eq(E.spellcraftJumpTargets({rank:2},c),[]);
c=copy(c);a=c.en[0];c.round++;c.moved=0;E.npcGearTrapRootTick(c);ok(E.npcGearTrapCanStand(c));ok(E.npcGearTrapStand(c));ok(!c.npcTrapProne);eq(c.moved,1);eq(c.npcTrapStoodRound,2);eq(E.rc11MoveBudget(),0);ok(!E.npcGearTrapStand(c));c.round++;c.moved=0;E.npcGearTrapRootTick(c);ok(!Object.hasOwn(c,'npcTrapStoodRound'));eq(E.rc11MoveBudget(),1);
for(const [r,b,prone] of [[11,0,false],[0,30,true],[19,-30,false],[8,3,false]]){a=setup('schlingenfalle');intent(a);ok(E.npcGearTrapTurn(c,a));roll=r;bonus=b;E.gHeroMove(3,0,true);ok(!!c.npcTrapProne,prone);eq(c.g.h,prone?[2,0]:[3,0]);eq(damage,0)}
a=setup('schlingenfalle');intent(a);ok(E.npcGearTrapTurn(c,a));resist=true;roll=19;E.gHeroMove(3,0,true);eq(hero.hc,{});ok(!Object.hasOwn(c,'rc11SlowUntil'));ok(!c.npcTrapProne);
const ally=(id,kind,x,y,extra={})=>({id,kind,x,y,hp:10,name:id,sz:1,...extra});
a=setup('netzfalle');intent(a);ok(E.npcGearTrapTurn(c,a));c.allies=[ally('wolf','tier',3,1),ally('golem','construct',1,1),ally('ghost','summon',0,0),ally('falcon','tier',2,1,{art:'tier:falke'}),ally('barrier','barrier',2,2),ally('dead','tier',1,0,{hp:0}),ally('null','summon',1,0,{hp:null})];E.gHeroMove(3,0,true);eq(c.g.h,[2,0]);eq(c.scRooted,2);eq(c.allies.map(x=>x.scRooted||0),[2,2,0,0,0,0,0]);ok(!a.scRooted);eq(damage,0);eq(c.npcTraps[0].state,'spent');c=copy(c);E.npcGearTrapRootTick(c);eq(c.allies[0].scRooted,1);E.npcGearTrapRootTick(c);ok(!c.allies[0].scRooted);ok(!c.scRooted);
for(const [kind,method] of [['construct','spellcraftConstructStep'],['summon','spellcraftSummonStep'],['tier','tierSchritt']]){
 a=setup('netzfalle');intent(a);ok(E.npcGearTrapTurn(c,a));c.g.h=[0,3];c.scSummon={key:'bear'};const unit=ally('ally1',kind,1,0);c.allies=[unit];allowed=['2,0','3,0','4,0'];E[method](c,unit,{x:4,y:0,sz:1},3);eq([unit.x,unit.y],[2,0]);eq(unit.scRooted,2);eq(c.npcTraps[0].state,'spent');ok(!c.scRooted);E[method](c,unit,{x:4,y:0,sz:1},3);eq([unit.x,unit.y],[2,0]);ok(!E.npcGearTrapOnAllyStep(c,unit));
}
a=setup('netzfalle');intent(a);ok(E.npcGearTrapTurn(c,a));const fake=ally('fake','tier',2,0);ok(!E.npcGearTrapOnAllyStep(c,fake));eq(c.npcTraps[0].state,'armed');
a=setup('netzfalle');intent(a);ok(E.npcGearTrapTurn(c,a));flying=true;E.gHeroMove(3,0,true);eq(c.npcTraps[0].state,'armed');ok(!c.scRooted);
ok(ui.includes('data-a="npcTrapStand"'));ok(dispatch.includes("case 'npcTrapStand':freeAct(()=>npcGearTrapStand(C()))"));ok(combat.includes("c.round>c.rc11SlowUntil"));ok(combat.includes("combatRun('roundStart',c);npcGearTrapRootTick(c);"));
console.log(JSON.stringify({checks,scope:'native snare check, movement/stand/roll/jump gates, actual ally step functions, net radius/receipt and round tick with fixtures; UI source anchors only'},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
