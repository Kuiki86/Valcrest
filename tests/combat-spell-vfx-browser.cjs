"use strict";
// Zauber-Partikelebene: jedes Element spielt ohne Fehler, Treffer aus Zaubern tragen sp:1, Schalter und reduzierte Bewegung schalten ab.
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const G=require('./helpers/game-source.cjs'),host=G.html(),end=G.END;
assert.ok(host.includes(end),"game scope terminator changed");
const hook=`window.__vfx={
start(){dm=()=>{};tutOpen=()=>{};window.__noPlay=true;U.play=null;
 newGame({name:'Effekt',gender:'w',origin:'gosse',st:{STR:10,GES:12,KON:12,INT:15,WEI:12,CHA:10},skills:[],mature:false,look:1});
 S.loc='steinbezirk';U.view='story';startCombat([{name:'Wache',level:1,tier:'normal'}]);try{closeModal()}catch(_){}render();return Object.keys(VFX_EL)},
cast(el){return vfxCast($('#btHero .bt-por')||$('#btHero'),document.querySelector('.bt-foe .bt-img'),el)},
lit(){const cv=document.querySelector('#btFx canvas.bt-vfx');if(!cv)return -1;const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let n=0;for(let i=3;i<d.length;i+=16)if(d[i]>20)n++;return n},
busy(){return {fx:VFX.list.length,p:VFX.P.length,raf:!!VFX.raf}},
spellHit(){const c=S.combat,e=c.en[0];U.rec=[];U.evq=[];U.e2src={kind:'spell',p:e.id,manual:1};hitEnemy(e,1,'feuer',{src:'Test'});U.e2src=null;const q=U.rec.flatMap(x=>x.ev||[]).concat(U.evq||[]);U.rec=null;U.evq=[];return JSON.stringify(q)},
off(){S.settings=S.settings||{};S.settings.spellFx=false;return vfxCast($('#btHero .bt-por'),document.querySelector('.bt-foe .bt-img'),'feuer')}
};`;
const html=host.replace(end,"\n"+hook+end);
async function open(browser,reduced){
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block",reducedMotion:reduced?'reduce':'no-preference'});
 await context.route(u=>u.hostname!=="127.0.0.1",r=>r.abort());
 await context.route(u=>u.pathname==="/index.html"&&!u.search.includes("vc_update"),r=>r.fulfill({status:200,contentType:"text/html; charset=utf-8",body:html}));
 const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)+(e.stack?"\n"+e.stack:"")));
 await page.goto("http://127.0.0.1:8765/index.html",{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>typeof window.__vfx?.start==="function");
 return {page,errors,context};
}
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const {page,errors,context}=await open(browser,false);
  const els=await page.evaluate(()=>window.__vfx.start());
  for(const k of ['feuer','frost','blitz','erde','wind','natur','licht','schatten','blut','leere','arkan'])assert.ok(els.includes(k),'Effekt für '+k);
  for(const el of els){
   assert.equal(await page.evaluate(el=>window.__vfx.cast(el),el),true,el+' gestartet');
   await page.waitForTimeout(320);
   const lit=await page.evaluate(()=>window.__vfx.lit());
   assert.ok(lit>40,el+': sichtbare Partikel ('+lit+')');
  }
  await page.waitForTimeout(3500);
  const idle=await page.evaluate(()=>window.__vfx.busy());
  assert.deepEqual(idle,{fx:0,p:0,raf:false},'Ebene räumt auf und stoppt');
  assert.equal(await page.evaluate(()=>window.__vfx.cast('phys')),false,'kein Strahl für physische Treffer');
  const ev=await page.evaluate(()=>window.__vfx.spellHit());
  assert.match(ev,/"k":"hit"[^}]*"sp":1/,'Zaubertreffer markiert: '+ev);
  assert.equal(await page.evaluate(()=>window.__vfx.off()),false,'Schalter aus');
  const btn=await page.evaluate(()=>{S.combat=null;U.view='hero';U.htab='opt';render();return !!document.querySelector('[data-a="spellFx"]')});
  assert.equal(btn,true,'Schalter „Zaubereffekte“ in den Einstellungen');
  assert.deepEqual(errors,[]);await context.close();
  const b=await open(browser,true);await b.page.evaluate(()=>window.__vfx.start());
  assert.equal(await b.page.evaluate(()=>window.__vfx.cast('feuer')),false,'reduzierte Bewegung: aus');
  assert.deepEqual(b.errors,[]);
  console.log("PASS chromium 390x844 Zauber-Partikelebene: "+els.length+" Elemente, Aufräumen, Schalter, reduzierte Bewegung");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
