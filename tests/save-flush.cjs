'use strict';
// flush() (data/app/02-speicher-dm.js), 22.12.2026: a caller that awaits flush() while
// another write is running must wait until its own changes are written. Before, such a
// call returned at once and the change landed later in the background. The scheduling
// part of the real game code runs here with a stand-in for the actual write.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'..','data','app','02-speicher-dm.js'),'utf8');
const a=src.indexOf('let flushRun=null;'),b=src.indexOf('async function flushNow(){');
assert(a>=0&&b>a,'flush scheduling section present');
const box={S:{},dirty:false,saving:false,writes:[],delay:ms=>new Promise(r=>setTimeout(r,ms))};vm.createContext(box);
vm.runInContext(src.slice(a,b)+`
async function flushNow(){saving=true;dirty=false;const v=S.v;try{await delay(20);writes.push(v)}finally{saving=false}}
this.api={flush,change:v=>{S.v=v;dirty=true},state:()=>({saving,dirty,writes})};`,box);
(async()=>{
 const {flush,change,state}=box.api;
 change(1);const first=flush();change(2);await flush();
 assert.deepEqual(Array.from(state().writes),[1,2],'a second caller waits until its own change is written');
 await first;
 change(3);flush();change(4);await new Promise(r=>setTimeout(r,80));
 assert.deepEqual(Array.from(state().writes),[1,2,3,4],'a change made during a write is written right after it');
 await flush();assert.equal(state().writes.length,4,'nothing pending: no extra write');
 change(5);await Promise.all([flush(),flush(),flush()]);
 assert.deepEqual(Array.from(state().writes),[1,2,3,4,5],'parallel callers share one write');
 assert.equal(state().saving,false);assert.equal(state().dirty,false);
 console.log('flush: wartende Aufrufer warten auf ihren eigenen Schreibvorgang');
})().catch(e=>{console.error(e);process.exit(1)});
