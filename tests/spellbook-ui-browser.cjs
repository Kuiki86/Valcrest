'use strict';
// Real app, current save pipeline, real image chooser and DOM controls.
const A=require('node:assert/strict'),{chromium,webkit,devices}=require('playwright');
const url='http://127.0.0.1:8765/';
async function book(page){await page.evaluate(()=>{U.view='spells';render()});await page.locator('.sb-card').first().waitFor()}
async function seed(page){
 await page.goto(url);await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
 await page.locator('[data-a="create"][data-n="1"]').click();
 await page.evaluate(async()=>{
  dm=()=>{};tutOpen=()=>{};newGame({name:'Zauberbuch-Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});
  closeModal();S.loc='arkanum';S.scene={loc:S.loc,ort:'Zauberwerkstatt'};S.pending=null;S.talk=null;
  H().cores=['funke'];H().coreXp={funke:30,'005':75};
  S.spells=[{id:'spell1',name:'Testfunke',core:'funke',form:'geschoss',runes:[],traits:[],amp:0}];
  S.spellcraft={...S.spellcraft,personal:{testImpulse:{schemaVersion:1,source:'lesson',experimental:false,effectId:'005',name:'Testimpuls',family:'impulse',rank:1}}};
  U.view='spells';render();save();await flush();
 });
 await page.waitForFunction(()=>!dirty&&!saving);
}
async function run(engine,options){
 const browser=await engine.launch({headless:true});
 try{
  const page=await browser.newPage(options);await seed(page);
  const woven=page.locator('.sb-card').filter({hasText:'Testfunke'}),native=page.locator('.sb-card').filter({hasText:'Testimpuls'});
  await woven.waitFor();await native.waitFor();
  A.match(await woven.innerText(),/Kernlevel 10\/25/);A.match(await native.innerText(),/Kernlevel 15\/25/);
  A.equal(await woven.locator('progress').count(),1);A.equal(await native.locator('progress').count(),1);
  A.equal(await woven.locator('details').evaluate(d=>d.open),false);
  await woven.locator('summary').click();A.match(await woven.locator('details').innerText(),/Wirkung \+10 %/);
  const before=await page.evaluate(()=>JSON.stringify({spells:S.spells,hero:H(),personal:S.spellcraft.personal}));
  await woven.getByRole('button',{name:'Bild ändern'}).click();await page.locator('.sb-catalog').waitFor();
  A.equal(await page.locator('.sb-catalog-item').count(),45);
  await page.locator('[data-a="sbArtChoose"][data-v="frostsplitter"]').click();
  A.match(await woven.locator('img.sb-art').getAttribute('src'),/zauber_frostsplitter.webp/);
  await native.getByRole('button',{name:'Bild ändern'}).click();
  // Generate an original raster in the browser, then exercise the actual file input.
  const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=180;c.height=100;const b=c.getContext('2d');b.fillStyle='#534d91';b.fillRect(0,0,180,100);b.fillStyle='#d5c089';b.fillRect(40,40,30,30);return c.toDataURL('image/png').split(',')[1]});
  await page.locator('#sbArtFile').setInputFiles({name:'mein-zauber.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  await page.waitForFunction(()=>S.spellbookArt?.['native:testImpulse']?.type==='local');
  A.match(await native.locator('img.sb-art').getAttribute('src'),/^data:image\/jpeg;base64,/);
  A.equal(await page.evaluate(()=>JSON.stringify({spells:S.spells,hero:H(),personal:S.spellcraft.personal})),before,'image selection must not modify spells, XP, inventory or native mechanics');
  await page.waitForFunction(()=>!dirty&&!saving);const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem(lkey(U.slot||1))).spellbookArt);
  A.equal(saved['woven:spell1'].id,'frostsplitter');A.equal(saved['native:testImpulse'].type,'local');
  await page.reload();await page.waitForFunction(()=>!U.loading);await page.locator('[data-a="continue"][data-n="1"]').first().click();await page.waitForFunction(()=>U.screen==='game'&&!U.busy&&!U.play);await book(page);
  A.match(await woven.locator('img.sb-art').getAttribute('src'),/zauber_frostsplitter.webp/);
  A.match(await native.locator('img.sb-art').getAttribute('src'),/^data:image\/jpeg;base64,/);
  await woven.getByRole('button',{name:'Bild ändern'}).click();await page.getByRole('button',{name:'Standardbild'}).click();
  A.match(await woven.locator('img.sb-art').getAttribute('src'),/zauber_funke.webp/);
  A.equal(await page.evaluate(()=>!!S.spellbookArt['woven:spell1']),false);
  A.ok(await page.evaluate(()=>[...document.querySelectorAll('.sb-card')].every(e=>e.scrollWidth<=e.clientWidth+2)),'spell cards must fit viewport');
  console.log('PASS actual spellbook UI, catalogue, local image, reload, reset: '+engine.name());
 }finally{await browser.close()}
}
(async()=>{await run(chromium,{viewport:{width:1280,height:950}});await run(webkit,{...devices['iPad Mini'],viewport:{width:540,height:900}})})().catch(e=>{console.error(e);process.exitCode=1});
