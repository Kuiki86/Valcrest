'use strict';
// open must allocate a disposable host, with storage, timers, DM, audio and rewards disabled.
// Use the same rolled base amount for every comparison. Never feed native damage back into cast.
const {ok,int}=require('../valcrest_spellcraft_work/modular_transaction');
const {hash}=require('./catalog');
function createCombatProbe(open,hostRevision){
 ok(typeof open==='function'&&/^[a-f0-9]{40}$/.test(hostRevision),'HOST_REVISION_REQUIRED');
 function measure(p,scenario,seed,amount){
  ok(int(amount,1)&&p.elements&&p.condition,'CLASSIC_REQUIRED');
  const boss=scenario==='boss';
  ok(boss||scenario==='environment','INVALID_SCENARIO');
  const game=open(seed,boss?'boss':'normal'),s=game.S(),c=game.C(),e=c.en[0];
  ok(e.tier===(boss?'boss':'normal')&&e.max>0,'HOST_TARGET_REQUIRED');
  const original=structuredClone(e);
  const el=p.element;
  function hit({weather='bewoelkt',day=1,element=el,control=0,resistance=0,base=amount,exposed=true,procOnly=false}={}){
   s.day=day;s.wx=weather;s.loc='gosse';
   if(c.g?.combat2)c.g.combat2.weather={weather,exposed};
   Object.assign(e,structuredClone(original),{hp:Math.max(original.max,base*4),cond:{},cprot:control,res:{[element]:resistance}});
   e.max=e.hp;
   const before=e.hp,pct=game.wxPct()[element]??0;
   // Force the host's elemental proc only for the paired control test.
   game.hitEnemy(e,base,element,procOnly?{condBonus:1}:{cond:p.condition});
   ok(e.hp>0&&int(before-e.hp),'HOST_MEASUREMENT_FAILED');
   return {loss:before-e.hp,pct,conditions:{...e.cond}};
  }
  const common={effectId:p.id,scenario,seed,amount,hostRevision};
  if(boss){
   const normal=hit(),immune=hit({resistance:100});
   ok(normal.loss>0&&immune.loss===0,'BOSS_RESISTANCE_FAILED');
   const control=p.condition==='stunned';
   if(control){
    const free=hit({element:'blitz',procOnly:true}),protectedHit=hit({element:'blitz',control:1,procOnly:true});
    ok(free.conditions.stunned===1&&!protectedHit.conditions.stunned,'CONTROL_PROTECTION_FAILED');
   }
   const guarded=hit({control:1});
   ok(normal.conditions[p.condition]>0,'FUSION_CONDITION_MISSING');
   // Decision 28 A also covers guaranteed and bound stuns.
   const needsReview=control&&(!!guarded.conditions.stunned||guarded.loss!==normal.loss);
   return {...common,tier:e.tier,normal,immune,control,guarded,needsReview};
  }
  const weather=Object.keys(game.WX).filter(k=>game.WX[k][2][el]);
  const variants=[];
  for(const [index,season] of game.SEAS.entries()){
   for(const key of ['bewoelkt',...weather]){
    const options={weather:key,day:1+90*index};
    const observed=hit(options),expected=(season[1][el]??0)+(game.WX[key][2][el]??0);
    ok(observed.pct===expected,'ENVIRONMENT_MISMATCH');
    // Small rolls can round to identical HP. Check the same host path with a fixed comparison hit.
    const calibration=hit({...options,base:20}).loss;
    variants.push({season:index,weather:key,...observed,calibration});
   }
  }
  const neutral=variants.find(x=>!x.pct);
  ok(neutral&&variants.some(v=>v.pct&&v.calibration!==neutral.calibration),'NO_ENVIRONMENT_EFFECT');
  return {...common,variants};
 }
 return Object.freeze({measure,hostRevision});
}
function validProbe(r,revision){
 const v=r.probe;
 return !!v&&v.hostRevision===revision&&v.effectId===r.effectId&&v.seed===r.seed&&
  v.scenario===r.scenario&&int(v.amount,1)&&r.probeDigest===hash(v)&&
  (r.scenario==='boss'?v.needsReview===false&&(!v.control||(v.guarded?.loss===v.normal?.loss&&!v.guarded?.conditions?.stunned))&&v.tier==='boss'&&v.normal?.loss>0&&v.immune?.loss===0:
   Array.isArray(v.variants)&&v.variants.some(x=>x.pct!==0)&&v.variants.some(x=>x.pct===0));
}
module.exports={createCombatProbe,validProbe};
