'use strict';
const A=require('node:assert/strict'),c=require('./cast_engine'),j=require('./combat_chronicle'),ef=require('./effect_engine'),sc=require('./spellcraft'),o=require('./optical_cast'),g=require('./gravity_engine'),env=require('./environmental_engine');let n=0;
function test(name,fn){fn();n++;console.log('PASS '+name)}
const p=(x,y)=>({x,y,z:0});
const actor=(x,y)=>({hp:40,maxHp:40,mana:20,actions:3,position:p(x,y),learnedFusions:[o.SPELL,g.SPELL],progress:{coreMastery:{heiligeslicht:5,umlenkfeld:5,schwerefeld:5},fusionMastery:{[o.SPELL]:4,[g.SPELL]:4},characterLevel:20},harmony:50});
const state=()=>j.start({mode:'combat',revision:0,arena:{width:8,height:8,blocked:[],protected:[],nullzone:[]},actors:{hero:actor(0,0),foe:actor(2,2)},effects:{},receipts:{},outbox:[]},'battle');
const tiles=()=>Array.from({length:64},(_,i)=>p(i%8,Math.floor(i/8)));
const source={id:'lamp',position:p(1,1),direction:{x:1,y:0},energy:100};
const nodes=[{id:'mirror',position:p(3,1),magical:true,kind:'reflect',normal:{x:-1,y:0},transmission:1}];
const oh={authorized:true,sourceConfirmed:true,nodesConfirmed:true,accessibleCells:tiles()};
const optical=(s,extra={})=>({id:'opt1',expectedRevision:s.revision,actorId:'hero',spellId:o.SPELL,rank:1,source,nodes,hostCheck:oh,...extra});
const gravity=(s,extra={})=>({id:'grav1',expectedRevision:s.revision,actorId:'hero',spellId:g.SPELL,rank:3,origin:p(1,1),direction:'east',hostCheck:{authorized:true,lineOfSight:true},...extra});
function good(s,r){const b=structuredClone(s),x=c.cast(s,r);A.ok(x.ok,x.code);A.deepEqual(s,b);return x;}
function bad(s,r,code){const x=c.cast(s,r);A.equal(x.ok,false);A.equal(x.code,code);A.equal(x.state,s);}
test('optical cast uses canonical cost across all ranks and harmony',()=>{for(const h of [0,25,50,75,90,100])for(let rank=1;rank<=4;rank++){const s=state();s.actors.hero.harmony=h;const x=good(s,optical(s,{rank}));A.equal(x.receipt.manaSpent,sc.quoteFusion(o.SPELL,h,rank));A.equal(x.state.actors.hero.mana,20-x.receipt.manaSpent);A.equal(x.state.actors.hero.actions,2);}});
test('optical cast atomic and chronicle recorded',()=>{const s=state(),x=good(s,optical(s));A.equal(x.state.chronicle.entries[0].spellId,o.SPELL);A.equal(ef.concentration(x.state,'hero')[0].kind,'opticalField');A.equal(x.state.actors.foe.hp,40);});
test('optical cast replay no duplicate mana',()=>{const s=state(),r=optical(s),x=good(s,r),y=c.cast(x.state,r);A.ok(y.replayed);A.equal(y.state,x.state);});
test('optical source and nodes must be confirmed',()=>{const s=state();bad(s,optical(s,{hostCheck:{...oh,sourceConfirmed:false}}),'OPTICAL_HOST_CHECK_REQUIRED');});
test('same source cannot have two arrangements',()=>{const s=good(state(),optical(state())).state;bad(s,optical(s,{id:'opt2',actorId:'foe'}),'OPTICAL_HOST_CHECK_REQUIRED');});
test('optical cast blocks unlearned fusion',()=>{const s=state();s.actors.hero.learnedFusions=[];bad(s,optical(s),'NOT_LEARNED_OR_MASTERED');});
test('optical frame current source and viewer filter',()=>{const s=good(state(),optical(state())).state;const r=o.frame(s,'opt1',{source,hostCheck:oh,isVisible:q=>q.x===2});A.deepEqual(r.cells,[p(2,1)]);A.throws(()=>o.frame(s,'opt1',{source:{...source,id:'other'},hostCheck:oh,isVisible:()=>true}),/OPTICAL_HOST_CHECK_REQUIRED/);});
test('optical nullzone suppresses node not natural beam',()=>{const s=good(state(),optical(state())).state;s.arena.nullzone=[p(3,1)];A.equal(ef.list(s).find(e=>e.kind==='opticalField').activeCells.length,0);A.ok(o.frame(s,'opt1',{source,hostCheck:oh,isVisible:()=>true}).cells.some(q=>q.x===4));});
test('optical expiration and finale cleanup',()=>{let s=good(state(),optical(state())).state;for(let i=0;i<2;i++){const x=c.advanceRound(s,{id:'t'+i,expectedRevision:s.revision});A.ok(x.ok,x.code);s=x.state;}A.equal(Object.keys(s.opticalFields).length,0);s=good(state(),optical(state())).state;const x=j.close(s,{combatId:'battle',outcome:'victory',expectedRevision:s.revision});A.ok(x.ok,x.code);A.equal(Object.keys(x.state.opticalFields).length,0);});
test('optical concentration loss removes arrangement',()=>{const s=good(state(),optical(state())).state;ef.breakConcentration(s,'hero','damage',()=>{});A.equal(Object.keys(s.opticalFields).length,0);});
test('gravity cast uses canonical cost and registered field',()=>{const s=state(),x=good(s,gravity(s));A.equal(x.receipt.manaSpent,sc.quoteFusion(g.SPELL,50,3));A.equal(ef.concentration(x.state,'hero')[0].cells.length,9);});
test('gravity no vertical cast on flat arena',()=>{const s=state();bad(s,gravity(s,{direction:'up'}),'INVALID_GRAVITY_FIELD');});
test('gravity LOS and protected cells checked',()=>{const s=state();bad(s,gravity(s,{hostCheck:{authorized:true,lineOfSight:false}}),'INVALID_GRAVITY_ANCHOR');s.arena.protected=[p(3,3)];bad(s,gravity(s),'INVALID_GRAVITY_ANCHOR');});
test('gravity uses committed field not caller substitute',()=>{const s=good(state(),gravity(state())).state;const x=g.resolve(s,{id:'move',expectedRevision:s.revision,targetId:'foe',fields:[],hostCheck:{authorized:true,resisted:false,immune:false,protected:false,singleCell:true}});A.ok(x.ok,x.code);A.equal(x.state.actors.foe.position.x,4);});
test('gravity concentration prevents optical cast',()=>{const s=good(state(),gravity(state())).state;bad(s,optical(s),'CONCENTRATION_OCCUPIED');});
test('gravity duration and no legacy field after removal',()=>{let s=good(state(),gravity(state())).state;for(let i=0;i<4;i++){const x=c.advanceRound(s,{id:'g'+i,expectedRevision:s.revision});A.ok(x.ok,x.code);s=x.state;}A.deepEqual(s.gravityFields,{});});
// Mock host contract, NOT a test of the actual Combat 2.0 algorithms.
const arena=()=>({tiles:tiles(),objects:[{instanceId:'env:2,2',objectId:'crate',x:2,y:2,hp:8,state:'intact'}],zones:[],round:1,weather:{exposed:true,weather:'sturm'}});
const host={elements:{apply(a,q){a.objects[0].state='burning';a.zones.push({x:q.x,y:q.y,type:'fire',duration:3});return {state:a,events:[{type:'ignite'}]};},tick(a){a.zones=a.zones.map(z=>({...z,duration:z.duration-1})).filter(z=>z.duration>0);return {state:a,events:[]};}},weather:{drift(a){return a;}},lighting:{calculate(){return {'2,2':{level:1},'3,3':{level:0}};}}};
const request={element:'feuer',position:p(2,2),power:1,hostConfirmed:true};
test('environment dispatch delegates and leaves input unchanged',()=>{const s=state(),a=arena(),b=structuredClone(a),r=env.plan(s,a,request,host);A.deepEqual(a,b);A.equal(r.changes.length,2);A.equal(r.arena.objects[0].state,'burning');A.equal(r.hostEvents[0].type,'ignite');});
test('environment rejects missing host confirmation or module',()=>{A.throws(()=>env.plan(state(),arena(),{...request,hostConfirmed:false},host),/ENVIRONMENT_HOST_REQUIRED/);A.throws(()=>env.plan(state(),arena(),request,{}),/ENVIRONMENT_HOST_REQUIRED/);});
test('environment rejects protected and nullzone targets',()=>{const s=state();s.arena.protected=[p(2,2)];A.throws(()=>env.plan(s,arena(),request,host),/INVALID_ENVIRONMENT_TARGET/);s.arena.protected=[];s.arena.nullzone=[p(2,2)];A.throws(()=>env.plan(s,arena(),request,host),/INVALID_ENVIRONMENT_TARGET/);});
test('environment propagation fails closed on protected cell',()=>{const s=state();s.arena.protected=[p(3,3)];const h={elements:{apply(a){a.zones.push({x:3,y:3,type:'fire',duration:1});return {state:a,events:[]};}}};A.throws(()=>env.plan(s,arena(),request,h),/PROTECTED_ENVIRONMENT_CHANGE/);});
test('environment object identity cannot change',()=>{const h={elements:{apply(a){a.objects[0].objectId='barrel';return {state:a,events:[]};}}};A.throws(()=>env.plan(state(),arena(),request,h),/ENVIRONMENT_IDENTITY_CHANGED/);});
test('environment round once with persisted marker',()=>{const a=env.plan(state(),arena(),request,host).arena,r=env.round(state(),a,host);A.equal(r.arena.zones[0].duration,2);const again=env.round(state(),r.arena,host);A.ok(again.replayed);A.equal(again.arena.zones[0].duration,2);});
test('environment hidden changes not public',()=>{const a=arena();a.objects[0].hidden=true;const r=env.plan(state(),a,request,host);A.equal(env.visibleChanges(r.changes,()=>true).length,1);A.deepEqual(env.visibleChanges(r.changes,()=>false),[]);});
test('environment light only visible cells',()=>{A.deepEqual(env.lighting(arena(),host,{isVisible:p=>p.x===2}),{'2,2':{level:1}});});
test('environment rejects invalid wind direction',()=>{A.throws(()=>env.plan(state(),arena(),{...request,element:'wind',dx:1,dy:1},host),/INVALID_WIND_DIRECTION/);});
console.log(`${n} environment/cost-unblock tests passed`);
