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
},
 gesichter(){const k=u=>u&&u.replace(/^.*\\/|\\.webp$/g,''),arch=(neu,role,g)=>[...new Set(Array.from({length:60},(_,i)=>{const n='Leut Nr'+i;S.npcs[n]={role,g,rel:0};if(neu)S.npcs[n].por=1;const p=k(portraitUrl(n));if(p!==k(portraitUrl(n)))throw Error('Gesicht wechselt');delete S.npcs[n];return p}))].sort(),
  foe=(name,id=0)=>k(foeImg({name,id,el:'phys'}));
  return{alt:arch(0,'Hauptmann der Wache','m'),wache:arch(1,'Hauptmann der Wache','m'),frau:arch(1,'Wache','w'),adel:arch(1,'Adel','w'),
   foe:['Dieb','Diebin','Söldner','Söldnerin','Hexe','Magier','Meuchlerin','Assassin'].map(n=>foe(n,1)),raeuber:(()=>{const alt=S.combat,en=[0,1,2].map(id=>({id,name:'Räuber',el:'phys'}));S.combat={en};const r=en.map(e=>k(foeImg(e)));S.combat=alt;return r})(),zombies:(()=>{const alt=S.combat,en=['a','b','c'].map(id=>({id,name:'Zombie',el:'phys'}));S.combat={en};const r=en.map(e=>k(foeImg(e))),r2=en.map(e=>k(foeImg(e)));S.combat=alt;return[r,r2]})(),skelett:foe('Skelettritter'),bleibt:(()=>{S.npcs.Neu={role:'Wache',g:'m',rel:0,por:1,face:'arch_wache_m_3'};const r=[k(portraitUrl('Neu'))];S.npcs.Neu.role='Schmied';r.push(k(portraitUrl('Neu')));delete S.npcs.Neu;return r})(),wolf:foe('Wolf',1)}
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
  // Mehrere Gesichter je Rolle: neue Leute verteilen sich, Leute aus alten Spielständen behalten ihr Gesicht, Geschlecht passt.
  const g=await page.evaluate(()=>window.__spkTest.gesichter());
  assert.deepEqual(g.alt,['arch_wache_m']);
  assert.deepEqual(g.wache,['arch_wache_m','arch_wache_m_2','arch_wache_m_3','arch_wache_m_4','arch_wache_m_5','arch_wache_m_6','arch_wache_m_7']);
  assert.deepEqual(g.frau,['arch_wache_w','arch_wache_w_2']);assert.deepEqual(g.adel,['arch_adel_w','arch_adel_w_2','arch_adel_w_3']);
  assert.deepEqual(g.foe,['gegner_typ_dieb_2','gegner_typ_dieb','gegner_typ_soeldner','gegner_typ_soeldner_2','gegner_typ_magier_2','gegner_typ_magier','gegner_typ_meuchler','gegner_typ_meuchler']);
  assert.ok(g.raeuber.every(x=>/^gegner_typ_schlaeger(_2)?$/.test(x)));assert.equal(g.wolf,'gegner_typ_wolf');
  assert.equal(new Set(g.raeuber.slice(0,2)).size,2);assert.equal(new Set(g.zombies[0]).size,3);assert.deepEqual(g.zombies[0],g.zombies[1]);assert.equal(g.skelett,'gegner_typ_untoter');assert.equal(g.bleibt[0],'arch_wache_m_3');assert.match(g.bleibt[1],/^arch_handwerker_m/);
  assert.deepEqual(errors,[]);
  console.log("PASS chromium 390x844 Sprecherporträts: Zuordnung, einmal je Sprecher, Text unverändert, Gesprächsmodus");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
