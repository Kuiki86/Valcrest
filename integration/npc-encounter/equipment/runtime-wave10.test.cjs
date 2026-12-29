'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..');
const world=fs.readFileSync(path.join(root,'data/app/03-fortschritt-welt.js'),'utf8'), ui=fs.readFileSync(path.join(root,'data/app/07-systeme-klang.js'),'utf8'), dispatch=fs.readFileSync(path.join(root,'data/app/08-oberflaeche.js'),'utf8');
const families=fs.readFileSync(path.join(root,'data/app/04b-spellcraft-familien.js'),'utf8');
const rollSource=fs.readFileSync(path.join(root,'data/app/08l-ausweichrolle.js'),'utf8');
const basis=fs.readFileSync(path.join(root,'data/app/01-basis.js'),'utf8'),combat=fs.readFileSync(path.join(root,'data/app/04-kampf.js'),'utf8').replace('function mkEnemy(e)',fs.readFileSync(path.join(root,'data/app/04i-npc-ausruestung.js'),'utf8')+'\nfunction mkEnemy(e)');
const range=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i);return s.slice(i,j)};
let c,hero,probeCalls=0,bonus=0,allowed=null,wardSteps=[],flying=false,gTerrain=null,blocked=false,seen=[],die=[],roll=19,damage=0,logs=[],roleCalls=0,redirected=[],conds=[],random=.5,blockDamage=false,resist=false,moveLegal=true,order=[];
const no=()=>{},falseFn=()=>false;
const math=Object.create(Math);math.random=()=>random;
const env={Math:math,C:()=>c,H:()=>hero,M:()=>({}),gW:()=>7,gH:()=>7,gCombat2Line:()=>blocked===null?null:{blocked,attackPenalty:0},gUnitAt:(x,y)=>c.g.h[0]===x&&c.g.h[1]===y||c.en.some(e=>e.hp>0&&e.x===x&&e.y===y),spellcraftFormFlying:()=>flying,gFree:(x,y)=>(!allowed||allowed.includes(x+','+y))&&!c.allies?.some(a=>a.x===x&&a.y===y)&&x>=0&&y>=0&&x<7&&y<7&&!env.gUnitAt(x,y)&&gTerrain!=='deckung',spellcraftWardMove:(c,rel,from,to)=>wardSteps.push([from,to]),gReach:(x,y,b,skip,paths)=>{if(!moveLegal)return {};paths['2,0']=[[2,0]];paths['3,0']=[[2,0],[3,0]];return {'2,0':1,'3,0':2}},gTer:()=>null,gOpp:()=>order.push('opportunity'),
 spellcraftTurnPreflight:no,combatRun:no,gEnsure:no,compAct:no,wardTick:no,gWetTick:no,rc11StormTick:no,combatEnemyTurnStart:falseFn,gCombat2Exposure:no,
 bossAct:falseFn,roleAct:()=>{roleCalls++;return false},gCombat2EnemyTactic:falseFn,gMoveEnemyToward:()=>0,alive:()=>c.en.filter(e=>e.hp>0),hitEnemy:(e,n,el)=>{redirected.push([e.id,n,el]);e.hp-=n},
 rnd:()=>roll,heldAtk:()=>2,AC:()=>13,wmAC:()=>0,gFlankHero:falseFn,gHigh:()=>0,gCoverPenalty:()=>0,
 spellcraftInNullzone:falseFn,spellcraftCounterAttack:falseFn,spellcraftWatch:no,cev:no,e2:no,rc11DuelCounter:no,gCombat2EnemyHighlight:no,clog:x=>logs.push(x),
 dice:(n,d)=>{die.push([n,d]);return n*d},elMult:()=>1,wxMul:()=>1,rolleWeicht:falseFn,heldWeichtAus:falseFn,hurtHero:(n,el,e)=>{order.push('hurt');if(blockDamage)return 0;damage+=n;seen.push([el,e.ranged]);hero.hp-=n;return n},fireProcs:no,spellcraftAstral:falseFn,EL:{phys:['phys']},COND:{blinded:'Geblendet'},
 allyCond:(c,a,k,n)=>{a.cond??={};a.cond[k]=Math.max(a.cond[k]||0,n);return true},allyHurt:(c,a,n,el)=>{a.hp-=n;return a.hp>0},heroCond:(k,n,e)=>{conds.push([k,n,e.id]);if(resist)return false;hero.hc[k]=n;return true},chkBonus:(sk,st,consume,context)=>{assert.equal(context,'trap');if(sk==='Wahrnehmung'){assert.equal(st,'WEI');assert.equal(consume,false);probeCalls++}else assert.equal(st,'GES');return {stat:st,bonus,used:[]}},sfx:no,hasRelic:falseFn,praekLvl:()=>3,sg:n=>String(n),STL:{GES:'Geschick',WEI:'Weisheit'},md:x=>Math.floor((x-10)/2),talPool:()=>[],wissTick:falseFn,S:{inv:{items:[]},flags:{}},spellcraftConstructRules:()=>({range:99})};
