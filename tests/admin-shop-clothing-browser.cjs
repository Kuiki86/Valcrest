"use strict";
// Testhändler: 23 kaufbare Unterwäschetypen + Grund-Leinenunterkleid = 24 (weiblich) bzw. nur passende (männlich), 16 Festgewänder, keine Altlasten ohne Shopbild.
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const host=require('./helpers/game-source.cjs').html();
const end=require('./helpers/game-source.cjs').END;
const hook=`window.__shopTest={
start(g){dm=()=>{};tutOpen=()=>{};
 newGame({name:'admin_dev',gender:g,origin:'gosse',st:{STR:10,GES:12,KON:12,INT:12,WEI:12,CHA:10},skills:[],mature:true,look:1});
 try{closeModal()}catch(_){}
 const ids=devShopIds(),cl=ids.filter(k=>vcShopKind({def:k})==='kleidung');
 const unter=cl.filter(k=>IT[k].k==='unter'),fest=cl.filter(k=>IT[k].k==='fest');
 const pics=unter.map(k=>({k,html:vcShopPic({def:k,rar:0})}));
 const lux=[];for(let i=0;i<200;i++){const st=[];mktLux(st);for(const it of st)if(IT[it.def].k==='unter')lux.push(it.def)}
 // Doppelte im Besitz (alte Typen zusammengelegt) werden auf eines je Typ reduziert.
 const base=S.inv.items.filter(i=>IT[i.def]&&IT[i.def].k==='unter').length;
 for(const d of ['uw_riemchen','uw_riemchen','uw_schwarz_gold','unter_seide','unter_leder']){const it=makeItem(d,0);it.placed=false;S.inv.items.push(it)}
 const cu0=S.hero.cu;uwPurge();const defs=S.inv.items.filter(i=>IT[i.def]&&IT[i.def].k==='unter').map(i=>i.def);
 return {unter,fest,pics,lux:[...new Set(lux)],body:bodyG(),dup:defs.length-new Set(defs).size,owned:defs,base,refund:S.hero.cu-cu0};
}};`;
const html=host.replace(end,"\n"+hook+end);
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
  await context.route(u=>u.hostname!=="127.0.0.1",r=>r.abort());
  await context.route(u=>u.pathname==="/index.html"&&!u.search.includes("vc_update"),r=>r.fulfill({status:200,contentType:"text/html; charset=utf-8",body:html}));
  const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.goto("http://127.0.0.1:8765/index.html",{waitUntil:"domcontentloaded"});
  await page.waitForFunction(()=>typeof window.__shopTest?.start==="function");
  let r=await page.evaluate(()=>window.__shopTest.start('w'));
  assert.equal(r.body,'w');
  assert.equal(r.fest.length,16,'16 Festgewänder');
  assert.equal(r.unter.length,23,'23 kaufbar (24. Typ = Grund-Leinenunterkleid)');
  assert.ok(!r.unter.includes('uw_standard'),'uw_standard gleicht dem Grundstück');
  assert.equal(new Set(r.unter).size,23,'keine Duplikate');
  assert.ok(r.unter.every(k=>k.startsWith('uw_')),'keine Altlasten unter_*');
  for(const {k,html} of r.pics)assert.match(html,/clothing\/(shop\/item_|items\/uw_)/,k+' hat ein eigenes Shopbild');
  assert.ok(r.lux.length>0&&r.lux.every(k=>r.unter.includes(k)),'Luxusangebot nur passende Unterwäsche');
  assert.equal(r.dup,0,'keine doppelten im Besitz');assert.ok(r.owned.includes('uw_riemchen')&&r.owned.includes('uw_schwarz_gold'));assert.ok(r.refund>0,'Erstattung für entfernte Doppelte');
  r=await page.evaluate(()=>window.__shopTest.start('m'));
  assert.equal(r.fest.length,16);
  assert.ok(r.unter.length>0&&r.unter.every(k=>k.startsWith('uw_')),'männlich: nur uw_-Typen');
  assert.ok(r.lux.every(k=>r.unter.includes(k)));
  assert.deepEqual(errors,[]);
  console.log("PASS Testhändler Kleidung: 23+1 Unterwäschetypen (w), "+r.unter.length+" (m), 16 Festgewänder, nur mit Shopbild");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
