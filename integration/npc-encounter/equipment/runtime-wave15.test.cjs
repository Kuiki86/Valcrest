'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const host=require('../../../tests/helpers/host.cjs');
const g=host.load(['C','IT','H','M','btMenu','btBoard','combatPanel','newGame','startCombat','npcGearHeroThrowPlan','npcGearHeroThrow','npcGearHeroCanRecover','npcGearHeroRecover','npcGearGroundValid','npcGearClaimVictory','npcGearInit','npcGearThrowEquipped','npcGearThrowPlan','enemyTurn','makeItem','gCombat2Line','attack','weaponsInBag','RCP','shopStock','DIST','gW','gH']);
let n=0;const eq=(a,b)=>{A.deepEqual(a,b);n++};const yes=a=>eq(!!a,true);
const copy=x=>JSON.parse(JSON.stringify(x));
function setup(id='wurfmesser',range=2){
 host.combat(g,[{name:'Gegner',level:1,tier:'normal'}]);const c=g.C(),e=c.en[0];c.g.h=[0,1];e.x=range;e.y=1;e.hp=e.max=100;c.target=e.id;c.g.t={};c.g.z=null;c.g.combat2.objects=[];
 const it=g.makeItem(id,0);it.placed=true;it.x=0;it.y=0;g.S().inv.items=[it];return {c,e,it};
}
for(const [id,d,st,reach,melee] of [['wurfmesser',4,'GES',3,1],['wurfaxt',6,'STR',3,1],['wurfspeer',8,'STR',4,2]]){
 const def=g.IT[id];eq(def.dice,[1,d]);eq(def.st,st);eq(def.npcEquipment,{hands:1,reach:melee,throwReach:reach});
 let {c,e,it}=setup(id,reach);yes(g.npcGearHeroThrowPlan(c,it,e));eq(g.attack(it),false);eq(g.S().inv.items.length,1);
 e.x=melee;yes(g.attack(it));eq(g.S().inv.items[0].uid,it.uid);eq(c.npcGround,undefined);
 e.x=reach;const old=copy(it);yes(g.npcGearHeroThrow(it));eq(g.S().inv.items.length,0);eq(c.npcGround.length,1);eq(c.npcGround[0].item,{...old,placed:false});eq(c.npcGround[0].from,'hero');eq(g.npcGearHeroThrow(it),false);eq(g.npcGearHeroRecover(c,it.uid),false);
 // Encounter save/load roundtrip preserves ground UID and item payload.
 Object.assign(c,copy(c));e=c.en[0];e.x=0;e.y=4;c.g.h=[reach-1,1];
 yes(g.npcGearHeroRecover(c,it.uid));eq(g.S().inv.items[0],{...old,placed:false});eq(c.npcGround.length,0);eq(g.npcGearHeroRecover(c,it.uid),false);
 eq(g.RCP.some(r=>r.out===id),false);yes(fs.existsSync(path.join(__dirname,'../../../assets/items/npc-equipment/item_'+id+'.webp')));
}
let {c,e,it}=setup('wurfmesser',4);eq(g.npcGearHeroThrow(it),false);eq(g.S().inv.items.length,1);eq(c.npcGround,undefined);
e.x=2;g.U().cmenu='atk';yes(g.btMenu(c,g.H(),g.M(),e).includes('data-a="npcHeroThrow"'));
c.g.combat2.objects=[{instanceId:'test',objectId:'wall',x:1,y:1,hp:null,state:'intact'}];
eq(g.gCombat2Line(c.g.h,[2,1]).blocked,true);eq(g.npcGearHeroThrow(it),false);eq(g.S().inv.items.length,1);c.g.combat2.objects=[];
c.duel={kind:'test'};eq(g.npcGearHeroThrow(it),false);delete c.duel;
// Fail closed in an arena without verified line-of-sight data.
const tactical=c.g.combat2;c.g.combat2=null;eq(g.npcGearHeroThrow(it),false);c.g.combat2=tactical;
const oldRnd=g.math.random;g.math.random=()=>0;const hp=e.hp;try{yes(g.npcGearHeroThrow(it));eq(e.hp,hp)}finally{g.math.random=oldRnd}eq(c.npcGround[0].item.uid,it.uid);yes(g.btBoard(c,e,null).includes('item_wurfmesser.webp'));yes(g.combatPanel().includes('data-a="npcHeroRecover"'));
e.hp=0;const result=g.npcGearClaimVictory(c);yes(result.ok);eq(result.items.map(x=>x.uid),[it.uid]);eq(c.npcGround.length,0);eq(g.npcGearClaimVictory(c).items,[]);
// A carried NPC weapon cannot be claimed until it has actually been thrown.
({c,e,it}=setup('wurfaxt',2));const npc=g.makeItem('wurfmesser',0);yes(g.npcGearInit(e,[npc],{main:npc.uid,off:null,armor:null}));yes(g.npcGearThrowEquipped(e));yes(g.npcGearThrowPlan(c,e));
eq(g.npcGearHeroRecover(c,npc.uid),false);g.S().inv.items.push(npc);eq(g.npcGearHeroThrow(npc),false);g.S().inv.items.pop();
// The existing actual NPC ground transfer can be recovered by the hero without cloning.
g.enemyTurn();yes(c.npcGround?.some(q=>q.item.uid===npc.uid));e.x=4;e.y=4;g.H().hp=100;
yes(g.npcGearHeroRecover(c,npc.uid));eq(g.S().inv.items.filter(q=>q.uid===npc.uid).length,1);eq(g.npcGearHeroRecover(c,npc.uid),false);
console.log(JSON.stringify({checks:n,scope:'native full host, real registry, melee and throw, miss, distance and real blocked line and rendered action/ground, own victory return and no duplicate, player recovery from NPC ground, JSON roundtrip, recipe gate, art'},null,2));
