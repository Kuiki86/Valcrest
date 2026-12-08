'use strict';
// The game code is split into data/app/0*.js. Checks that page, service worker and file system agree, that every
// file is valid on its own and that the start code comes last (all files run in one global scope, in order).
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {root,appFiles,html,END}=require('./helpers/game-source.cjs');
const files=appFiles();
const onDisk=fs.readdirSync(path.join(root,'data/app')).filter(f=>f.endsWith('.js')).map(f=>'data/app/'+f).sort();
assert.deepEqual(files,onDisk,'index.html loads every app file exactly once, in name order');
assert.ok(files.length>=2);
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
for(const f of files)assert.ok(sw.includes('"'+f+'"'),'service worker caches '+f);
assert.ok(!sw.includes('data/app/core.js'),'no stale core.js in the service worker');
const START='/* ============ Start ============ */';
files.forEach((f,i)=>{const s=fs.readFileSync(path.join(root,f),'utf8');
 assert.doesNotThrow(()=>new Function(s),f+' parses on its own');
 assert.equal(s.includes(START),i===files.length-1,f+(i===files.length-1?' holds':' must not hold')+' the start code');
 assert.ok(!/^\s*\{\s*$/m.test(s.split('\n')[0]),f+' is not wrapped in a block');});
const doc=html();assert.equal((doc.match(/<script data-vc-release-source>/g)||[]).length,1,'tests see one inlined game script');
assert.ok(doc.includes(END));
console.log(files.length+' app files consistent');
