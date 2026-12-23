'use strict';
// KI-Fenster: kostenlose Anbieter zuerst, bezahlte eingeklappt, ein Schritt nach dem anderen, passt auf schmale Handys.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{for(const width of [320,390]){
  const page=await browser.newPage({viewport:{width,height:844},serviceWorkers:'block',reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());await page.goto('http://127.0.0.1:8765/index.html');await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
  const box=page.locator('#mbox'),shot=async n=>{if(process.env.SHOT)await box.screenshot({path:process.env.SHOT+width+'-'+n+'.png'})};
  const fits=async n=>assert.deepEqual(await page.evaluate(()=>{const w=innerWidth;return[...document.querySelectorAll('#mbox *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>w+1||r.left<-1)&&!e.closest('pre,select')}).map(e=>e.outerHTML.slice(0,90))}),[],width+' '+n);
  const open=()=>page.evaluate(()=>{U.dmxProv=null;U.dmxPaid=null;U.dmxMsg='';modal(dmxModal())});
  // Ohne Key: Gemini vorgewählt, vier kostenlose sichtbar, bezahlte zu.
  await open();await fits('leer');await shot('leer');
  for(const v of ['gemini','groq','openrouter','cloudflare'])assert.equal(await box.locator('[data-a="dmxProv"][data-v="'+v+'"]').isVisible(),true,v);
  for(const v of ['claude','openai','grok'])assert.equal(await box.locator('[data-a="dmxProv"][data-v="'+v+'"]').isVisible(),false,v);
  assert.equal(await box.locator('[data-v="gemini"][aria-checked="true"]').count(),1);
  const h=await box.locator('.dmx-tile:visible').evaluateAll(l=>l.map(e=>e.getBoundingClientRect().height));assert.ok(h.every(x=>x>=44)&&Math.max(...h)-Math.min(...h)<1,'gleich große Kacheln');
  // Groq und Grok sind unterscheidbar; die Auswahl eines bezahlten Anbieters lässt den Bereich offen.
  await box.locator('[data-a="dmxPaidToggle"]').click();assert.match(await box.locator('[data-v="grok"]').innerText(),/von xAI/);await box.locator('[data-v="grok"]').click();assert.equal(await box.locator('[data-v="grok"]').isVisible(),true);
  await box.locator('[data-v="groq"]').click();assert.match(await box.locator('.dmx-one').innerText(),/Nicht zu verwechseln mit Grok/);
  await box.locator('[data-v="cloudflare"]').click();await fits('Cloudflare');await box.locator('.cfw summary').click();await fits('Anleitung');
  // Gespeicherter Key: nur Aktionen, Eingabe erst auf Wunsch. Alter Worker: Hinweis mit neuem Code.
  await page.evaluate(()=>{localStorage.setItem('valcrest-dm-ring',JSON.stringify({gemini:{key:'AIzaX',models:{quick:'g',default:'g',complex:'g'}},cloudflare:{key:'pw',acct:'https://a.workers.dev'}}));dmxSave({prov:'gemini',key:'AIzaX',models:{quick:'gemini-3.5-flash-lite',default:'gemini-3.8-flash',complex:'gemini-3.8-flash'}})});
  await open();await fits('gespeichert');await shot('gespeichert');assert.match(await box.innerText(),/Es erzählt Gemini, Ersatz: Cloudflare\./);
  assert.equal(await box.locator('#dmxKey').isVisible(),false);await box.locator('.dmx-change>summary').click();assert.equal(await box.locator('#dmxKey').isVisible(),true);await fits('ändern');
  await box.locator('[data-v="cloudflare"]').first().click();assert.match(await box.locator('.dmx-alt').innerText(),/Dein Worker ist veraltet/);assert.equal(await box.locator('[data-a="dmxMain"]').count(),1);await fits('alter Worker');await shot('worker');
  // Wer einen bezahlten Anbieter nutzt, sieht ihn sofort.
  await page.evaluate(()=>dmxSave({prov:'claude',key:'sk-ant-x',models:{quick:'a',default:'b',complex:'c'}}));await open();assert.equal(await box.locator('[data-v="claude"]').first().isVisible(),true);
  assert.deepEqual(errors,[]);await page.close()}
  console.log('KI-Fenster: kostenlose zuerst, bezahlte eingeklappt, Groq und Grok unterscheidbar, passt auf 320/390 px');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
