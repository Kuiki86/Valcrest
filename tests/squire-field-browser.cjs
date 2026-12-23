'use strict';
// The great field trial in the real game: real taps where they matter, the rest played through the real rules.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-field/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:1280,height:900}},'desktop'],['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
const entry='[data-a="lz"][data-v="disciplinae:open"]',tug=k=>'[data-tug="'+k+'"]';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const press=l=>profile.hasTouch?l.tap({timeout:15000}):l.click({timeout:15000}),state=(s,t=20000)=>p.locator('[data-tug-state="'+s+'"]').waitFor({timeout:t}),shot=n=>p.screenshot({path:out+label+'-'+n+'.png'});
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading)};
   await boot();await p.evaluate(async()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'Feld Test',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();save();await flush();window.__virtueTest={};window.__T=await import(new globalThis.URL('tests/helpers/feld-bot.mjs',document.baseURI).href)});
   await press(p.locator(entry).first());await press(p.locator('#mbox [data-v="disciplinae:section:wild"]'));
   await press(p.locator('#mbox [data-v="disciplinae:lesson:WILD-L10"]'));await press(p.locator('#mbox [data-v="disciplinae:spiel"]'));await state('menu');
   const hero=()=>p.evaluate(()=>({xp:H().xp+Array.from({length:H().level-1},(_,i)=>xpNeed(i+1)).reduce((a,b)=>a+b,0),ehre:S.lanze?.ehre??0,sk:permSk('Überleben'),done:trialPassed('feld')})),h0=await hero();
   const begin=async(n,mode)=>{await press(p.locator(tug(mode+'-feld'+n)));await state('active')},spiel=()=>p.evaluate(()=>{const g=__virtueTest.game;return {phase:g.phase,status:g.status,tag:g.tag}});
   // Every step goes through the visible buttons; only the short examinations are played by the rules.
   const kurz=async()=>{await p.locator('[data-jag-state="active"]').waitFor();await p.evaluate(()=>{__T.mini(__virtueTest.mini)});await press(p.locator('[data-jag="fertig"]'))};
   const reise=async bilder=>{for(let i=0;i<60;i++){const g=await spiel();if(g.status!=='active')break;
     if(g.phase==='tag'){const z=await p.evaluate(()=>__T.plan(__virtueTest.game));if(z){await press(p.locator(tug('ort-'+z[0])));const t=p.locator(tug('tat-'+z[1].replace(':','-')));await t.waitFor();if(bilder&&i<4)await shot('tag'+i);await press(t);if(/faehrte|sammeln|feuer|schiessen/.test(z[1])){if(bilder)await shot(z[1]);await kurz()}}else if(g.tag<3)await press(p.locator(tug('abend')));else{await press(p.locator(tug('ort-weg')));await press(p.locator(tug('tat-heim')));await kurz()}}
     else if(g.phase==='abend')await press(p.locator(tug('nacht-'+await p.evaluate(()=>__T.vorSchlaf(__virtueTest.game)))));else if(g.phase==='nacht'){if(bilder){await p.waitForTimeout(2600);await shot('nacht'+g.tag);A.equal(await p.locator('.fp-karte button:visible').count(),0,'no places at night')}await press(p.locator(tug('morgen')))}
     else{await press(p.locator(tug('antwort-'+await p.evaluate(()=>{const g=__virtueTest.game;return g.fragen[g.frage].wahr}))));await press(p.locator(tug('weiter')))}}
    return Promise.race([state('passed').then(()=>'passed'),state('failed').then(()=>'failed')])};
   await begin(1,'practice');{const k=await p.locator('.fp-karte button').evaluateAll(l=>l.map(b=>{const r=b.getBoundingClientRect();return Math.min(r.width,r.height)}));A.equal(k.length,10);A.ok(Math.min(...k)>=44,'places are easy to touch '+k)}await press(p.locator(tug('ort-wiese')));await press(p.locator(tug('tat-schiessen')));await press(p.locator('[data-jag="cancel"]'));await p.waitForFunction(()=>__virtueTest.game.licht===3&&!__virtueTest.game.getan.schiessen);await press(p.locator(tug('cancel')));await state('menu');A.deepEqual(await hero(),h0,'practice grants nothing');
   for(let n=1;n<=3;n++){let s;for(let t=0;t<4;t++){await begin(n,'exam');s=await reise(n===2&&!t);if(n===2&&!t){await p.waitForTimeout(2200);await shot('bericht')}if(s==='passed')break;await press(p.locator(tug('menu')))}A.equal(s,'passed','feld'+n);await press(p.locator(tug('menu')))}
   const h1=await hero();A.deepEqual(h1.done,[1,2,3]);A.equal(h1.xp-h0.xp,120);A.equal(h1.ehre-h0.ehre,3);A.equal(h1.sk-h0.sk,1);
   await press(p.locator(tug('back')));await p.locator('#mbox h3').filter({hasText:'Die große Feldprüfung'}).waitFor();
   await p.evaluate(async()=>{closeModal();save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await press(p.locator('[data-a="continue"]').first());await p.waitForFunction(()=>U.screen==='game');A.deepEqual(await hero(),h1,'after reload');
   A.deepEqual(errors,[]);console.log('PASS Feldprüfung',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
