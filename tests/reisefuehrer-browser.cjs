'use strict';
// Travel guide (10 volumes) and guild books (6 volumes) by the author: found at their places, a picture
// per place, no editorial or game wording, the Velvet Veil only with the adult mode, reading grants only
// the read mark and map rumours (never a secret place), animal drawing on the title page of older volumes.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const W='wege-und-orte-valcrestis',G='gilden-handwerk-valcrestis';
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'}),errors=[],fehlt=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400&&/assets\/(wege|buchtiere|ui_v2\/book-covers)/.test(r.url()))fehlt.push(r.url())});
  await page.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.evaluate(()=>{tutOpen=()=>{};dm=()=>{};newGame({name:'Test',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();S.prolog={phase:'main'}});
  const an=(loc,ort)=>page.evaluate(([loc,ort,W,G])=>{S.loc=loc;S.scene={loc,ort};return libHere().filter(h=>h.b.s===W||h.b.s===G).map(h=>h.b.s[0]+h.b.n).join(' ')},[loc,ort,W,G]);
  for(const [l,o,want] of [['tempel','Haus der Abschriften',''],['tempel','Pilgerherberge','wI'],['kronhuegel','Königliches Museum','wII'],['arkanum','Turmbibliothek','wIII'],['gildenring','Haus der Kartografen','wIV gI'],['messing','Druckerei der Kronstädter Zeitung','wV gII'],['steinbezirk','Öffentliche Bibliothek','wVI'],['hafen','Kartenhaus der Kapitäne','wVII'],['hain','Haus der Wildhüter','wVIII'],['gosse','Schreiberwerkstatt','wIX'],['tiefe','Archiv der Alten','wX'],['gildenring','Große Handelsbörse','gIII'],['gildenring','Halle der Meisterstücke','gIV'],['gildenring','Karawanenhof','gV'],['gildenring','Halle der Berufsausbildung','gVI'],['tempel','Klosterbrauerei','']])assert.equal(await an(l,o),want,o);
  const auf=async id=>{await page.evaluate(id=>{U.view='story';render();return window.offen=libOpen(id)},id);await page.waitForFunction(()=>document.querySelector('[data-folio-reader]')?.dataset.folioReady==='1',undefined,{timeout:20000})};
  const stand=()=>page.evaluate(()=>JSON.stringify({h:H(),mats:S.mats,know:S.rc11Knowledge,loc:S.locationKnowledge,quests:S.quests,sq:S.sq,log:S.log.length}));
  const ids=await page.evaluate(([W,G])=>LIB_BOOKS.filter(b=>b.s===W||b.s===G).map(b=>b.id),[W,G]);assert.equal(ids.length,16);
  for(const viewport of [{width:390,height:844},{width:1280,height:800}]){
   await page.setViewportSize(viewport);
   for(const [i,id] of ids.entries()){
    await page.evaluate(async()=>{U.view='story';render();save();await flush()});const vor=await stand();await auf(id);
    const b=await page.evaluate(()=>{const e=document.querySelector('#book'),geheim=RCPX.find(r=>e.textContent.includes(r.nm));return {orte:U.book.manuscript.chapters.map(c=>c.title).filter(t=>/^\d+\. /.test(t)),bilder:[...e.querySelectorAll('figure.book-plate img')].map(i=>[i.alt,i.getAttribute('src')]),roh:/!\[|\]\(|https?:|###|<!--|---/.test(e.textContent),geheim:geheim?.nm||'',intern:(e.textContent.match(/im Spiel|Spielregel|Spielkatalog|Redaktion|Reader|Mature|freigeschaltet|KIR-|Glutstahl|Donnerhammer|Samtene/)||[''])[0]}});
    assert.equal(b.roh,false,id);assert.equal(b.intern,'',id);assert.equal(b.geheim,'',id+' names a secret recipe');
    if(i<10){const n=String(i+1).padStart(2,'0');assert.equal(b.orte.length,i?10:11,id);
     const ohne=n==='05'?'Schrottkathedrale':n==='06'?'Jahrmarktplatz':'';
     assert.deepEqual(b.bilder,b.orte.map(t=>[t.replace(/^\d+\. /,''),'assets/wege/'+n+'_'+t.match(/^\d+/)[0].padStart(2,'0')+'.webp']).filter(x=>x[0]!==ohne),id)}
    else assert.equal(b.bilder.length,0);
    let gesehen=0;const N=await page.evaluate(()=>+document.querySelector('[data-folio-reader]').dataset.folioPages);
    for(let k=0;k<N;k++){
     await page.waitForFunction(()=>[...document.querySelectorAll('.folio-field:not(.folio-measure):not([hidden]) figure img')].every(i=>i.complete&&i.naturalWidth));
     const f=await page.evaluate(()=>[...document.querySelectorAll('.folio-field:not(.folio-measure):not([hidden]) figure')].map(e=>{const a=e.getBoundingClientRect(),b=e.closest('.folio-flow').getBoundingClientRect();return a.bottom<=b.bottom+1&&a.top>=b.top-1}));
     gesehen+=f.length;assert(f.every(Boolean),id+' picture cut off, page '+k);
     if(process.env.SHOT&&f.length&&gesehen<3)await page.screenshot({path:process.env.SHOT+'-'+viewport.width+'-'+i+'.png'});
     if(await page.locator('[data-folio-nav="next"]').isDisabled())break;await page.locator('[data-folio-nav="next"]').click();
    }
    assert.equal(gesehen,b.bilder.length,id+' pictures shown');
    await page.evaluate(()=>{U.view='story';render()});assert.equal(await stand(),vor,id+' reading grants nothing');
   }
  }
  // The map knows the places as hearsay, never the secret house.
  const karte=await page.evaluate(()=>({a:S.mapDiscovery['MES-030'],geheim:Object.keys(S.mapDiscovery).filter(id=>id==='KIR-002'),erste:S.libRead}));
  assert(karte.a);assert.deepEqual(karte.geheim,[]);assert.equal(Object.keys(karte.erste).length,16);
  // Adult mode: the twelfth entry stays in the special edition (hafentisch-browser.cjs), the map keeps the secret.
  await page.evaluate(()=>{S.mature=true});await auf(ids[0]);
  const reif=await page.evaluate(()=>({t:U.book.manuscript.chapters.map(c=>c.title),roh:/<!--/.test(document.querySelector('#book').textContent),k:S.mapDiscovery['KIR-002']||''}));
  assert.equal(reif.t.some(t=>/Samtene/.test(t)),false);assert.equal(reif.roh,false);assert.equal(reif.k,'');
  await page.evaluate(()=>{S.mature=false});
  // Animal drawings on the title pages: whole, for exactly the 41 older volumes.
  const tiere=await page.evaluate(()=>LIB_BOOKS.filter(libTier).map(b=>b.id));assert.equal(tiere.length,41);
  for(const viewport of [{width:390,height:844},{width:1280,height:800}]){
   await page.setViewportSize(viewport);
   for(const id of tiere){await auf(id);await page.waitForFunction(()=>[...document.querySelectorAll('.folio-field:not(.folio-measure):not([hidden]) figure img')].every(i=>i.complete&&i.naturalWidth));
    assert.equal(await page.evaluate(()=>document.querySelectorAll('.folio-field:not(.folio-measure):not([hidden]) figure.tier').length),1,viewport.width+' '+id);
    if(process.env.SHOT&&/01-|bestiarium/.test(id))await page.screenshot({path:process.env.SHOT+'-'+viewport.width+'-t-'+id.split('.')[0]+'.png'})}
  }
  // Covers of the two new series exist.
  assert.deepEqual(await page.evaluate(async()=>{const o=[];for(const b of LIB_BOOKS)if(!(await fetch(libCoverSrc(b))).ok)o.push(b.id);return o}),[]);
  assert.deepEqual(fehlt,[]);assert.deepEqual(errors,[]);
  console.log('Reiseführer I–X und Gildenbücher I–VI: Fundorte, 100 Ortsbilder, 41 Tierzeichnungen, 18+ nur auf Wunsch, Lesen ohne Belohnung');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
