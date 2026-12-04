/* Valcrest Service Worker – Build 8213885070. Startseite und Daten: zuerst Netz (Updates), sonst Speicher. Bilder/Musik: zuerst Speicher. */
const V='vc-8213885070',CORE=["./", "index.html", "manifest.webmanifest", "icon-192.png", "data/img_extra.json", "data/pz.js", "data/rc11-assets.js", "data/rc11-rules.js", "data/sq.js", "data/story/runtime_index.json", "data/story/scenes.json", "data/expansion/sections.json"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('vc-')&&k!==V&&k!=='vc-media').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname.endsWith('/version.json'))return;const media=/\/(img|audio)\//.test(u.pathname);
 if(media){e.respondWith(caches.open('vc-media').then(c=>c.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok&&r.status===200)c.put(e.request,r.clone());return r}))));return}
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const cl=r.clone();caches.open(V).then(c=>c.put(e.request,cl))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))))});
