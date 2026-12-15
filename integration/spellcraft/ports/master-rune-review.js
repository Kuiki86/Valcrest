'use strict';
// Canonical engine comparison for the three approved Meisterrunen.
// No permanent inscription, inventory grant or live modifier routing.
// Keep the teaching models and the actual native resolutions distinct.
const sc=require('../valcrest_spellcraft_work/spellcraft');
const reaction=require('../valcrest_spellcraft_work/reaction_engine');
const damage=require('../valcrest_spellcraft_work/damage_engine');
const journal=require('../valcrest_spellcraft_work/combat_chronicle');
const historical=require('../Valcrest_Research_1.5/core');
const {ok,int}=require('../valcrest_spellcraft_work/modular_transaction');
const pt=(x,y)=>({x,y,z:0});
function connection(spec,answer){
 ok(spec?.taskId==='ARC-016'&&spec.practice===false&&spec.harmonies.includes(answer?.harmony)&&spec.costs.includes(answer.cost),'MASTER_CONNECTION_INPUT');
 const regular=sc.fusionMana(spec.first,spec.second,answer.harmony,spec.tier);
 const modified=sc.fusionMana(spec.first,spec.second,answer.harmony,spec.tier,{master:true});
 const minimum=Math.min(...spec.harmonies.filter(h=>h>=spec.minimum).map(h=>sc.fusionMana(spec.first,spec.second,h,spec.tier,{master:true})));
 return {passed:answer.harmony>=spec.minimum&&answer.cost===modified&&modified===minimum,regular,modified,minimum,authorizing:false,engine:'spellcraft.fusionMana'};
}
function unit(x,y,hp=100){
 const fusion= reaction.COUNTER,cores=sc.inspect(fusion).cores;
 return {mana:100,actions:3,hp,maxHp:hp,position:pt(x,y),harmony:75,learnedFusions:[fusion],
  progress:{coreMastery:Object.fromEntries(cores.map(k=>[k,5])),fusionMastery:{[fusion]:4},characterLevel:20}};
}
function state(actors){
 return journal.start({revision:0,mode:'combat',arena:{width:12,height:12,blocked:[],protected:[],nullzone:[]},actors,effects:{},receipts:{},outbox:[]},'master-rune-review');
}
function step(fn,s,id,args){const v=fn(s,{id,expectedRevision:s.revision,...args});ok(v.ok,'MASTER_REACTION:'+v.code);return v;}
function brillianceRoll(roll,{mastery=3,rank=3,counterRoll=20}={}){
 ok(int(roll,1,100),'MASTER_BRILLIANCE_INPUT');
 let s=state({instrument:unit(5,3),probe:unit(1,3),second:unit(2,2)});
 s=step(reaction.prepare,s,'prepare',{actorId:'probe',spellId:reaction.COUNTER,rank}).state;
 s=step(reaction.open,s,'open',{castId:'cast',sourceId:'instrument',spellId:'funke',mastery,brilliance:true,magical:true,interruptible:true}).state;
 const q={castId:'cast',actorId:'probe',round:1,perceived:true,lineOfSight:true,roll:counterRoll,skillBonus:2,sourceInt:1,brillianceRoll:roll};
 const r=reaction.attempt(s,{id:'try',expectedRevision:s.revision,...q});
 if(!r.ok)return {accepted:false,code:r.code,used:false,authorizing:false};
 const replay=reaction.attempt(r.state,{id:'try',expectedRevision:s.revision,...q});
 ok(replay.ok&&replay.replayed&&replay.events.length===0,'MASTER_REACTION_REPLAY');
 let repeated=null;
 if(r.receipt.protectedByBrilliance){
  let next=step(reaction.prepare,r.state,'prepare2',{actorId:'second',spellId:reaction.COUNTER,rank}).state;
  repeated=step(reaction.attempt,next,'try2',{...q,actorId:'second',roll:20}).receipt.success;
 }
 return {accepted:true,protected:r.receipt.protectedByBrilliance,used:r.state.reactionWindows.cast.brillianceUsed,
  interrupted:r.state.reactionWindows.cast.status==='interrupted',secondInterrupts:repeated,authorizing:false};
}
function brilliance(spec,answer,protectedCount){
 ok(spec?.taskId==='ARC-017'&&spec.practice===false&&int(spec.resistance,0,100)&&
  spec.resistances.includes(answer?.resistance)&&spec.tickets.includes(answer.tickets)&&spec.bounds.includes(answer.immunity)&&spec.bounds.includes(answer.mastery)&&int(protectedCount,0,100),'MASTER_BRILLIANCE_INPUT');
 // The -25 percentage point rule is the approved comparison target.
 // It is not a new resistance writer. Native nullfield and immunity
 // routing are still unqualified, so this review cannot authorize a rune.
 const residual=Math.max(0,spec.resistance-25);
 return {passed:answer.resistance===residual&&answer.tickets*25===protectedCount&&answer.immunity==='Erhalten'&&answer.mastery==='Erhalten',
  residual,protectedCount,authorizing:false,engine:'reaction_engine.attempt',remaining:'native-resistance-nullfield-ownership'};
}
function cataclym(spec,answer){
 ok(spec?.taskId==='ARC-018'&&spec.practice===false&&spec.choices.includes(answer?.target)&&spec.totals.includes(answer.total),'MASTER_CATACLYM_INPUT');
 const rows=spec.targets.map((t,i)=>{
  // The lesson gives FINAL primary damage. Do not apply a second 25% bonus.
  // Actual primary overkill is measured from the canonical hit receipt.
  const actors={instrument:unit(1,3),primary:unit(3,3,t.hp)};
  t.enemies.forEach((e,j)=>{actors['probe-'+j]=unit(5+j,5);actors['probe-'+j].resistances={feuer:e.resistance};});
  const base=state(actors);
  const attack=(s,id,targetId,amount)=>damage.hit(s,{id,expectedRevision:s.revision,sourceId:'instrument',targetId,spellId:'funke',element:'feuer',damage:amount,delivery:'direct',magical:true,canContinue:false,counterSucceeded:false});
  const primary=attack(base,'primary-hit','primary',t.damage);ok(primary.ok,'MASTER_PRIMARY:'+primary.code);
  const overkill=primary.receipt.original.overkill;
  const teaching=historical.blast(overkill,t.enemies);
  let live=primary.state;const native=[];
  // Isolated independent recipient measurements: no further chain,
  // no ally or out-of-range victim, no bonus and no gameplay mutation.
  for(const [j,e] of t.enemies.entries()){
   if(e.ally||e.distance>2||!overkill)continue;
   const hit=attack(live,'probe-hit-'+j,'probe-'+j,overkill);ok(hit.ok,'MASTER_SECONDARY:'+hit.code);
   live=hit.state;native.push({id:e.id,damage:hit.receipt.original.hpLoss});
  }
  ok(t.enemies.every((e,j)=>!e.ally&&e.distance<=2||live.actors['probe-'+j].hp===100),'MASTER_TARGET_FILTER');
  return {index:i,overkill,teachingTotal:teaching.reduce((n,e)=>n+e.damage,0),nativeTotal:native.reduce((n,e)=>n+e.damage,0),teaching,native};
 });
 const target=rows[answer.target];
 return {passed:answer.total===target.teachingTotal&&target.teachingTotal===Math.max(...rows.map(r=>r.teachingTotal)),rows,authorizing:false,engine:'damage_engine.hit',remaining:'native-cataclym-trigger-rounding-ownership'};
}
module.exports={connection,brillianceRoll,brilliance,cataclym};
