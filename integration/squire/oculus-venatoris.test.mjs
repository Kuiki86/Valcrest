import assert from 'node:assert/strict';
import {createRound,select,tick,remaining,motifs,sprite,assets,TIME_MS,sceneAssets,sceneLayers,sceneArt} from './oculus-venatoris.mjs';
let cases=0;const layouts=new Set();
for(let seed=0;seed<1024;seed++){
 const r=createRound(seed,'free',100),same=createRound(seed,'free',100);
 assert.deepEqual(r,same);layouts.add(JSON.stringify(r.objects));
 assert.equal(r.targets.length,4);assert.equal(new Set(r.targets).size,4);
 assert.equal(r.targets.filter(t=>motifs[t].kind==='animal').length,2);
 assert.equal(r.targets.filter(t=>motifs[t].kind==='plant').length,2);
 assert.equal(r.objects.length,16);assert.equal(new Set(r.objects.map(o=>o.id)).size,16);
 for(const t of r.targets)assert.equal(r.objects.filter(o=>o.type===t).length,1);
 for(const a of r.objects){
  assert.ok(a.x-54>=0&&a.x+54<=720&&a.y-48>=0&&a.y+48<=480);
  assert.ok(sprite(a.type).startsWith('<svg')||sprite(a.type).startsWith('<img'));
  for(const b of r.objects)if(a!==b)assert.ok(Math.abs(a.x-b.x)>=108||Math.abs(a.y-b.y)>=96,'overlap: '+seed);
 }
 const miss=r.objects.find(o=>!r.targets.includes(o.type));
 assert.equal(select(r,miss.id,100),false);assert.equal(r.misses,1);
 assert.equal(select(r,'bogus',100),false);assert.equal(r.misses,1);
 for(const target of r.targets){
  const id=r.objects.find(o=>o.type===target).id;
  assert.equal(select(r,id,100),true);assert.equal(select(r,id,100),false);
 }
 assert.equal(r.status,'passed');assert.equal(r.found.length,4);assert.equal(remaining(r,1e9),null);assert.equal(tick(r,1e9),'passed');
 const t=createRound(seed,'timed',1000);assert.equal(remaining(t,1000),TIME_MS/1000);
 assert.equal(tick(t,1000+TIME_MS-1),'active');assert.equal(tick(t,1000+TIME_MS),'expired');
 assert.equal(select(t,t.objects.find(o=>t.targets.includes(o.type)).id,1000+TIME_MS),false);
 assert.deepEqual(t.found,[]);assert.equal(remaining(t,1000+TIME_MS),0);
 cases++;
}
assert.equal(layouts.size,cases);
assert.deepEqual(Object.keys(assets).sort(),['bush','mushroom','rock']);
assert.deepEqual(Object.keys(sceneAssets).sort(),['birch','deadwood','oak','spruce']);
assert.equal(new Set(Object.values(sceneAssets)).size,4);
assert.equal(sceneLayers.length,4);
assert.equal(new Set(sceneLayers.map(l=>l.id)).size,4);
for(const l of sceneLayers){
 assert.ok(Object.hasOwn(sceneAssets,l.id));
 assert.ok(l.x>=0&&l.x<100&&l.y>=-20&&l.y+l.h<=40&&l.w>0&&l.h>0);
 assert.ok(sceneArt().includes('src="'+sceneAssets[l.id]+'"'));
}
assert.equal((sceneArt().match(/data-oculus-scenery=/g)||[]).length,4);
assert.doesNotMatch(sceneArt(),/<button|data-a=|data-v=|tabindex=/);
assert.throws(()=>createRound(1,'paid',0),TypeError);
assert.throws(()=>sprite('unregistered'));
console.log('PASS Oculus: '+cases+' deterministic, bounded, non-overlapping scenes; valid/invalid hits, completion and expiration');
