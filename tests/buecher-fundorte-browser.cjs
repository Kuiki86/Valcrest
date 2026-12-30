'use strict';
// Bibliotheca Valcrestis in play: searching at a DM_FUNDORTE placement shows at most
// three book covers under the DM answer; tapping one opens the book in the folio
// reader. Reading is neutral (no EP). Read marks survive save and reload.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'}),errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.evaluate(()=>{
   tutOpen=()=>{};window.realDM=dm;dm=()=>{};
   newGame({name:'Test',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});
   closeModal();dm=window.realDM;window.slotB=U.slot||1;
  });
  // One DM turn at a place; the DM answer keeps the scene where it is.
  const search=(loc,ort,text)=>page.evaluate(async([loc,ort,text])=>{
   S.loc=loc;S.scene={loc,ort};S.combat=null;U.view='story';
   const a={kind:'free',text,say:text},prompt=buildPrompt({...a});
   dmSample=async()=>({j:{narration:'Du siehst dich um.',minuten:10,safe:true,szene:{ort},options:[]}});
   await dm(a);render();
   const e=S.log.filter(x=>x.who==='dm').slice(-1)[0];
   return {books:e.books||[],hint:/BÜCHERFUND/.test(prompt),hinted:(prompt.match(/BÜCHERFUND[^\n]*/)||[''])[0],covers:e.books?[...document.querySelectorAll('.story .libshelf')].pop().querySelectorAll('.libcover').length:0};
  },[loc,ort,text]);
  const xp0=await page.evaluate(()=>H().xp);

  let r=await search('arkanum','Kartenkammer beim Observatorium','Ich durchsuche die Regale nach Büchern.');
  assert.deepEqual(r.books,['book-chronica-magorum.01-der-mann-der-den-himmel-vermessen-wollte']);
  assert.equal(r.hint,true,'the DM is told which books are found');assert.match(r.hinted,/Der Mann, der den Himmel vermessen wollte/);
  assert.equal(r.covers,1);

  r=await search('arkanum','Kartenkammer beim Observatorium','Ich frage den Wächter nach dem Weg.');
  assert.deepEqual(r.books,[],'no search, no books');assert.equal(r.hint,false);

  r=await search('gosse','Kartenkammer','Ich suche nach Büchern.');
  assert.deepEqual(r.books,[],'placement is bound to its district');

  // Open shelves of the academy library: never more than three, and the next search rotates.
  r=await search('arkanum','Bibliotheksgalerie','Ich stöbere in den Büchern.');
  assert.equal(r.books.length,3);assert.equal(r.covers,3);
  const first=r.books;
  r=await search('arkanum','Bibliotheksgalerie','Ich suche weiter in den Regalen.');
  assert.equal(r.books.length,3);assert.equal(r.books.filter(id=>first.includes(id)).length,0,'second search offers other books');
  assert(!r.books.includes('book-chronica-magorum.10-der-erste-magier'),'sealed stock is not on the open shelves');

  // Forbidden tower: only after ARK-054 is discovered.
  r=await search('arkanum','Verbotener Bücherturm','Ich durchsuche die Regale.');
  assert.deepEqual(r.books,[]);
  await page.evaluate(()=>{S.locationKnowledge={...(S.locationKnowledge||{}),discovered:[...(S.locationKnowledge?.discovered||[]),'ARK-054']}});
  r=await search('arkanum','Verbotener Bücherturm','Ich durchsuche die Regale.');
  assert.equal(r.books.length,3);assert.equal(r.books[0],'folio-draft-umbrae','one forbidden folio per search (decision 159)');assert.equal(r.books.filter(id=>id.startsWith('book-liber-prohibitus.')).length,2);

  // District libraries, schools and workshops hold single volumes; a book at its own
  // placement ranks before the academy's open shelf.
  r=await search('messing','Gilde der Uhrmacher','Ich stöbere in den Büchern.');
  assert.deepEqual(r.books,['book-chronica-obscura.chronica-obscura-iv-die-stunde-die-niemals-endete']);
  r=await search('steinbezirk','Öffentliche Bibliothek','Ich suche in den Regalen.');
  assert.equal(r.books.length,3);
  const stein=['book-chronica-magorum.02-die-magierin-die-niemals-siegte','book-chronica-magorum.06-der-garten-der-tausend-jahre','book-chronica-magorum.09-der-baumeister-der-unendlichkeit','book-chronica-obscura.chronica-obscura-iv-die-stunde-die-niemals-endete','book-herbarium-valcrestis.01-herba-medicinalis','book-wege-und-orte-valcrestis.06-steinbezirk'];
  assert(r.books.every(id=>stein.includes(id)),JSON.stringify(r.books));
  r=await search('arkanum','Bibliothek der ungelebten Geschichten','Ich durchsuche die Regale.');
  assert.equal(r.books[0],'book-chronica-obscura.chronica-obscura-viii-der-spiegel-der-ungelebten-leben','own placement first');
  assert.equal(r.books.length,3);
  r=await search('tempel','Klosterbrauerei','Ich suche nach Büchern.');
  assert.deepEqual(r.books,[],'brewery is no library');
  // Obscura VII: the volume title line is front matter, not a chapter.
  const vii=await page.evaluate(async()=>{const b=LIB_BY['book-chronica-obscura.chronica-obscura-vii-die-kathedrale-ohne-gott'];const t=await (await fetch(new URL(LIB_BASE+b.f,document.baseURI))).text();const p=libParse(t,b.t);return {first:p.chapters[0].title,front:p.front,n:p.chapters.length,dash:/ -- /.test(t)}});
  assert.equal(vii.first,'Prolog – Die zwölf leeren Altäre');assert.match(vii.front,/Severin Ahl/);assert(!vii.front.includes('Die Kathedrale ohne Gott'));assert.equal(vii.dash,false);
  // The Obscura volumes use "###" chapters below a "##" volume line.
  r=await search('steinbezirk','alter Kornspeicher','Ich suche im Wartungsgang.');
  assert.deepEqual(r.books,['book-chronica-obscura.chronica-obscura-i-die-stadt-unter-der-stadt']);

  // Tap the cover: the folio reader opens this book.
  await page.waitForFunction(()=>[...document.querySelectorAll('.libcover img')].every(i=>i.complete&&i.naturalWidth>0));
  await page.locator('.libcover').last().click();
  await page.waitForFunction(()=>U.view==='book'&&U.book?.kind==='library'&&!U.book.loading,undefined,{timeout:15000});
  await page.waitForFunction(()=>document.querySelector('[data-folio-reader]')?.dataset.folioReady==='1',undefined,{timeout:15000});
  const opened=await page.evaluate(()=>({id:U.book.id,err:!!U.book.error,chapters:U.book.manuscript.chapters.map(c=>c.title),front:U.book.manuscript.front,pages:+document.querySelector('[data-folio-reader]').dataset.folioPages,read:!!S.libRead?.[U.book.id],xp:H().xp}));
  assert.equal(opened.err,false);assert.equal(opened.chapters[0],'Prolog – Die vierzehnte Stufe');assert.match(opened.front,/Band I – Die Stadt unter der Stadt/);
  assert(opened.chapters.includes('Prolog – Die vierzehnte Stufe')&&opened.chapters.includes('Epilog – Die Stadt, die niemals starb'),JSON.stringify(opened.chapters));
  assert(opened.pages>5,'book is paginated');assert.equal(opened.read,true);assert.equal(opened.xp,xp0,'reading is neutral');
  await page.locator('[data-folio-nav="next"]').click();
  await page.waitForFunction(()=>document.querySelector('[data-folio-reader]').dataset.folioIndex!=='0');

  // Every book file loads and splits into chapters.
  const all=await page.evaluate(async()=>{const bad=[];for(const b of LIB_BOOKS){const r=await fetch(new URL(LIB_BASE+b.f,document.baseURI));const t=r.ok?await r.text():'';const c=r.ok?libChapters(t,b.t):[];if(!r.ok||c.length<3||c.some(x=>!x.text.trim()))bad.push(b.id+':'+r.status+':'+c.length)}return {n:LIB_BOOKS.length,bad}});
  assert.equal(all.n,60);assert.deepEqual(all.bad,[]);
  // Every book has its pictogram cover, and the shown covers are decoded images.
  const covers=await page.evaluate(async()=>{const bad=[];for(const b of LIB_BOOKS){const r=await fetch(new URL(libCoverSrc(b),document.baseURI));if(!r.ok||!/^<svg/.test((await r.text()).trim()))bad.push(libCoverSrc(b))}return bad});
  assert.deepEqual(covers,[]);

  // Back to the story; read mark survives save and reload.
  await page.locator('.folio-reader [data-a="tab"][data-v="story"]').click();
  await page.waitForFunction(()=>U.view==='story');
  const slot=await page.evaluate(async()=>{save();await flush();return window.slotB});
  await page.waitForFunction(()=>!saving&&!dirty);
  await page.reload();
  await page.locator('[data-a="continue"][data-n="'+slot+'"]').first().click();
  await page.waitForFunction(()=>U.screen==='game');
  const after=await page.evaluate(()=>({read:Object.keys(S.libRead||{}),covers:document.querySelectorAll('.libcover').length,readCover:document.querySelectorAll('.libcover.read').length}));
  assert.deepEqual(after.read,['book-chronica-obscura.chronica-obscura-i-die-stadt-unter-der-stadt']);
  assert(after.covers>=1&&after.readCover>=1,'covers stay in the story after reload');
  assert.deepEqual(errors,[]);
  console.log('Bücherfund: max. 3 Cover, Rotation, Turm-Sperre, Leser öffnet, neutral, Speichern ok');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
