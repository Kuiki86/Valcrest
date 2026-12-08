'use strict';
// Stamp a staging directory, never the tracked source checkout.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
function stamp(dir,sha){
  assert(/^[a-f0-9]{40}$/.test(sha),'Expected full Git commit SHA');
  const read=n=>fs.readFileSync(path.join(dir,n),'utf8');
  const replace=(s,re,value)=>{assert.equal([...s.matchAll(new RegExp(re.source,'g'))].length,1,'Expected exactly one '+re);return s.replace(re,()=>value)};
  const html=replace(read('index.html'),/window\.VC_BUILD='[^']+'/,"window.VC_BUILD='"+sha+"'");
  // Cache-bust the app and data scripts of this release (GitHub Pages caches for minutes; the update reload must never mix releases).
  const stamped=html.replace(/<script src="(data\/[^"?]+\.js)(?:\?v=[^"]*)?" data-vc-release-source><\/script>/g,(_,src)=>'<script src="'+src+'?v='+sha.slice(0,12)+'" data-vc-release-source></script>');
  let sw=replace(read('sw.js'),/const V='[^']+'/,"const V='vc-"+sha+"'");
  // Use the release cache for media too, so replacements at unchanged URLs are visible.
  sw=sw.replaceAll("caches.open('vc-media')","caches.open(V)");
  const version=JSON.parse(read('version.json'));version.build=sha;
  for(const [name,value] of [['index.html',stamped],['sw.js',sw],['version.json',JSON.stringify(version)+'\n']])fs.writeFileSync(path.join(dir,name),value);
}
if(require.main===module){
  assert(process.argv.length===4,'Usage: node tools/stamp-release.cjs STAGING_DIR COMMIT_SHA');
  stamp(process.argv[2],process.argv[3]);
}
module.exports={stamp};
