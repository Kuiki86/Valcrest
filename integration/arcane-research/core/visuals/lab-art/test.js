'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const manifest = require('./manifest.json');
const need = require('../../qualification/ASSETBEDARF.json');
const assets = Object.entries(manifest.assets);
assert.equal(assets.length, 45);
assert.equal(new Set(assets.map(([, a]) => a.file)).size, assets.length);
assert.equal(new Set(assets.map(([, a]) => a.sourceSha256+':'+a.sourceBox.join(','))).size, assets.length);
const counts = {background:8, bench:4, 'ui-part':16, reserve:17};
const dims = {background:[1440,810],bench:[768,512],'ui-part':[256,256],reserve:[320,256]};
for(const [kind,count] of Object.entries(counts)) assert.equal(assets.filter(([,a])=>a.kind===kind).length,count);
for(const [id,a] of assets){
 assert.equal(a.file,id+'.webp');
 assert.deepEqual([a.width,a.height],dims[a.kind]);
 assert.match(a.sourceSha256,/^[a-f0-9]{64}$/);
 assert.equal(a.sourceBox.length,4);
 const buf=fs.readFileSync(path.join(__dirname,a.file));
 assert.equal(buf.toString('ascii',0,4),'RIFF');
 assert.equal(buf.toString('ascii',8,12),'WEBP');
 assert.equal(crypto.createHash('sha256').update(buf).digest('hex'),a.sha256);
 if(a.kind==='background') assert(need.items.some(x=>x.id===id&&x.status==='audited-background'));
}
assert.equal(Object.keys(manifest.sharedKits).length,12);
assert.equal(Object.values(manifest.sharedKits).filter(k=>k.parts.length).length,8);
const parts=Object.values(manifest.sharedKits).flatMap(k=>k.parts);
assert.equal(parts.length,20);assert.equal(new Set(parts).size,20);
for(const [id,k] of Object.entries(manifest.sharedKits)){
 assert(k.parts.every(p=>manifest.assets[p]&&manifest.assets[p].kind!=='reserve'));
 const n=need.items.find(x=>x.id===id);assert(n);
 if(k.parts.length)assert.equal(n.status,k.status);else assert.equal(k.status,'missing');
}
assert.equal(need.items.filter(x=>x.kind==='lab-instrument-kit').length,123);
assert.equal(manifest.unassignedLessonKits,123);
const preview=fs.readFileSync(path.join(__dirname,'preview.html'),'utf8');
for(const [,a] of assets) assert(preview.includes('src="'+a.file+'"'));
console.log(JSON.stringify({assets:assets.length,counts,sharedKitsWithArt:8,sharedKitsMissing:4,lessonKitsOpen:123}));
