'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {stamp}=require('../tools/stamp-release.cjs');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vc-release-'));
try{
 const sha='a'.repeat(40),next='b'.repeat(40);
 const write=(n,s)=>fs.writeFileSync(path.join(dir,n),s);
 const read=n=>fs.readFileSync(path.join(dir,n),'utf8');
 write('index.html',"<script>window.VC_BUILD='old';</script>");
 write('sw.js',"const V='vc-old';caches.open('vc-media');");
 write('version.json',JSON.stringify({build:'old',other:1}));
 stamp(dir,sha);
 assert(read('index.html').includes(sha));
 assert(read('sw.js').includes("const V='vc-"+sha+"'"));
 assert(read('sw.js').includes('caches.open(V)'));
 assert.deepEqual(JSON.parse(read('version.json')),{build:sha,other:1});
 const first=['index.html','sw.js','version.json'].map(read);
 stamp(dir,sha);assert.deepEqual(['index.html','sw.js','version.json'].map(read),first);
 stamp(dir,next);assert.equal(JSON.parse(read('version.json')).build,next);
 assert(!read('sw.js').includes(sha));
 assert.throws(()=>stamp(dir,'invalid'));
 write('index.html','missing marker');
 const before=read('sw.js');assert.throws(()=>stamp(dir,sha));assert.equal(read('sw.js'),before);
 console.log('PASS release stamping: synchronization, media cache, idempotency, invalid input');
}finally{fs.rmSync(dir,{recursive:true,force:true})}
