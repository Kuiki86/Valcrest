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
 allyCond:(c,a,k,n)=>{a.cond??={};a.cond[k]=Math.max(a.cond[k]||0,n);return true},allyHurt:(c,a,n,el)=>{a.hp-=n;return a.hp>0},heroCond:(k,n,e)=>{conds.push([k,n,e.id]);if(resist)return false;hero.hc[k]=n;return true},chkBonus:(sk,st,consume,context)=>{assert.equal(st,'GES');assert.equal(context,'trap');return {stat:st,bonus,used:[]}},sfx:no,hasRelic:falseFn,praekLvl:()=>3,sg:n=>String(n),STL:{GES:'Geschick'},S:{inv:{items:[]},flags:{}},spellcraftConstructRules:()=>({range:99})};
const context=vm.createContext(env);
vm.runInContext(range(basis,'const ELCOND=','const RAR=')+'\n'+range(basis,'const IT={','/* Icons: game-icons.net')+'\n'+range(combat,'const gk=','const gTer=')+'\n'+range(combat,'const ALLY_KINDS=','// Whom an enemy attacks')+'\n'+range(combat,'function gNb(','function gReachFlying(').split('\n')[0]+'\n'+range(combat,'const NPC_GEAR_LEGACY_HANDS=','function mkEnemy(e)')+'\n'+range(combat,'function rbTake(','function heroCond(')+'\n'+range(combat,'function rc11MoveBudget(','function gBlast(')+'\n'+range(combat,'function enemyTurn(){','function endCheck()')+'\n'+range(rollSource,'function rolleWeicht(','/* ---- Im Kampf')+'\n'+range(families,'function spellcraftJumpTargets(','function spellcraftJumpCast(')+'\n'+range(families,'function spellcraftConstructStep(','function spellcraftEyeSee(')+'\n'+range(families,'function spellcraftSummonStep(','function spellcraftSummonCommand(')+'\n'+range(world,'function tierSchritt(','function tierBiss(')+'\n'+range(world,'function check(skill,stat,dc,context)','/* ============ Vertiefung: Kampf')+'\n globalThis.api={IT,npcGearInit,npcGearApply,npcGearBottlePossession,npcGearBottleOpening,npcGearConsumableTurn,npcGearRumExpire,npcGearRumDamage,npcGearTrapTurn,npcGearTrapQuickTurn,npcGearTrapPrepare,npcGearTrapOnHeroPath,npcGearTrapStateValid,npcGearTrapRootTick,npcGearTrapCanStand,npcGearTrapStand,npcGearTrapOnAllyStep,spellcraftConstructStep,spellcraftSummonStep,tierSchritt,rc11MoveBudget,rolleWeicht,spellcraftJumpTargets,gHeroMove,enemyTurn};',context);
// Isolate contact/effect tests; W10 covers sensing with the actual movement hooks.
vm.runInContext('npcGearTrapBeforeStep=()=>false;',context);
const E=context.api,copy=x=>JSON.parse(JSON.stringify(x));let checks=0;const eq=(a,b)=>{assert.deepEqual(copy(a),copy(b));checks++},ok=(a,v=true)=>{assert.equal(a,v);checks++};

