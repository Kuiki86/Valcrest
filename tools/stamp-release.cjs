'use strict';
// Stamp a staging directory, never the tracked source checkout.
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const assert=require('node:assert/strict');
// Content hashes of all images and music, so the service worker keeps unchanged files across releases.
function mediaHashes(dir){
  const out={};
  const walk=rel=>{const full=path.join(dir,rel);if(!fs.existsSync(full))return;
    for(const e of fs.readdirSync(full,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:1)){const r=rel+'/'+e.name;
      if(e.isDirectory())walk(r);else if(/\.(webp|png|jpe?g|svg|mp3|ogg|m4a)$/i.test(e.name))out[r]=crypto.createHash('sha1').update(fs.readFileSync(path.join(dir,r))).digest('hex').slice(0,10)}};
  for(const top of ['img','assets','audio'])walk(top);
  return out;
}
function stamp(dir,sha){
  assert(/^[a-f0-9]{40}$/.test(sha),'Expected full Git commit SHA');
  const read=n=>fs.readFileSync(path.join(dir,n),'utf8');
  const replace=(s,re,value)=>{assert.equal([...s.matchAll(new RegExp(re.source,'g'))].length,1,'Expected exactly one '+re);return s.replace(re,()=>value)};
  const html=replace(read('index.html'),/window\.VC_BUILD='[^']+'/,"window.VC_BUILD='"+sha+"'");
  // Cache-bust the app and data scripts of this release (GitHub Pages caches for minutes; the update reload must never mix releases).
  const stamped=html.replace(/<script src="(data\/[^"?]+\.js)(?:\?v=[^"]*)?" data-vc-release-source><\/script>/g,(_,src)=>'<script src="'+src+'?v='+sha.slice(0,12)+'" data-vc-release-source></script>');
  const sw=replace(read('sw.js'),/const V='[^']+'/,"const V='vc-"+sha+"'");
  const version=JSON.parse(read('version.json'));version.build=sha;
  const media=fs.existsSync(path.join(dir,'data/media.json'))?[['data/media.json',JSON.stringify(mediaHashes(dir))+'\n']]:[];
  for(const [name,value] of [...media,['index.html',stamped],['sw.js',sw],['version.json',JSON.stringify(version)+'\n']])fs.writeFileSync(path.join(dir,name),value);
}
if(require.main===module){
  assert(process.argv.length===4,'Usage: node tools/stamp-release.cjs STAGING_DIR COMMIT_SHA');
  stamp(process.argv[2],process.argv[3]);
}
module.exports={stamp};
