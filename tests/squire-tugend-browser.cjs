'use strict';
// Lived virtue in the real game (decision 134): the DM names deeds, the game marks, asks, counts once and strengthens holy magic.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-tugend/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['chromium',{viewport:{width:320,height:640},hasTouch:true,isMobile:true},'schmal'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);await p.evaluate(()=>{tutOpen=()=>{};recapOpen=()=>{}})},shot=n=>p.screenshot({path:out+label+'-'+n+'.png'});
   const neu=(origin,held='Tugend')=>p.evaluate(async([origin,held])=>{tutOpen=()=>{};const echt=window.__dm??=dm;dm=()=>{};newGame({name:held,gender:'w',origin,st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.prolog={phase:'main'};S.loc='gildenring';S.pending=null;S.talk=null;S.opts=[];S.scene={ort:'Markt',anwesend:[]};U.view='story';dm=echt;await tugendEnsure();
     // Only the model is replaced; prompt, validation, transaction and rendering are the real ones.
     dmSample=async a=>{window.__a=a;window.__prompt=buildPrompt(a);const j=window.__j.shift();if(!j)throw new Error('offline');return {j:{narration:'Es geschieht.',options:[],...j}}};window.__j=[];render();save();await flush()},[origin,held]);
   const zug=(a,...j)=>p.evaluate(async([a,j])=>{window.__j=j;await dm(a);await flush()},[a,j]),lage=()=>p.evaluate(()=>{const t=TUG.stand(S.lanze?.tugend);return {...t.stand.living,n:t.taten.length,frage:!!S.lanze?.tugend?.frage}});
   const ort=o=>p.evaluate(o=>{S.scene={ort:o,anwesend:[]}},o),frei=t=>({kind:'free',text:t,say:t});
   await boot();await neu('knappe');A.equal((await lage()).mercy,50);

   // Offered options: what lowers a virtue is marked before the tap, what raises it is not advertised, invented deeds vanish.
   await zug(frei('Ich gehe über den Markt.'),{options:[{text:'Ich verbinde den Verletzten.',tat:'versorgt'},{text:'Ich nehme den Beutel und schweige.',tat:'bestechlich'},{text:'Ich gehe weiter.',tat:'heldentum'}],tat:'heldentum',mercy:99,tugend:{mercy:99}});
   A.ok((await p.evaluate(()=>window.__prompt)).includes('"tat"'));A.equal((await lage()).n,0);const opt=p.locator('[data-a="opt"]');A.equal(await opt.count(),3);A.equal(await p.locator('.tg-eid').count(),1);A.match(await opt.nth(1).innerText(),/Das widerspricht deinem Eid · Gerechtigkeit/);await opt.nth(1).scrollIntoViewIfNeeded();await shot('wahl');
   for(const h of await opt.evaluateAll(l=>l.map(e=>e.getBoundingClientRect().height)))A.ok(h>=44,'option '+h);
   await p.evaluate(()=>{window.__j=[{options:[{text:'Weiter'}]}]});await opt.nth(1).tap();await p.waitForFunction(()=>!U.busy&&S.opts.length===1);let l=await lage();A.equal(l.justice,46);A.equal(l.n,1);

   // A failed turn that is tried again counts once, also after saving and loading.
   await ort('Brunnen');await p.evaluate(()=>{S.opts=[{t:'Ich verbinde den Verletzten.',c:null,lock:null,tat:'versorgt'}];render()});await p.evaluate(()=>{window.__j=[]});await opt.first().tap();await p.waitForFunction(()=>!U.busy&&!!U.retry);A.equal((await lage()).mercy,50);
   const eid=await p.evaluate(async()=>{const a=U.retry.a;window.__j=[{}];S.log=S.log.filter(x=>x!==U.retry.e);await dm(a);await flush();return a._eid});A.equal((await lage()).mercy,53);
   await boot();await p.locator('[data-a="continue"]').first().tap();await p.waitForFunction(()=>U.screen==='game');await p.evaluate(()=>tugendEnsure());A.equal((await lage()).mercy,53);
   A.equal(await p.evaluate(eid=>{const ch=[];tugendWerten('versorgt',eid,'anderswo',ch);return ch.length},eid),0,'the same turn never counts twice');
   await neu('knappe');

   // Free text: a break is only counted after the player confirms it; a lost check never is one.
   await zug(frei('Ich lasse den Alten liegen.'),{tat:'verweigert',options:[{text:'Weiter'}]});l=await lage();A.equal(l.mercy,50);A.equal(l.frage,true);const frage=p.locator('.tg-frage');await frage.scrollIntoViewIfNeeded();await shot('frage');A.match(await frage.innerText(),/Ich lasse den Alten liegen/);for(const h of await frage.locator('button').evaluateAll(l=>l.map(e=>e.getBoundingClientRect().height)))A.ok(h>=44);
   await frage.locator('[data-v="tugend:nein"]').tap();await frage.waitFor({state:'detached'});l=await lage();A.equal(l.mercy,50);A.equal(l.n,0);
   await zug(frei('Ich lasse ihn wirklich liegen.'),{tat:'verweigert'});await frage.locator('[data-v="tugend:ja"]').tap();await frage.waitFor({state:'detached'});A.equal((await lage()).mercy,46);
   await zug({...frei('Ich halte ihn fest.'),kind:'roll',rollOk:false,rollTxt:'W20: 3'},{tat:'imstich'});l=await lage();A.equal(l.courage,50);A.equal(l.frage,false);
   await zug({kind:'option',text:'Ich ziehe mich zurück.',say:'Ich ziehe mich zurück.'},{tat:'imstich'});l=await lage();A.equal(l.courage,50);A.equal(l.frage,false,'an unmarked option never lowers a virtue');
   await zug({kind:'visit',text:'Wachdienst'},{tat:'geopfert'});A.equal((await lage()).sacrifice,50);

   // The card, and holy magic that grows with the mean of all six.
   const macht=()=>p.evaluate(()=>[heiligPct(),M().elPct.licht||0,M().elPct.feuer||0,heiligHeilung(20)]),h0=await macht();A.deepEqual([h0[0],h0[3]],[0,20]);
   await p.evaluate(()=>{S.lanze.tugend=TUG.setze(S.lanze.tugend,{justice:80,mercy:80,steadfastness:80,courage:80,wisdom:80,sacrifice:80});U.view='hero';U.htab='welt';render()});const h1=await macht();A.deepEqual([h1[0],h1[1]-h0[1],h1[2]-h0[2],h1[3]],[15,15,0,23]);
   const karte=p.locator('.tg-card');await karte.scrollIntoViewIfNeeded();await shot('karte');A.equal(await karte.locator('.tg-zeile').count(),6);A.match(await karte.innerText(),/\+15 %/);A.equal(await karte.locator('[data-v="tugend:dev"]').count(),0);A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no sideways scrolling');A.ok(await karte.evaluate(e=>[...e.querySelectorAll('.tg-zeile')].every(z=>z.scrollWidth<=z.clientWidth+1)));
   await karte.locator('[data-a="tugendInfo"]').tap();await p.locator('#mbox h2').filter({hasText:'Gelebte Tugend'}).waitFor();await p.evaluate(()=>closeModal());
   A.match(await p.evaluate(()=>tugendPrompt()),/Bekannt für Gerechtigkeit/);
   // A real holy healing in combat uses it.
   const heil=await p.evaluate(()=>{const R=Math.random,f=v=>{Math.random=()=>.5;try{H().hp=1;H().st.KON=30;S.lanze.tugend=TUG.setze(S.lanze.tugend,Object.fromEntries(Object.keys(TUG.TUGENDEN).map(k=>[k,v])));cast0({id:'x',name:'Heiliges Licht',core:'heiligeslicht',form:'selbst',runes:[],traits:[]},0);return H().hp-1}finally{Math.random=R}};H().level=20;startCombat([{name:'Puppe',tier:'normal',element:'phys',level:1}]);const a=f(50),b=f(80);S.combat=null;return [a,b]});A.ok(heil[1]>heil[0]&&heil[1]===Math.round(heil[0]*1.15),'healing '+heil);

   // admin_dev may set values; other origins see and send nothing.
   await neu('knappe','admin_dev');await p.evaluate(()=>{U.view='hero';U.htab='welt';render()});await p.locator('[data-v="tugend:dev"]').tap();await p.locator('[data-tugend="mercy"]').fill('90');await p.locator('[data-v="tugend:setz"]').tap();await p.waitForFunction(()=>S.lanze.tugend?.stand.living.mercy===90);
   for(const o of ['gosse','novize']){await neu(o);await zug(frei('Ich helfe.'),{tat:'versorgt',options:[{text:'Ich nehme das Geld.',tat:'bestechlich'}]});A.equal(await p.locator('.tg-eid').count(),0);A.equal(await p.evaluate(()=>!!(S.lanze?.tugend||window.__prompt.includes('GELEBTE TUGEND')||tugendCard()||heiligPct())),false,o)}
   A.deepEqual(errors,[]);console.log('PASS Gelebte Tugend',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
