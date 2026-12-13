'use strict';
const A=require('node:assert/strict');
const h=require(require('node:path').resolve(process.argv[2],'tests/helpers/host.cjs'));
const {fixture}=require('./fixtures.cjs'),{run}=require('./runtime');
const names=['newGame','startCombat','C','H','hitEnemy','condDur','e2cond','e2core','enemyTurn','enemyControlAllowed','CORES'];
function fresh(tier){
 const game=h.load(names,{seed:7}),c=h.combat(game,[{name:'Probe',tier,level:3}]);
 const target=c.en[0];target.max=target.hp=500;target.cond={};target.shield=0;
 target.res={};target.cprot=1;game.H().hp=500;
 return {game,target,c};
}
for(const tier of ['normal','elite','boss']){
 for(const key of ['gewitter','leerenblitz']){
  const {game,target:e,c}=fresh(tier),el=game.CORES[key].el;
  const hit=()=>{const before=e.hp;game.hitEnemy(e,10,el,{cond:'stunned',condBonus:1,bind:true});return before-e.hp;};
  const guarded=hit();A.ok(guarded>0);A.equal(e.cond.stunned,undefined);A.equal(e.cprot,1);
  game.e2core(key,[e],'Probe');A.equal(e.cond.stunned,undefined);
  A.equal(game.e2cond(e,'stunned',1,'Probe'),false);
  game.hitEnemy(e,1,'phys',{cond:'bleeding'});A.ok(e.cond.bleeding>0);
  e.cond={};e.cprot=0;
  A.equal(hit(),guarded);A.equal(e.cond.stunned,game.condDur(true));
  game.enemyTurn();A.equal(e.cprot,1);A.ok(!e.cond.stunned);
  hit();A.ok(!e.cond.stunned);A.equal(e.cprot,1);
  // A protected enemy takes its turn. The next hit may stun again.
  e.cond={};game.enemyTurn();A.equal(e.cprot,0);hit();A.ok(e.cond.stunned);
  A.ok(c.en.includes(e));
 }
 const {game,target:e,c}=fresh(tier);
 for(const status of ['stunned','frozen','feared','bleeding'])for(const cprot of [0,1]){
  const t={cprot};
  A.equal(require('../valcrest_spellcraft_work/creature_ability').blocksControl(t,status),!game.enemyControlAllowed(t,status));
 }
 function lightning(wet,protectedTurn){
  e.cond=wet?{wet:1}:{};e.cprot=protectedTurn;
  const hp=e.hp;game.hitEnemy(e,10,'blitz',{condBonus:1});
  A.equal(!!e.cond.stunned,!protectedTurn);A.ok(!e.cond.wet);
  return hp-e.hp;
 }
 const dry=lightning(false,1),wet=lightning(true,1);
 A.ok(wet>dry);A.equal(lightning(true,0),wet);
 e.cond={stunned:1};e.cprot=1;
 game.hitEnemy(e,10,'blitz',{cond:'stunned',bind:true});A.equal(e.cond.stunned,1);
 console.log('PASS control, native',tier);
}
for(const key of ['gewitter','leerenblitz']){
 const {state,binding,action}=fixture(key);
 const ordinary=run(state,binding,action,()=>3);
 state.actors.foe.cprot=1;
 const blocked=run(JSON.parse(JSON.stringify(state)),binding,action,()=>3);
 A.ok(ordinary.state.creatureStatuses.foe.stunned);
 A.ok(!blocked.state.creatureStatuses?.foe?.stunned);
 A.equal(blocked.state.actors.foe.hp,ordinary.state.actors.foe.hp);
 A.equal(blocked.state.actors.hero.mana,ordinary.state.actors.hero.mana);
 A.ok(blocked.events.some(e=>e.type==='status.hostResisted'));
 console.log('PASS control, shared fusion',key);
}
