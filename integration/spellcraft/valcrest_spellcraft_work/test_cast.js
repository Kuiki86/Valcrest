'use strict';
const assert=require('node:assert/strict'), c=require('./cast_engine'), sc=require('./spellcraft');
let count=0;function test(n,f){f();count++;console.log('PASS '+n)}
const B=c.BARRIER;
function fixture(){return {revision:0,mode:'combat',arena:{width:8,height:8,blocked:[],protected:[],nullzone:[]},actors:{hero:{mana:20,actions:1,position:{x:1,y:3},harmony:75,learnedFusions:[B],progress:{coreMastery:{arkanschild:5,runenwall:5},fusionMastery:{[B]:4}}},foe:{mana:0,actions:1,position:{x:6,y:3},harmony:0,learnedFusions:[],progress:{}}},effects:{},receipts:{},outbox:[]}}
function req(over={}){return {id:'cast-1',actorId:'hero',spellId:B,expectedRevision:0,rank:3,cells:[{x:3,y:2},{x:3,y:3},{x:3,y:4}],...over}}
function reject(s,r,code){const before=structuredClone(s),x=c.cast(s,r);assert.equal(x.ok,false);assert.equal(x.code,code);assert.deepEqual(x.events,[]);assert.deepEqual(s,before);assert.equal(x.state,s)}
function result(s=fixture(),r=req()){const x=c.cast(s,r);assert.equal(x.ok,true,x.code);return x}
test('atomic successful cast, mana and action exactly once',()=>{const s=fixture(),before=structuredClone(s),x=result(s);assert.deepEqual(s,before);assert.equal(x.state.revision,1);assert.equal(x.state.actors.hero.mana,20-sc.quoteFusion(B,75,3));assert.equal(x.state.actors.hero.actions,0);assert.equal(x.state.effects['cast-1'].stability,24);assert.equal(x.state.effects['cast-1'].remaining,4);assert.equal(x.state.outbox.length,4)});
test('all four approved mastery profiles',()=>{for(let rank=1;rank<=4;rank++){const x=result(fixture(),req({rank,cells:Array.from({length:rank},(_,i)=>({x:3,y:i+1}))}));const e=x.state.effects['cast-1'];assert.equal(e.stability,[12,18,24,30][rank-1]);assert.equal(e.remaining,rank+1);assert.equal(e.cells.length,rank)}});
test('retry idempotent including after serialize/reload',()=>{const x=result(),s=JSON.parse(JSON.stringify(x.state)),y=c.cast(s,req());assert.ok(y.ok&&y.replayed);assert.equal(y.state,s);assert.equal(y.events.length,0);assert.deepEqual(y.receipt,x.receipt)});
test('same ID different request rejected',()=>{const x=result();reject(x.state,req({rank:1,cells:[{x:3,y:2}]}),'REQUEST_ID_REUSED')});
test('stale revision rejected',()=>reject(fixture(),req({expectedRevision:1}),'STALE_REVISION'));
test('unknown actor',()=>reject(fixture(),req({actorId:'ghost'}),'UNKNOWN_ACTOR'));
test('audit alias cannot bypass canonical recipe',()=>reject(fixture(),req({spellId:'ALT-002'}),'EXECUTION_NOT_IMPLEMENTED'));
test('retired audit ID is never a cast alias',()=>reject(fixture(),req({spellId:'ALT-001'}),'UNKNOWN_SPELL'));
test('unknown/rejected spell',()=>reject(fixture(),req({spellId:'F-025'}),'UNKNOWN_SPELL'));
test('no pretend execution of registered spell',()=>reject(fixture(),req({spellId:'funke'}),'EXECUTION_NOT_IMPLEMENTED'));
test('no unapproved runes or client pricing',()=>{reject(fixture(),req({mana:0}),'UNSUPPORTED_REQUEST_FIELD');reject(fixture(),req({runes:['echo']}),'UNSUPPORTED_REQUEST_FIELD')});
test('mana insufficient',()=>{let s=fixture();s.actors.hero.mana=0;reject(s,req(),'INSUFFICIENT_MANA')});
test('actions insufficient',()=>{let s=fixture();s.actors.hero.actions=0;reject(s,req(),'INSUFFICIENT_ACTIONS')});
test('negative resources rejected',()=>{let s=fixture();s.actors.hero.mana=-1;reject(s,req(),'INVALID_ACTOR')});
test('not learned',()=>{let s=fixture();s.actors.hero.learnedFusions=[];reject(s,req(),'NOT_LEARNED')});
test('rank unearned',()=>{let s=fixture();s.actors.hero.progress.fusionMastery[B]=2;reject(s,req(),'FUSION_NOT_MASTERED')});
test('core mastery requirement',()=>{let s=fixture();s.actors.hero.progress.coreMastery.runenwall=2;reject(s,req(),'PREREQUISITES')});
test('nullzone source blocked',()=>{let s=fixture();s.arena.nullzone=[s.actors.hero.position];reject(s,req(),'NULLZONE')});
test('no second concentration',()=>{let x=result();x.state.actors.hero.actions=1;reject(x.state,req({id:'cast-2',expectedRevision:1}),'CONCENTRATION_OCCUPIED')});
test('out of range',()=>reject(fixture(),req({cells:[{x:7,y:1},{x:7,y:2},{x:7,y:3}]}),'TARGET_BLOCKED_OR_RANGE'));
test('occupied cell',()=>reject(fixture(),req({rank:1,cells:[{x:1,y:3}]}),'TARGET_BLOCKED_OR_RANGE'));
test('protected, blocked and suppressed target',()=>{for(const k of ['protected','blocked','nullzone']){let s=fixture();s.arena[k]=[{x:3,y:3}];reject(s,req(),'TARGET_BLOCKED_OR_RANGE')}});
test('segment count and duplicate geometry',()=>{reject(fixture(),req({cells:[]}),'INVALID_SEGMENTS');reject(fixture(),req({cells:[{x:3,y:2},{x:3,y:2},{x:3,y:3}]}),'DUPLICATE_SEGMENTS')});
test('disconnected and angled geometry rejected',()=>{reject(fixture(),req({cells:[{x:3,y:1},{x:3,y:2},{x:3,y:4}]}),'DISCONNECTED');reject(fixture(),req({cells:[{x:3,y:1},{x:3,y:2},{x:4,y:2}]}),'NOT_STRAIGHT')});
test('enclosure prevention on flat fixture',()=>{let s=fixture();s.actors.foe.position={x:3,y:3};s.arena.blocked=[{x:2,y:3},{x:3,y:2},{x:3,y:4}];reject(s,req({rank:1,cells:[{x:4,y:3}]}),'NO_ESCAPE')});
test('vertical and exploration not falsely supported',()=>{reject(fixture(),req({rank:1,cells:[{x:3,y:2,z:1}]}),'INVALID_SEGMENTS');let s=fixture();s.mode='exploration';reject(s,req(),'MODE_NOT_SUPPORTED')});
test('nullzone suppression and occupied reappearance',()=>{let s=result().state;assert.equal(c.activeBarriers(s).length,3);s.arena.nullzone=[{x:3,y:3}];assert.equal(c.activeBarriers(s).length,2);s.actors.foe.position={x:3,y:3};s.arena.nullzone=[];assert.equal(c.activeBarriers(s).length,2);assert.equal(s.effects['cast-1'].stability,24)});
test('effect duration ticks, expires once',()=>{let s=result().state;for(let i=0;i<4;i++){const x=c.advanceRound(s,{id:'r'+i,expectedRevision:s.revision});assert.ok(x.ok);s=x.state;assert.equal(x.events.length,i===3?1:0)}assert.equal(c.activeBarriers(s).length,0);assert.equal(c.advanceRound(s,{id:'r3',expectedRevision:0}).replayed,true)});
test('round tick stale or invalid',()=>{let s=result().state;assert.equal(c.advanceRound(s,{id:'r1',expectedRevision:0}).code,'STALE_REVISION');assert.equal(c.advanceRound(s,{id:'',expectedRevision:1}).code,'INVALID_TICK')});
test('tick namespace reserved',()=>reject(fixture(),req({id:'tick:1'}),'RESERVED_REQUEST_ID'));
test('confirmed visual phases and visible cells',()=>{const x=result(),v=c.projectVisual(x.events,{canSeeEvent:()=>true,isVisible:p=>p.y===3});assert.deepEqual(v.map(e=>e.phase),['cast','impact','persistent']);assert.deepEqual(v[1].cells,[{x:3,y:3,z:0}]);assert.ok(v.every(e=>e.effectId==='spellfx:'+B))});
test('no visibility policy or hidden event means no effects',()=>{const x=result();assert.deepEqual(c.projectVisual(x.events),[]);assert.deepEqual(c.projectVisual(x.events,{canSeeEvent:()=>false,isVisible:()=>true}),[])});
test('DM receives mechanics not render commands, default deny',()=>{const x=result();assert.deepEqual(c.dmEvents(x.events),[]);const e=c.dmEvents(x.events,{canSeeEvent:()=>true});assert.equal(e.length,1);assert.equal(e[0].type,'barrier.created');assert.equal(e[0].stability,24);assert.equal(e[0].manaSpent,x.receipt.manaSpent)});
test('event and receipt output copies cannot mutate state',()=>{const x=result();x.events[0].stability=999;x.receipt.manaSpent=999;assert.equal(x.state.outbox[0].stability,24);assert.notEqual(x.state.receipts['cast-1'].manaSpent,999)});
console.log(`RESULT ${count}/${count} cast tests passed`);
