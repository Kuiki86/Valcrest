'use strict';
const A=require('node:assert/strict'),c=require('./cast_engine'),j=require('./combat_chronicle'),e=require('./effect_engine'),x=require('./controlled_constructs');let n=0;function test(name,fn){fn();n++;console.log('PASS '+name);}
const actor=(a,b)=>({hp:20,maxHp:20,mana:40,actions:10,position:{x:a,y:b},progress:{coreMastery:{'006':5,'008':5,'010':5,kraftstoss:5,kraftzug:5,jaegermal:5}},learnedFusions:[],harmony:50});
function state(){return j.start({mode:'combat',revision:0,arena:{width:10,height:10,blocked:[],protected:[],nullzone:[]},actors:{hero:actor(1,1),foe:actor(6,5)},effects:{},receipts:{},outbox:[]},'construct-test');}
function req(s,spellId,rank=5,more={}){return {id:'c'+s.revision,expectedRevision:s.revision,actorId:'hero',spellId,rank,units:[{position:{x:2,y:2},...(spellId==='010'?{form:'sword'}:{})}],hostCheck:{authorized:true,placementAllowed:true,distanceMeters:[5]},...more};}
function good(fn,s,r){const v=fn(s,r);A.ok(v.ok,v.code);return v.state;}
function bad(fn,s,r){const v=fn(s,r);A.equal(v.ok,false);A.equal(v.state,s);}
function cast(spellId,rank=5,more={}){let s=state();return good(c.cast,s,req(s,spellId,rank,more));}
function ctl(s,more={}){return {id:'ctl'+s.revision,expectedRevision:s.revision,actorId:'hero',effectId:'construct-c0',unitId:'construct-c0.1',hostCheck:{authorized:true,pathClear:true,distanceMeters:[10]},...more};}
const veil='pair:008:trugbild',bridge=require('./spell_visual_bridge');
function eye(rank=1,base=5,illusion=5){
 const s=state(),a=s.actors.hero;
 Object.assign(a.progress.coreMastery,{'008':base,trugbild:illusion});
 a.progress.fusionMastery={[veil]:rank};a.learnedFusions=[veil];
 return c.cast(s,req(s,veil,rank));
}
test('veil both cores III minimum and progressive prerequisites',()=>{
 A.equal(eye(1,2).ok,false);A.equal(eye(1,3,2).ok,false);A.equal(eye(4,4).ok,false);
 for(let i=1;i<=4;i++){const v=eye(i);A.ok(v.ok,v.code);A.equal(v.receipt.manaSpent,4);A.equal(e.concentration(v.state,'hero').length,1);}
});
test('veil range and perception use actual eye mastery',()=>{
 let s=eye(1,3).state;
 bad(x.move,s,ctl(s,{path:[{x:3,y:2}],hostCheck:{authorized:true,pathClear:true,distanceMeters:[101]}}));
 A.deepEqual(x.options(s,ctl(s)),['observe']);
 A.equal(x.observe(s,ctl(s,{hostCheck:{authorized:true,observations:[{authorized:true,visible:true,channel:'mana',position:{x:2,y:2},description:'secret'}]}})).length,0);
});
test('no public veil visual, magical detection bound to viewer and unit',()=>{
 const v=eye(),s=v.state,q={...ctl(s),viewerId:'foe'},h={authorized:true,viewerId:'foe',unitId:q.unitId};
 A.ok(!v.events.some(t=>t.type==='visual'));A.equal(x.veilFrame(s,{...q,hostCheck:h}),null);
 h.magicDetected=true;
 A.equal(bridge.project(x.veilFrame(s,{...q,hostCheck:h}),{isVisible:()=>true}).motif,'silver-lens-ripple');
 A.equal(x.veilFrame(s,{...q,hostCheck:{...h,unitId:'other'}}),null);
});
function finale(s){
 const v=j.close(s,{combatId:'construct-test',expectedRevision:s.revision,outcome:'victory'});A.ok(v.ok,v.code);
 return require('./narrator_adapter').finale({promptPacket:()=>({})},{},v.state,{canSeeEvent:()=>true}).spellChronicle.chronicle;
}
test('veil cast, movement and ending stay out of narrator',()=>{
 const s=good(x.move,eye().state,ctl(eye().state,{path:[{x:3,y:2}]}));
 A.ok(!JSON.stringify(finale(s)).includes(veil));
});
const pos={x:5,y:5};
function weapon(splitRank=5,form='sword',more={}){
 const s=state();s.actors.second=actor(5,6);
 return c.cast(s,req(s,'010',5,{units:[{position:pos,form},{position:{x:4,y:4},form:'axe'}],
 hostCheck:{authorized:true,placementAllowed:true,runeSlots:1,runeEquipped:true,splitRank,...more}}));
}
function hit(s,targetId='foe',dice=[5,5,5,5]){
 return {targetId,path:[pos,s.actors[targetId].position],hostCheck:{authorized:true,targetPerceived:true,profileConfirmed:true,weaponRange:1,hitPassed:!!dice,dice}};
}
function split(s,...strikes){const q=ctl(s,{strikes});delete q.hostCheck;return q;}
test('spaltung all rune ranks floor before resistance, one action',()=>{
 for(let i=1;i<=5;i++){
  const s=weapon(i).state;s.actors.foe.resistances={arkan:50};
  const v=x.splitStrike(s,split(s,hit(s,'foe',[5,4,4,4]),hit(s,'second')));
  A.ok(v.ok,v.code);A.equal(v.state.actors.hero.actions,8);
  A.equal(v.receipt.hits[0].hpLoss,[5,6,6,6,7][i-1]);A.equal(v.receipt.hits[1].hpLoss,11+i);
  bad(x.move,v.state,ctl(v.state,{unitId:'construct-c0.2',path:[{x:3,y:4}]}));
 }
});
test('narrator receives ordered real losses, overkill and stable attack IDs',()=>{
 const s=weapon().state;s.actors.foe.hp=3;
 const v=x.splitStrike(s,split(s,hit(s),hit(s,'second')));
 const rows=finale(v.state).filter(e=>['attack.resolved','damage.applied'].includes(e.type));
 A.deepEqual(rows.map(e=>e.type),['attack.resolved','damage.applied','attack.resolved','damage.applied']);
 A.deepEqual(rows.map(e=>e.hpLoss),[undefined,3,undefined,16]);A.equal(rows[1].overkill,13);
 A.equal(rows[0].attackId,rows[1].attackId);A.notEqual(rows[1].attackId,rows[3].attackId);A.equal(v.receipt.hpLoss,19);
});
test('miss has no damage, repeated lethal target skips extra hit',()=>{
 const s=weapon().state;s.actors.foe.hp=1;
 const v=x.splitStrike(s,split(s,hit(s,'foe',null),hit(s)));
 A.ok(v.ok,v.code);A.equal(v.receipt.hpLoss,1);A.equal(finale(v.state).filter(e=>e.type==='attack.missed').length,1);
 A.equal(x.splitStrike(s,split(s,hit(s),hit(s))).receipt.hits.length,1);
});
test('bad second roll rolls back first, no quadruple or unsplit attack',()=>{
 const s=weapon().state,before=structuredClone(s);
 bad(x.splitStrike,s,split(s,hit(s),hit(s,'second',[9,1,1,1])));
 bad(x.splitStrike,s,split(s,hit(s),hit(s),hit(s),hit(s)));bad(x.strike,s,ctl(s,hit(s)));
 A.deepEqual(s,before);
});
test('loadout and rank checked, no rune injection',()=>{
 for(const h of [{runeSlots:0},{runeEquipped:false},{splitRank:6}])A.equal(weapon(2,'sword',h).ok,false);
 const s=cast('010');bad(x.splitStrike,s,split(s,hit(s),hit(s)));
});
test('JSON replay cannot repeat damage or change target',()=>{
 const s=weapon().state,r=split(s,hit(s),hit(s,'second')),v=x.splitStrike(s,r);
 const next=JSON.parse(JSON.stringify(v.state));A.equal(x.splitStrike(next,r).replayed,true);
 bad(x.splitStrike,next,split(s,hit(s),hit(s)));
});
test('eleven form-specific impact profiles, distinct split phases',()=>{
 const motifs=new Set();
 for(const form of Object.keys(x.weapons)){
  const s=weapon(5,form).state,v=x.splitStrike(s,split(s,hit(s),hit(s,'second')));
  A.ok(v.ok,v.code);
  for(const ev of v.events.filter(t=>t.type==='visual'&&t.phase==='impact')){
   const p=bridge.project({...ev,visible:true},{isVisible:()=>true});A.ok(p.effectId.includes(form));motifs.add(p.motif);
  }
 }
 A.equal(motifs.size,22);
});
console.log(n+' wave B test groups passed');
