'use strict';
const A=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const source=JSON.parse(fs.readFileSync('data/books/liber-duodecim/manifest.json','utf8'));
const texts=source.chapters.map(c=>fs.readFileSync('data/books/liber-duodecim/'+c.path,'utf8'));
const root='http://127.0.0.1:8765/';
const key='book:admin-test:liber-duodecim';
const entry='[data-a="devManuscript"]',finish='[data-a="devManuscriptFinish"]';
const profiles=[[chromium,{}, {width:1280,height:900}],[webkit,devices['iPad Pro 11'],{width:834,height:1194}],[webkit,devices['iPad Pro 11'],{width:1194,height:834}],[chromium,devices['Pixel 7']||{hasTouch:true,isMobile:true},{width:390,height:844}]];
async function ready(page,url){await page.goto(url);await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);}
async function seed(page,name){
 await page.locator('[data-a="create"][data-n="1"]').click();
 await page.evaluate(async name=>{dm=()=>{};tutOpen=()=>{};newGame({name,gender:'m',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();save();await flush()},name);
 await page.waitForFunction(()=>!dirty&&!saving);
}
async function play(page,profile){
 const press=l=>profile.hasTouch?l.tap({timeout:15000}):l.click({timeout:15000});
 const state=()=>page.evaluate(k=>({xp:H().xp,level:H().level,revision:S.persist.revision,run:S.persist.run_id,known:rc11Known('mastery',k),ledger:S.persist.ledger.filter(x=>x.id===k),day:S.day,min:S.min,skills:H().skills,echoes:H().echoes,echoBook:H().echoBook,inv:S.inv}),key);
 const before=await state(),xp=await page.evaluate(()=>Math.round(25*(1+M().xpPct/100)));
 A.equal(before.known,false);
 await press(page.locator(entry).first());
 await page.locator('[data-manuscript="draft-liber-duodecim"]').waitFor();
 A.equal(await page.locator('[data-manuscript-chapter]').count(),12);
 A.deepEqual(await page.evaluate(()=>U.book.manuscript.chapters.map(x=>x.text)),texts);
 const design=await page.evaluate(()=>{
  const book=document.querySelector('#book[data-manuscript]'),cover=book.querySelector('.bcover'),chapter=book.querySelector('.bchap'),toc=book.querySelector('.btoc'),button=toc.querySelector('button');
  const box=book.getBoundingClientRect(),vw=document.documentElement.clientWidth;
  return {ink:getComputedStyle(chapter).color,paper:getComputedStyle(chapter).backgroundColor,cover:getComputedStyle(cover).backgroundImage,toc:getComputedStyle(toc).gridTemplateColumns.split(' ').length,font:parseFloat(getComputedStyle(book).fontSize),height:button.getBoundingClientRect().height,overflow:Math.max(0,-box.left,box.right-vw,book.scrollWidth-book.clientWidth),vw};
 });
 A.equal(design.ink,'rgb(52, 39, 28)');
 A.equal(design.paper,'rgb(240, 226, 191)');
 A.match(design.cover,/radial-gradient/);
 A.ok(design.font>=16&&design.height>=44,'readable text and touch targets');
 A.ok(design.overflow<=1,'reader fits viewport');
 A.equal(design.toc,design.vw<=600?1:2);
 const tag=page.viewportSize().width+'x'+page.viewportSize().height;
 fs.mkdirSync('book-visuals',{recursive:true});
 await page.locator('#book .bcover').screenshot({path:'book-visuals/'+tag+'-cover.png'});
 await page.locator('#book .btoc').screenshot({path:'book-visuals/'+tag+'-contents.png'});
 await page.locator('[data-manuscript-chapter]').first().locator('h2').scrollIntoViewIfNeeded();
 await page.screenshot({path:'book-visuals/'+tag+'-chapter.png'});
 console.log('PASS manuscript layout',tag,JSON.stringify(design));

 const chapters=page.locator('[data-manuscript-chapter]');
 for(let i=0;i<12;i++){
  A.equal(await chapters.nth(i).locator('h2').textContent(),texts[i].split('\n')[0].slice(2));
  A.ok((await chapters.nth(i).textContent()).includes('Redaktioneller Quellen- und Unterrichtsvermerk'));
 }
 await press(page.locator('[data-a="devManuscriptChapter"][data-v="chapter-13"]').first());
 A.equal(await page.evaluate(()=>document.activeElement?.textContent),texts[11].split('\n')[0].slice(2));
 A.deepEqual(await state(),before,'reading and navigation are neutral');
 await press(page.locator(finish));
 await page.waitForFunction(()=>!saving&&!dirty);
 A.equal(await page.locator(finish).isDisabled(),true);
 const after=await state();
 A.equal(after.known,true);A.equal(after.revision,before.revision+1);
 A.equal(after.run,before.run);A.equal(after.ledger.length,1);A.equal(after.ledger[0].r.baseXP,25);
 A.equal(after.level,before.level);A.equal(after.xp-before.xp,xp);
 for(const k of ['day','min','skills','echoes','echoBook','inv'])A.deepEqual(after[k],before[k],k);
 // Replay a real dispatch from a stale button; no second XP or receipt.
 await page.evaluate(()=>{const b=document.createElement('button');b.dataset.a='devManuscriptFinish';document.body.append(b);b.click();b.remove()});
 A.deepEqual(await state(),after);
 await press(page.locator('[data-a="tab"][data-v="story"]').first());
 await page.reload();await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
 await press(page.locator('[data-a="continue"][data-n="1"]').first());
 await page.waitForFunction(()=>U.screen==='game');
 A.deepEqual(await state(),after);
 await press(page.locator(entry).first());
 await page.locator('[data-manuscript]').waitFor();A.equal(await page.locator(finish).isDisabled(),true);
 await page.evaluate(()=>openBook());
 await page.locator('#book .bcover h1').waitFor();
 A.equal(await page.locator('#book .bcover h1').textContent(),'Chroniken von Valcrest');
 A.equal(await page.locator('[data-manuscript]').count(),0);
}
(async()=>{
 for(const [type,profile,viewport] of profiles){
  const b=await type.launch({headless:true});
  try{
   const ctx=await b.newContext({...profile,viewport,serviceWorkers:'block'});
   await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
   // Actual pinned older main source creates the save; no invented schema.
   await ready(page,root+'legacy/index.html');await seed(page,'admin_dev');
   await ready(page,root+'index.html');await page.locator('[data-a="continue"][data-n="1"]').first().click();
   await page.waitForFunction(()=>U.screen==='game');
   await play(page,profile);A.deepEqual(errors,[]);
   await ctx.close();
   const other=await b.newContext({...profile,viewport,serviceWorkers:'block'});
   await other.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const p=await other.newPage();await ready(p,root+'index.html');await seed(p,'Normaler Leser');
   A.equal(await p.locator(entry).count(),0);
   await p.evaluate(()=>{const b=document.createElement('button');b.dataset.a='devManuscript';document.body.append(b);b.click();b.remove()});
   A.equal(await p.locator('[data-manuscript]').count(),0);
   A.equal(await p.evaluate(k=>rc11Known('mastery',k),key),false);
   await other.close();
   if(type===chromium){
    const c=await b.newContext({viewport,serviceWorkers:'allow'}),q=await c.newPage();
    try{
     await c.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
     await ready(q,root+'index.html');
     await q.evaluate(async()=>{await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});await navigator.serviceWorker.ready});
     await q.waitForFunction(()=>!!navigator.serviceWorker.controller);
     await seed(q,'admin_dev');
     const expected=['integration/squire/book-catalog.mjs','data/books/liber-duodecim/manifest.json',...source.chapters.map(x=>'data/books/liber-duodecim/'+x.path)];
     A.equal(await q.evaluate(async list=>(await Promise.all(list.map(p=>caches.match(new URL(p,document.baseURI))))).every(Boolean),expected),true);
     await c.setOffline(true);
     await q.locator(entry).first().click();await q.locator('[data-manuscript]').waitFor();
     A.deepEqual(await q.evaluate(()=>U.book.manuscript.chapters.map(x=>x.text)),texts);
     console.log('PASS first reading after offline boot cache');
    }finally{await c.close()}
   }
   console.log('PASS native manuscript, old-main save, real 25 base EP, replay, reload, normal-reader denial, Chronicle',type.name(),viewport);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
