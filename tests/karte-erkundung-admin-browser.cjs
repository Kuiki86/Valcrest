'use strict';
// The redrawn city map (Stadtkarte) is open to everyone since 24.12.2026 (author, 09:46): players see what their hero knows, admin_dev may lift the rest.
const assert=require('node:assert/strict');
const pw=require('playwright');
const images=require('node:fs').existsSync(require('node:path').join(__dirname,'../img/innen_akademie_0.webp'));   // one CI job checks out the tree without img/
const engines=(process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean);
(async()=>{
 for(const name of engines){
  const browser=await pw[name].launch({headless:true});
  try{
   const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   await page.goto('http://127.0.0.1:8765/index.html');
   await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
   const look=heroName=>page.evaluate(n=>{
    tutOpen=()=>{};dm=()=>{};
    newGame({name:n,gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();
    U.view='map';render();
    const t=document.body.innerText;
    return {exploration:!!document.querySelector('[data-geo-panel]'),known:!!document.querySelector('[data-a="geoKnown"]'),districts:document.querySelectorAll('[data-a="mapD"],[data-a="dist"],svg [data-d]').length,admin:devIsHero()};
   },heroName);
   const player=await look('Spielerin');
   assert.equal(player.admin,false);
   assert.equal(player.exploration,true,name+': the city map is open to players');
   assert.equal(player.known,true,name+': list of known places stays');assert.equal(await page.locator('.map.painted').count(),0,'one map, not two');
   // No spoilers: neither the switches nor anything the hero does not know, on the map, below the city, in buildings or through the search.
   await page.waitForSelector('[data-geo-place]',{state:'attached'});assert.equal(await page.locator('[data-vk-all],[data-vk-lift]').count(),0);
   const secret=await page.evaluate(()=>{const known=new Set(ValcrestMapReveal.visible(S.mapDiscovery,geoRevealFacts()).map(r=>r.id)),out=[],look=w=>{for(const e of document.querySelectorAll('[data-geo-place]')){const r=ValcrestPlaces.get(e.dataset.geoPlace);if(!known.has(r.id)&&!(r.u===undefined&&r.e<=2||r.u===1&&r.e===1)&&!geoMapEvents().some(x=>x.id===r.id))out.push(w+' '+r.id)}};look('city');const st=ValcrestCityMap.state;
    for(const f of [-1,-2,-3]){st.f=f;render();ValcrestCityMap.refresh?.();look('level'+f)}st.f=0;for(const m of Object.keys(ValcrestLevels.BAU))for(const f of ValcrestLevels.floors(m)){st.map=m;st.f=f;render();ValcrestCityMap.refresh?.();look(m+f)}st.map='';st.f=0;render();return out});
   assert.deepEqual(secret,[],name+': nothing undiscovered is named');
   const hidden=await page.evaluate(()=>{const known=new Set(ValcrestMapReveal.visible(S.mapDiscovery,geoRevealFacts()).map(r=>r.id));const r=ValcrestPlaces.rows.find(r=>r.e===5&&!known.has(r.id)&&r.u===undefined&&r.x!==undefined);return ValcrestPlaces.pick(r.n)});
   await page.waitForSelector('[data-vk-find]');await page.fill('[data-vk-find]',hidden);assert.equal(await page.locator('[data-vk-go]').count(),0,'the search does not reveal '+hidden);await page.fill('[data-vk-find]','');
   // The list of known places opens on demand only (24.12.2026).
   assert.equal(await page.locator('.vk-catalog').count(),0,'the list is not shown permanently');
   await page.locator('[data-a="geoKnown"]').click();assert(await page.locator('.vk-catalog .vk-line').count()>5);assert(await page.locator('.vk-catalog [data-a="geoShow"]').count()>0);await page.locator('.vk-catalog [data-a="close"]').click();
   const admin=await look('admin_dev');
   assert.equal(admin.admin,true);
   assert.equal(admin.exploration,true,name+': admin_dev still sees the exploration map');
   // Names follow the language setting; search, card, layers and zoom work without touching the save.
   await page.waitForSelector('[data-geo-place]',{state:'attached'});
   // Compare only what the map could touch; the host itself adds log entries while rendering.
   const saved=()=>page.evaluate(()=>JSON.stringify([S.loc,S.min,S.day,S.scene,S.mapDiscovery,S.locationKnowledge,S.inv.items.length]));
   const before=await saved();
   const find=async q=>{await page.fill('[data-vk-find]',q);await page.locator('[data-vk-go]').first().click();return page.locator('.vk-card strong').innerText()};
   assert.equal(await find('Lumpenm'),'Lumpenmarkt');
   await page.evaluate(()=>{localStorage.setItem('valcrest.dmLang','en');render()});
   await page.waitForFunction(()=>document.querySelector('.vk-card strong')?.textContent==='Rag Market');
   assert.equal(await find('Hospital der Kirche'),'Hospital of the Twelve','old German names still lead to the place');
   await page.evaluate(()=>{localStorage.setItem('valcrest.dmLang','de');render()});
   // Levels: round buttons, fog over everything undiscovered, floor plans of the great buildings.
   assert.deepEqual(await page.locator('.vk-floors .vk-fl').allInnerTexts(),['−3','−2','−1','0']);
   await page.locator('.vk-fl[data-v="-1"]').click();
   // The fog is painted after the panel is built: wait for it instead of reading an empty canvas.
   const drawn=()=>page.waitForFunction(()=>document.querySelector('.vk-fog')?.getContext('2d').getImageData(4,4,1,1).data[3]>240);
   const mist=(x,y)=>page.evaluate(([x,y])=>document.querySelector('.vk-fog').getContext('2d').getImageData(x/2,y/2,1,1).data[3],[x,y]);
   assert.equal(await page.locator('.vk-fname').innerText(),'Kanalisation');assert.equal(await page.locator('.vk-title').textContent(),'Kanalisation');
   await drawn();assert(await mist(250,1012)<40,name+': the entrance lies open');assert(await mist(500,300)>240,name+': the rest lies in fog');
   assert.equal(await page.locator('[data-geo-place="TIE-019"]').count(),0,'nothing under the fog is named');
   await page.locator('[data-vk-lift]').check();assert.equal(await page.locator('[data-geo-place="TIE-019"]').count(),1);assert.equal(await page.locator('.vk-fog').isVisible(),false);await page.locator('[data-vk-lift]').uncheck();
   await page.selectOption('[data-vk-map]','ARK-010');
   assert.deepEqual(await page.locator('.vk-floors .vk-fl').allInnerTexts(),['−1','0','+1','+2']);
   for(const n of ['-1','1','2','0']){await page.locator('.vk-fl[data-v="'+n+'"]').click();assert.equal(await page.locator('.vk-base img').getAttribute('src'),'img/innen_akademie_'+n.replace('-','k')+'.webp');if(images)await page.waitForFunction(()=>{const i=document.querySelector('.vk-base img');return i?.complete&&i.naturalWidth>1000})}
   await page.selectOption('[data-vk-map]','');
   await find('Schloss Valcrest');await page.locator('.vk-card [data-vk="open"]').click();
   assert.equal(await page.locator('[data-vk-map]').inputValue(),'KRH-002');
   await page.waitForFunction(()=>document.querySelector('.vk-fog').getContext('2d').getImageData(250,200,1,1).data[3]>240);
   assert(await mist(500,400)>240,name+': an undiscovered room lies in fog');assert(await mist(430,850)<10,name+': the courtyard does not');
   await page.locator('[data-vk-lift]').check();assert.equal(await page.locator('.vk-room[data-geo-place="KRH-003"] span').innerText(),'Thronsaal');await page.locator('[data-vk-lift]').uncheck();
   // The catalogue leads to the place, and the travel button is a plain one.
   await page.locator('[data-a="geoKnown"]').click();await page.locator('.vk-catalog details:not([open]) summary').first().click();const row=page.locator('.vk-catalog details[open] [data-a="geoShow"]').last();await row.click();assert.equal(await page.locator('.vk-catalog').isVisible(),false);await page.waitForSelector('.vk-card');
   await page.selectOption('[data-vk-map]','');
   const border=()=>page.evaluate(()=>getComputedStyle(document.querySelector('.vk-borders')).opacity);assert.equal(await border(),'1');await page.locator('[data-vk-borders]').uncheck();assert.equal(await border(),'0');await page.locator('[data-vk-borders]').check();
   // Events: an exclamation mark at the district and a golden sign at the place, only while they last.
   const ev=()=>page.evaluate(()=>[...document.querySelectorAll('.vk-dist')].filter(e=>e.querySelector('.vk-bang')).map(e=>e.dataset.v).join());
   const day=d=>page.evaluate(d=>{S.day=d;S.flags.train=2;render()},d),old=await page.evaluate(()=>S.day);
   await day(1);await page.waitForFunction(()=>document.querySelector('[data-geo-place="STE-006"].vk-ev'));assert((await ev()).includes('steinbezirk'));assert.equal(await page.locator('[data-geo-place="STE-006"]').isVisible(),true);
   await day(2);await page.waitForFunction(()=>document.querySelector('[data-geo-place="STE-006"]')&&!document.querySelector('[data-geo-place="STE-006"].vk-ev'));assert(!(await ev()).includes('steinbezirk'));await day(old);await page.waitForSelector('.vk-dist',{state:'attached'});
   await page.locator('[data-vk="in"]').click();
   await page.waitForFunction(()=>ValcrestCityMap.state.k>1.5);
   assert.equal(await saved(),before,name+': the map never writes the save');
   assert.deepEqual(errors,[]);
   console.log(name+': Stadtkarte für alle ohne Verrat, Namen in Deutsch und Englisch');
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
