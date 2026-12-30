"use strict";
// Lebendiger Hintergrund + Szenenstreifen: Ebene hinter dem Inhalt, Ortseffekte, Schalter, reduzierte Bewegung, Streifen einmal pro Ort/Szene.
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const G=require('./helpers/game-source.cjs'),host=G.html(),end=G.END;
assert.ok(host.includes(end),"game scope terminator changed");
const hook=`window.__ambTest={
start(loc,origin){dm=()=>{};tutOpen=()=>{};
 newGame({name:'Hintergrund',gender:'w',origin,st:{STR:10,GES:12,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});
 try{closeModal()}catch(_){}S.loc=loc;S.log.push({who:'dm',text:'Erzähltext bleibt.'});U.view='story';render();return this.state()},
state(){const a=document.getElementById('vcAmb');return {mode:a&&a.dataset.mode,loc:a&&a.dataset.loc,src:a&&a.dataset.src,
 first:document.body.firstElementChild===a,hidden:a&&a.getAttribute('aria-hidden'),
 spark:a?a.querySelectorAll('.fx-spark').length:0,book:a?a.querySelectorAll('.fx-book').length:0,smoke:a?a.querySelectorAll('.fx-smoke').length:0,dust:a?a.querySelectorAll('.fx-dust').length:0,
 strips:S.log.filter(e=>e.who==='strip').length,dom:document.querySelectorAll('.story figure.vc-strip').length,
 dm:[...document.querySelectorAll('.story .ent.dm .txt')].map(t=>t.textContent).join('|')}},
move(loc){S.loc=loc;S.log.push({who:'dm',text:'Weiter.'});render();return this.state()},
rerender(){render();render();return this.state()},
combat(on){S.combat=on?{fake:1}:null;try{vcAmbUpdate()}catch(e){return String(e)}return this.state()},
toggle(){S.settings=S.settings||{};S.settings.ambBg=(S.settings.ambBg===false);vcAmbUpdate();return this.state()}
};`;
const html=host.replace(end,"\n"+hook+end);
async function open(browser,reduced){
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block",reducedMotion:reduced?'reduce':'no-preference'});
 await context.route(u=>u.hostname!=="127.0.0.1",r=>r.abort());
 await context.route(u=>u.pathname==="/index.html"&&!u.search.includes("vc_update"),r=>r.fulfill({status:200,contentType:"text/html; charset=utf-8",body:html}));
 const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
 await page.goto("http://127.0.0.1:8765/index.html",{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>typeof window.__ambTest?.start==="function");
 return {page,errors,context};
}
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const {page,errors,context}=await open(browser,false);
  let r=await page.evaluate(()=>window.__ambTest.start('arkanum','novize'));
  assert.equal(r.mode,'on');assert.equal(r.loc,'arkanum');assert.equal(r.first,true);assert.equal(r.hidden,'true');
  assert.ok(r.src,'Hintergrundbild gesetzt');assert.ok(r.spark>=10&&r.book===1,'Akademie: Funken und schwebendes Buch');
  assert.equal(r.strips,1);assert.equal(r.dom,1);assert.ok(r.dm.includes('Erzähltext bleibt.'),'Erzähltext unverändert');
  const z=await page.evaluate(()=>getComputedStyle(document.getElementById('vcAmb')).zIndex);assert.equal(z,'-1');
  const box=await page.evaluate(()=>({on:document.body.classList.contains('amb-on'),bg:getComputedStyle(document.querySelector(document.documentElement.dataset.kleid==='fein'?'.story .ent.dm':'.story')).backgroundImage}));
  assert.equal(box.on,true);const al=[...box.bg.matchAll(/rgba\([^)]*,\s*([0-9.]+)\)/g)].map(m=>+m[1]);
  assert.ok(al.length>=2&&al.every(a=>a<=0.6),'Textbox durchscheinend: '+box.bg.slice(-90));
  r=await page.evaluate(()=>window.__ambTest.rerender());assert.equal(r.strips,1,'kein doppelter Streifen beim Neuzeichnen');
  r=await page.evaluate(()=>window.__ambTest.move('gildenring'));
  assert.equal(r.loc,'gildenring');assert.ok(r.smoke>=4&&r.dust>=6,'Gildenring: Rauch und Staub');assert.equal(r.strips,2);
  r=await page.evaluate(()=>window.__ambTest.combat(true));assert.equal(r.mode,'off','aus im Kampf');
  r=await page.evaluate(()=>window.__ambTest.combat(false));assert.equal(r.mode,'on');
  r=await page.evaluate(()=>window.__ambTest.toggle());assert.equal(r.mode,'off','Schalter aus');assert.equal(await page.evaluate(()=>document.body.classList.contains('amb-on')),false,'Textbox wieder deckend');
  r=await page.evaluate(()=>window.__ambTest.toggle());assert.equal(r.mode,'on','Schalter an');
  // Schalter in den Einstellungen vorhanden
  const btn=await page.evaluate(()=>{U.view='hero';U.htab='opt';try{render()}catch(_){}return !!document.querySelector('[data-a="ambBg"]')});
  assert.equal(btn,true,'Schalter „Lebendiger Hintergrund“ in den Einstellungen');
  // Fremde Herkunftsszene darf nicht als Ortsbild erscheinen (Knappe im Arkanum zeigt das Arkanum).
  if(!(await page.evaluate(()=>!!window.VC_ASSETS)))await page.addScriptTag({url:'/data/rc11-assets.js'});
  r=await page.evaluate(async()=>{await srtIndex();const x=window.__ambTest.start('arkanum','knappe');await new Promise(res=>setTimeout(res,300));render();
   const st=window.__ambTest.state();return {src:st.src,img:IMG.arkanum,strip:[...document.querySelectorAll('.story figure.vc-strip img')].pop()?.getAttribute('src'),banner:document.querySelector('.vc-scene-image')?.getAttribute('src')||null,home:vcSceneHome()}});
  assert.equal(r.home,'kronhuegel');assert.equal(r.src,r.img,'Hintergrund = Arkanum-Bild');assert.equal(r.strip,r.img,'Streifen = Arkanum-Bild');assert.equal(r.banner,null,'kein fremdes Szenenbild im Banner');
  r=await page.evaluate(async()=>{const x=window.__ambTest.move('kronhuegel');await new Promise(res=>setTimeout(res,50));return {src:x.src,key:vcSceneKey(),scene:window.VC_ASSETS.scene[vcSceneKey()]||null}});
  assert.ok(r.key&&r.src===r.scene,'am Heimatort gilt das Szenenbild: '+JSON.stringify(r));
  assert.deepEqual(errors,[]);await context.close();
  const b=await open(browser,true);
  r=await b.page.evaluate(()=>window.__ambTest.start('arkanum','novize'));assert.equal(r.mode,'still','reduzierte Bewegung: Standbild');
  const anim=await b.page.evaluate(()=>getComputedStyle(document.querySelector('#vcAmb .amb-img')).animationName);
  assert.equal(anim,'none');assert.deepEqual(b.errors,[]);
  console.log("story ambient + strip browser: ok");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
