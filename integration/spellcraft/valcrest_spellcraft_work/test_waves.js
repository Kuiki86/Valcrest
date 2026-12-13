'use strict';
const A=require('node:assert/strict'),c=require('./cast_engine'),j=require('./combat_chronicle'),e=require('./effect_engine'),x=require('./controlled_constructs');let n=0;function test(name,fn){fn();n++;console.log('PASS '+name);}
const actor=(a,b)=>({hp:20,maxHp:20,mana:40,actions:10,position:{x:a,y:b},progress:{coreMastery:{'006':5,'008':5,'010':5,kraftstoss:5,kraftzug:5,jaegermal:5}},learnedFusions:[],harmony:50});
function state(){return j.start({mode:'combat',revision:0,arena:{width:10,height:10,blocked:[],protected:[],nullzone:[]},actors:{hero:actor(1,1),foe:actor(6,5)},effects:{},receipts:{},outbox:[]},'construct-test');}
function req(s,spellId,rank=5,more={}){return {id:'c'+s.revision,expectedRevision:s.revision,actorId:'hero',spellId,rank,units:[{position:{x:2,y:2},...(spellId==='010'?{form:'sword'}:{})}],hostCheck:{authorized:true,placementAllowed:true,distanceMeters:[5]},...more};}
function good(fn,s,r){const v=fn(s,r);A.ok(v.ok,v.code);return v.state;}
function bad(fn,s,r){const v=fn(s,r);A.equal(v.ok,false);A.equal(v.state,s);}
function cast(spellId,rank=5,more={}){let s=state();return good(c.cast,s,req(s,spellId,rank,more));}
function ctl(s,more={}){return {id:'ctl'+s.revision,expectedRevision:s.revision,actorId:'hero',effectId:'construct-c0',unitId:'construct-c0.1',hostCheck:{authorized:true,pathClear:true,distanceMeters:[10]},...more};}
const act=require('./construct_actions');
function grab(){
 let s=cast('006');s.actors.foe.position={x:3,y:2};
 return good(act.hand,s,ctl(s,{action:'grip',targetId:'foe',hostCheck:{authorized:true,targetId:'foe',pathClear:true,gripAllowed:true,resisted:false}}));
}
test('grip and strength with actual action, save/reload and replay',()=>{
 let s=JSON.parse(JSON.stringify(grab()));A.equal(require('./spatial_engine').policy(s,'foe').physicalMovement,false);
 for(const pass of [false,true]){
 const r=ctl(s,{actorId:'foe',targetId:'foe',action:'escape',hostCheck:{authorized:true,targetId:'foe',turnConfirmed:true,strengthPassed:pass,checkConfirmed:true,checkAttribute:"STR",dcSource:"spell",casterId:"hero",d4:2}});
 s=good(act.hand,s,r);A.equal(act.held(s,'foe'),!pass);A.ok(act.hand(s,r).replayed);
 } A.equal(s.actors.foe.actions,8);
});
const clock=(s,from,to,phase='world')=>({id:'time'+s.revision,expectedRevision:s.revision,from,to,hostCheck:{authorized:true,clockConfirmed:true,phase}});
test('world clock every hand and eye rank, pause, replay, combat and expiry',()=>{
 for(const spell of ['006','008'])for(let rank=1;rank<=5;rank++){
 let s=cast(spell,rank),t=x.rules(spell,rank).minutes;
 s=good(act.clock,s,clock(s,0,0,'paused'));s=good(act.clock,s,clock(s,0,4,'combat'));
 const r=clock(s,4,t+3);s=good(act.clock,s,r);A.ok(act.clock(s,r).replayed);
 bad(act.clock,s,clock(s,4,t+5));A.equal(Object.keys(s.controlledConstructs).length,1);
 s=good(act.clock,JSON.parse(JSON.stringify(s)),clock(s,t+3,t+4));A.deepEqual(s.controlledConstructs,{});
 }
});
test('partial world time, round tick and forced grip release',()=>{
 let s=grab();s=good(act.clock,s,clock(s,0,2));s.actors.foe.position.x=8;
 x.tick(s,()=>{});A.equal(s.controlledConstructs['construct-c0'].timeUnits,2760*24);A.equal(act.held(s,'foe'),false);
});
test('precision threshold and protected mechanism',()=>{
 for(const rank of [2,3]){
 const s=cast('006',rank);
 s.structures={lever:{id:'lever',position:{x:2,y:3},maxPoints:30,points:30,material:'stone-ceramic',blocking:false,protected:false,quest:false,artifact:false,resonant:false,missingMatter:false}};
 const q=ctl(s,{action:'manipulate',targetId:'lever',hostCheck:{authorized:true,targetId:'lever',pathClear:true,mechanismConfirmed:true,complex:true,nativeAccess:true,suppressed:false,gameMinute:1}});
 if(rank===2)bad(act.hand,s,q);else good(act.hand,s,q);
 s.structures.lever.protected=true;bad(act.hand,s,q);
 }
});
test('11 forms, special rank IV, single action, actual HP loss and equipment evidence',()=>{
 for(const [form,specialId] of Object.entries(x.weapons)){
 for(const rank of [3,4]){
 const s=cast('010',rank,{units:[{position:{x:5,y:5},form}]});
 s.actors.foe.hp=3;
 const hit={targetId:'foe',path:[{x:5,y:5},{x:6,y:5}],hostCheck:{authorized:true,targetPerceived:true,profileConfirmed:true,weaponRange:1,hitPassed:true,dice:[4,3,3],powerPercent:100,specialConfirmed:true}};
 if(form==='axe')hit.hostCheck.equipment={committed:true,targetId:'foe',objectId:'coat',before:9,after:7,visible:true};
 const q=ctl(s,{specialId,hits:[hit],hostCheck:{authorized:true,geometryConfirmed:true,form}});
 if(rank===3){bad(x.special,s,q);continue;}
 bad(x.special,s,{...q,hits:[hit,hit]});
 const t=good(x.special,s,q);A.equal(t.actors.hero.actions,8);A.equal(t.chronicle.entries.find(v=>v.type==='damage.applied').hpLoss,3);
 if(form==='axe')A.equal(t.chronicle.entries.at(-1).remaining,7);
 }
 }
});
test('aura enter, strongest heal, capped amount, once per round, leave, death',()=>{
 const aura=require('./aura_engine'),s=state();s.actors.foe.position={x:2,y:1};s.actors.foe.hp=18;
 const source={id:'a',ownerId:'hero',category:'healing',radius:2,strength:1,remaining:2,filter:'ally',relation:'ally',reachable:true,active:true,suppressed:false,eligible:true};
 const request=t=>({id:'a'+t.revision,expectedRevision:t.revision,targetId:'foe',sources:[source,{...source,id:'b',strength:5}],trigger:'target-turn',hostCheck:{authorized:true,snapshotConfirmed:true,round:1,turnOwner:'foe'}});
 let t=good(aura.resolve,s,request(s));A.equal(t.chronicle.entries.at(-1).healing,2);A.deepEqual(t.auraMembership.foe,['b']);
 t.actors.foe.hp=17;t=good(aura.resolve,t,request(t));A.equal(t.actors.foe.hp,17);
 t.actors.foe.position.x=8;t=good(aura.resolve,t,request(t));A.deepEqual(t.auraMembership.foe,[]);
 t.actors.foe.position.x=2;t.actors.hero.hp=0;t=good(aura.resolve,t,request(t));A.deepEqual(t.auraMembership.foe,[]);
});
test('retaliation after confirmed damage only',()=>{
 let s=state();s.actors.foe.position={x:2,y:1};
 s=good(require('./damage_engine').hit,s,{id:'blow',expectedRevision:0,sourceId:'foe',targetId:'hero',damage:2,element:'phys',delivery:'melee',magical:false,canContinue:false,counterSucceeded:false,path:[s.actors.foe.position,s.actors.hero.position]});
 const row=s.chronicle.entries.find(v=>v.type==='damage.applied');
 const q={id:'return',expectedRevision:s.revision,targetId:'hero',hitSeq:row.seq,sources:[{id:'a',ownerId:'hero',category:'retaliation',radius:2,strength:3,remaining:2,filter:'self',relation:'self',reachable:true,active:true,suppressed:false,eligible:true}],trigger:'confirmed-hit',hostCheck:{authorized:true,snapshotConfirmed:true,round:1,normalHitConfirmed:true,origin:'normal',spellId:'heiligeslicht',path:[s.actors.hero.position,s.actors.foe.position]}};
 const resolve=require('./aura_engine').resolve;
 bad(resolve,s,{...q,hitSeq:999});s=good(resolve,s,q);A.equal(s.actors.foe.hp,17);A.ok(resolve(s,q).replayed);
});
test('final narrator 10 incoming, 4 shield, 3 available, 3 overkill, resubmission',()=>{
 const s=state(),sc=require('./spellcraft'),sh=require('./shield_engine');
 s.actors.foe.hp=3;s.actors.foe.elementShield=sh.make(sc.pairKey('arkanschild','funke'),1,'low');s.actors.foe.elementShield.points=2;
 const q={id:'blast',expectedRevision:0,sourceId:'hero',targetId:'foe',spellId:'funke',damage:10,element:'feuer',delivery:'direct',magical:true,canContinue:false,counterSucceeded:false};
 const hit=require('./damage_engine').hit,t=good(hit,s,q);A.ok(hit(t,q).replayed);
 const closed=good(j.close,t,{combatId:'construct-test',expectedRevision:t.revision,outcome:'victory'});
 const rows=require('./narrator_adapter').finale({promptPacket:()=>({})},{},closed,{canSeeEvent:()=>true}).spellChronicle.chronicle;
 A.deepEqual(rows.filter(v=>v.type==='damage.applied').map(v=>[v.incoming,v.shieldAbsorbed,v.hpLoss,v.overkill]),[[10,4,3,3]]);
 A.ok(rows.every((v,i)=>!i||v.seq>rows[i-1].seq));
});
test('release on dispel and voluntary release',()=>{
 const s=grab(),v=good(e.transition,s,{id:'dispel',kind:'dispel',effectId:'construct-c0',succeeded:true,expectedRevision:s.revision});
 A.ok(!act.held(v,'foe'));A.equal(v.chronicle.entries.filter(e=>e.type==='hand.released').length,1);
 const r=ctl(s,{targetId:'foe',action:'release',hostCheck:{authorized:true,targetId:'foe'}});
 A.ok(!act.held(good(act.hand,s,r),'foe'));
});
test('failed STR escape d4 1–4, actual HP, lethal release, rollback and replay',()=>{
 for(const d4 of [1,2,3,4]){
  const s=grab();s.actors.foe.hp=2;
  const h={authorized:true,targetId:'foe',turnConfirmed:true,strengthPassed:false,checkConfirmed:true,checkAttribute:'STR',dcSource:'spell',casterId:'hero',d4};
  const r=ctl(s,{actorId:'foe',targetId:'foe',action:'escape',hostCheck:h});
  for(const change of [{d4:5},{d4:0},{dcSource:'fixed'},{casterId:'foe'},{checkConfirmed:false}]){
   bad(act.hand,s,{...r,hostCheck:{...h,...change}});
  }
  const v=act.hand(s,r);A.ok(v.ok,v.code);const loss=Math.min(2,d4-1);
  A.equal(v.receipt.hpLoss,loss);A.equal(v.state.actors.foe.actions,9);
  A.equal(v.state.actors.foe.hp,2-loss);A.ok(act.hand(v.state,r).replayed);
  A.equal(v.state.chronicle.entries.find(x=>x.type==='damage.applied')?.hpLoss??0,loss);
  A.equal(act.held(v.state,'foe'),loss<2);
 }
});
test('held actor retains actions and interaction',()=>{
 const s=grab(),p=require('./spatial_engine').policy(s,'foe');
 A.ok(!p.physicalMovement&&p.physicalAction&&p.physicalInteraction);
});
test('real local close, save, pause, world interval, new combat and exact expiry',()=>{
 const w=require('./world_transfer'),time=require('./spell_time');
 let s=cast('006',1);
 s=good(c.advanceRound,s,{id:'round',expectedRevision:s.revision});
 const h={authorized:true,clockConfirmed:true,positionsConfirmed:true};
 s=good(w.leave,s,{expectedRevision:s.revision,combatId:'construct-test',outcome:'victory',worldSecond:40,hostCheck:h});
 const get=s=>s.worldSpells.effects.controlledConstructs['construct-c0'];
 A.equal(time.read('controlledConstructs',get(s)).secondsLeft,225);
 const step=(s,to)=>({expectedRevision:s.revision,from:s.worldSpells.second,to,hostCheck:h});
 for(let k=0;k<50;k++)s=good(w.advance,JSON.parse(JSON.stringify(s)),step(s,40));
 const q=step(s,41);bad(w.advance,s,{...q,hostCheck:{...h,paused:true}});
 s=good(w.advance,s,q);bad(w.advance,s,q);
 const fresh=state();fresh.chronicle.combatId='new';
 const enter=w.enter(s,fresh,{expectedRevision:s.revision,hostCheck:h});A.ok(enter.ok,enter.code);
 const unit=enter.state.controlledConstructs['construct-c0'];
 A.equal(unit.remaining,3);A.equal(time.read('controlledConstructs',unit).secondsLeft,224);
 s=good(w.advance,s,step(s,265));A.deepEqual(s.worldSpells.effects.controlledConstructs,{});
});
test('all dual time profiles, one second retained across round boundaries',()=>{
 const t=require('./spell_time'),i=require('./illusion_engine'),p=require('./perception_engine');
 for(const [key,ids] of Object.entries({controlledConstructs:['006','008'],strengthening:['012'],astral:['011'],illusions:[i.DOUBLE,i.VEIL,i.SCENE],perceptionEffects:[p.SENSOR,p.TRACK],transformations:['G-023']}))
 for(const spellId of ids)for(let rank=1;rank<=5;rank++){
  const e={spellId,rank,remaining:1,units:[]};const v=t.read(key,e);
  e.remaining=v.rounds;
  t.world({[key]:{x:e},actors:{},arena:{}},1,()=>{});
  A.equal(t.read(key,e).secondsLeft,v.seconds-1);
  t.round(key,e);A.equal(e.timeUnits,86400-86400/v.seconds-86400/v.rounds);
 }
});
test('round trip of real casts in six stores and legacy tick conversion',()=>{
 const w=require('./world_transfer'),time=require('./spell_time');
 const h={authorized:true,clockConfirmed:true,positionsConfirmed:true};
 function arena(){
  const s=state();s.actors.hero.progress={coreMastery:Object.fromEntries(require('./registry.json').cores.map(x=>[x.id,5])),characterLevel:20};
  return s;
 }
 for(const [spellId,extra] of [['006',{units:[{position:{x:2,y:2}}],hostCheck:{authorized:true,placementAllowed:true,distanceMeters:[5]}}],
 ['012',{targetId:'hero',attribute:'STR',hostCheck:{authorized:true,touchConfirmed:true}}],
 ['001',{variant:'V-024'}],['011',{}],['ERK-02',{}],['G-023',{form:'wolf',hostCheck:{authorized:true,formFits:true,returnFits:true,questAllowed:true,singleCell:true}}]]){
  let s=good(c.cast,arena(),{id:'src',expectedRevision:0,actorId:'hero',spellId,rank:3,hostCheck:{authorized:true},...extra});
  if(spellId==='006'){const e=s.controlledConstructs['construct-src'];e.ticks=1800;e.remaining=3;}
  let seconds;time.each(s,(k,e,p)=>seconds=p.secondsLeft);A.ok(seconds>1);
  s=good(w.leave,s,{expectedRevision:s.revision,combatId:s.chronicle.combatId,outcome:'victory',worldSecond:0,hostCheck:h});
  s=good(w.advance,s,{expectedRevision:s.revision,from:0,to:1,hostCheck:h});
  const fresh=arena();fresh.chronicle.combatId='next';
  const v=w.enter(s,fresh,{expectedRevision:s.revision,hostCheck:h});A.ok(v.ok,v.code);
  let left;time.each(v.state,(k,e,p)=>left=p.secondsLeft);A.equal(left,seconds-1);
  const end=good(w.advance,s,{expectedRevision:s.revision,from:1,to:seconds,hostCheck:h});
  A.ok(Object.values(end.worldSpells.effects).every(o=>!Object.keys(o).length));
 }
});
