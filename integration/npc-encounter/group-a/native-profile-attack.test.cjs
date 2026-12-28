'use strict';
const A=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const root=path.resolve(process.argv[2]||'../host'),host=require(path.join(root,'tests/helpers/host.cjs'));
const {prepareNativeProfile}=require('./native-profile-gate.cjs');
(async()=>{
 const g=host.load(['C','IT','H','M','newGame','startCombat','mkEnemy','makeItem','npcGearHands','npcGearAmmoRule','npcGearInit','npcGearValid','npcGearApply','npcProfileInit','npcProfileDefense','npcProfileAttackOffset','npcProfileAttackTotal','npcProfileRefreshDefense','attack','cast','wmReact','rc11AxeWhirl','spellcraftSummonBite','tierBiss','setTierModule:v=>TIE=v']);
 host.combat(g);
 let n=0;const eq=(a,b)=>{A.deepEqual(a,b);n++};const yes=x=>eq(!!x,true);
 const h={definition:id=>g.IT[id],hands:g.npcGearHands,ammoRule:g.npcGearAmmoRule,makeItem:g.makeItem,initGear:g.npcGearInit,ownedIds:()=>g.S().inv.items.map(i=>i.uid),createDetached:(name,level)=>g.mkEnemy({name,level,tier:'normal'}),initProfile:g.npcProfileInit};
 const roll=(x)=>{g.math.random=()=>(x-1+.01)/20};
 const oldRnd=g.math.random;
 function cand(id,weaponRoll,r=.99){g.math.random=oldRnd;const a=prepareNativeProfile(id,{level:1,rng:()=>r,weaponRoll,armorRoll:0},h);yes(a.ok);return a.actor}
 const brawler=cand('NPC-001',40),bandit=cand('NPC-002',10,.1),legacy=g.C().en[0];
 eq(brawler.ac,0);eq(bandit.ac,3);eq(legacy.ac,11);
 eq(g.npcProfileAttackOffset(brawler),-11);eq(g.npcProfileAttackOffset(bandit),-11);eq(g.npcProfileAttackOffset(legacy),0);
 eq(g.npcProfileAttackOffset({...legacy,tier:'elite'}),0);eq(g.npcProfileAttackOffset({...legacy,tier:'boss'}),0);
 eq(g.npcProfileAttackOffset(brawler,2),-6);eq(g.npcProfileAttackOffset(bandit,2),-5);eq(g.npcProfileAttackOffset(legacy,2),0);
 const hit=(e,r,b)=>r===20||(r!==1&&g.npcProfileAttackTotal(e,r+b)>=e.ac);
 const pct=(e,b)=>Array.from({length:20},(_,i)=>i+1).filter(r=>hit(e,r,b)).length*5;
 eq(pct(legacy,4),70);eq(pct(brawler,4),70);eq(pct(bandit,4),55);
 for(let r=1;r<=20;r++)eq(hit(brawler,r,4),hit(legacy,r,4));
 // Actual native weapon, spell and reaction resolvers, no production spawn.
 function target(e){const c=g.C();c.en=[e];c.target=e.id;e.x=1;e.y=1;e.hp=e.max=100;c.g.h=[0,1];c.g.cp=null;c.g.t={};c.g.z=null;c.g.combat2.objects=[];c.first=false;c.rb={};c.rbS={};return c}
 const w=g.makeItem('kurzschwert',0);w.placed=true;w.x=0;w.y=0;g.S().inv.items=[w];g.H().exh=0;
 const axe=g.makeItem('streitaxt',0);for(const e of [legacy,brawler,bandit]){
  target(e);roll(2);yes(g.attack(w));eq(e.hp,100);
  e.hp=100;roll(20);yes(g.attack(w));yes(e.hp<100);
  const c=target(e);c.wmGuard={r:c.round,u:w.uid};roll(5);g.wmReact(e);eq(e.hp,100);
  c.wmGuard={r:c.round,u:w.uid};roll(20);g.wmReact(e);yes(e.hp<100);
  target(e);roll(5);yes(g.rc11AxeWhirl(axe));eq(e.hp,100);
  g.C().rb={};g.C().rbS={};roll(20);yes(g.rc11AxeWhirl(axe));yes(e.hp<100);
  target(e);roll(5);g.cast({id:'test',name:'Funke',core:'funke',form:'geschoss',runes:[],traits:[],amp:0},0);eq(e.hp,100);
  roll(20);g.cast({id:'test',name:'Funke',core:'funke',form:'geschoss',runes:[],traits:[],amp:0},0);yes(e.hp<100);
  target(e);g.C().scSummon={label:'Testbeschwörung',key:'test',rank:1,original:{dice:[1,6],db:0,element:'phys'},pct:100};roll(5);g.spellcraftSummonBite(g.C(),{atk:4},e);eq(e.hp,100);
  roll(20);g.spellcraftSummonBite(g.C(),{atk:4},e);yes(e.hp<100);delete g.C().scSummon;
 }
 const tie=await import(pathToFileURL(path.join(root,'integration/squire/tierbegleiter.mjs')).href);g.setTierModule(tie);
 for(const e of [legacy,brawler,bandit]){target(e);const a={name:'Wolf',atk:4},s={art:'wolf',name:'Wolf',bindung:0};roll(5);g.tierBiss(g.C(),a,e,s,{});eq(e.hp,100);roll(20);g.tierBiss(g.C(),a,e,s,{});yes(e.hp<100)}
 // Re-equipping gear must preserve current temporary attack-facing RK delta.
 const e=bandit;target(e);e.ac-=2;e.ac0=e.ac;
 const off=e.npcGear.slots.off;yes(g.npcGearApply(e,{kind:'equip',slot:'off',uid:null,revision:e.npcGear.revision}).ok);eq(e.ac,0);eq(e.ac0,0);
 yes(g.npcGearApply(e,{kind:'equip',slot:'off',uid:off,revision:e.npcGear.revision}).ok);eq(e.ac,1);eq(e.ac0,1);
 // Same real attack resolver, 20 possible natural rolls with fresh hero state each time.
 function actualAttack(kind,r){
  g.math.random=oldRnd;host.combat(g);
  const foe=kind==='legacy'?g.C().en[0]:cand('NPC-001',40);
  target(foe);const weapon=g.makeItem('kurzschwert',0);weapon.placed=true;weapon.x=0;weapon.y=0;g.S().inv.items=[weapon];g.H().exh=0;roll(r);
  yes(g.attack(weapon));return foe.hp<100;
 }
 const oldOut=[],newOut=[];
 for(let r=1;r<=20;r++){oldOut.push(actualAttack('legacy',r));newOut.push(actualAttack('profile',r));}
 eq(newOut,oldOut);eq(oldOut[0],false);eq(newOut[19],true);
 g.math.random=oldRnd;
 console.log(JSON.stringify({checks:n,scope:'local actual host: attack, spells, reactions, whirl, summoned unit and animal companion; legacy and new profiles; no runtime spawn'}));
})().catch(e=>{console.error(e);process.exitCode=1});
