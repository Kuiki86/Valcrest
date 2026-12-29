'use strict';
// Herbarium Valcrestis I-X: alchemy kitchens in every district offer the volumes, sick
// rooms offer volumes I and VIII; the reader shows a plate per plant and never cuts one in half.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const HB=n=>'book-herbarium-valcrestis.0'+n;
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{for(const viewport of [{width:390,height:844},{width:1280,height:800}]){
  const page=await browser.newPage({viewport,serviceWorkers:'block'}),errors=[],plates=new Set();
  page.on('pageerror',e=>errors.push(e.message));
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="500" height="800"><rect width="500" height="800" fill="#dcc9a0"/><circle cx="250" cy="300" r="150" fill="#6a8a4a"/></svg>';
  await page.route(u=>u.hostname!=='127.0.0.1',r=>{if(!r.request().url().startsWith('https://thumb.wikimedia.org/wikipedia/commons/thumb/'))return r.abort();plates.add(r.request().url());return r.fulfill({contentType:'image/svg+xml',body:svg})});
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.evaluate(()=>{tutOpen=()=>{};dm=()=>{};newGame({name:'Test',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal()});
  const here=(loc,ort)=>page.evaluate(([loc,ort])=>{S.loc=loc;S.scene={loc,ort};return libHere().map(h=>h.b.id).filter(i=>i.includes('herbarium')).map(i=>+i.match(/\.(\d\d)/)[1]).join(' ')},[loc,ort]);
  const ALL='1 2 3 4 5 6 7 8 9 10';
  for(const [loc,ort,want] of [['arkanum','Alchemieküche',ALL],['gosse','Versteckte Alchemieküche',ALL],['gildenring','Alchemistengilde',ALL],['tempel','Hospital der Zwölf','1 8'],['arkanum','Arkane Krankenstation','1 8'],['gosse','Heilerstube ohne Namen','1 8'],['steinbezirk','Haus der Hebammen','1'],['arkanum','Gewächshaus','1 2 5 6 10'],['hain','Hütte der Kräuterfrau','1 2 3 10'],['hain','Garten der giftigen Pflanzen','2 3 8'],['hain','Lichtung der Irrlichter','6 9'],['hain','Pilzhöhlen','3'],['hafen','Badehaus der Gezeiten','4'],['hafen','Leichenschauhaus','8'],['kronhuegel','Wintergarten','2'],['kronhuegel','Königliche Orangerie','5'],['arkanum','Vergleichslabor','7'],['arkanum','Kristallzuchtlabor',''],['gosse','Suppenküche der alten Marga',''],['tempel','Klosterbrauerei','']])assert.equal(await here(loc,ort),want,loc+' / '+ort);
  const ids=await page.evaluate(()=>LIB_BOOKS.filter(b=>b.s==='herbarium-valcrestis').map(b=>b.id));assert.equal(ids.length,10);
  for(const id of ids){
   await page.evaluate(id=>{U.view='story';render();return libOpen(id)},id);
   await page.waitForFunction(()=>document.querySelector('[data-folio-reader]')?.dataset.folioReady==='1',undefined,{timeout:20000});
   const r=await page.evaluate(()=>{const src=document.querySelector('#book');return{chapters:U.book.manuscript.chapters.map(c=>c.title),figs:src.querySelectorAll('figure.book-plate').length,raw:/!\[|\]\(|wikimedia|\|---/.test(src.textContent),notes:/Entwurf|Spielkatalog|Forschungsstand|im Spiel|fiktiv|Brausystem|Platzhalter/i.test(src.textContent),facts:src.querySelectorAll('.book-fact').length}});
   assert.equal(r.chapters.filter(t=>/^\d\d – /.test(t)).length,16,id+JSON.stringify(r.chapters));assert.equal(r.figs,16);assert.equal(r.raw,false,'no raw markdown');assert.equal(r.notes,false,'no editorial notes');assert(r.facts>=16*6);
   // Turn every page: each plate appears exactly once and lies fully inside its page.
   let seen=0;const total=await page.evaluate(()=>+document.querySelector('[data-folio-reader]').dataset.folioPages);
   await page.emulateMedia({reducedMotion:'reduce'});
   for(let k=0;k<total;k++){
    await page.waitForFunction(()=>[...document.querySelectorAll('.folio-field:not(.folio-measure):not([hidden]) figure img')].every(i=>i.complete&&i.naturalWidth));
    const f=await page.evaluate(()=>[...document.querySelectorAll('.folio-field:not(.folio-measure):not([hidden]) figure')].map(e=>{const a=e.getBoundingClientRect(),b=e.closest('.folio-flow').getBoundingClientRect(),i=e.querySelector('img').getBoundingClientRect();return a.bottom<=b.bottom+1&&a.top>=b.top-1&&i.width>30&&i.height>60?'ok':JSON.stringify([a.top,a.bottom,b.top,b.bottom,i.width,i.height])}));
    seen+=f.length;assert(f.every(x=>x==='ok'),id+' plate cut off, page '+k+' '+f);
    if(process.env.SHOT&&f.length&&seen<3)await page.waitForTimeout(400),await page.screenshot({path:process.env.SHOT+'-'+viewport.width+'-'+id.match(/\d\d/)[0]+'.png'});
    if(await page.locator('[data-folio-nav="next"]').isDisabled())break;await page.locator('[data-folio-nav="next"]').click();
   }
   assert.equal(seen,16,id+' plates shown');
  }
  assert(plates.size>=95,'plates requested: '+plates.size);
  // volumes I and VI and the garden plants are painted by the author and lie in the game itself
  const own=await page.evaluate(async()=>{const o=[];for(const [v,f] of [['01','01_Herba_Medicinalis'],['06','06_Herba_Arcana']]){const t=await(await fetch('data/books/bibliotheca-valcrestis/texts/herbarium-valcrestis/'+f+'.md')).text(),b=[...t.matchAll(/^## (\d\d) – (.+)$[\s\S]*?^!\[(.*?)\]\((\S+) /gm)];o.push(b.length===16&&b.every(x=>x[2]===x[3]&&x[4]==='assets/herbarium/'+v+'_'+x[1]+'.webp'))}
   for(const k of PFLANZEN){const d=document.createElement('div');d.innerHTML=ico(k,'#fff',24);const i=d.querySelector('img');await i.decode();o.push(!!MATS[k]&&i.naturalWidth===256)}return o});assert.deepEqual(own,Array(8).fill(true));
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Herbarium I–X: Fundorte, 160 Tafeln, Merkmalslisten, kein Bild angeschnitten');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
