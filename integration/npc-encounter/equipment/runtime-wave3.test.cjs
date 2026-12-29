'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..');
const basis=fs.readFileSync(path.join(root,'data/app/01-basis.js'),'utf8'),combat=fs.readFileSync(path.join(root,'data/app/04-kampf.js'),'utf8').replace('function mkEnemy(e)',fs.readFileSync(path.join(root,'data/app/04i-npc-ausruestung.js'),'utf8')+'\nfunction mkEnemy(e)');
const range=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i);return s.slice(i,j)};
let c,hero,blocked=false,seen=[],die=[],roll=19,occupied=false,damage=0,logs=[],roleCalls=0,redirected=[];
const no=()=>{},falseFn=()=>false;
const env={C:()=>c,H:()=>hero,M:()=>({}),gW:()=>7,gH:()=>7,gCombat2Line:()=>blocked===null?null:{blocked,attackPenalty:0},gUnitAt:()=>occupied,
 spellcraftTurnPreflight:no,combatRun:no,gEnsure:no,compAct:no,wardTick:no,gWetTick:no,rc11StormTick:no,combatEnemyTurnStart:falseFn,gCombat2Exposure:no,
 bossAct:falseFn,roleAct:()=>{roleCalls++;return false},gCombat2EnemyTactic:falseFn,gMoveEnemyToward:()=>0,alive:()=>c.en.filter(e=>e.hp>0),hitEnemy:(e,n,el)=>{redirected.push([e.id,n,el]);e.hp-=n},
 rnd:()=>roll,heldAtk:()=>2,AC:()=>13,wmAC:()=>0,gFlankHero:falseFn,gHigh:()=>0,gCoverPenalty:()=>0,
 spellcraftInNullzone:falseFn,spellcraftCounterAttack:falseFn,spellcraftWatch:no,cev:no,e2:no,rc11DuelCounter:no,gCombat2EnemyHighlight:no,clog:x=>logs.push(x),
 dice:(n,d)=>{die.push([n,d]);return n*d},elMult:()=>1,wxMul:()=>1,rolleWeicht:falseFn,heldWeichtAus:falseFn,hurtHero:(n,el,e)=>{damage+=n;seen.push([el,e.ranged]);hero.hp-=n;return n},fireProcs:no,ELCOND:{},EL:{phys:['Physisch']},S:{inv:{items:[]}}};
