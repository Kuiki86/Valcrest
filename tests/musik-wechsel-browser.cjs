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

  // 3. Endkampf: „Aufbruch“, ab dem letzten Abschnitt das Finale, nie die übliche Bossmusik.
  const lauf=k=>page.waitForFunction(k=>Object.values(SND.trks).filter(a=>!a.paused).map(a=>a.dataset.k).join()===k,k,{timeout:15000});
  await page.evaluate(()=>{H().level=12;H().hp=400;startCombat([{name:'Gefäß des Dreizehnten',tier:'boss',level:12,element:'leere'}]);render()});
  await lauf('aufbruch');
  await page.evaluate(()=>{const e=C().en.find(e=>e.boss==='gefaess');e.hp=Math.floor(e.max*.2);bossNeuZug(C(),e);render()});
  await lauf('finale');
  assert(!(await page.evaluate(()=>Object.keys(SND.trks))).some(k=>/^boss/.test(k)),'keine Bossmusik geladen');

  // 4. Menü: eigenes Thema, eigener Knopf, und wer im Spiel stumm schaltet, hört auch dort nichts.
  await page.evaluate(()=>{S.combat=null;S=null;U.screen='title';render()});
  await lauf('menue');
  await page.click('[data-a="menueMusik"]');await lauf('');
  assert.match(await page.textContent('[data-a="menueMusik"]'),/aus/);
  await page.reload();await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);await page.waitForTimeout(400);
  assert.equal(await page.evaluate(()=>SND.ambLoc),null,'aus bleibt aus');
  await page.click('[data-a="menueMusik"]');await lauf('menue');
  await page.evaluate(()=>{tutOpen=()=>{};dm=()=>{};newGame({name:'M',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();S.settings=S.settings||{};S.settings.amb=false;U.screen='game';render()});
  await lauf('');
  await page.evaluate(()=>{S=null;U.screen='title';render()});await page.waitForTimeout(400);
  assert.equal(await page.evaluate(()=>SND.ambLoc),null,'im Spiel stumm, im Menü stumm');

  // 5. Der Browser sperrt Ton bis zur ersten Berührung: danach läuft das Thema, auch wenn erst das Loslassen zählt.
  const p2=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});p2.on('pageerror',e=>errors.push(e.message));
  await p2.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
  await p2.addInitScript(()=>{const play=HTMLMediaElement.prototype.play;let frei=false;addEventListener('pointerup',()=>{frei=true},true);HTMLMediaElement.prototype.play=function(){return frei?play.call(this):Promise.reject(new DOMException('gesperrt','NotAllowedError'))}});
  await p2.goto('http://127.0.0.1:8765/index.html');await p2.evaluate(()=>localStorage.clear());await p2.reload();
  await p2.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&SND.trkWait===1);
  await p2.mouse.click(195,30);
  await p2.waitForFunction(()=>SND.trk&&!SND.trk.paused&&SND.trk.dataset.k==='menue'&&!SND.trkWait,undefined,{timeout:8000});
  assert.deepEqual(errors,[]);
  console.log('Musikwechsel: Szenenmusik ersetzt die Ambient-Musik (Überblendung bzw. sofort ohne Lautstärkesteuerung)');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
