'use strict';
const A=require('node:assert/strict'),test=require('node:test'),c=require('./catalog'),spec=require('./specialist'),rev=require('./revocation');
const E=n=>require('../valcrest_spellcraft_work/'+n),j=E('combat_chronicle'),cast=E('cast_engine'),control=E('control_engine'),impulse=E('impulse_field'),zone=E('nullzone_engine'),life=E('effect_engine'),sc=E('spellcraft');
const origin={ownerId:'hero',discoveryId:'trial',profileId:'experiment',discoveryRevision:3},clone=structuredClone,q=(s,id,fields)=>({id,expectedRevision:s.revision,...fields});
function state(){const actor=(x,y)=>({mana:100,actions:3,hp:40,maxHp:40,position:{x,y},harmony:75,learnedFusions:[],progress:{characterLevel:20,coreMastery:{arkanschild:5,runenwall:5,verwirrung:5,'004':5,'ERK-01':5},fusionMastery:{}}});return j.start({mode:'combat',revision:0,arena:{width:10,height:10,blocked:[],protected:[],nullzone:[]},actors:{hero:actor(2,2),foe:actor(5,3),other:actor(8,8)},effects:{},receipts:{},outbox:[]},'battle');}
const banCheck={identified:true,lineOfSight:true,bannable:true,protected:false,resisted:false};
function fixture(effectId,rank){const s=state(),entry=c.spellSnapshot().entries.find(e=>e.id===effectId);if(entry.kind==='core')delete s.actors.hero.progress.coreMastery[effectId];let inputs;
 if(effectId==='004')inputs={stationary:rank>=3};
 else if(effectId===control.BAN){s.effects.official={id:'official',kind:'barrier',spellId:cast.BARRIER,ownerId:'foe',cells:[{x:3,y:2,z:0}],stability:12,remaining:2,concentration:true};inputs={effectId:'official',hostCheck:banCheck};}
 else if(effectId===cast.BARRIER)inputs={cells:Array.from({length:rank},(_,i)=>({x:3+i,y:2}))};
 else inputs={center:{x:4,y:3},mode:'pull',hostCheck:{authorized:true,lineOfSight:true}};
 return {s,binding:{...origin,actorId:'hero',effectId,rank,mastery:rank,catalogRevision:c.revision,profile:entry.draft.profile},action:{actorId:'hero',effectId,rank,requestId:'trial-cast',revision:s.revision,authorized:true,inputs}};
}
function call(fn,s,r){const before=clone(s),x=fn(s,r);A.ok(x.ok,x.code);A.deepEqual(s,before);return x.state;}
for(const effectId of ['004',control.BAN,cast.BARRIER,impulse.SPELL])for(let rank=1;rank<=4;rank++)test(`${effectId} rank ${rank}: personal control lifecycle`,()=>{
 const {s,binding,action}=fixture(effectId,rank),before=clone(s),x=spec.stagePersonalLifecycle(s,binding,action),saved=JSON.parse(JSON.stringify(x.state)),ban=effectId===control.BAN;
 A.deepEqual(s,before);A.deepEqual(saved.actors.hero.progress,s.actors.hero.progress);A.deepEqual(saved.actors.hero.learnedFusions,s.actors.hero.learnedFusions);A.equal(saved.actors.hero.actions,2);A.equal(saved.actors.hero.mana,100-(effectId==='004'?8:effectId===impulse.SPELL?4:sc.quoteFusion(effectId,75,rank)));
 A.equal(JSON.stringify(x.events).includes(rev.originKey(origin)),false);
 if(ban){A.equal(saved.effects.official,undefined);A.equal(rev.inventory({combat:saved},origin).length,0);const resisted=spec.stagePersonalLifecycle(s,binding,{...action,inputs:{...action.inputs,hostCheck:{...banCheck,resisted:true}}});A.deepEqual(resisted.state.effects,s.effects);A.equal(resisted.state.actors.hero.mana,saved.actors.hero.mana);A.throws(()=>spec.stagePersonalLifecycle(s,binding,{...action,inputs:{...action.inputs,hostCheck:{...banCheck,protected:true}}}),/TARGET_NOT_ELIGIBLE/);return;}
 const kind=effectId==='004'?'nullzone':effectId===cast.BARRIER?'barrier':'impulseField',key=kind==='impulseField'?'impulse-field-trial-cast':'trial-cast';const rows=rev.inventory({combat:saved},origin);A.equal(rows.length,1);A.equal(rows[0].engineId,kind);A.equal(rows[0].bounded,true);A.equal(rev.inventory({suspendedCombat:saved},origin).length,1);A.equal(rev.inventory({combat:saved},{...origin,discoveryRevision:4}).length,0);
 const effect=life.list(saved).find(e=>e.instanceId===key);A.ok(effect);let active=saved;
 if(kind==='nullzone'){A.equal(zone.blocksCast(saved,'hero'),true);if(rank<3)A.throws(()=>spec.stagePersonalLifecycle(s,binding,{...action,inputs:{stationary:true}}),/INVALID_ZONE_MODE/);}
 if(kind==='barrier'){A.equal(cast.activeBarriers(saved).length,rank);A.throws(()=>spec.stagePersonalLifecycle(s,binding,{...action,inputs:{cells:[s.actors.hero.position]}}),/INVALID_SEGMENTS|TARGET_BLOCKED_OR_RANGE/);}
 if(kind==='impulseField'){const h={authorized:true,singleCell:true,resisted:false,immune:false,protected:false};active=call(impulse.resolve,saved,q(saved,'pull',{targetId:'foe',hostCheck:h}));A.equal(active.actors.foe.position.x,4);A.equal(active.impulseTicks.foe,1);const again=impulse.resolve(active,q(active,'again',{targetId:'foe',hostCheck:h}));A.equal(again.code,'IMPULSE_ALREADY_TICKED');}
 const ended=clone(active);life.end(ended,life.list(ended).find(e=>e.instanceId===key),'revoked',()=>{});A.equal(rev.inventory({combat:ended},origin).length,0);A.deepEqual(ended.actors,active.actors);A.deepEqual(ended.impulseTicks,active.impulseTicks);if(kind==='nullzone')A.equal(zone.blocksCast(ended,'hero'),false);if(kind==='barrier')A.equal(cast.activeBarriers(ended).length,0);
 let t=saved;for(let i=0;i<effect.remaining;i++)t=call(cast.advanceRound,t,q(t,'round'+i,{}));A.equal(rev.inventory({combat:t},origin).length,0);
 A.throws(()=>spec.stagePersonalLifecycle(s,binding,{...action,authorized:false}),/INVALID_SPECIALIST_CONTEXT/);
});
