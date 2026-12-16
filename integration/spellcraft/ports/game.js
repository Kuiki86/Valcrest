'use strict';
// Trusted host adapters. Never accept a client-supplied spell, rank, quote or effect command.
const {isDeepStrictEqual:same}=require('node:util');
const {ok,int,id}=require('../valcrest_spellcraft_work/modular_transaction');
const fusion=require('../valcrest_spellcraft_work/fusion_engine');
const {revision,hash,operation}=require('./catalog');
const {assertCanAdvance}=require('./host');

// Use the game's existing turn, cost and targeting logic exactly once for native classic spells.
// Caller must have validated the active turn, combat target, action token and revision.
function castKnown(game,order){
 const s=game.S(),c=game.C(),u=game.U();
 assertCanAdvance(s);
 ok(c&&s.combat===c&&!u.busy&&!u.play&&order?.verified===true&&order.turnAllowed===true&&
  order.runId===s.persist?.run_id&&order.revision===s.persist.revision&&order.round===c.round&&
  order.targetId===c.target&&c.en.some(e=>e.id===c.target&&e.hp>0),'TURN_REQUIRED');
 const sp=s.spells.find(x=>x.id===order.spellId),row=sp&&operation(sp.core);
 const native=sp&&game.CORES[sp.core];
 ok(row?.elements&&native?.fus&&native.el===row.element&&same(native.dc,[row.dice,row.sides])&&
  (native.cond??null)===row.condition&&native.m===fusion.quote(sp.core,50,1)&&
  s.hero.cores.includes(sp.core)&&fusion.migrate(s).spellcraft.learnedFusions.includes(sp.core),'UNKNOWN_NATIVE_FUSION');
 let acted=false;
 game.heroAct(()=>{
  if(!game.payCost(game.spellStats(sp),sp))return false;
  const charge=c.hourglass?1:0;c.hourglass=false;
  game.cast(sp,charge);acted=true;
  return true;
 });
 return acted;
}

const {createSealer,installer}=require('./native-sealer');
module.exports={castKnown,createSealer,installer};