const context=vm.createContext(env);
vm.runInContext(range(basis,'const IT={','/* Icons: game-icons.net')+'\n'+range(combat,'const gk=','const gTer=')+'\n'+range(combat,'const NPC_GEAR_LEGACY_HANDS=','function mkEnemy(e)')+'\n'+range(combat,'function enemyTurn(){','function endCheck()')+'\n globalThis.api={IT,npcGearInit,npcGearApply,npcGearThrowPlan,npcGearThrowCommit,npcGearRecover,npcGearGroundValid,enemyTurn};',context);
const E=context.api,copy=x=>JSON.parse(JSON.stringify(x));let checks=0;const eq=(a,b)=>{assert.deepEqual(copy(a),copy(b));checks++},ok=(a,v=true)=>{assert.equal(a,v);checks++};
// Wave 15: the once-blocked IDs are now actual registry entries, no fixtures required.
for(const [id,d] of Object.entries({wurfmesser:4,wurfspeer:8,wurfaxt:6})){ok(Object.hasOwn(E.IT,id));eq(E.IT[id].dice,[1,d]);}
const item=(uid,def)=>({uid,def,rar:0,rot:0,placed:false,bonus:{dmg:0,ac:0}});
function setup(def='wurfmesser',dist=3,extra=[]){hero={hp:100};const a={id:'a',hp:12,tier:'normal',name:'Test',x:0,y:0,sz:1,cond:{},el:'phys',atk:2,dmg:[3,20],db:1,ranged:false};c={en:[a],round:1,g:{h:[dist,0]},traps:[]};blocked=false;occupied=false;diceReset();roleCalls=0;redirected=[];ok(E.npcGearInit(a,[item('w',def),...extra],{main:'w',off:null,armor:null}));return a;}
function diceReset(){die=[];seen=[];damage=0;logs=[];roll=19;}
let a=setup(),p=E.npcGearThrowPlan(c,a);ok(!!p);eq(p.dice,[1,4]);ok(E.npcGearThrowCommit(c,a,p));eq(a.npcGear.items,[]);eq(c.npcGround[0].item.uid,'w');ok(E.npcGearGroundValid(c));ok(E.npcGearThrowCommit(c,a,p),false);ok(E.npcGearRecover(c,a,'w',a.npcGear.revision),false);a.x=2;occupied=true;ok(E.npcGearRecover(c,a,'w',a.npcGear.revision),false);occupied=false;ok(E.npcGearRecover(c,a,'w',a.npcGear.revision));eq(a.npcGear.items[0].uid,'w');eq(c.npcGround,[]);ok(E.npcGearRecover(c,a,'w',a.npcGear.revision),false);
a=setup('wurfmesser',4);eq(E.npcGearThrowPlan(c,a),null);a=setup('wurfspeer',4);ok(!!E.npcGearThrowPlan(c,a));blocked=true;eq(E.npcGearThrowPlan(c,a),null);blocked=null;eq(E.npcGearThrowPlan(c,a),null);
a=setup();p=E.npcGearThrowPlan(c,a);c.g.h=[2,0];ok(E.npcGearThrowCommit(c,a,p),false);eq(a.npcGear.items.length,1);p=E.npcGearThrowPlan(c,a);ok(E.npcGearThrowCommit(c,a,p,[6,6]),false);
const second={id:'b',hp:9,x:1,y:1};ok(E.npcGearInit(second,[item('w','wurfmesser')]));c.en.push(second);eq(E.npcGearThrowPlan(c,a),null);c.en.pop();
a=setup('wurfaxt',3,[item('reserve','wurfmesser')]);E.enemyTurn();eq(die,[[2,6]]);eq(damage,13);eq(seen,[['phys',true]]);ok(a.ranged,false);eq(c.npcGround.map(x=>x.item.uid),['w']);eq(roleCalls,0);eq(a.npcGear.items.map(x=>x.uid),['reserve']);
diceReset();E.enemyTurn();eq(damage,0);eq(a.npcGear.slots.main,'reserve');diceReset();roll=0;E.enemyTurn();eq(damage,0);eq(c.npcGround.map(x=>x.item.uid),['w','reserve']);ok(a.ranged,false);
diceReset();E.enemyTurn();eq(damage,0);eq(c.npcGround.length,2);
a=setup();blocked=true;E.enemyTurn();eq(damage,0);eq(a.npcGear.items.length,1);ok(!c.npcGround);
a=setup();c.decoy=1;E.enemyTurn();eq(damage,0);eq(c.npcGround.length,1);ok(a.ranged,false);
a=setup();c=copy(c);a=c.en[0];E.enemyTurn();eq(c.npcGround.length,1);c=copy(c);a=c.en[0];diceReset();E.enemyTurn();eq(damage,0);eq(c.npcGround.length,1);
a=setup();c.deflR=2;E.enemyTurn();eq(redirected,[['a',5,'phys']]);eq(c.npcGround.map(x=>[x.x,x.y]),[[0,0]]);eq(damage,0);ok(a.ranged,false);
// Real adjacent melee or spear reach-two: no consumed weapon; actual item dice.
a=setup('wurfmesser',1);E.enemyTurn();eq(die,[[2,4]]);eq(a.npcGear.items.map(x=>x.uid),['w']);ok(!c.npcGround);
a=setup('wurfspeer',2);E.enemyTurn();eq(die,[[2,8]]);eq(a.npcGear.items.map(x=>x.uid),['w']);ok(!c.npcGround);
// Exclusive carried reserve is drawn, then attacks with actual weapon dice.
a=setup('wurfaxt',3,[item('reserve','schlagring')]);E.enemyTurn();eq(c.npcGround.length,1);diceReset();E.enemyTurn();eq(a.npcGear.slots.main,'reserve');eq(damage,0);a.x=2;diceReset();E.enemyTurn();eq(die,[[2,4]]);eq(a.npcGear.items.map(x=>x.uid),['reserve']);eq(c.npcGround.length,1);
a=setup('wurfmesser',1);delete a.npcGear;E.enemyTurn();eq(roleCalls,1);eq(die,[[6,20]]);eq(damage,121);ok(!c.npcGround);
console.log(JSON.stringify({checks,scope:'native enemyTurn and shared equipment functions in VM, controlled combat hooks and registered actual throwing items; no browser/player action'},null,2));
