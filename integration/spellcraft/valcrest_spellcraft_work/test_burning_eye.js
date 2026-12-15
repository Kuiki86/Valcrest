'use strict';
const A=require('node:assert/strict'),c=require('./cast_engine'),j=require('./combat_chronicle'),e=require('./effect_engine'),x=require('./controlled_constructs');let n=0;function test(name,fn){fn();n++;console.log('PASS '+name);}
const actor=(a,b)=>({hp:20,maxHp:20,mana:40,actions:10,position:{x:a,y:b},progress:{coreMastery:{'006':5,'008':5,'010':5,kraftstoss:5,kraftzug:5,jaegermal:5}},learnedFusions:[],harmony:50});
function state(){return j.start({mode:'combat',revision:0,arena:{width:10,height:10,blocked:[],protected:[],nullzone:[]},actors:{hero:actor(1,1),foe:actor(6,5)},effects:{},receipts:{},outbox:[]},'construct-test');}
function req(s,spellId,rank=5,more={}){return {id:'c'+s.revision,expectedRevision:s.revision,actorId:'hero',spellId,rank,units:[{position:{x:2,y:2},...(spellId==='010'?{form:'sword'}:{})}],hostCheck:{authorized:true,placementAllowed:true,distanceMeters:[5]},...more};}
function good(fn,s,r){const v=fn(s,r);A.ok(v.ok,v.code);return v.state;}
function bad(fn,s,r){const v=fn(s,r);A.equal(v.ok,false);A.equal(v.state,s);}
function cast(spellId,rank=5,more={}){let s=state();return good(c.cast,s,req(s,spellId,rank,more));}
function ctl(s,more={}){return {id:'ctl'+s.revision,expectedRevision:s.revision,actorId:'hero',effectId:'construct-c0',unitId:'construct-c0.1',hostCheck:{authorized:true,pathClear:true,distanceMeters:[10]},...more};}
const b=require('./burning_eye'),sc=require('./spellcraft'),key=b.SPELL;
const point=(x,y)=>({x,y,z:0}),p=point(4,2);
function ready(){
 const s=state(),a=s.actors.hero;
 a.progress.coreMastery.heiligeslicht=5;a.progress.fusionMastery={[key]:4};a.learnedFusions=[key];
 s.actors.foe.position=p;
 return s;
}
function eye(rank=4){const s=ready();return good(c.cast,s,req(s,key,rank));}
function focus(s,action='beam',extra={}){
 return ctl(s,{action,position:p,targetId:action==='beam'?'foe':action==='illuminate'?undefined:'item',
 hostCheck:{authorized:true,visible:true,lineOfSight:true,targetConfirmed:true,accessibleCells:[point(2,2),point(3,2),p],
 sealClear:true,damageConfirmed:true,damage:12,power:1,materialConfirmed:true,flammable:true,metal:true,
 thermalConfirmed:true,kind:'simple-lock',raw:9,resolvedDamage:6,...extra}});
}
function env(rank=1,objectId='torch'){
 const s=eye(rank);
 s.environmentArena={tiles:[p],objects:[{...p,objectId,instanceId:'item',state:'intact',hp:5}],zones:[]};return s;
}
const host={isPublic:()=>true,elements:{apply(a,q){
 if(q.element==='fire')a.objects[0].state='burning';
 else a.zones.push({...p,type:'light',duration:1});
 return {state:a,events:[{secret:'NOLEAK'}]};
}}};
function lock(rank=3){
 const s=eye(rank);s.arena.blocked.push(p);
 s.structures={item:{id:'item',position:p,maxPoints:10,points:10,material:'alloy',blocking:true,protected:false,quest:false,artifact:false,resonant:false,missingMatter:false}};
 return s;
}
test('all ranks canonical mana, concentration and exact action gates',()=>{
 for(let rank=1;rank<=4;rank++){
  const s=eye(rank);A.equal(s.actors.hero.mana,40-sc.quoteFusion(key,50,rank));
  A.equal(e.concentration(s,'hero').length,1);
  A.deepEqual(x.options(s,ctl(s)),['observe','illuminate','kindle','ignite','temper','beam'].slice(0,rank+2));
 }
});
test('requires learned fusion and both core ranks',()=>{
 for(const edit of [a=>a.learnedFusions=[],a=>a.progress.coreMastery['008']=4,a=>a.progress.coreMastery.heiligeslicht=4]){
  const s=ready();edit(s.actors.hero);bad(c.cast,s,req(s,key,4));
 }
});
test('base and lesser eye cannot cause damage',()=>{
 for(const s of [cast('008'),eye(3)])bad(b.focus,s,focus(s));
});
test('light and ignition use environment diff and omit host secrets',()=>{
 for(const k of ['illuminate','kindle','ignite']){
  const s=env(k==='ignite'?2:1,k==='ignite'?'crate':'torch'),r=focus(s,k),v=b.focus(s,r,host);
  A.ok(v.ok,v.code);A.equal(v.receipt.publicChanges,1);
  A.doesNotMatch(JSON.stringify(v.events),/NOLEAK/);A.equal(s.environmentArena.objects[0].state,'intact');
  A.ok(b.focus(v.state,r,{}).replayed);
 }
});
test('rank I cannot light crates or use unconfirmed fire',()=>{
 const s=env(1,'crate');bad(b.focus,s,focus(s,'ignite'));
 A.equal(b.focus(s,focus(s,'kindle'),host).ok,false);
 const t=env();bad(b.focus,t,focus(t,'kindle'));
});
test('structural damage and resistant lock gate',()=>{
 const s=lock();bad(b.focus,s,focus(s,'temper',{kind:'reinforced-lock'}));
 const t=good(b.focus,s,focus(s,'temper'));A.equal(t.structures.item.points,4);
 A.equal(t.chronicle.entries.find(x=>x.type==='structure.damaged').structuralDamage,6);
 const w=lock(4);A.equal(good(b.focus,w,focus(w,'temper',{kind:'reinforced-lock'})).structures.item.points,4);
});
test('sealed, protected or unknown material stays untouched',()=>{
 for(const edit of [s=>s.sealRunes={seal:{id:'seal',siteId:'map',rank:1,ownerId:'hero',objectId:'item',grants:[]}},
 s=>s.structures.item.quest=true,s=>s.structures.item.material='stone-ceramic']){
  const s=lock();edit(s);bad(b.focus,s,focus(s,'temper'));
 }
});
test('walls, corners, nullzones and inaccessible cells stop the beam',()=>{
 for(const k of ['blocked','protected','nullzone']){
  const s=eye();s.arena[k].push(point(3,2));bad(b.focus,s,focus(s));
 }
 const s=eye();bad(b.focus,s,focus(s,'beam',{accessibleCells:[p,point(2,2)]}));
 s.actors.foe.position=point(3,3);s.arena.blocked.push(point(3,2));
 bad(b.focus,s,{...focus(s,'beam',{accessibleCells:[point(2,2),point(3,2),point(2,3),point(3,3)]}),position:point(3,3)});
});
test('one action with replay and actual loss in narrator',()=>{
 const s=eye();s.actors.foe.hp=3;s.actors.foe.resistances={feuer:50};
 const q=focus(s),v=b.focus(s,q);A.ok(v.ok,v.code);A.equal(v.receipt.hpLoss,3);
 A.equal(v.state.actors.hero.actions,8);A.ok(b.focus(JSON.parse(JSON.stringify(v.state)),q).replayed);
 bad(x.move,v.state,ctl(v.state,{path:[point(2,3)]}));
 const closed=good(j.close,v.state,{combatId:'construct-test',expectedRevision:v.state.revision,outcome:'victory'});
 const rows=require('./narrator_adapter').finale({promptPacket:()=>({})},{},closed,{canSeeEvent:()=>true}).spellChronicle.chronicle;
 const loss=rows.find(x=>x.type==='damage.applied');A.equal(loss.overkill,3);A.equal(loss.hpLoss,3);
 A.ok(loss.seq>rows.find(x=>x.type==='attack.resolved').seq);
 A.ok(v.events.some(x=>x.type==='visual'&&x.phase==='travel'));
});
test('dispel cancels further focus',()=>{
 const s=eye(),v=good(e.transition,s,{id:'dispel',kind:'dispel',effectId:'construct-c0',succeeded:true,expectedRevision:s.revision});
 bad(b.focus,v,focus(v));
});
test('wrong or absent world effect cannot confirm eye focus',()=>{
 for(const action of ['kindle','illuminate']){
  const s=env(),q=focus(s,action);s.environmentArena.tiles.push(point(3,2));
  const v=b.focus(s,q,{isPublic:()=>true,elements:{apply(a){a.zones.push({...point(3,2),type:'light',duration:1});return {state:a,events:[]};}}});
  A.equal(v.ok,false);A.equal(v.code,'FOCUS_EFFECT_MISSING');A.equal(v.state,s);A.equal(v.events.length,0);
  const w=b.focus(s,q,host);A.ok(w.ok,w.code);
  const arena=JSON.parse(JSON.stringify(w.state)).environmentArena;
  A.equal(action==='kindle'?arena.objects[0].state:arena.zones[0].type,action==='kindle'?'burning':'light');
 }
});
console.log(n+' burning eye groups passed');
