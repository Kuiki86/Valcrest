'use strict';
const A=require('node:assert/strict'),c=require('./cast_engine'),j=require('./combat_chronicle'),
 e=require('./effect_engine'),speech=require('./animal_speech'),p=require('./behavior_engine').personality;
let n=0;
function test(name,fn){fn();n++;console.log('PASS '+name);}
function actor(id,x,y){
 return {id,position:{x,y},hp:10,maxHp:10,mana:10,actions:6,progress:{coreMastery:{tiersprache:5,tiergeist:2}},learnedFusions:[],harmony:50};
}
function animal(key,x,y){
 let a=p.initialize({...actor(key,x,y),species:'raven'},{worldSeed:'Kronstadt'});
 for(const [id,minute,description] of [['old',3,'Wasser'],['new',7,'Mantel'],['secret',8,'VERBORGEN'],['future',99,'MORGEN']]){
  a=p.observe(a,{id,minute,eventId:'world-'+id,sense:'sight',kind:'observation',description,certainty:80},
    {authorized:true,actuallyPerceived:true,eventConfirmed:true});
 }
 a.personality.condition.spoiler='VERBORGEN';
 return a;
}
function state(hero=actor('hero',1,1)){
 return j.start({mode:'combat',revision:0,arena:{width:8,height:8,blocked:[],protected:[],nullzone:[]},
 actors:{hero,bird:animal('bird',3,1),crow:animal('crow',1,3)},effects:{},receipts:{},outbox:[]},'forest');
}
const clock={authorized:true,clockConfirmed:true};
const req=(rank=3)=>({id:'s1',actorId:'hero',expectedRevision:0,spellId:'tiersprache',rank,minute:10,hostCheck:clock});
function success(v){A.ok(v.ok,v.code);return v.state;}
function cast(rank=3){return success(c.cast(state(),req(rank)));}
function talk(s,targets=['bird']){
 return {id:'talk',actorId:'hero',castId:'s1',minute:11,expectedRevision:s.revision,targets,
 hostCheck:{...clock,turnConfirmed:true,viewerId:'hero',medium:true,checks:targets.map(targetId=>({
 targetId,perceived:true,inRange:true,eligibleCreature:true,magical:false,cooperates:true,audible:true,
 options:[{id:'follow',allowed:true,available:true}] }))}};
}
const release={canReveal:(m,viewer,animal)=>viewer==='hero'&&animal==='bird'&&m.id!=='secret'};
function deny(s,q){
 const prev=structuredClone(s),v=speech.converse(s,q,release);
 A.equal(v.ok,false);A.equal(v.state,s);A.deepEqual(s,prev);A.deepEqual(v.events,[]);A.ok(!v.privatePackets);
}
test('all ranks canonical mana, concentration and private expiry',()=>{
 for(let rank=1;rank<=5;rank++){
  const s=cast(rank);A.equal(s.actors.hero.actions,5);A.equal(s.actors.hero.mana,8);
  A.equal(s.actors.hero.animalSpeech.endsAt,10+speech.duration(rank));
  A.equal(e.concentration(s,'hero').length,0);
  A.equal(e.persistentFrame(s,{canSeeEffect:()=>true,isVisible:()=>true})[0].motif,'subtle-leaf-sound-waves');
  A.equal(c.cast(s,req(rank)).replayed,true);
 }
});
test('mastery, clock, resources and actor identity',()=>{
 for(const edit of [(a)=>a.progress.coreMastery.tiergeist=1,a=>a.mana=1,a=>a.actions=0,a=>a.id='other',a=>a.progress.coreMastery.tiersprache=2]){
  const s=state();edit(s.actors.hero);A.equal(c.cast(s,req()).ok,false);
 }
 A.equal(c.cast(state(),{...req(),hostCheck:{authorized:true}}).ok,false);
});
test('real world interval carried through combat, no second mana debit',()=>{
 const a=speech.castWorld({...actor('hero',1,1),revision:0},{castId:'s1',rank:3,minute:5,expectedRevision:0,hostCheck:{authorized:true,worldMode:true,available:true}}).actor;
 const s=state(a),v=speech.converse(s,talk(s),release);success(v);A.equal(v.state.actors.hero.mana,8);
 A.equal(v.state.actors.hero.actions,5);A.equal(v.state.actors.hero.animalSpeech.endsAt,25);
 const out=j.close(v.state,{combatId:'forest',outcome:'victory',expectedRevision:1});
 A.equal(success(out).actors.hero.animalSpeech.endsAt,25);
});
test('private chronological knowledge and no secret in projected fields',()=>{
 const s=cast(),v=speech.converse(s,talk(s),release);success(v);
 const f=v.privatePackets[0];A.deepEqual(f.memories.map(x=>x.description),['Wasser','Mantel']);
 A.doesNotMatch(JSON.stringify(f),/VERBORGEN|MORGEN|world-/);
 A.doesNotMatch(JSON.stringify([v.receipt,v.events,v.state.chronicle]),/Wasser|Mantel|VERBORGEN/);
 A.deepEqual(v.state.actors.bird,s.actors.bird);
});
test('no callback, no permission, or low mastery means no disclosure',()=>{
 for(const rank of [1,2,3]){
  const s=cast(rank),v=speech.converse(s,talk(s),rank<3?release:{});
  A.deepEqual(v.privatePackets[0].memories,[]);
 }
});
test('refusal is an action without knowledge, assistance or trust gain',()=>{
 const s=cast(),q=talk(s);q.hostCheck.checks[0].cooperates=false;
 const v=speech.converse(s,q,release);success(v);A.equal(v.state.actors.hero.actions,4);
 A.deepEqual(v.privatePackets[0].allowedActions,[]);A.deepEqual(v.privatePackets[0].memories,[]);
 A.deepEqual(v.state.actors.bird,s.actors.bird);
});
test('one action per IV group, isolated memory gates, no duplicates',()=>{
 const keys=['bird','crow'],s=cast(4),v=speech.converse(s,talk(s,keys),release);
 success(v);A.equal(v.state.actors.hero.actions,4);A.deepEqual(v.privatePackets.map(x=>x.memories.length),[2,0]);
 deny(s,talk(s,['bird','bird']));const low=cast();deny(low,talk(low,keys));
});
test('unavailable last animal rolls back complete group',()=>{
 const s=cast(4);s.actors.crow.hp=0;deny(s,talk(s,['bird','crow']));
});
test('magical classification explicitly required and gated at V',()=>{
 for(const rank of [4,5]){
  const s=cast(rank),q=talk(s);delete q.hostCheck.checks[0].magical;deny(s,q);
  q.hostCheck.checks[0].magical=true;
  if(rank===4)deny(s,q);else success(speech.converse(s,q,release));
 }
});
test('invalid host evidence, turn, stale revision, hidden target and wrong identity deny',()=>{
 for(const edit of [q=>q.hostCheck.viewerId='other',q=>q.hostCheck.turnConfirmed=false,q=>q.expectedRevision=0,
 q=>q.hostCheck.checks[0].perceived=false,q=>q.hostCheck.checks[0].targetId='crow',q=>q.castId='other',
 q=>q.hostCheck.medium=false,q=>q.hostCheck.checks[0].audible=false,q=>q.hostCheck.checks[0].inRange=false]){
  const s=cast(),q=talk(s);edit(q);deny(s,q);
 }
});
test('acoustic path, nullzone and action budget',()=>{
 for(const edit of [s=>s.arena.blocked.push({x:2,y:1}),s=>s.arena.nullzone.push({x:1,y:1}),
  s=>s.arena.nullzone.push({x:3,y:1}),s=>s.actors.hero.actions=0]){
  const s=cast();edit(s);deny(s,talk(s));
 }
});
test('expiry exact, no clock rewind or synthetic round duration',()=>{
 let s=cast();s=success(c.advanceRound(s,{id:'round',expectedRevision:1}));A.equal(s.actors.hero.animalSpeech.endsAt,30);
 deny(s,{...talk(s),minute:30});deny(s,{...talk(s),minute:9});
 s=success(speech.advance(s,{id:'time',expectedRevision:s.revision,minute:30,hostCheck:clock}));
 A.equal(e.list(s).length,0);A.equal(s.actors.hero.animalSpeech,undefined);
 A.equal(c.cast(s,{...req(),expectedRevision:s.revision,id:'old'}).ok,false);
});
test('recast replaces interval and old dispel cannot clear new cast',()=>{
 let s=cast();const old=e.list(s)[0].instanceId;
 s=success(c.cast(s,{...req(4),id:'s2',expectedRevision:1,minute:11}));
 const q={id:'ban',expectedRevision:2,kind:'dispel',effectId:old,succeeded:true};
 A.equal(e.transition(s,q).ok,false);deny(s,talk(s));
 s=success(e.transition(s,{...q,effectId:e.list(s)[0].instanceId}));A.equal(e.list(s).length,0);
});
test('replay after save never reissues private dialogue',()=>{
 const s=cast(),q=talk(s),v=speech.converse(s,q,release);
 const replay=speech.converse(JSON.parse(JSON.stringify(success(v))),q,release);
 A.equal(replay.replayed,true);A.ok(!replay.privatePackets);A.equal(replay.state.actors.hero.actions,4);
});
test('no private interaction in final narrator even if visibility filter permits everything',()=>{
 const s=cast(),next=success(speech.converse(s,talk(s),release));
 const closed=success(j.close(next,{combatId:'forest',expectedRevision:2,outcome:'victory'}));
 const out=require('./narrator_adapter').finale({promptPacket:()=>({})},{},closed,{canSeeEvent:()=>true});
 A.doesNotMatch(JSON.stringify(out),/animal-dialogue|Mantel|Wasser|VERBORGEN|bird/);
 A.ok(out.spellChronicle.chronicle.some(x=>x.type==='spell.cast'&&x.manaSpent===2));
});
test('combat to world uses same interval and explicit world permission',()=>{
 const s=cast(),closed=success(j.close(s,{combatId:'forest',outcome:'fled',expectedRevision:1}));
 const {hero,bird}=closed.actors,h={...talk(s).hostCheck.checks[0],worldMode:true,viewerId:'hero',available:true,alive:true,authorized:true};
 const q={minute:15,hostCheck:h,...release};
 A.equal(speech.dialogue(hero,bird,q).memories.length,2);
 for(const change of [{worldMode:false},{targetId:'crow'},{magical:undefined},{perceived:false}])
  A.equal(speech.dialogue(hero,bird,{...q,hostCheck:{...h,...change}}),null);
 A.equal(speech.dialogue(hero,bird,{...q,minute:30}),null);
 A.equal(speech.dialogue({...hero,hp:0},bird,q),null);
});
test('revoked permissions and no resources cannot elicit another response',()=>{
 const s=cast(),v=speech.converse(s,talk(s),release);success(v);
 const q={...talk(v.state),id:'new'};
 A.deepEqual(speech.converse(v.state,q,{canReveal:()=>false}).privatePackets[0].memories,[]);
 const noActions=structuredClone(v.state);noActions.actors.hero.actions=0;deny(noActions,q);
});
test('damage event remains correctly ordered after private exchange',()=>{
 const s=cast(),v=speech.converse(s,talk(s),release);success(v);
 const hit=require('./damage_engine').hit(v.state,{id:'impact',expectedRevision:2,sourceId:'bird',targetId:'hero',
   damage:16,element:'phys',delivery:'direct',magical:false,canContinue:false,counterSucceeded:false});
 const closed=success(j.close(success(hit),{combatId:'forest',expectedRevision:3,outcome:'defeat'}));
 const rows=j.finalePacket(closed,{canSeeEvent:()=>true}).chronicle;
 const damage=rows.find(x=>x.type==='damage.applied');
 A.equal(damage.hpLoss,10);A.equal(damage.overkill,6);
 A.ok(rows.find(x=>x.type==='spell.cast').seq<damage.seq);A.equal(rows.at(-1).type,'combat.ended');
 A.ok(!rows.some(x=>x.abilityId==='animal-dialogue'));
});
test('speaker identity mismatch cannot receive private observations',()=>{
 const s=cast();s.actors.hero.id='someone';deny(s,talk(s));
});

test('duplicate identities and mismatched memories cannot reach a dialogue',()=>{
 const s=cast();s.actors.other={...structuredClone(s.actors.bird),position:{x:6,y:6}};
 deny(s,talk(s));delete s.actors.other;s.actors.bird.personality.creatureId='other';deny(s,talk(s));
});
console.log(n+' animal dialogue groups passed');
