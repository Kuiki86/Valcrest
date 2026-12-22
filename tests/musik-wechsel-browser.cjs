'use strict';
// Author 22.12.2026: scene music (e.g. seduction) must replace the standard ambient music,
// not play on top of it. Normal browsers crossfade; where the media volume cannot be set
// (iPhone/iPad Safari, simulated here) the previous track stops at once.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
  // Phone-like loading: play() resolves 1.5 s late, so the scene changes while the ambient
  // track is still starting (the case that left both tracks playing).
  await page.evaluate(()=>{const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){const late=()=>new Promise(r=>setTimeout(r,1500));return play.call(this).then(v=>late().then(()=>v),e=>late().then(()=>{throw e}))}});
  const playing=()=>page.evaluate(()=>Object.values(SND.trks||{}).filter(a=>!a.paused).map(a=>a.dataset.k));
  const start=origin=>page.evaluate(o=>{
   tutOpen=()=>{};dm=()=>{};
   for(const a of Object.values(SND.trks||{})){a.pause()}SND.trk=null;SND.ambLoc=undefined;
   newGame({name:'M',gender:'w',origin:o,mature:true,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();
   S.settings=S.settings||{};S.settings.snd=true;S.settings.amb=true;U.screen='game';render();
  },origin);
  const seduce=()=>page.evaluate(()=>{S.log.push({who:'fsk',text:'…'});render()});
  const quiet=()=>page.evaluate(()=>{S.log.push({who:'dm',text:'a'},{who:'dm',text:'b'},{who:'dm',text:'c'},{who:'dm',text:'d'});render()});

  // 1. Normal browser: crossfade, then only the scene track.
  await start('gosse');
  await page.waitForFunction(()=>Object.values(SND.trks||{}).some(a=>a.dataset.k==='gosse'&&!a.paused),undefined,{timeout:10000});
  await seduce();
  await page.waitForFunction(()=>SND.ambLoc==='trk:verfGosse');
  await page.waitForFunction(()=>Object.values(SND.trks).filter(a=>!a.paused).map(a=>a.dataset.k).join()==='verfGosse',undefined,{timeout:8000});
  await quiet();
  await page.waitForFunction(()=>Object.values(SND.trks).filter(a=>!a.paused).map(a=>a.dataset.k).join()==='gosse',undefined,{timeout:8000});

  // 2. Volume not settable (iOS): no overlap at all.
  await page.evaluate(()=>{VOLCTL=false});
  await start('knappe');
  await page.waitForFunction(()=>Object.values(SND.trks||{}).some(a=>a.dataset.k==='knappe'&&!a.paused),undefined,{timeout:10000});
  await seduce();
  await page.waitForFunction(()=>SND.ambLoc==='trk:verfKnappe');
  const right=await playing();
  assert(!right.includes('knappe'),'ambient stops at once when the volume cannot fade: '+JSON.stringify(right));
  await page.waitForFunction(()=>Object.values(SND.trks).some(a=>a.dataset.k==='verfKnappe'&&!a.paused),undefined,{timeout:8000});
  await quiet();
  await page.waitForFunction(()=>SND.ambLoc==='trk:knappe');
  assert(!(await playing()).includes('verfKnappe'),'scene track stops at once on the way back');
  assert.deepEqual(errors,[]);
  console.log('Musikwechsel: Szenenmusik ersetzt die Ambient-Musik (Überblendung bzw. sofort ohne Lautstärkesteuerung)');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
