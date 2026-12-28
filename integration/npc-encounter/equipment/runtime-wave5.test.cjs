'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..');
const basis=fs.readFileSync(path.join(root,'data/app/01-basis.js'),'utf8'),combat=fs.readFileSync(path.join(root,'data/app/04-kampf.js'),'utf8').replace('function mkEnemy(e)',fs.readFileSync(path.join(root,'data/app/04i-npc-ausruestung.js'),'utf8')+'\nfunction mkEnemy(e)');
const range=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i);return s.slice(i,j)};
let c,hero,blocked=false,seen=[],die=[],roll=19,damage=0,logs=[],roleCalls=0,redirected=[],conds=[],random=.5,blockDamage=false,resist=false,moveLegal=true,order=[];
const no=()=>{},falseFn=()=>false;
const math=Object.create(Math);math.random=()=>random;
const env={Math:math,C:()=>c,H:()=>hero,M:()=>({}),gW:()=>7,gH:()=>7,gCombat2Line:()=>blocked===null?null:{blocked,attackPenalty:0},gUnitAt:()=>false,rc11MoveBudget:()=>2,gReach:(x,y,b,skip,paths)=>moveLegal?{'2,0':1,'3,0':1}: {},gTer:()=>null,gOpp:()=>order.push('opportunity'),
 spellcraftTurnPreflight:no,combatRun:no,gEnsure:no,compAct:no,wardTick:no,gWetTick:no,rc11StormTick:no,combatEnemyTurnStart:falseFn,gCombat2Exposure:no,
 bossAct:falseFn,roleAct:()=>{roleCalls++;return false},gCombat2EnemyTactic:falseFn,gMoveEnemyToward:()=>0,alive:()=>c.en.filter(e=>e.hp>0),hitEnemy:(e,n,el)=>{redirected.push([e.id,n,el]);e.hp-=n},
 rnd:()=>roll,heldAtk:()=>2,AC:()=>13,wmAC:()=>0,gFlankHero:falseFn,gHigh:()=>0,gCoverPenalty:()=>0,
 spellcraftInNullzone:falseFn,spellcraftCounterAttack:falseFn,spellcraftWatch:no,cev:no,e2:no,rc11DuelCounter:no,gCombat2EnemyHighlight:no,clog:x=>logs.push(x),
 dice:(n,d)=>{die.push([n,d]);return n*d},elMult:()=>1,wxMul:()=>1,rolleWeicht:falseFn,heldWeichtAus:falseFn,hurtHero:(n,el,e)=>{order.push('hurt');if(blockDamage)return 0;damage+=n;seen.push([el,e.ranged]);hero.hp-=n;return n},fireProcs:no,ELCOND:{},EL:{phys:['phys']},COND:{blinded:'Geblendet'},
 heroCond:(k,n,e)=>{conds.push([k,n,e.id]);if(resist)return false;hero.hc[k]=n;return true},S:{inv:{items:[]}}};
