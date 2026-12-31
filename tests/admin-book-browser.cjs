'use strict';
const A=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const assetDir='assets/ui_v2/books/';
const assetRows=fs.readFileSync(assetDir+'SHA256SUMS.txt','utf8').trim().split('\n').map(l=>l.trim().split(/\s+/));
A.equal(assetRows.length,17);
for(const [hash,name] of assetRows){A.match(name,/^folio-(?:parchment|0[1-9]|1[0-6])\.webp$/);A.equal(crypto.createHash('sha256').update(fs.readFileSync(assetDir+name)).digest('hex'),hash,name)}
const {chromium,webkit,devices}=require('playwright');
const source=JSON.parse(fs.readFileSync('data/books/liber-duodecim/manifest.json','utf8'));
const texts=source.chapters.map(c=>fs.readFileSync('data/books/liber-duodecim/'+c.path,'utf8'));
const root='http://127.0.0.1:8765/';
const key='book:admin-test:liber-duodecim';
const entry='[data-a="devManuscript"]',finish='[data-a="devManuscriptFinish"]';
const profiles=[[chromium,{}, {width:1280,height:900}],[webkit,devices['iPad Pro 11'],{width:834,height:1194}],[webkit,devices['iPad Pro 11'],{width:1194,height:834}],[chromium,devices['Pixel 7']||{hasTouch:true,isMobile:true},{width:390,height:844}],[webkit,devices['iPhone 13']||{hasTouch:true,isMobile:true},{width:844,height:390}]];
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
 await page.locator('[data-folio-reader][data-folio-ready="1"]').waitFor({timeout:45000});
 A.equal(await page.locator('[data-manuscript-chapter]').count(),12);
 A.deepEqual(await page.evaluate(()=>U.book.manuscript.chapters.map(x=>x.text)),texts);
 const reader=page.locator('[data-folio-reader]'),stage=reader.locator('.folio-stage');
 const ready=()=>page.locator('[data-folio-reader][data-folio-ready="1"]').waitFor({timeout:45000});
 const current=()=>reader.getAttribute('data-folio-index').then(Number);
 const design=await page.evaluate(()=>{
  const root=document.querySelector('[data-folio-reader]'),stage=root.querySelector('.folio-stage'),layout=root.__folioLayout,probe=stage.querySelector('.folio-measure .folio-flow'),left=stage.querySelector('.folio-left'),right=stage.querySelector('.folio-right');
  const box=stage.getBoundingClientRect(),a=left.getBoundingClientRect(),mode=stage.dataset.mode;
  // Verify ALL measured pages, including every individual source text range.
  let maxOverflow=0;const actual=new Map(),expected=new Map();
  for(const ch of layout.chapters)ch.blocks.forEach((b,i)=>expected.set(ch.id+':'+i,b.textContent));
  for(const p of layout.pages){
   probe.replaceChildren(...p.nodes.map(n=>n.cloneNode(true)));
   maxOverflow=Math.max(maxOverflow,probe.scrollHeight-probe.clientHeight,probe.scrollWidth-probe.clientWidth);
   if(p.kind==='chapter')p.ranges.forEach((r,i)=>{
    const key=p.id+':'+r.block,old=actual.get(key)||'';
    if(old.length!==r.start)throw Error('Missing range '+key);
    const text=p.nodes[i].textContent;if(text.length!==r.end-r.start)throw Error('Text length mismatch '+key);
    actual.set(key,old+text);
   });
  }
  probe.replaceChildren();
  const loss=Array.from(expected).filter(([k,v])=>actual.get(k)!==v).map(([k])=>k);
  const toc=layout.pages.filter(p=>p.kind==='toc').flatMap(p=>p.nodes.filter(n=>n.dataset.folioJump).map(n=>({id:n.dataset.folioJump,shown:Number(n.querySelector('.folio-toc-number').textContent),expected:layout.starts[n.dataset.folioJump]+1})));
  const art=getComputedStyle(stage.querySelector('.folio-paper'));
  const v=innerWidth>innerHeight?innerHeight<500?'wide':'spread':'single';
  return {mode,expectedMode:v,displayAspect:box.width/box.height,expectedAspect:VC_FOLIO_SKINS[VC_FOLIO_BOOK_SKIN[U.book.manuscript.id]||'parchment'].aspect/1.25/(mode==='spread'?1:2),leftFraction:(a.left-box.left)/box.width,rightFraction:mode==='spread'?(right.getBoundingClientRect().left-box.left)/box.width:null,textFraction:a.width/box.width,pages:layout.pages.length,loss,maxOverflow,toc,mask:art.maskImage||art.webkitMaskImage,background:art.backgroundImage,visibleRight:!right.hidden,viewportFit:box.left>=0&&box.right<=innerWidth+1&&box.top>=0&&box.bottom<=innerHeight+1,fieldFit:a.left>=box.left&&a.right<=box.right&&a.top>=box.top&&a.bottom<=box.bottom,font:parseFloat(getComputedStyle(left).fontSize)};
 });
 A.equal(design.mode,design.expectedMode);A.ok(design.pages>12);A.deepEqual(design.loss,[]);
 A.ok(design.maxOverflow<=1,'all pages fit');A.equal(design.toc.length,12);A.ok(design.toc.every(x=>x.shown===x.expected),'actual page numbers');
 A.ok(design.viewportFit&&design.fieldFit&&design.font>=14);
 if(design.mode==='wide'){ // a phone held sideways: one wide sheet, a line long enough to read
  A.ok(Math.abs(design.leftFraction-.06)<.004&&Math.abs(design.textFraction-.88)<.004);A.ok(design.displayAspect>1.8,'wide sheet');A.match(design.background,/folio-parchment\.webp/);A.equal(design.visibleRight,false);A.ok(design.pages<900,'fewer pages than the narrow spread had');
 }else{
 const factor=design.mode==='single'?2:1;
 A.ok(Math.abs(design.leftFraction-.1475*factor)<.004,'increased left margin');
 A.ok(Math.abs(design.textFraction-.315*factor)<.004,'unchanged text width');
 if(design.mode==='spread')A.ok(Math.abs(design.rightFraction-.5625)<.004,'right page text offset');
 A.ok(Math.abs(design.displayAspect-design.expectedAspect)<.015,'folio artwork 25% taller, text stays within scaled frame');
 A.match(design.background,/folio-parchment\.webp/);
 if(design.mode==='single'){A.equal(design.visibleRight,false);A.match(design.mask,/linear-gradient/)}else{A.equal(design.visibleRight,true);A.ok(!design.mask||design.mask==='none')}}
 const skins=await page.evaluate(async()=>{
  const results=[];
  for(const [id,s] of Object.entries(VC_FOLIO_SKINS)){
   const img=new Image();img.src=s.image;await img.decode();
   results.push({id,path:s.image,w:img.naturalWidth,h:img.naturalHeight,aspect:s.aspect,
    safe:s.left>0&&s.left+s.width<=.5&&s.right>=.5&&s.right+s.width<=1&&s.top>0&&s.top+s.height<1&&2*(s.left+s.width)<s.fade});
  }
  return results;
 });
 A.equal(skins.length,17);
 A.deepEqual(skins.map(s=>s.path).sort(),assetRows.map(([,name])=>assetDir+name).sort());
 for(const s of skins){
  A.equal(s.w,s.id==='parchment'?1774:1536,s.id+' width');A.equal(s.h,s.id==='parchment'?887:1024,s.id+' height');
  A.equal(s.w/s.h,s.aspect,s.id+' aspect');A.ok(s.safe,s.id+' text fields');
 }
 console.log('PASS 17 full-resolution folio skins, exact checksums, image decode and safe field bounds');
 const tag=page.viewportSize().width+'x'+page.viewportSize().height;
 fs.mkdirSync('book-visuals',{recursive:true});
 await stage.screenshot({path:'book-visuals/'+tag+'-cover.png'});
 const swipe=async forward=>{
  const box=await stage.boundingBox(),x=box.x+box.width*(forward?.86:.14),y=box.y+box.height*.88,xx=box.x+box.width*(forward?.14:.86);
  if(profile.hasTouch){
   // WebKit's Playwright touchscreen API only provides tap. Dispatch actual
   // pointer events with touch coordinates through the native handler.
   await stage.dispatchEvent('pointerdown',{pointerId:8,pointerType:'touch',isPrimary:true,button:0,buttons:1,clientX:x,clientY:y});
   await stage.dispatchEvent('pointerup',{pointerId:8,pointerType:'touch',isPrimary:true,button:0,buttons:0,clientX:xx,clientY:y});
  }else{
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(xx,y,{steps:10});await page.mouse.up();
  }
 };
 const beginning=await current();
 async function turnGeometry(forward){
  // The leaf lives for less than half a second: measure it in the page the moment it appears, not after a round trip.
  await page.evaluate(()=>{window.__blatt=null;const miss=el=>{
   const style=getComputedStyle(el),stage=el.parentElement;
   const anim=el.getAnimations()[0],effect=anim?.effect,frames=effect?.getKeyframes()??[];
   return {side:el.dataset.side,direction:el.dataset.direction,mode:stage.dataset.mode,
    hinge:el.offsetLeft+parseFloat(style.transformOrigin),stageWidth:stage.clientWidth,
    name:style.animationName,from:frames[0]?.transform,to:frames.at(-1)?.transform,
    faces:el.querySelectorAll('.folio-turn-face').length,
    width:el.offsetWidth,height:el.offsetHeight,textFits:[...el.querySelectorAll('.folio-turn-face>.folio-field:not([hidden])')].every(f=>f.offsetLeft>=0&&f.offsetTop>=0&&f.offsetLeft+f.offsetWidth<=el.offsetWidth+1&&f.offsetTop+f.offsetHeight<=el.offsetHeight+1),
    textures:[...el.querySelectorAll('.folio-turn-face')].map(f=>getComputedStyle(f,'::before')).map(c=>({image:c.backgroundImage,clip:c.clipPath})),paper:getComputedStyle(stage.querySelector('.folio-paper')).backgroundImage};
   };const o=new MutationObserver(()=>{const el=document.querySelector('.folio-stage .folio-turn-leaf');if(el){o.disconnect();window.__blatt=miss(el)}});o.observe(document.body,{childList:true,subtree:true})});
  const leaf=stage.locator('.folio-turn-leaf');await swipe(forward);
  const g=await(await page.waitForFunction(()=>window.__blatt)).jsonValue();
  const expectedHinge=g.mode==='single'?g.stageWidth:g.stageWidth/2;
  A.ok(Math.abs(g.hinge-expectedHinge)<=2,'animation is anchored to the book spine');
  A.equal(g.direction,forward?'forward':'back');
  A.equal(g.faces,2);A.ok(g.textFits,'moving text remains inside the leaf');
  A.ok(Math.abs(g.width/(g.mode==='single'?g.stageWidth:g.stageWidth/2)-1)<.012,'turning leaf is one half of the open book');
  A.ok(g.textures.every(t=>t.image===g.paper),'both faces show the open book itself');
  A.ok(g.textures.every(t=>/^polygon/.test(t.clip))&&g.textures[0].clip!==g.textures[1].clip,'cut along the left and the right page edge');
  if(g.mode==='single'&&forward){
   A.equal(g.name,'folio-single-forward');A.match(g.from,/180deg/);A.match(g.to,/0(?:deg)?\)/);A.equal(g.side,'single');
  }else if(forward){
   A.equal(g.name,'folio-forward');A.match(g.to,/-180deg/);A.equal(g.side,'right');A.equal(g.faces,2);
  }else{
   A.equal(g.name,'folio-back');A.match(g.to,/180deg/);
  }
  await leaf.waitFor({state:'detached'});
 }
 const blaettern=async forward=>design.mode==='wide'?swipe(forward):turnGeometry(forward); // the wide sheet changes without a turning leaf
 await blaettern(true);
 await page.waitForFunction(i=>Number(document.querySelector('[data-folio-reader]').dataset.folioIndex)>i,beginning);
 await blaettern(false);
 await page.waitForFunction(i=>Number(document.querySelector('[data-folio-reader]').dataset.folioIndex)===i,beginning);
 await press(reader.locator('[data-folio-nav="contents"]'));
 await stage.screenshot({path:'book-visuals/'+tag+'-contents.png'});
 const lastEntry=stage.locator('[data-folio-jump="chapter-13"]');
 for(let i=0;i<20&&!(await lastEntry.count());i++){await press(reader.locator('[data-folio-nav="next"]'));await stage.locator('.folio-turn-leaf').waitFor({state:'detached'})}
 A.equal(await lastEntry.count(),1,'last TOC entry reachable');await press(lastEntry);
 const anchor=await page.evaluate(()=>U.book.folioAnchor);A.equal(anchor.id,'chapter-13');A.equal(anchor.block,0);
 await stage.screenshot({path:'book-visuals/'+tag+'-chapter.png'});
 // Rotation preserves a semantic character range, not a fragile page number.
 const initial=page.viewportSize(),rotated={width:initial.height,height:initial.width};
 await page.setViewportSize(rotated);
 try{await page.waitForFunction(mode=>{const r=document.querySelector('[data-folio-reader]');return r?.querySelector('.folio-stage')?.dataset.mode===mode&&r.dataset.folioReady==='1'&&r.dataset.folioSize===r.clientWidth+'x'+r.clientHeight&&((r.clientWidth>r.clientHeight)===(mode!=='single'))},design.mode==='single'?rotated.height<500?'wide':'spread':'single',{timeout:45000})}
 catch(e){console.error('Rotation diagnostic',await page.evaluate(()=>{const r=document.querySelector('[data-folio-reader]'),s=r?.querySelector('.folio-stage');return {window:[innerWidth,innerHeight],visual:[visualViewport?.width,visualViewport?.height],reader:[r?.clientWidth,r?.clientHeight],holder:[r?.querySelector('.folio-holder')?.clientWidth,r?.querySelector('.folio-holder')?.clientHeight],mode:s?.dataset.mode,layout:r?.dataset.folioLayout,size:r?.dataset.folioSize,ready:r?.dataset.folioReady}}));throw e}
 A.deepEqual(await page.evaluate(()=>U.book.folioAnchor),anchor);
 A.ok(await page.evaluate(()=>{const r=document.querySelector('[data-folio-reader]'),layout=r.__folioLayout,i=Number(r.dataset.folioIndex),a=U.book.folioAnchor,n=r.querySelector('.folio-stage').dataset.mode==='spread'?2:1;return layout.pages.slice(i,i+n).some(p=>p.id===a.id&&p.ranges.some(x=>x.block===a.block&&x.start<=a.offset&&a.offset<x.end))}));
 await page.setViewportSize(initial);
 await page.waitForFunction(mode=>{const r=document.querySelector('[data-folio-reader]');return r?.querySelector('.folio-stage')?.dataset.mode===mode&&r.dataset.folioReady==='1'&&r.dataset.folioSize===r.clientWidth+'x'+r.clientHeight&&((r.clientWidth>r.clientHeight)===(mode!=='single'))},design.mode,{timeout:45000});
 A.deepEqual(await page.evaluate(()=>U.book.folioAnchor),anchor);
 console.log('PASS folio geometry, exact text, swipe, animation, contents and rotation',tag,JSON.stringify(design));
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
 await press(reader.locator('[data-a="tab"][data-v="story"]'));
 await page.reload();await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
 await press(page.locator('[data-a="continue"][data-n="1"]').first());
 await page.waitForFunction(()=>U.screen==='game'&&!U.busy); // a click during the short recovery after loading is ignored
 A.deepEqual(await state(),after);
 await press(page.locator(entry).first());
 await ready();A.equal(await page.locator(finish).isDisabled(),true);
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
   const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(/Folio layout fallback/.test(m.text()))console.error(m.text())});
   // Actual pinned older main source creates the save; no invented schema.
   await require('./helpers/legacy-settled.cjs').watch(page);await ready(page,root+'legacy/index.html');await seed(page,'admin_dev');await require('./helpers/legacy-settled.cjs').settled(page);
   await ready(page,root+'index.html');await page.locator('[data-a="continue"][data-n="1"]').first().click();
   await page.waitForFunction(()=>U.screen==='game'&&!U.busy); // a click during the short recovery after loading is ignored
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
   if(type===chromium&&!profile.hasTouch){
    const c=await b.newContext({viewport,serviceWorkers:'allow'}),q=await c.newPage();
    try{
     await c.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
     await ready(q,root+'index.html');
     await q.evaluate(async()=>{await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});await navigator.serviceWorker.ready});
     await q.waitForFunction(()=>!!navigator.serviceWorker.controller);
     await seed(q,'admin_dev');
     const expected=['assets/ui_v2/books/folio-parchment.webp','integration/squire/book-catalog.mjs','data/books/liber-duodecim/manifest.json',...source.chapters.map(x=>'data/books/liber-duodecim/'+x.path)];
     A.equal(await q.evaluate(async list=>(await Promise.all(list.map(p=>caches.match(new URL(p,document.baseURI))))).every(Boolean),expected),true);
     await c.setOffline(true);
     await q.locator(entry).first().click();await q.locator('[data-folio-reader][data-folio-ready="1"]').waitFor({timeout:45000});
     A.deepEqual(await q.evaluate(()=>U.book.manuscript.chapters.map(x=>x.text)),texts);
     console.log('PASS first reading after offline boot cache');
    }finally{await c.close()}
   }
   console.log('PASS native manuscript, old-main save, real 25 base EP, replay, reload, normal-reader denial, Chronicle',type.name(),viewport);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
