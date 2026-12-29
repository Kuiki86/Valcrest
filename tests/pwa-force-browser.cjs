'use strict';
// The update gets through on an iPad (decision 211): a worker that does not answer, an installation that fails, a save that cannot be confirmed, no network, and the title screen that updates by itself.
const A=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),pw=require('playwright');
const sw=fs.readFileSync('sw.js','utf8'),pwa=fs.readFileSync('index.html','utf8').match(/<script>\/\*PWA\*\/[\s\S]*?<\/script>/)[0],B=['a'.repeat(40),'b'.repeat(40)];
A.equal(pwa.split('+45000').length,2);A.match(sw,/VC_BUILD_QUERY/);
(async()=>{for(const name of (process.env.VC_ENGINES||'chromium,webkit').split(',')){
 let rel=0,off=false,stumm=false,kaputt=false,wackel=0;const treffer=new Map();
 const server=http.createServer((q,r)=>{const p=new URL(q.url,'http://x').pathname;treffer.set(p,(treffer.get(p)||0)+1);if(off){q.socket.destroy();return}r.setHeader('Cache-Control','no-store');
  if(p==='/sw.js'){r.setHeader('Content-Type','application/javascript');let s=sw.replace(/const V='[^']+'/,"const V='vc-"+B[rel]+"'");if(stumm)s=s.replaceAll("'VC_BUILD_QUERY'","'NIE'");return r.end(s)}
  if(p==='/version.json'){r.setHeader('Content-Type','application/json');return r.end(JSON.stringify({build:B[rel]}))}
  if(p==='/data/media.json'){r.setHeader('Content-Type','application/json');return r.end('{}')}
  if(p==='/'||p==='/index.html'){r.setHeader('Content-Type','text/html; charset=utf-8');return r.end('<!doctype html><html><head><meta charset="utf-8"><title>Probe</title>'+pwa.replace(/window\.VC_BUILD='[^']+'/,"window.VC_BUILD='"+B[rel]+"'").replace('+45000','+2500')+'</head><body><script>window.sagt=[];window.toast=t=>sagt.push(t);if(sessionStorage.titel){window.U={};window.S=null}</script>release-'+rel+'</body></html>')}
  if(p==='/data/pz.js'){if(kaputt){r.statusCode=500;return r.end('x')}if(wackel>0){wackel--;r.statusCode=503;return r.end('x')}}
  r.setHeader('Content-Type','text/plain');r.end('ok')});
 await new Promise(f=>server.listen(0,'127.0.0.1',f));const O='http://127.0.0.1:'+server.address().port,b=await pw[name].launch({headless:true});
 const neu=async()=>{rel=0;off=stumm=kaputt=false;wackel=0;const c=await b.newContext({...(name==='webkit'?pw.devices['iPad (gen 7)']:{}),serviceWorkers:'allow'}),p=await c.newPage();await p.goto(O+'/index.html');await p.evaluate(async()=>{await navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'});await navigator.serviceWorker.ready;localStorage.setItem('valcrest-save','mein Stand');const c=await caches.open('vcm-1');await c.put('/img/bild.webp?h=1',new Response('bild'))});await p.waitForFunction(()=>!!navigator.serviceWorker.controller);return{c,p}};
 const lage=p=>p.evaluate(async()=>[window.VC_BUILD[0],localStorage.getItem('valcrest-save'),(await caches.keys()).includes('vcm-1')]);
 try{
  // a silent worker and an installation that never ends well: the button still brings the new version, the save stays
  for(const art of ['stumm','kaputt']){const {c,p}=await neu();rel=1;if(art==='stumm')stumm=true;else kaputt=true;await p.evaluate(()=>vcCheck());await p.locator('#vcUpd button').first().click();await p.waitForURL(/vc_reload=/,{timeout:20000});await p.waitForFunction(()=>document.body.innerText.includes('release-1'));A.deepEqual(await lage(p),['b','mein Stand',true],art);
   // now the page is new and only the worker is old: no banner that comes back again and again
   await p.waitForTimeout(400);await p.evaluate(()=>vcCheck());A.equal(await p.locator('#vcUpd').count(),0,art);await c.close()}
  // two hiccups in the wifi do not throw the installation away
  {const {c,p}=await neu();rel=1;wackel=2;await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});let da=false;for(let i=0;i<80&&!da;i++){await p.waitForTimeout(250);da=await p.evaluate(async k=>(await caches.keys()).filter(x=>/^vc-/.test(x)).join()===k,'vc-'+B[1])}A.equal(da,true);A.equal(wackel,0);await c.close()}
  // by force: worker and release cache are put away, save and pictures stay
  {const {c,p}=await neu();rel=1;kaputt=true;await p.evaluate(()=>{vcForce()});await p.waitForURL(/vc_reload=/,{timeout:20000});await p.waitForFunction(()=>document.body.innerText.includes('release-1'));A.deepEqual(await lage(p),['b','mein Stand',true]);A.deepEqual(await p.evaluate(async()=>[(await navigator.serviceWorker.getRegistrations()).length,(await caches.keys()).filter(k=>/^vc-/.test(k)).length]),[0,0]);await c.close()}
  // without network nothing is put away
  {const {c,p}=await neu();off=true;const vor=await p.evaluate(async()=>(await caches.keys()).sort());await p.evaluate(()=>vcForce());A.deepEqual(await p.evaluate(async()=>(await caches.keys()).sort()),vor);A.match(await p.evaluate(()=>sagt.at(-1)),/Keine Verbindung/);A.doesNotMatch(p.url(),/vc_reload/);off=false;await c.close()}
  // an unconfirmed save asks once more, a busy narrator never loses his answer
  {const {c,p}=await neu();rel=1;await p.evaluate(()=>{window.S={hero:{}};window.U={busy:true,slot:1};window.lkey=()=>'valcrest-save';window.save=()=>{};window.flush=async()=>{};window.saveT=0});await p.evaluate(()=>vcForce());A.match(await p.evaluate(()=>sagt.at(-1)),/Erzähler schreibt/);await p.evaluate(()=>{U.busy=false});await p.evaluate(()=>vcForce());A.match(await p.evaluate(()=>sagt.at(-1)),/Tippe noch einmal/);A.doesNotMatch(p.url(),/vc_reload/);await p.evaluate(()=>{vcForce()});await p.waitForURL(/vc_reload=/,{timeout:20000});A.equal(await p.evaluate(()=>localStorage.getItem('valcrest-save')),'mein Stand');await c.close()}
  // title screen, nothing touched: by itself, once; touched: only the banner
  for(const angefasst of [false,true]){const {c,p}=await neu();await p.evaluate(()=>{sessionStorage.titel=1});await p.reload();rel=1;if(angefasst)await p.mouse.click(5,5);await p.evaluate(()=>vcCheck());if(angefasst){await p.waitForTimeout(1500);A.equal(await p.locator('#vcUpd').count(),1);A.doesNotMatch(p.url(),/vc_reload/)}else{await p.waitForURL(/vc_reload=/,{timeout:20000});await p.waitForFunction(()=>document.body.innerText.includes('release-1'));A.equal(await p.evaluate(()=>window.VC_BUILD[0]),'b')}await c.close()}
  console.log('PASS Update kommt durch '+name);
 }finally{await b.close();await new Promise(f=>server.close(f))}}})().catch(e=>{console.error(e);process.exit(1)});
