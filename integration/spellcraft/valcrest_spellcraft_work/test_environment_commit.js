'use strict';
const A=require('node:assert/strict'),j=require('./combat_chronicle'),c=require('./cast_engine'),ec=require('./environment_commit');let n=0;
function test(name,fn){fn();n++;console.log('PASS '+name)}
const p=(x,y)=>({x,y,z:0});
const state=()=>j.start({mode:'combat',revision:0,arena:{width:4,height:4,blocked:[],protected:[],nullzone:[]},actors:{},effects:{},receipts:{},outbox:[],environmentArena:{tiles:Array.from({length:16},(_,i)=>p(i%4,Math.floor(i/4))),objects:[{instanceId:'crate1',objectId:'crate',x:1,y:1,hp:8,state:'intact'}],zones:[],round:0}},'battle');
const host={isPublic:()=>true,elements:{apply(a,q){a.objects[0].state='burning';a.zones.push({x:q.x,y:q.y,type:'fire',duration:3});return {state:a,events:[{type:'secret',secret:'never publish'}]};},tick(a){a.zones=a.zones.map(z=>({...z,duration:z.duration-1})).filter(z=>z.duration>0);return {state:a,events:[]};}},weather:{drift(a){return a;}}};
const req=(s,extra={})=>({id:'apply',expectedRevision:s.revision,kind:'action',actionId:'spell-impact',action:{element:'feuer',position:p(1,1),power:1},hostConfirmed:true,...extra});
function good(s,r,h=host){const b=structuredClone(s),x=ec.commit(s,r,h);A.ok(x.ok,x.code);A.deepEqual(s,b);return x;}
function bad(s,r,code,h=host){const b=structuredClone(s),x=ec.commit(s,r,h);A.equal(x.ok,false);A.equal(x.code,code);A.equal(x.state,s);A.deepEqual(s,b);A.deepEqual(x.events,[]);}
const round=(s,id='round')=>({id,expectedRevision:s.revision,kind:'round',hostConfirmed:true});
test('environment and journal commit together',()=>{let s=state(),x=good(s,req(s));A.equal(x.state.revision,1);A.equal(x.state.environmentArena.objects[0].state,'burning');A.equal(x.state.chronicle.entries.length,2);A.equal(x.state.chronicle.entries[1].type,'environment.zoneChanged');A.ok(!JSON.stringify(x.events).includes('secret'));});
test('transport replay without calling host after save',()=>{let s=state(),r=req(s),x=good(s,r);let y=ec.commit(JSON.parse(JSON.stringify(x.state)),r,{});A.ok(y.replayed);A.deepEqual(y.events,[]);});
test('canonical impact replay with different transport ID blocked',()=>{let s=good(state(),req(state())).state;bad(s,req(s,{id:'another'}),'ENVIRONMENT_ACTION_USED');});
test('round tick persists marker and zone duration',()=>{let s=good(state(),req(state())).state;let x=good(s,round(s));A.equal(x.state.environmentArena.zones[0].duration,2);bad(x.state,round(x.state,'another'),'ENVIRONMENT_ROUND_USED');});
test('next combat round permits another tick',()=>{let s=good(state(),req(state())).state;s=good(s,round(s)).state;s=c.advanceRound(s,{id:'next',expectedRevision:s.revision}).state;A.equal(good(s,round(s,'r2')).state.environmentArena.zones[0].duration,1);});
test('hidden objects and cells not in journal or outbox',()=>{let s=state();s.environmentArena.objects[0].hidden=true;let x=good(s,req(s),{...host,isPublic:()=>false});A.deepEqual(x.events,[]);A.equal(x.state.chronicle.entries.length,0);A.equal(x.state.environmentArena.objects[0].state,'burning');});
test('moving out of hidden cell does not reveal prior object',()=>{let s=state();let x=good(s,req(s),{...host,isPublic:q=>q.x===2,elements:{apply(a){a.objects[0].x=2;return {state:a,events:[]};}}});A.deepEqual(x.events,[]);});
test('propagation onto protected cell rolls back entire commit',()=>{let s=state();s.arena.protected=[p(2,2)];bad(s,req(s),'PROTECTED_ENVIRONMENT_CHANGE',{...host,elements:{apply(a){a.objects[0].state='burning';a.zones.push({x:2,y:2,type:'fire',duration:1});return {state:a,events:[]};}}});});
test('invalid object identity rolls back',()=>{let s=state();bad(s,req(s),'ENVIRONMENT_IDENTITY_CHANGED',{...host,elements:{apply(a){a.objects[0].objectId='other';return {state:a,events:[]};}}});});
test('stale revision refuses to call host',()=>{let s=good(state(),req(state())).state;bad(s,req(s,{id:'stale',expectedRevision:0}),'STALE_REVISION',{});});
test('visibility filter required',()=>{let s=state();bad(s,req(s),'ENVIRONMENT_COMMIT_HOST_REQUIRED',{});});
test('duplicate persisted zone rejected',()=>{let s=state();s.environmentArena.zones=[{x:1,y:1,type:'fire',duration:2},{x:1,y:1,type:'fire',duration:1}];bad(s,req(s),'DUPLICATE_ENVIRONMENT_ZONE');});
console.log(`RESULT ${n}/${n} environment commit tests passed`);