const context=vm.createContext(env);
vm.runInContext(range(basis,'const ELCOND=','const RAR=')+'\n'+range(basis,'const IT={','/* Icons: game-icons.net')+'\n'+range(combat,'const gk=','const gTer=')+'\n'+range(combat,'const ALLY_KINDS=','// Whom an enemy attacks')+'\n'+range(combat,'function gNb(','function gReachFlying(').split('\n')[0]+'\n'+range(combat,'const NPC_GEAR_LEGACY_HANDS=','function mkEnemy(e)')+'\n'+range(combat,'function rbTake(','function heroCond(')+'\n'+range(combat,'function rc11MoveBudget(','function gBlast(')+'\n'+range(combat,'function enemyTurn(){','function endCheck()')+'\n'+range(rollSource,'function rolleWeicht(','/* ---- Im Kampf')+'\n'+range(families,'function spellcraftJumpTargets(','function spellcraftJumpCast(')+'\n'+range(families,'function spellcraftConstructStep(','function spellcraftEyeSee(')+'\n'+range(families,'function spellcraftSummonStep(','function spellcraftSummonCommand(')+'\n'+range(world,'function tierSchritt(','function tierBiss(')+'\n'+range(world,'function check(skill,stat,dc,context)','/* ============ Vertiefung: Kampf')+'\n globalThis.api={rc11MoveBudget,IT,npcGearInit,npcGearApply,npcGearBottlePossession,npcGearBottleOpening,npcGearConsumableTurn,npcGearRumExpire,npcGearRumDamage,npcGearTrapTurn,npcGearTrapQuickTurn,npcGearTrapPrepare,npcGearTrapBeforeStep,npcGearTrapCanDisarm,npcGearTrapDisarm,npcGearTrapClaimRecovered,npcGearTrapOnHeroPath,npcGearTrapStateValid,npcGearTrapRootTick,npcGearTrapCanStand,npcGearTrapStand,npcGearTrapOnAllyStep,spellcraftConstructStep,spellcraftSummonStep,tierSchritt,rc11MoveBudget,rolleWeicht,spellcraftJumpTargets,gHeroMove,enemyTurn};',context);
const E=context.api,copy=x=>JSON.parse(JSON.stringify(x));let checks=0;const eq=(a,b)=>{assert.deepEqual(copy(a),copy(b));checks++},ok=(a,v=true)=>{assert.equal(a,v);checks++};

