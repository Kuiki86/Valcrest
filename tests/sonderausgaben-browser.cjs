'use strict';
// Special editions: found only at their place and only after the ordinary volume was opened;
// every chapter has to be read; one echo or the materials between the pages, once, also after
// re-reading and reloading.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
const M=JSON.parse(fs.readFileSync('data/books/bibliotheca-valcrestis/special-editions.json','utf8')),REG=fs.readFileSync('data/locations/registry.json','utf8');
const PLACE={'ark-forbidden-library':['arkanum','Verbotener Bücherturm'],'krh-treasury':['kronhuegel','Königliche Schatzkammer'],'hai-poison-garden':['hain','Garten der giftigen Pflanzen'],'gil-fechthalle':['gildenring','Fechthalle'],'hai-jagdpavillon':['hain','Alter Jagdpavillon'],'kir-kapelle-verlorene':['tempel','Kapelle der Verlorenen'],'tie-ruinen-der-alten':['tiefe','Ruinen der Alten'],'ark-sternwarte':['arkanum','Sternwarte'],'gil-auktionshaus':['gildenring','Auktionshaus der Kuriositäten'],'mes-erfinderfriedhof':['messing','Erfinderfriedhof'],'haf-alter-leuchtturm':['hafen','Alter Leuchtturm'],'mes-schrottkathedrale':['messing','Schrottkathedrale'],'ark-kuriositaeten':['arkanum','Magisches Kuriositätenkabinett'],'hai-garten-jahreszeiten':['hain','Garten der Jahreszeiten']};
// The supplements with a puzzle (Beilagen) have their own test: beilagen-browser.cjs.
const ALT=M.editions.filter(e=>!e.raetsel&&!e.preis); // the prize has hafentisch-browser.cjs
(async()=>{
 for(const l of M.locations)assert(REG.includes('"'+l.sublocationId+'"'),'registered place '+l.sublocationId);
 assert.equal(M.editions.length,20);
 for(const k of ['id','titleId','locationId','rumor'])assert.equal(new Set(M.editions.filter(e=>!e.preis).map(e=>e[k])).size,19,'einmalig: '+k);
 assert.equal(new Set(M.editions.map(e=>e.rewards[0]).filter(r=>r.kind==='echo').map(r=>r.id)).size,15,'jedes Echo nur einmal');
 // The afterword tells the reward, it never names an effect, a number of it or a reward word (KONZEPT_ALTE_ABSCHRIFTEN).
 for(const e of M.editions)assert.doesNotMatch(e.afterword.text,/Echo|Prozent|%|Initiative|Rüstungsklasse|\bRK\b|Lebenspunkt|kritisch|Essenz|Belohnung/i,e.id);
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
  await page.goto('http://127.0.0.1:8765/index.html');
  const fresh=()=>page.evaluate(()=>{tutOpen=()=>{};dm=()=>{};newGame({name:'Test',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();window.slotB=U.slot||1});
  const at=(loc,ort)=>page.evaluate(([loc,ort])=>{S.loc=loc;S.scene={loc,ort};U.view='story';render();return {pick:libPick(),dm:libDM({kind:'free',text:'Ich suche nach Büchern.'})}},[loc,ort]);
  const open=async id=>{await page.evaluate(id=>{U.view='story';render();return window.offen=libOpen(id)},id);await page.waitForFunction(()=>document.querySelector('[data-folio-reader]')?.dataset.folioReady==='1',undefined,{timeout:20000})};
  const echoes=()=>page.evaluate(()=>({on:H().echoes.slice(),book:H().echoBook.slice(),xp:H().xp,skills:H().skills.length}));
  const finish=page.locator('[data-a="libFinish"]');
  await fresh();await page.waitForFunction(()=>!!libEditions);

  // Rumour, place and precondition for all of them.
  for(const e of ALT){
   const [loc,ort]=PLACE[e.locationId];
   if(e.locationId==='ark-forbidden-library'){
    await page.evaluate(id=>{S.libRead={...(S.libRead||{}),[id]:1}},e.titleId);
    assert.equal((await at(loc,ort)).pick.includes(e.id),false,'secret tower must be discovered');
    await page.evaluate(()=>{window.gate0=libGateOpen;libGateOpen=id=>id==='ARK-054'||gate0(id);delete S.libRead});
   }
   assert.equal((await at(loc,ort)).pick.includes(e.id),false,'ordinary volume first: '+e.id);
   await open(e.titleId);
   assert.equal(await page.locator('[data-lib-status]').innerText(),e.rumor);assert.equal(await finish.count(),0);
   assert(e.afterword.title&&e.afterword.text.length>400);assert.equal((await page.locator('#book').textContent()).includes(e.afterword.title),false,'afterword only in the old copy');
   const r=await at(loc,ort);assert.equal(r.pick[0],e.id);assert(r.pick.length<=3);assert.match(r.dm,/seltene alte Abschrift/);
   assert.equal(r.dm.includes('Echo'),false,'the DM hint does not name a reward');
   assert.equal((await at('steinbezirk','Öffentliche Bibliothek')).pick.includes(e.id),false);
  }

  // Read the shortest one page by page.
  const ed=M.editions.find(e=>e.locationId==='hai-poison-garden'),[loc,ort]=PLACE[ed.locationId],b0=await echoes();
  await at(loc,ort);await open(ed.id);
  assert.equal(await page.evaluate(()=>U.book.manuscript.chapters.at(-1).title),ed.afterword.title);
  assert.match(await page.locator('#book').textContent(),/kann jeder Treffer ein giftiger Biss sein/);
  assert.equal(await finish.isDisabled(),true);
  await page.evaluate(()=>libFinish());assert.deepEqual(await echoes(),b0,'opening gives nothing');
  // Jumping to the end is not reading.
  await page.evaluate(()=>{const r=document.querySelector('[data-folio-reader]'),l=r.__folioLayout,ids=Object.keys(l.starts);const b=document.createElement('button');b.dataset.folioJump=ids[ids.length-1];r.append(b);b.click();b.remove()});
  assert.equal(await finish.isDisabled(),true,'a jump to the last chapter is not enough');
  await page.locator('[data-folio-nav="contents"]').click();
  const next=page.locator('[data-folio-nav="next"]');
  for(let i=0;i<12;i++)await next.click();
  const part=await page.evaluate(id=>S.libEd[id].length,ed.id);assert(part>0);
  // Closing and reopening keeps finished chapters.
  await open(ed.id);assert.match(await page.locator('[data-lib-status]').innerText(),new RegExp('Gelesen: '+part+' von'));
  if(process.env.SHOT)await page.screenshot({path:process.env.SHOT});
  await page.locator('[data-folio-nav="contents"]').click();
  while(await next.isEnabled())await next.click();
  if(process.env.SHOT2)await page.screenshot({path:process.env.SHOT2});
  assert.equal(await finish.isEnabled(),true,'all chapters read');assert.deepEqual(await echoes(),b0,'turning pages gives nothing');
  await finish.click();
  const b1=await echoes(),key=ed.rewards[0].id;
  assert.deepEqual(b1.on,[...b0.on,key]);assert.equal(b1.xp,b0.xp);assert.equal(b1.skills,b0.skills);
  assert.equal(await page.evaluate(()=>U.view),'story','the book closes so the echo message is visible');
  await open(ed.id);assert.equal(await finish.isDisabled(),true);
  await page.evaluate(()=>{libFinish();libFinish()});assert.deepEqual(await echoes(),b1,'only once');
  assert.equal((await at(loc,ort)).pick.includes(ed.id),false,'no longer offered');

  // Even with the echo gone from the save, the receipt prevents a second award after reload.
  await page.evaluate(async k=>{H().echoes=H().echoes.filter(x=>x!==k);H().echoBook=H().echoBook.filter(x=>x!==k);U.view='story';render();save();await flush()},key);
  await page.waitForFunction(()=>!saving&&!dirty);const slot=await page.evaluate(()=>window.slotB);
  await page.reload();await page.locator('[data-a="continue"][data-n="'+slot+'"]').first().click();await page.waitForFunction(()=>libAllowed()&&!!libEditions);
  await open(ed.id);assert.equal(await finish.isDisabled(),true);await page.evaluate(()=>libFinish());
  assert.equal((await echoes()).on.includes(key),false,'receipt survives reload');

  // Echo already owned: the copy is not offered. Full slots: the echo goes to the soul book and the usual choice opens.
  await fresh();const e2=M.editions.find(e=>e.locationId==='krh-treasury'),k2=e2.rewards[0].id,[l2,o2]=PLACE[e2.locationId];
  await page.evaluate(([t,k])=>{S.libRead={[t]:1};H().echoBook=[k]},[e2.titleId,k2]);
  assert.equal((await at(l2,o2)).pick.includes(e2.id),false,'owned echo');
  await page.evaluate(k=>{H().echoBook=[];H().echoes=Object.keys(ECHO).filter(x=>x!==k).slice(0,echoSlots())},k2);
  await at(l2,o2);await open(e2.id);await page.evaluate(()=>{const q=U.book;S.libEd={[q.id]:q.manuscript.chapters.map(c=>c.id)};libStatusUpdate(q)});
  await finish.click();await page.locator('[data-a="echoSwap"][data-i="-1"]').click();
  const b2=await echoes();assert.equal(b2.on.includes(k2),false);assert(b2.book.includes(k2));
  // Loot between the pages: exactly the listed materials, once, no echo, also after reload.
  await fresh();const mats=()=>page.evaluate(()=>JSON.parse(JSON.stringify(H().mats)));
  for(const e of M.editions.filter(e=>e.rewards[0].kind==='material')){
   const [l,o]=PLACE[e.locationId];await page.evaluate(t=>{S.libRead={...(S.libRead||{}),[t]:1}},e.titleId);assert((await at(l,o)).pick.includes(e.id));
   const m0=await mats(),e0=await echoes();await open(e.id);await page.evaluate(()=>libFinish());assert.deepEqual(await mats(),m0,'unread gives nothing');
   await page.evaluate(()=>{const q=U.book;S.libEd={...(S.libEd||{}),[q.id]:q.manuscript.chapters.map(c=>c.id)};libStatusUpdate(q)});
   await finish.click();const want={...m0};for(const r of e.rewards)want[r.id]=(want[r.id]||0)+r.count;
   assert.deepEqual(await mats(),want,e.id);assert.deepEqual(await echoes(),e0,'materials only');
   assert.match(await page.evaluate(()=>S.log.at(-1).text),/^Zwischen den Seiten lag etwas: \d× /);
   await open(e.id);assert.match(await page.locator('[data-lib-status]').innerText(),/bereits an dich genommen/);
   await page.evaluate(()=>{libFinish();libFinish()});assert.deepEqual(await mats(),want,'only once');assert.equal((await at(l,o)).pick.includes(e.id),false);
  }
  const m1=await mats();await page.evaluate(async()=>{U.view='story';render();save();await flush()});await page.waitForFunction(()=>!saving&&!dirty);const slot2=await page.evaluate(()=>window.slotB);
  await page.reload();await page.locator('[data-a="continue"][data-n="'+slot2+'"]').first().click();await page.waitForFunction(()=>libAllowed()&&!!libEditions);
  for(const e of M.editions.filter(e=>e.rewards[0].kind==='material')){await open(e.id);await page.evaluate(()=>libFinish())}assert.deepEqual(await mats(),m1,'loot receipt survives reload');
  // Every volume has its own binding, an old copy another one than the ordinary volume, and each page outline is complete.
  const einband=await page.evaluate(()=>({buch:[...LIB_BOOKS,...FOL_BOOKS].map(b=>[b.s,vcFolioSkinId(b.id)]),alt:Object.values(libEditions.by).map(b=>[vcFolioSkinId(b.id),vcFolioSkinId(b.ed.titleId)]),
   pfad:Object.entries(VC_FOLIO_SKINS).map(([k,x])=>{const n=x.page.split(' ').map(Number);return[k,n.length%2===0&&n.length>=20&&n.every((v,i)=>v>0&&v<=(i%2?100:50)),CSS.supports('clip-path',vcFolioPagePath(x,'right'))]})}));
  for(const serie of new Set(einband.buch.map(x=>x[0]))){const l=einband.buch.filter(x=>x[0]===serie).map(x=>x[1]);assert.equal(new Set(l).size,l.length,serie+': jeder Band sieht anders aus')}
  assert.equal(new Set(einband.buch.map(x=>x[1])).size,16,'alle Einbände kommen vor');
  assert.ok(einband.alt.length&&einband.alt.every(([a,b])=>a!==b),'Alte Abschrift ist ein anderes Buch');
  assert.deepEqual(einband.pfad.filter(x=>!x[1]||!x[2]),[],'Seitenumriss je Einband');
  assert.deepEqual(errors,[]);
  console.log('Sonderausgaben: Gerücht, Fundort, vollständiges Lesen, ein Echo oder Beute zwischen den Seiten, keine Doppelvergabe');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
