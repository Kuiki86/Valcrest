'use strict';
// R9.3.6: execute production transaction engine with deterministic state.
// Covers duplicate clicks and stale revisions within one in-memory game session.
// Cross-tab atomicity remains an explicitly separate release gate.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const host=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const from=host.indexOf('function tx(id,payload,fn,o)');
const to=host.indexOf('function migrate()',from);
assert.ok(from>=0&&to>from,'transaction implementation missing');
const src=host.slice(from,to);
const makeEngine=new Function('initial',`
 let S=structuredClone(initial),U={viewRev:0},messages=[],renders=0;
 const LEDMAX=64;
 const dig=o=>JSON.stringify(o);
 const persistInit=()=>S.persist;
 const ledFind=id=>S.persist.ledger.find(entry=>entry.id===id);
 const toast=x=>messages.push(x),render=()=>{renders++};
 ${src}
 return {tx,txUI,txPreview,txCommit,getState:()=>S,getMessages:()=>messages,getRenders:()=>renders,setViewRev:x=>U.viewRev=x};
`);
function state(){return {hero:{cu:200},inv:{items:[]},persist:{run_id:'r1',revision:0,ledger:[]}}}
let n=0;
function test(name,fn){fn();n++;console.log('PASS '+name)}
test('first commit increments revision once',()=>{
 const e=makeEngine(state());
 const r=e.txUI('buy',{uid:'a',price:50},()=>{e.getState().hero.cu-=50});
 assert.equal(r.status,'ok');assert.equal(e.getState().hero.cu,150);
 assert.equal(e.getState().persist.revision,1);assert.equal(e.getState().persist.ledger.length,1);
});
test('same rendered UI double click is idempotent',()=>{
 const e=makeEngine(state()),pay=()=>{e.getState().hero.cu-=50};
 assert.equal(e.txUI('buy',{uid:'a',price:50},pay).status,'ok');
 assert.equal(e.txUI('buy',{uid:'a',price:50},pay).status,'retry');
 assert.equal(e.getState().hero.cu,150);assert.equal(e.getState().persist.ledger.length,1);
});
test('old preview revision refuses commit',()=>{
 const e=makeEngine(state()),p=e.txPreview('buy',{uid:'a',price:50});
 e.tx('other',{kind:'other'},()=>{e.getState().hero.cu-=1});
 assert.equal(e.txCommit(p,()=>{e.getState().hero.cu-=50}).status,'stale');
 assert.equal(e.getState().hero.cu,199);
});
test('modified preview digest refuses commit',()=>{
 const e=makeEngine(state()),p=e.txPreview('buy',{uid:'a',price:50});
 p.payload.price=1;
 assert.equal(e.txCommit(p,()=>{e.getState().hero.cu-=1}).status,'conflict');
 assert.equal(e.getState().hero.cu,200);
});
test('exception rolls back entire in-memory transaction',()=>{
 const e=makeEngine(state()),r=e.tx('buy-1',{x:1},()=>{e.getState().hero.cu-=50;throw Error('interrupted')});
 assert.equal(r.status,'rollback');assert.equal(e.getState().hero.cu,200);
 assert.equal(e.getState().persist.revision,0);assert.equal(e.getState().persist.ledger.length,0);
});
test('same transaction id with different payload is rejected',()=>{
 const e=makeEngine(state());
 assert.equal(e.tx('fixed',{x:1},()=>{e.getState().hero.cu--}).status,'ok');
 assert.equal(e.tx('fixed',{x:2},()=>{e.getState().hero.cu--}).status,'conflict');
 assert.equal(e.getState().hero.cu,199);
});
test('transaction without state change has no ledger entry',()=>{
 const e=makeEngine(state());
 assert.equal(e.tx('noop',{},()=>{}).status,'noop');
 assert.equal(e.getState().persist.revision,0);assert.equal(e.getState().persist.ledger.length,0);
});
test('view revision remains stable during repeated event',()=>{
 const e=makeEngine(state()),pay=()=>{e.getState().hero.cu-=20};
 assert.equal(e.txUI('buy',{uid:'a'},pay).status,'ok');
 e.setViewRev(0);
 assert.equal(e.txUI('buy',{uid:'a'},pay).status,'retry');
 assert.equal(e.getState().hero.cu,180);
});
console.log(n+' transaction ledger assertions passed');