(async()=>{
env.JAG=await import('../../../integration/squire/jaegerhandwerk.mjs');
const ids=['giftfalle','blendfalle','eisenfalle','schlingenfalle','brandfalle','netzfalle'];
for(const id of ids){ok(Object.hasOwn(E.IT,id),false);E.IT[id]={n:id,k:'werkzeug'}}
const item=(uid,def)=>({uid,def,rar:0,rot:0,placed:false,bonus:{dmg:0,ac:0}});
function setup(def='giftfalle',familyId='NPC-017',extra=[]){
 hero={hp:100,hc:{}};const a={id:'a',hp:12,tier:'normal',name:'Test',familyId,x:2,y:1,sz:1,cond:{},el:'phys',atk:2,ac:12,dmg:[1,6],db:1,ranged:false};c={en:[a],round:1,g:{h:[1,0]},traps:[]};die=[];seen=[];damage=0;logs=[];conds=[];roleCalls=0;order=[];resist=false;flying=false;moveLegal=true;gTerrain=null;wardSteps=[];random=.5;blockDamage=false;roll=19;bonus=0;probeCalls=0;env.S.inv.items=[];allowed=null;blocked=true;c.allies=[];ok(E.npcGearInit(a,[item('t1',def),...extra]));return a;
}
function intent(a,x=2,y=0,revision=a.npcGear.revision){a.npcTrapIntent={uid:'t1',x,y,revision}}




let a=setup('eisenfalle');intent(a);ok(E.npcGearTrapTurn(c,a));ok(!c.npcTrapRevealed);roll=13;E.gHeroMove(3,0,true);eq(c.g.h,[1,0]);ok(!c.moved);eq(damage,0);eq(c.npcTrapRevealed,['t1']);eq(probeCalls,1);eq(c.npcTraps[0].state,'armed');eq(c.npcTrapChecks,[{uid:'t1',actor:'held'}]);ok(E.npcGearTrapCanDisarm(c,c.npcTraps[0]));ok(!logs.some(l=>l.includes('W20')));c=copy(c);a=c.en[0];c.moved=0;E.gHeroMove(2,0,true);eq(c.g.h,[1,0]);eq(probeCalls,1);
a=setup('eisenfalle');intent(a);ok(E.npcGearTrapTurn(c,a));roll=12;E.gHeroMove(3,0,true);eq(c.g.h,[2,0]);eq(damage,6);eq(probeCalls,1);eq(c.npcTraps[0].state,'spent');eq(c.scRooted,2);
a=setup('giftfalle');intent(a);ok(E.npcGearTrapTurn(c,a));roll=0;bonus=99;E.gHeroMove(2,0,true);eq(damage,4);eq(probeCalls,1);ok(!logs.some(l=>l.includes('W20')));
a=setup('giftfalle');intent(a);ok(E.npcGearTrapTurn(c,a));roll=19;bonus=-99;E.gHeroMove(2,0,true);eq(damage,0);eq(c.g.h,[1,0]);
a=setup('eisenfalle');blocked=false;intent(a);ok(E.npcGearTrapTurn(c,a));eq(c.npcTrapRevealed,['t1']);E.gHeroMove(2,0,true);eq(c.g.h,[1,0]);eq(probeCalls,0);
const ally=(kind,extra={})=>({id:'ally1',kind,x:1,y:0,hp:12,sz:1,name:'Testbegleiter',...extra});
for(const [kind,method,undead,hit] of [['tier','tierSchritt',false,false],['summon','spellcraftSummonStep',false,false],['construct','spellcraftConstructStep',false,true],['summon','spellcraftSummonStep',true,true]]){
 a=setup('eisenfalle');intent(a);ok(E.npcGearTrapTurn(c,a));c.g.h=[0,3];const u=ally(kind);c.allies=[u];c.scSummon={allyId:u.id,key:undead?'todesgriff':'bear',raised:undead};allowed=['2,0','3,0','4,0'];roll=19;E[method](c,u,{x:4,y:0,sz:1},3);eq([u.x,u.y],hit?[2,0]:[1,0]);eq(u.hp,hit?6:12);eq(c.npcTraps[0].state,hit?'spent':'armed');eq((c.npcTrapChecks||[]).length,hit?0:1);eq(probeCalls,0);
}
a=setup('giftfalle');intent(a);ok(E.npcGearTrapTurn(c,a));c.g.h=[0,3];const u=ally('tier');c.allies=[u];allowed=['2,0','3,0','4,0'];roll=0;E.tierSchritt(c,u,{x:4,y:0,sz:1},3);eq(u.hp,8);eq(u.cond.poisoned,3);eq(c.npcTraps[0].state,'spent');
for(const [r,expected] of [[19,'recovered'],[16,'disarmed'],[2,'armed'],[0,'spent']]){
 a=setup('eisenfalle');blocked=false;intent(a);ok(E.npcGearTrapTurn(c,a));roll=r;ok(E.npcGearTrapDisarm(c,'t1'));eq(c.npcTraps[0].state,expected);eq(damage,r===0?6:0);
 if(r===19){eq(E.npcGearTrapClaimRecovered(c),[]);a.hp=0;const out=E.npcGearTrapClaimRecovered(c);eq(out.map(i=>i.uid),['t1']);eq(env.S.inv.items.map(i=>i.uid),['t1']);eq(c.npcTraps[0].state,'claimed');eq(E.npcGearTrapClaimRecovered(c),[]);}
}
a=setup('eisenfalle');intent(a);ok(E.npcGearTrapTurn(c,a));ok(!E.npcGearTrapDisarm(c,'t1'));eq(c.npcTraps[0].state,'armed');flying=true;E.gHeroMove(2,0,true);eq(c.npcTraps[0].state,'armed');eq(probeCalls,0);
// Native existing Ritter-Ansturm legality (same function used by wmList), not a new technique.
const ansturmLine=basis.split('\n').find(l=>l.includes("WT('ansturm'")&&l.includes('legal:'));
const legalCode=ansturmLine.match(/legal:(\(\)=>!!C\(\)\.rc11MovedTwo)/)[1];
const ansturmLegal=vm.runInContext(legalCode,context);
a=setup('eisenfalle');intent(a);ok(E.npcGearTrapTurn(c,a));roll=19;c.g.cp=[0,0];E.gHeroMove(3,0,true);eq(c.g.h,[1,0]);eq(c.g.cp,[0,0]);eq(wardSteps,[]);ok(ansturmLegal(),false);
a=setup('eisenfalle');intent(a);ok(E.npcGearTrapTurn(c,a));roll=0;E.gHeroMove(3,0,true);eq(c.g.h,[2,0]);ok(ansturmLegal(),false);
a=setup();E.gHeroMove(3,0,true);eq(c.g.h,[3,0]);ok(ansturmLegal());
a=setup('giftfalle');intent(a,3,0);a.x=3;a.y=1;ok(E.npcGearTrapTurn(c,a));roll=0;E.gHeroMove(3,0,true);eq(c.g.h,[3,0]);eq(c.npcTraps[0].state,'spent');ok(ansturmLegal());
// A known discovery after moving two cells spends exactly those two cells.
a=setup('eisenfalle');a.x=6;a.y=1;intent(a,6,0);ok(E.npcGearTrapTurn(c,a));roll=19;c.rc11MoveBonus=2;
const priorReach=env.gReach;env.gReach=(x,y,b,skip,paths)=>{paths['5,0']=[[2,0],[3,0],[4,0],[5,0]];return {'5,0':4}};
E.gHeroMove(5,0,true);eq(c.g.h,[3,0]);eq(c.npcTrapRevealed,['t1']);eq(E.rc11MoveBudget(),2);eq(c.npcTrapMoveRemainder,{round:1,left:2});env.gReach=priorReach;
ok(ui.includes('assets/items/npc-equipment/item_'));ok(dispatch.includes("case 'npcTrapDisarm':heroAct"));ok(combat.includes("npcGearTrapOnHeroPath(c,[[x,y]])"));ok(rollSource.includes("npcGearTrapOnHeroPath(c,[nach])"));
console.log(JSON.stringify({checks,scope:'hidden native perception bonus, movement stop, actor bypass, disarm native check and UID recovery; rendered UI source and forced movement anchors'},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
