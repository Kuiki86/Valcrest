'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const source=require('./helpers/game-source.cjs').html();
const end=require('./helpers/game-source.cjs').END;
assert(source.includes(end));
const bridge="window.__qa2={ready:()=>!U.loading,bagWidths:()=>[20,21,24,25,30,31,35].map(n=>vcBagPreferredCols(n,5)),init:()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'QA2',gender:'m',origin:'gosse',st:{STR:10,GES:14,KON:12,INT:10,WEI:12,CHA:13},skills:[],mature:false,look:1});S.loc='gildenring';S.min=600;S.flags={};H().profs.Schmied={lvl:1,xp:0};H().mats.erz=10;H().mats.holz=10;S.unl=S.unl||{};S.unl.talente=true;render()},bags:()=>{const base=S.inv.capacity,old=S.inv.items.length;const bags=['rucksack','rucksack_klein','guerteltasche','rucksack'].map(id=>makeItem(id,0));S.inv.items.push(...bags);const ok=bags.map(it=>vcBagEquip(it));const full=S.inv.capacity;const edge=vcBagCell((full-1)%COLS,Math.floor((full-1)/COLS)),outside=vcBagCell(full%COLS,Math.floor(full/COLS));vcBagUnequip(bags[1]);const shrunk=S.inv.capacity,slots=vcBagSlots().length,kept=S.inv.items.length===old+4;S.inv.items=S.inv.items.filter(i=>!bags.includes(i));bagSync();render();return {base,full,shrunk,slots,ok,edge,outside,kept,restored:S.inv.capacity}},view:v=>{closeModal();U.view=v;render();scrollTo(0,0)},hero:t=>{closeModal();U.view='hero';U.htab=t;render();scrollTo(0,0)},dialog:k=>{closeModal();S.loc=k==='shop'?'messing':'gildenring';S.day=1;S.min=600;U.busy=false;S.combat=null;U.vcShopCat='all';if(k==='shop'){S.shops={messing:[makeItem('dolch',0)]};modal(shopModal())}else if(k==='dmx')modal(dmxModal());else modal(vcRecipeModal('r0'))}};";
const html=source.replace(end,'\n'+bridge+'\n'+end);
const sizes=[[320,568],[390,844],[844,390],[768,1024],[1024,768],[1280,800],[1920,1080],[2560,1440]];
const out='qa2-menu-screenshots';fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
 // The fine dress is the standard and is checked in every size; the old one stays a choice, with its picture skins.
 for(const [width,height,alt] of [...sizes,[390,844,1],[1280,800,1]]){
  const ctx=await browser.newContext({viewport:{width,height},serviceWorkers:'block'});
  if(alt)await ctx.addInitScript(()=>localStorage.setItem('vc-kleid',''));
  const page=await ctx.newPage();const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await ctx.route('**/index.html',r=>r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html}));
  await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__qa2?.ready());
  const check=async(name,selector,asset)=>{
   const el=page.locator(selector).first();await el.waitFor({state:'visible'});
   const bg=await el.evaluate(e=>getComputedStyle(e).backgroundImage);
   if(!alt){assert.equal(await page.evaluate(()=>document.documentElement.dataset.kleid),'fein');assert(asset==='divider_crystal.webp'||!/button_(send|primary|secondary)/.test(bg),name+' still wears the old skin: '+bg);await page.screenshot({path:out+'/'+width+'x'+height+'-'+name+'.png',animations:'disabled',timeout:20000});console.log('PASS',width,height,name);return}
   const assetPath=asset==='inventory_slot_empty.webp'?'assets/ui_v2/'+asset:asset==='button_send.webp'?'assets/ui_v2/imported/qa3/button_send.webp':'assets/ui_v2/imported/filigran-qa2/'+asset;
   assert(bg.includes(assetPath),name+' missing expected skin: '+bg);
   const loaded=await page.evaluate(async assetPath=>{const im=new Image();im.src=assetPath;await im.decode();return im.naturalWidth>0},assetPath);
   assert(loaded,name+' asset failed to decode');
   await page.screenshot({path:out+'/'+width+'x'+height+'-'+name+'.png',animations:'disabled',timeout:20000});
   console.log('PASS',width,height,name);
  };
  // Decision 141: ordinary and chosen buttons are plain; the ornate frame belongs to the main action.
  const plain=async(name,selector)=>{
   const el=page.locator(selector).first();await el.waitFor({state:'visible'});
   const bg=await el.evaluate(e=>getComputedStyle(e).backgroundImage);assert.match(bg,/^(none|linear-gradient\([^;]*\))$/,name+' is not plain: '+bg);assert(!bg.includes('url('),name);
   await page.screenshot({path:out+'/'+width+'x'+height+'-'+name+'.png',animations:'disabled',timeout:20000});console.log('PASS',width,height,name);
  };
  await check('title','.vc-rule','divider_crystal.webp');
  await page.locator('[data-a="create"]').first().click();
  await plain('creation','.wrap .pick button');
  await page.evaluate(()=>window.__qa2.init());
  assert.deepEqual(await page.evaluate(()=>window.__qa2.bagWidths()),[5,6,6,6,6,7,7],'wide bag layout thresholds');
  const bags=await page.evaluate(()=>window.__qa2.bags());
  assert.deepEqual(bags.ok,[true,true,true,false]);assert.equal(bags.full-bags.base,9);assert.equal(bags.full-bags.shrunk,3);assert.equal(bags.slots,2);assert(bags.edge&&!bags.outside&&bags.kept);assert.equal(bags.restored,bags.base);
  console.log('PASS three bag capacity and max slots',width,height);
  await check('send','.compose button[data-a="free"]','button_send.webp');
  await check('story-action','.vc-action-group button.tb','button_secondary.webp');
  if(alt)assert.equal(await page.locator('.compose button[data-a="free"]').evaluate(e=>getComputedStyle(e).borderTopWidth),'0px');
  for(const view of ['story','map','inv','spells','craft','hero','book']){
   await page.evaluate(v=>window.__qa2.view(v),view);
   await check(view,'nav.tabs',width>=900?'rail_v_repeat.webp':'rail_h_repeat.webp');
   const nav=await page.locator('nav.tabs').evaluate(el=>({buttons:[...el.querySelectorAll('button')].map(b=>({border:getComputedStyle(b).borderTopWidth,background:getComputedStyle(b).backgroundImage})),active:el.querySelectorAll('[aria-current="page"]').length}));
   assert.equal(nav.buttons.length,6);
   assert(nav.buttons.every(b=>b.border==='0px'&&!b.background.includes('button_')),'navigation must use one shared frame, not button skins');
   assert.equal(nav.active,view==='book'?0:1);
  }
  for(const tab of ['werte','figur','talente','welt','opt']){
   await page.evaluate(t=>window.__qa2.hero(t),tab);
   const active=page.locator('.htabs button.on');
   if(await active.count())await plain('hero-'+tab,'.htabs button.on');
   else throw Error('missing hero tab '+tab);
  }
  await page.evaluate(()=>window.__qa2.hero('figur'));
  if(alt)await check('character-frame','.vc-panel-ornaments i','outer_corner.webp');
  // Exercise the real rotation control CSS in both aria-pressed states, independent of available character assets.
  const rotation=await page.evaluate(()=>{const stage=document.querySelector('.figstage');if(!stage)throw Error('missing figure stage');const b=document.createElement('button');b.className='figturn';b.dataset.a='figBack';stage.append(b);try{return [false,true].map(active=>{b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active));const c=getComputedStyle(b);return {image:c.backgroundImage,radius:c.borderTopLeftRadius,border:c.borderTopWidth,width:c.width,height:c.height,shadow:c.boxShadow}})}finally{b.remove()}});
  assert.deepEqual(rotation[0],rotation[1],'rotation icon skin changes when active');
  assert.equal(rotation[0].image,'none');assert.equal(rotation[0].radius,'50%');assert.equal(rotation[0].border,'1px');assert.equal(rotation[0].width,'44px');assert.equal(rotation[0].height,'44px');assert.equal(rotation[0].shadow,'none');
  console.log('PASS rotation icon skin in both orientations',width,height);
  await check('inventory-slot','.vc-inventory-layout .bag .cell:not(.oc):not(.vc-place-blocked)','inventory_slot_empty.webp');
  await page.evaluate(()=>window.__qa2.dialog('shop'));
  await plain('shop','#mbox [data-a="vcShopSort"]');
  // UI 2.3: ordinary dialogs must contain keyboard focus and expose their title.
  await page.waitForFunction(()=>document.querySelector('#mbox').contains(document.activeElement));
  assert.equal(await page.locator('#mbox').getAttribute('role'),'dialog');
  assert.equal(await page.locator('#mbox').getAttribute('aria-modal'),'true');
  assert(await page.locator('#mbox').getAttribute('aria-labelledby'));
  for(const key of ['Tab','Shift+Tab']){
   await page.locator('#mbox').evaluate(el=>el.focus());
   await page.keyboard.press(key);
   assert(await page.locator('#mbox').evaluate(el=>el.contains(document.activeElement)),key+' escaped dialog');
  }
  await page.locator('#mbox').evaluate(el=>el.focus());
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#modal').evaluate(el=>el.classList.contains('on')),false,'Escape did not close shop');
  console.log('PASS dialog keyboard navigation',width,height);
  await page.evaluate(()=>window.__qa2.dialog('dmx'));
  await check('settings','#mbox .dmx-one button.pri','button_primary.webp');
  await page.evaluate(()=>window.__qa2.dialog('recipe'));
  await check('recipe','#mbox [data-a="craft"]','button_primary.webp');
  assert.deepEqual(errors,[],'page errors at '+width+'x'+height);
  await ctx.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
