'use strict';
// Adult Storytelling mit AI Horde im echten Spiel: Einstellungen passen aufs Handy, Szene läuft, Abbrechen löscht den Auftrag,
// Speichern und Laden behält die Szene, und der normale Spielleiter bleibt davon unberührt.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{for(const width of [320,390]){
  const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block',reducedMotion:'reduce'}),page=await context.newPage(),errors=[],calls=[];let hang=false;
  page.on('pageerror',e=>errors.push(e.message));
  const cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
  await page.route(u=>u.hostname!=='127.0.0.1',r=>{const q=r.request(),u=new URL(q.url());if(u.hostname!=='aihorde.net')return r.abort();if(q.method()==='OPTIONS')return r.fulfill({status:204,headers:cors});calls.push(q.method()+' '+u.pathname);
   const ok=(j,s=200)=>r.fulfill({status:s,headers:cors,contentType:'application/json',body:JSON.stringify(j)});
   if(u.pathname.endsWith('/workers'))return ok(['koboldcpp/RPBizkit-Gemma4-v2-26B-A4B','koboldcpp/G4-MeroMero-26B-A4B-it-uncensored-heretic-Q3_K_M.gguf'].map(n=>({type:'text',online:true,nsfw:true,trusted:true,accepts_chat_jobs:true,performance:'30 tokens per second',models:[n],chat:{features:['reasoning_effort'],limits:{max_length:8000,max_context_length:16384}}})));
   if(u.pathname.endsWith('/models'))return ok([]);if(q.method()==='DELETE')return ok({});if(q.method()==='POST')return ok({id:'j1',kudos:0},202);
   return ok(hang?{done:false,queue_position:2,wait_time:40}:{done:true,generations:[{message:{content:'Mira lacht leise am Kamin.\n---ZUSAMMENFASSUNG---\nEin vertrauter Abend.'},finish_reason:'stop',model:'koboldcpp/RPBizkit-Gemma4-v2-26B-A4B',state:'ok'}]})});
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.evaluate(()=>{window.__dm=[];tutOpen=()=>{};dm=a=>{__dm.push(a)};newGame({name:'Aria',gender:'w',origin:'knappe',mature:true,look:1,st:{STR:14,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();S.npcs.Mira={rel:60,role:'Schankwirtin',note:'spöttisch'};S.scene={loc:S.loc,ort:'Schankraum',anw:[{wer:'Mira'}]};S.talk=null;S.pending=null;U.view='story';U.busy=false;render()});
  assert.equal(await page.evaluate(()=>fskReady()),false,'Vorgabe: aus');
  const fits=async n=>assert.deepEqual(await page.evaluate(()=>{const w=innerWidth;return[...document.querySelectorAll('#modal.on .box *,#app button,#app .card')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>w+1||r.left<-1)&&!e.closest('option,select')}).map(e=>e.outerHTML.slice(0,90))}),[],width+' '+n);
  await page.evaluate(()=>{modal(fskModal());fskhLoad()});await page.getByText('Der Erzähler ist bereit.').waitFor();await fits('Spieler');
  // Spieler sehen weder Anbieter noch Modell; nur der Datenschutzhinweis nennt, wohin der Text geht
  assert.equal(await page.locator('#fskhModelIn,#fskhLenIn,[data-a="fskhBench"]').count(),0);assert.doesNotMatch(await page.locator('#mbox').innerText(),/RPBizkit|MeroMero|NSFW|Token/);assert.match(await page.locator('#mbox').innerText(),/Datenschutz:[^]*laut AI Horde/);
  assert.deepEqual(await page.evaluate(()=>[...Object.values(FSKH_RC),'Keine Verbindung zur AI Horde.','Der Auftrag ist bei der AI Horde abgelaufen.','Der Rechner der AI Horde hat den Text verworfen.','Das Modell hat leer geantwortet. Wähle ein anderes Modell.'].map(fskText).filter(x=>/Horde|Modell/.test(x))),[]);
  await page.evaluate(()=>{S.hero.name=DEV_NAME;modal(fskModal())});await page.getByText('2 passende Modelle gerade verfügbar.').waitFor();await fits('AI Horde');
  assert.match(await page.locator('#fskhModelIn').innerText(),/MeroMero.*NSFW, Heretic, Uncensored/);assert.equal(await page.locator('[data-a="fskhBench"]').count(),1);await page.evaluate(()=>{S.hero.name='Aria';modal(fskModal())});
  if(process.env.SHOT)await page.locator('#mbox').screenshot({path:process.env.SHOT+width+'.png'});
  await page.locator('#fskOn').check();await page.locator('[data-a="fskSave"]').click();assert.match(await page.locator('#mbox').innerText(),/volljährig bist/);
  await page.locator('#fskOn').check();await page.locator('#fskAge').check();await page.locator('[data-a="fskSave"]').click();assert.equal(await page.evaluate(()=>fskReady()),true);
  // Der Knopf „Szene (18+)“ in der Geschichte gehört nur admin_dev; auch ein nachgebauter Knopf öffnet bei anderen nichts.
  const knopf=()=>page.locator('#app [data-a="fskScene"]').count();await page.evaluate(()=>render());assert.equal(await knopf(),0,'Spieler sehen den Knopf nicht');
  await page.evaluate(()=>{closeModal();const b=document.createElement('button');b.dataset.a='fskScene';b.id='nachbau';document.querySelector('#app').append(b);b.click()});assert.equal(await page.locator('#modal.on').count(),0,'Nachbau öffnet nichts');
  await page.evaluate(()=>{S.hero.name=DEV_NAME;render()});assert.equal(await knopf(),1,'admin_dev sieht ihn');await page.evaluate(()=>document.querySelector('#app [data-a="fskScene"]').click());assert.match(await page.locator('#mbox').innerText(),/Szene ausspielen/);
  await page.evaluate(()=>{closeModal();S.hero.name='Aria';render()});assert.equal(await knopf(),0);
  // Abbrechen in der Warteschlange.
  hang=true;await page.evaluate(()=>{fskStart('Mira','')});await page.getByText('In der Warteschlange, Platz 2').waitFor();await fits('Warten');
  if(process.env.SHOT)await page.screenshot({path:process.env.SHOT+width+'-warten.png'});
  assert.equal(await page.locator('.story .ent.fsk').count(),1);await page.locator('[data-a="fskCancel"]').click();await page.waitForFunction(()=>!U.busy);assert.equal(calls.filter(c=>c.startsWith('DELETE')).length,1);await page.locator('[data-a="fskRetry"]').waitFor();await fits('Fehlschlag');assert.equal(await page.evaluate(()=>S.log.some(e=>e.who==='fsk')),false);
  // Ein Antwortknopf mit gelungener Verführung öffnet die Szene; danach gehört auch Alltägliches dem 18+-Erzähler.
  hang=false;await page.evaluate(()=>{__dm.length=0;U.fskFail=null;S.opts=[{t:'Ich verführe Mira',c:null}];render()});await page.locator('[data-a="opt"]').first().click();
  await page.locator('.story').getByText('Mira lacht leise am Kamin.').waitFor();await fits('Szene');assert.equal(await page.locator('[data-a="opt"]').count(),0);
  const rot=await page.evaluate(()=>{const e=document.querySelector('.story .ent.fsk');return{bg:getComputedStyle(e).backgroundImage,tag:e.querySelector('.fsk-tag'),text:e.innerText,n:document.querySelectorAll('.story .ent.fsk').length}});assert.match(rot.bg,/94, 16, 39/);assert.equal(rot.tag,null);assert.doesNotMatch(rot.text,/Horde|RPBizkit|18\+/);assert.match(await page.evaluate(()=>{S.hero.name=DEV_NAME;render();const x=document.querySelector('.story .ent.fsk').innerText;S.hero.name='Aria';render();return x}),/18\+ · AI Horde[^]*RPBizkit/);assert.equal(rot.n,1);
  if(process.env.SHOT){await page.locator('.story .ent.fsk').scrollIntoViewIfNeeded();await page.screenshot({path:process.env.SHOT+width+'-szene.png'})}
  await page.locator('#free').fill('Ich lächle sie an');await page.locator('[data-a="free"]').click();await page.waitForFunction(()=>!U.busy&&S.log.filter(e=>e.who==='fsk').length===2);
  assert.equal(await page.evaluate(()=>__dm.length),0);
  const slot=await page.evaluate(async()=>{S.log.push({who:'fsk',text:'halb',live:true});save();await flush();return U.slot||1});
  await page.waitForFunction(()=>!saving&&!dirty);await page.reload();await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);await page.evaluate(()=>{dm=()=>{}});
  await page.locator('[data-a="continue"][data-n="'+slot+'"]').first().click();await page.waitForFunction(()=>U.screen==='game'&&!U.busy);
  assert.deepEqual(await page.evaluate(()=>[S.fskOpen&&S.fskOpen.who,S.log.some(e=>e.who==='fsk'&&e.live),S.log.some(e=>/lacht leise/.test(e.text||''))]),['Mira',false,true]);
  await page.locator('[data-a="fskEnd"]').waitFor();
  assert.deepEqual(errors,[]);await context.close()}
  console.log('AI Horde im Spiel: Einstellungen und Warteanzeige passen (320/390 px), Abbrechen, Speichern/Laden');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
