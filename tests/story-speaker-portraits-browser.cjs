"use strict";
// Porträt bei wörtlicher Rede: Vignette nur bei erkannter Figur, einmal pro Sprecher und Eintrag, Text unverändert.
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const host=require('./helpers/game-source.cjs').html();
const end=require('./helpers/game-source.cjs').END;
assert.ok(host.includes(end),"game scope terminator changed");
const hook=`window.__spkTest={
start(text,talk){dm=()=>{};tutOpen=()=>{};
 newGame({name:'Sprechtest',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
 try{closeModal()}catch(_){}
 S.npcs['Fips']=S.npcs['Fips']||{role:'Läufer der Kupferratten',g:'m',rel:5};
 S.npcs['Rika Zwirn']=S.npcs['Rika Zwirn']||{role:'Bandenkopf der Kupferratten',g:'w',rel:5};
 S.npcs['Meister Brann']=S.npcs['Meister Brann']||{role:'Schmied',g:'m',rel:5};
 S.log=[{who:'dm',text,talk:talk||undefined}];U.view='story';render();
 const ps=[...document.querySelectorAll('.story .ent.dm .txt p')];
 return {ps:ps.map(p=>({spk:p.dataset.spk||null,por:!!p.querySelector('.spk-por'),text:p.textContent})),txt:document.querySelector('.story .ent.dm .txt').textContent};
}};`;
const html=host.replace(end,"\n"+hook+end);
const T1="Plötzlich raschelt es hinter alten Fischernetzen, und Fips winkt dir hektisch zu.\n\n„He, gut dass ich dich treffe“, flüstert er. „Rika sucht dich.“\n\nDu spürst den kalten Wind.\n\nRika Zwirn tritt aus dem Schatten. ‚Wir reden später‘, sagt sie knapp.\n\nFips nickt. „Ich hab’s dir ja gesagt.“";
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block",deviceScaleFactor:2});
  await context.route(u=>u.hostname!=="127.0.0.1",r=>r.abort());
  await context.route(u=>u.pathname==="/index.html"&&!u.search.includes("vc_update"),r=>r.fulfill({status:200,contentType:"text/html; charset=utf-8",body:html}));
  const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.goto("http://127.0.0.1:8765/index.html",{waitUntil:"domcontentloaded"});
  await page.waitForFunction(()=>typeof window.__spkTest?.start==="function");
  let r=await page.evaluate(t=>window.__spkTest.start(t),T1);
  assert.equal(r.ps.length,5);
  // Absatz 1: kein Zitat -> kein Porträt. Absatz 2: Fips spricht (Rika nur im Zitat erwähnt).
  assert.equal(r.ps[0].por,false);
  assert.equal(r.ps[1].spk,'Fips');assert.equal(r.ps[1].por,true);
  assert.equal(r.ps[2].por,false);
  // Absatz 4: Rika Zwirn spricht mit einfachen Anführungszeichen.
  assert.equal(r.ps[3].spk,'Rika Zwirn');assert.equal(r.ps[3].por,true);
  // Absatz 5: Fips erneut -> kein zweites Porträt im selben Eintrag.
  assert.equal(r.ps[4].por,false);
  // Der Erzähltext bleibt wörtlich erhalten.
  assert.equal(r.txt.replace(/\s+/g,' ').includes('„He, gut dass ich dich treffe“, flüstert er. „Rika sucht dich.“'),true);
  if(process.env.SHOT){await page.locator('.story .ent.dm').last().screenshot({path:process.env.SHOT})}
  // Rede ohne Namen im Absatz: kein Porträt. Titel allein („Meister“) ordnet nicht zu.
  r=await page.evaluate(t=>window.__spkTest.start(t),"Der Meister brummt. „Gut gemacht.“\n\nMeister Brann wischt sich die Stirn. „Weiter so.“");
  assert.equal(r.ps[0].por,false);
  assert.equal(r.ps[1].spk,'Meister Brann');
  // Im Gesprächsmodus steht der Gesprächspartner schon im Kopf: kein doppeltes Porträt.
  r=await page.evaluate(t=>window.__spkTest.start(t,'Fips'),"Fips grinst. „Na klar.“");
  assert.equal(r.ps[0].por,false);
  assert.deepEqual(errors,[]);
  console.log("PASS chromium 390x844 Sprecherporträts: Zuordnung, einmal je Sprecher, Text unverändert, Gesprächsmodus");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
