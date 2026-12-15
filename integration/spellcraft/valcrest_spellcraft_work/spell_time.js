'use strict';
const {ok,int}=require('./modular_transaction');
// Divisible by every supported total in rounds and seconds. Legacy ticks are 1/3600.
const FULL=86400;
const modules={controlledConstructs:'controlled_constructs',strengthening:'strengthening_engine',
 illusions:'illusion_engine',astral:'spatial_engine',transformations:'transformation_engine',perceptionEffects:'perception_engine'};
function profile(key,e){
 const api=require('./'+modules[key]);
 const q=['controlledConstructs','illusions'].includes(key)?api.rules(e.spellId,e.rank):api.rules(e.rank);
 const prefix=e.spellId===api.TRACK?'track':'sensor';
 const rounds=q.rounds??q.duration??q[prefix+'Rounds'];
 const seconds=60*(q.worldMinutes??q.minutes??q[prefix+'Minutes']);
 if(!seconds&&key==='controlledConstructs')return null;
 ok(int(seconds,1)&&FULL%seconds===0&&FULL%rounds===0,'UNSUPPORTED_DURATION');
 return {rounds,seconds,api};
}
function read(key,e){
 const p=profile(key,e);if(!p)return null;
 const left=e.timeUnits??(e.ticks!=null?e.ticks*24:e.remaining*(FULL/p.rounds));
 ok(int(left,1,FULL)&&Math.ceil(left*p.rounds/FULL)===e.remaining,'INVALID_REMAINING_TIME');
 return {...p,left,secondsLeft:left*p.seconds/FULL};
}
function consume(key,e,elapsed,combat){
 const p=read(key,e);
 if(!p)return --e.remaining;
 const total=combat?p.rounds:p.seconds;
 e.timeUnits=Math.max(0,p.left-Math.min(elapsed,total)*(FULL/total));
 delete e.ticks;
 return e.remaining=Math.ceil(e.timeUnits*p.rounds/FULL);
}
function each(s,fn){
 for(const key of Object.keys(modules))for(const e of Object.values(s[key]??{})){
  const p=read(key,e);if(p)fn(key,e,p);
 }
}
function world(s,seconds,emit){
 ok(int(seconds),'INVALID_ELAPSED');
 each(s,(key,e,p)=>{
  if(!consume(key,e,seconds,false))p.api.end(s,e,'world-expired',emit);
 });
 require('./construct_actions').reconcile(s,emit);
}
function validate(s){each(s,()=>{});}
module.exports={known:key=>Object.hasOwn(modules,key),read,world,validate,each,round:(key,e)=>consume(key,e,1,true)};