const context=vm.createContext(env);
vm.runInContext(range(basis,'const IT={','/* Icons: game-icons.net')+'\n'+range(combat,'const gk=','const gTer=')+'\n'+range(combat,'const NPC_GEAR_LEGACY_HANDS=','function mkEnemy(e)')+'\n'+range(combat,'function rbTake(','function heroCond(')+'\n'+range(combat,'function gHeroMove(','function gBlast(')+'\n'+range(combat,'function enemyTurn(){','function endCheck()')+'\n globalThis.api={IT,npcGearInit,npcGearApply,npcGearBottlePossession,npcGearBottleOpening,npcGearConsumableTurn,npcGearRumExpire,npcGearRumDamage,gHeroMove,enemyTurn};',context);
const E=context.api,copy=x=>JSON.parse(JSON.stringify(x));let checks=0;const eq=(a,b)=>{assert.deepEqual(copy(a),copy(b));checks++},ok=(a,v=true)=>{assert.equal(a,v);checks++};
for(const id of ['flasche','blendpulver','rumflasche','rauchbombe','krafttrank'])ok(Object.hasOwn(E.IT,id),false);
for(const id of ['flasche','blendpulver','rumflasche','rauchbombe','krafttrank'])E.IT[id]={n:id,k:'trank'}; // actual registry stays blocked
const item=(uid,def)=>({uid,def,rar:0,rot:0,placed:false,bonus:{dmg:0,ac:0}});
function reset(){die=[];seen=[];damage=0;logs=[];roll=19;roleCalls=0;redirected=[];conds=[];random=.5;blockDamage=false;resist=false;moveLegal=true;order=[];}
function setup(familyId='NPC-001',items=[item('b','flasche')]){hero={hp:100,hc:{}};const a={id:'a',hp:12,tier:'normal',name:'Test',familyId,x:0,y:0,sz:1,cond:{},el:'phys',atk:2,ac:12,dmg:[1,6],db:1,ranged:false};c={en:[a],round:1,g:{h:[1,0]},traps:[]};blocked=false;reset();ok(E.npcGearInit(a,items));return a;}
for(const [id,r,b] of [['NPC-001',0,true],['NPC-001',.049999,true],['NPC-001',.05,false],['NPC-001',1,false],['NPC-002',0,false],['NPC-001',-1,false],['NPC-001',NaN,false]])ok(E.npcGearBottlePossession(id,()=>r),b);
let a=setup();moveLegal=false;ok(E.gHeroMove(2,0,true),false);ok(!c.npcBottleOpeningSeen);eq(a.npcGear.items.length,1);moveLegal=true;E.gHeroMove(2,0,true);eq(order,['hurt','opportunity']);eq(die,[[1,4]]);eq(damage,4);eq(a.npcGear.items.length,0);ok(a.ranged,false);ok(c.npcBottleOpeningSeen);eq(seen,[['phys',true]]);
c=copy(c);a=c.en[0];reset();E.gHeroMove(3,0,true);eq(damage,0);eq(a.npcGear.items.length,0);
a=setup();random=.49999;E.gHeroMove(2,0,true);eq(damage,0);eq(die,[]);eq(a.npcGear.items.length,0);
a=setup();roll=0;E.gHeroMove(2,0,true);eq(damage,0);eq(a.npcGear.items.length,0);
a=setup();blocked=true;E.gHeroMove(2,0,true);eq(a.npcGear.items.length,1);blocked=false;E.gHeroMove(3,0,true);eq(a.npcGear.items.length,1);eq(damage,0);
a=setup();a.cond.stunned=1;E.gHeroMove(2,0,true);eq(a.npcGear.items.length,1);
a=setup('NPC-002');E.gHeroMove(2,0,true);eq(a.npcGear.items.length,1);ok(!c.npcBottleOpeningSeen);
a=setup();c.decoy=1;E.gHeroMove(2,0,true);eq(damage,0);eq(c.decoy,0);eq(a.npcGear.items.length,0);
a=setup();c.deflR=2;E.gHeroMove(2,0,true);eq(redirected,[['a',4,'phys']]);eq(a.npcGear.items.length,0);
a=setup();blockDamage=true;E.gHeroMove(2,0,true);eq(damage,0);eq(a.npcGear.items.length,0);
a=setup('NPC-009',[item('rum1','rumflasche'),item('rum2','rumflasche'),item('d','dolch')]);ok(E.npcGearApply(a,{kind:'equip',slot:'main',uid:'d',revision:a.npcGear.revision}).ok);a.npcConsumableIntent='rumflasche';E.enemyTurn();eq(damage,0);eq(a.ac,11);eq(a.npcGear.items.length,2);eq(a.npcRum,{active:true,until:4});eq(E.npcGearRumDamage(a),2);eq(roleCalls,0);
c=copy(c);a=c.en[0];a.npcConsumableIntent='rumflasche';ok(E.npcGearConsumableTurn(c,a),false);eq(a.npcGear.items.length,2);eq(a.ac,11);
c.round=2;reset();E.enemyTurn();eq(damage,15);a.ac-=2; // other native defense effect survived expiry
c.round=3;E.npcGearRumExpire(c);eq(a.ac,9);c.round=4;E.npcGearRumExpire(c);eq(a.ac,10);eq(E.npcGearRumDamage(a),0);E.npcGearRumExpire(c);eq(a.ac,10);a.npcConsumableIntent='rumflasche';ok(E.npcGearConsumableTurn(c,a),false);
a=setup('NPC-007',[item('p','blendpulver')]);a.npcConsumableIntent='blendpulver';E.enemyTurn();eq(damage,0);eq(conds,[['blinded',1,'a']]);eq(a.npcGear.items.length,0);eq(roleCalls,0);
a=setup('NPC-009',[item('p','blendpulver')]);hero.hc.blinded=3;a.npcConsumableIntent='blendpulver';resist=true;E.enemyTurn();eq(conds,[['blinded',3,'a']]);eq(hero.hc.blinded,3);eq(a.npcGear.items.length,0);
a=setup('NPC-007',[item('p','blendpulver')]);c.g.h=[2,0];a.npcConsumableIntent='blendpulver';ok(E.npcGearConsumableTurn(c,a),false);eq(a.npcGear.items.length,1);
for(const [family,id] of [['NPC-002','rumflasche'],['NPC-003','rauchbombe'],['NPC-008','krafttrank']]){a=setup(family,[item('p',id)]);a.npcConsumableIntent=id;ok(E.npcGearConsumableTurn(c,a),false);eq(a.npcGear.items.length,1)}
a=setup('NPC-009',[item('r','rumflasche')]);a.npcConsumableIntent='rumflasche';ok(E.npcGearConsumableTurn(c,a));eq(E.npcGearRumDamage(a),0);
a=setup('NPC-007',[item('p','blendpulver')]);c.decoy=1;a.npcConsumableIntent='blendpulver';E.enemyTurn();eq(conds,[]);eq(c.decoy,0);eq(a.npcGear.items.length,0);
a=setup();const b={...copy(a),id:'b',npcGear:undefined};ok(E.npcGearInit(b,[item('b2','flasche')]));c.en.push(b);E.gHeroMove(2,0,true);eq(a.npcGear.items.length,0);eq(b.npcGear.items.length,0);eq(damage,8);
ok(combat.includes("c.round++;npcGearRumExpire(c);combatRun('roundStart',c);"));
console.log(JSON.stringify({checks,scope:'native gHeroMove, reaction budget, enemyTurn, gear state and expiry helpers with controlled combat hooks and 5 non-production item fixtures; no browser/spawn/player activation'},null,2));
