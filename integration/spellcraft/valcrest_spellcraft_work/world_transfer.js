'use strict';
// Trusted host persists combat + world together using expectedRevision.
// No coordinates are inferred when switching arenas.
const time=require('./spell_time'),{ok,int,id}=require('./modular_transaction');
const clone=structuredClone;
function leave(state,request){
 try{
  const {worldSecond,hostCheck}=request;
  ok(!state.chronicle.closed&&hostCheck?.authorized===true&&int(worldSecond),'INVALID_EXIT');
  const next=clone(state),effects={};
  time.each(next,(key,e)=>{
   const slot=Object.keys(next[key]).find(k=>next[key][k]===e);
   if(next.actors[e.ownerId].hp<=0||e.targetId&&next.actors[e.targetId].hp<=0)return;
   if(key==='perceptionEffects'&&next.perceptionSamples)delete next.perceptionSamples[e.id];
   if('lastRound' in e)e.lastRound=0;
   for(const u of e.units??[])delete u.guard;
   (effects[key]??={})[slot]=e;
   delete next[key][slot];
  });
  const result=require('./combat_chronicle').close(next,request);
  ok(result.ok,result.code);
  result.state.worldSpells={second:worldSecond,effects};
  return result;
 }catch(error){return {ok:false,state,code:error.message};}
}
function advance(state,{from,to,expectedRevision,hostCheck}){
 try{
  ok(state.chronicle.closed&&state.revision===expectedRevision&&hostCheck?.authorized===true&&
   hostCheck.clockConfirmed===true&&int(from)&&state.worldSpells?.second===from&&int(to,from)&&
   (hostCheck.paused!==true||to===from),'INVALID_WORLD_INTERVAL');
  const next=clone(state),w=next.worldSpells,events=[];
  ok(Object.keys(w.effects).every(time.known),'INVALID_WORLD_STORE');
  const simulation={...next,...w.effects};
  require("./cast_engine").validateState(simulation);
  time.world(simulation,to-from,(type,detail)=>events.push({type,...detail}));
  require("./cast_engine").validateState(simulation);
  w.second=to;next.revision++;
  return {ok:true,state:next,events};
 }catch(error){return {ok:false,state,code:error.message};}
}
function enter(state,fresh,{expectedRevision,hostCheck}){
 try{
  ok(state.worldSpells&&state.chronicle.closed&&state.revision===expectedRevision&&
   hostCheck?.authorized===true&&hostCheck.positionsConfirmed===true&&
   fresh.mode==='combat'&&fresh.chronicle?.round===1&&!fresh.chronicle.closed&&
   fresh.chronicle.combatId!==state.chronicle.combatId&&!fresh.chronicle.entries.length&&
   !fresh.worldSpells,'INVALID_RESUME');
  const next=clone(fresh);
  time.each(next,()=>{throw Error('OCCUPIED_EFFECT_STORE');});
  for(const [key,store] of Object.entries(state.worldSpells.effects)){
   ok(time.known(key)&&!Object.keys(next[key]??{}).length,'STORE_CONFLICT');
   next[key]=clone(store);
  }
  next.revision=state.revision+1;
  require('./cast_engine').validateState(next);
  return {ok:true,state:next};
 }catch(error){return {ok:false,state,code:error.message};}
}
module.exports={leave,advance,enter};