(async()=>{
env.JAG=await import('../../../integration/squire/jaegerhandwerk.mjs');
const ids=['giftfalle','blendfalle','eisenfalle','schlingenfalle','brandfalle','netzfalle'];
for(const id of ids){ok(Object.hasOwn(E.IT,id),false);E.IT[id]={n:id,k:'werkzeug'}}
const item=(uid,def)=>({uid,def,rar:0,rot:0,placed:false,bonus:{dmg:0,ac:0}});
function setup(def='giftfalle',familyId='NPC-017',extra=[]){
 hero={hp:100,hc:{}};const a={id:'a',hp:12,tier:'normal',name:'Test',familyId,x:2,y:1,sz:1,cond:{},el:'phys',atk:2,ac:12,dmg:[1,6],db:1,ranged:false};c={en:[a],round:1,g:{h:[1,0]},traps:[]};die=[];seen=[];damage=0;logs=[];conds=[];roleCalls=0;order=[];resist=false;flying=false;moveLegal=true;gTerrain=null;wardSteps=[];random=.5;blockDamage=false;roll=19;bonus=0;allowed=null;blocked=false;c.allies=[];ok(E.npcGearInit(a,[item('t1',def),...extra]));return a;
}
function intent(a,x=2,y=0,revision=a.npcGear.revision){a.npcTrapIntent={uid:'t1',x,y,revision}}



let a=setup('giftfalle','NPC-017',[item('t2','blendfalle')]);
const plan=(uid,x,y,revision)=>({uid,x,y,revision});let q=[plan('t1',4,4,0),plan('t2',5,4,1)];
ok(!E.npcGearTrapPrepare(c,a,q));c.npcPreparedAmbush=true;c.npcTrapPreparationOpen=true;ok(!E.npcGearTrapPrepare(c,a,[q[0],plan('t2',4,4,1)]));eq(a.npcGear.items.length,2);ok(!c.npcTraps);ok(!E.npcGearTrapPrepare(c,a,[plan('t1',1,0,0)]));ok(E.npcGearTrapPrepare(c,a,q));eq(a.npcGear.items.length,0);eq(a.npcGear.revision,2);eq(c.npcTraps.map(t=>[t.uid,t.x,t.y,t.state]),[['t1',4,4,'armed'],['t2',5,4,'armed']]);eq(c.npcTrapStock.map(t=>t.uid),['t1','t2']);ok(!c.npcTrapRevealed);ok(!E.npcGearTrapPrepare(c,a,q));c=copy(c);ok(E.npcGearTrapStateValid(c));c.npcTrapStock.push(copy(c.npcTrapStock[0]));ok(!E.npcGearTrapStateValid(c));
a=setup('giftfalle','NPC-017',[item('t2','blendfalle')]);a.npcTrapIntent={kind:'quick',...plan('t1',2,0,0)};E.enemyTurn();eq(a.npcGear.items.length,1);eq(a.npcTrapQuickReady,5);eq(c.npcTrapRevealed,['t1']);eq(roleCalls,1);ok(damage>0);a.npcTrapIntent={kind:'quick',...plan('t2',3,1,1)};ok(!E.npcGearTrapQuickTurn(c,a));eq(a.npcGear.items.length,1);c.round=4;a.npcTrapIntent={kind:'quick',...plan('t2',3,1,1)};ok(!E.npcGearTrapQuickTurn(c,a));c.round=5;a.npcTrapIntent={kind:'quick',...plan('t2',3,1,1)};ok(E.npcGearTrapQuickTurn(c,a));eq(a.npcGear.items.length,0);eq(a.npcTrapQuickReady,9);
a=setup('giftfalle','NPC-015');a.npcTrapIntent={kind:'quick',...plan('t1',2,0,0)};ok(!E.npcGearTrapQuickTurn(c,a));eq(a.npcGear.items.length,1);
a=setup('brandfalle');blocked=true;intent(a);ok(E.npcGearTrapTurn(c,a));ok(!c.npcTrapRevealed);eq(logs.length,0);
function remote(a,uid='t1',targetId='held'){a.npcTrapIntent={kind:'remote',uid,targetId};return E.npcGearTrapTurn(c,a)}
ok(!remote(a));eq(c.npcTraps[0].state,'armed');blocked=false;random=0;ok(remote(a));eq(c.npcTraps[0].state,'spent');eq(c.npcTrapRevealed,['t1']);eq(damage,6);eq(conds,[['burning',2,'a']]);eq(a.npcTrapRemoteReady,4);ok(!remote(a));eq(damage,6);
a=setup('blendfalle','NPC-017',[item('t2','brandfalle')]);intent(a);ok(E.npcGearTrapTurn(c,a));a.npcTrapIntent=plan('t2',3,1,1);ok(E.npcGearTrapTurn(c,a));c.g.h=[2,2];ok(!remote(a));c.g.h=[1,0];ok(remote(a));eq(conds,[['blinded',1,'a']]);c.g.h=[2,1];ok(!remote(a,'t2'));c.round=4;ok(remote(a,'t2'));eq(c.npcTraps[1].state,'spent');
a=setup('netzfalle');intent(a);ok(E.npcGearTrapTurn(c,a));c.g.h=[0,3];c.allies=[{id:'ally1',kind:'tier',name:'Wolf',hp:12,x:3,y:0,sz:1}];ok(remote(a,'t1','ally1'));eq(c.allies[0].scRooted,2);ok(!c.scRooted);
a=setup('brandfalle');intent(a);ok(E.npcGearTrapTurn(c,a));c.allies=[{id:'ally1',kind:'construct',name:'Hand',hp:12,x:3,y:0,sz:1}];random=0;ok(remote(a,'t1','ally1'));eq(c.allies[0].hp,6);eq(c.allies[0].cond.burning,2);eq(damage,0);
for(const def of ['eisenfalle','schlingenfalle','giftfalle']){a=setup(def);intent(a);ok(E.npcGearTrapTurn(c,a));ok(!remote(a));eq(c.npcTraps[0].state,'armed')}
a=setup('brandfalle');c.npcPreparedAmbush=true;c.npcTrapPreparationOpen=true;ok(E.npcGearTrapPrepare(c,a,[plan('t1',6,6,0)]));c.g.h=[5,6];ok(!remote(a));eq(c.npcTraps[0].state,'armed');
a=setup('blendfalle');intent(a);ok(E.npcGearTrapTurn(c,a));flying=true;ok(!remote(a));eq(c.npcTraps[0].state,'armed');
a=setup('blendfalle','NPC-015');intent(a);ok(E.npcGearTrapTurn(c,a));ok(!remote(a));
a=setup('blendfalle');intent(a);ok(E.npcGearTrapTurn(c,a));a.npcTrapIntent={kind:'remote',uid:'t1',targetId:'held'};E.enemyTurn();eq(damage,0);eq(conds,[['blinded',1,'a']]);eq(roleCalls,0);eq(a.npcTrapRemoteReady,4);
console.log(JSON.stringify({checks,scope:'native placement and preparation transaction, state stock/reveal, quick and remote native enemyTurn dispatch with real hunting planner and controlled host hooks'},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
