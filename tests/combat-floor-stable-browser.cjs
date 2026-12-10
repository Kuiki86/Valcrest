"use strict";
// Bodenkacheln bleiben gleich, auch während Gegnerzüge abgespielt werden (Schnappschuss ohne Arenakacheln).
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const host=require('./helpers/game-source.cjs').html();
const end=require('./helpers/game-source.cjs').END;
const hook=`window.__floor={
run(loc){dm=()=>{};tutOpen=()=>{};window.__noPlay=true;U.play=null;
 newGame({name:'Boden',gender:'w',origin:'gosse',st:{STR:12,GES:12,KON:12,INT:10,WEI:10,CHA:10},skills:[],mature:false,look:1});
 try{closeModal()}catch(_){}S.loc=loc;U.view='story';startCombat([{name:'Wache',level:1,tier:'normal'}]);
 const c=S.combat,tex=h=>[...h.matchAll(/class="gf" style="[^"]*--c2-tex:url\\('([^']+)'\\)/g)].map(m=>m[1]);
 const live=tex(btBoard(c,0,null)),play=tex(btBoard(c,0,{cur:cSnap()}));
 return {live,play,hasTiles:!!(c.g.combat2&&c.g.combat2.tiles&&c.g.combat2.tiles.some(t=>t.ground))};
}};`;
const html=host.replace(end,"\n"+hook+end);
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
  await context.route(u=>u.hostname!=="127.0.0.1",r=>r.abort());
  await context.route(u=>u.pathname==="/index.html"&&!u.search.includes("vc_update"),r=>r.fulfill({status:200,contentType:"text/html; charset=utf-8",body:html}));
  const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)+(e.stack?"\n"+e.stack:"")));
  await page.goto("http://127.0.0.1:8765/index.html",{waitUntil:"domcontentloaded"});
  await page.waitForFunction(()=>typeof window.__floor?.run==="function");
  let checked=0;
  for(const loc of ['hafen','steinbezirk','gosse','gildenring','kronhuegel']){
   const r=await page.evaluate(l=>window.__floor.run(l),loc);
   assert.ok(r.live.length>0,loc+': Bodenkacheln vorhanden');
   assert.deepEqual(r.play,r.live,loc+': gleiche Kacheln während der Wiedergabe');
   checked++;
  }
  assert.deepEqual(errors,[]);
  console.log("PASS Bodenkacheln stabil während Gegnerzug-Wiedergabe ("+checked+" Orte)");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
