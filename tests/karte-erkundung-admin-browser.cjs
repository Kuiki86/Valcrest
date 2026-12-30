'use strict';
// Author 24.12.2026: the redrawn city map (Stadtkarte) is the map for everyone. Only admin_dev may lift the fog or show all places.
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
   // The panel fills itself right after it is built, so counts are waited for.
   const count=(q,n,why)=>page.waitForFunction(([q,n])=>document.querySelectorAll(q).length===n,[q,n],{timeout:15000}).catch(()=>assert.fail((why||q)+' – expected '+n));
   const player=await look('Spielerin');
   assert.equal(player.admin,false);
   assert.equal(player.exploration,true,name+': everyone sees the city map');assert.equal(player.known,true);
   await count('.map.painted,.card.map svg',0,'the earlier district map is gone');
   await count('[data-vk-all],[data-vk-lift],[data-a="adminMapMode"]',0,'no admin switches for players');
   await page.waitForSelector('[data-geo-place]',{state:'attached'});
   assert.equal(await page.locator('.vk-dist.vk-hero').innerText().then(t=>t.replace(/!/g,'').trim()),'Die Gosse','the map shows where the hero is');
   const hidden=await page.evaluate(()=>ValcrestPlaces.rows.filter(r=>r.e>=3&&r.e<=5&&document.querySelector('[data-geo-place="'+r.id+'"]')&&!ValcrestMapReveal.visible(S.mapDiscovery,geoRevealFacts()).some(v=>v.id===r.id)).map(r=>r.id));
   assert.deepEqual(hidden,[],'undiscovered and secret places stay hidden');
   // The same for every level, every building and the search.
   const secret=await page.evaluate(()=>{const known=new Set(ValcrestMapReveal.visible(S.mapDiscovery,geoRevealFacts()).map(r=>r.id)),out=[],look=w=>{for(const e of document.querySelectorAll('[data-geo-place]')){const r=ValcrestPlaces.get(e.dataset.geoPlace);if(!known.has(r.id)&&!(r.u===undefined&&r.e<=2||r.u===1&&r.e===1)&&!geoMapEvents().some(x=>x.id===r.id))out.push(w+' '+r.id)}};look('city');const st=ValcrestCityMap.state;
    for(const f of [-1,-2,-3]){st.f=f;render();ValcrestCityMap.refresh?.();look('level'+f)}st.f=0;for(const m of Object.keys(ValcrestLevels.BAU))for(const f of ValcrestLevels.floors(m)){st.map=m;st.f=f;render();ValcrestCityMap.refresh?.();look(m+f)}st.map='';st.f=0;render();return out});
   assert.deepEqual(secret,[],name+': nothing undiscovered is named');
   const geheim=await page.evaluate(()=>{const known=new Set(ValcrestMapReveal.visible(S.mapDiscovery,geoRevealFacts()).map(r=>r.id));const r=ValcrestPlaces.rows.find(r=>r.e===5&&!known.has(r.id)&&r.u===undefined&&r.x!==undefined);return ValcrestPlaces.pick(r.n)});
   await page.waitForSelector('[data-vk-find]');await page.fill('[data-vk-find]',geheim);assert.equal(await page.locator('[data-vk-go]').count(),0,'the search does not reveal '+geheim);await page.fill('[data-vk-find]','');
   await page.waitForSelector('[data-geo-place]',{state:'attached'});
   // The list of known places opens on demand only; an entry leads to the map.
   await count('.vk-catalog',0,'the list is not shown permanently');
   await page.locator('[data-a="geoKnown"]').click();await page.waitForFunction(()=>document.querySelectorAll('.vk-catalog .vk-line').length>5);await page.locator('.vk-catalog [data-a="close"]').click();
   // A district tells what it offers and is the way to travel, the depths included.
   await page.evaluate(()=>ValcrestCityMap.district('hafen'));assert.equal(await page.locator('.vk-area strong').innerText(),'Hafen & Markt');await count('.vk-area [data-a="go"][data-d="hafen"]',1);
   await page.locator('.vk-area .vk-x').click();await count('.vk-area',0);
   const floors=()=>page.locator('.vk-floors .vk-fl').allInnerTexts();
   // Compact panel (author 25.12.2026): the window is lower than the map and still shows all of it; small to look at, 40 px to touch.
   await page.locator('[data-vk="home"]').click();
   await page.waitForFunction(()=>{const b=q=>document.querySelector(q).getBoundingClientRect(),p=b('.vk-plane'),v=b('.vk-view');return v.height>200&&p.top>=v.top-1&&p.bottom<=v.bottom+1&&p.left>=v.left-1&&p.right<=v.right+1});
   const box=await page.evaluate(()=>{const b=q=>document.querySelector(q).getBoundingClientRect(),p=b('.vk-plane');return{high:b('.vk-view').height/innerHeight,ratio:p.height/p.width,touch:[...document.querySelectorAll('.vk-head [role=button],.vk-floors [role=button],.vk-zoom [role=button],.vk select,.vk input[type=search]')].map(e=>{const r=e.getBoundingClientRect();return Math.min(r.width,r.height)})}});
   assert(box.high<.5,name+': the map leaves room for the place below');assert(Math.abs(box.ratio-1.28)<.01,name+': the map keeps its shape');assert(box.touch.length>8&&box.touch.every(n=>n>=39.5),name+': touch targets '+box.touch);
   assert.deepEqual(await floors(),['−1','0'],'catacombs and ruins stay unknown at first');
   await page.locator('.vk-floors .vk-fl[data-v="-1"]').click();await count('.vk-area [data-a="go"][data-d="tiefe"]',1);
   await count('[data-geo-place="TIE-019"]',0,'nothing under the fog is named');
   await page.locator('.vk-floors .vk-fl[data-v="0"]').click();
   // A book that tells of the deeper levels, or a place found there, brings the level onto the map.
   const levels=(books,found,done)=>page.evaluate(([b,f,d])=>{S.libRead=b;S.mapDiscovery=f;S.srt=S.srt||{};S.srt.done=d;geoRevealSync();render();return [...document.querySelectorAll('.vk-floors .vk-fl')].map(e=>e.textContent)},[books,found,done||[]]);
   assert.deepEqual(await levels({'book-chronica-obscura.chronica-obscura-x-die-chronik-der-ungeschriebenen-dinge':1},{}),['−2','−1','0'],'the book of unwritten things tells of the streets below');
   assert.deepEqual(await levels({'book-chronica-obscura.chronica-obscura-i-die-stadt-unter-der-stadt':1},{}),['−3','−2','−1','0'],'the city below the city tells of both');
   assert.deepEqual(await levels({},{'TIE-010':'visited'}),['−2','−1','0'],'a place found opens its level');
   assert.deepEqual(await levels({'book-chronica-magorum.03-der-k-nig-aus-asche':1},{}),['−1','0'],'other books tell nothing');
   // The academy: planetarium on the third floor, a sealed level below the seal chamber.
   await page.selectOption('[data-vk-map]','ARK-010');assert.deepEqual(await floors(),['−1','0','+1','+2','+3']);
   assert.deepEqual(await levels({},{},['HN07-S03']),['−2','−1','0','+1','+2','+3'],'the seal chamber shows that there is more below');
   await page.locator('.vk-floors .vk-fl[data-v="-2"][data-sealed]').click();await page.waitForFunction(()=>document.querySelector('[data-vk-hint]').textContent.startsWith('Ein Siegel'));await count('.vk-marks [data-geo-place]',0,'the seal names nothing');
   await page.waitForFunction(()=>document.querySelector('.vk-fog').getContext('2d').getImageData(40,300,1,1).data[3]>240);
   await levels({},{});await page.selectOption('[data-vk-map]','');
   await page.locator('.vk-dist[data-v="messing"]').click();const from=await page.evaluate(()=>S.loc);await page.locator('.vk-area [data-a="go"]').click();await page.waitForFunction(f=>S.loc!==f,from);assert.equal(await page.evaluate(()=>S.loc),'messing');
   // Author 30.12.2026: the map shows where the hero is, and a place chosen on it goes to the DM.
   await page.evaluate(()=>{window.gone=[];dm=x=>{gone.push(x)};const L=ValcrestPlaces.rows.filter(r=>r.d==='messing'&&r.x!==undefined&&!r.u&&['open','discovered'].includes(geoStatus(r.id)));window.here2=[L[0].id,L[1].id];S.scene={loc:'messing',ort:L[0].n.de,anw:[],lage:'',t:1};U.view='map';render()});
   await page.locator('[data-vk="me"]').click();await count('.vk-you',1,'one pin shows the hero');await count('.vk-card [data-a="geoLook"]',1);
   await page.waitForFunction(()=>{const b=q=>document.querySelector(q).getBoundingClientRect(),y=b('.vk-you'),v=b('.vk-view');return !document.querySelector('.vk-view .fly')&&y.top>=v.top&&y.bottom<=v.bottom&&y.left>=v.left&&y.right<=v.right});
   await page.evaluate(()=>ValcrestCityMap.select(here2[1]));await page.locator('.vk-card [data-a="go"][data-p]').click();
   assert.deepEqual(await page.evaluate(()=>[gone.length,gone[0].kind,gone[0].platz===here2[1],S.loc,S.scene]),[1,'travel',true,'messing',null],name+': the chosen place is handed to the DM');
   // Author 30.12.2026: the window of a place is a popup at the place and always fully visible, wherever the page is scrolled.
   const whole=async()=>page.evaluate(()=>{const b=document.querySelector('.vk-pop .vk-card');if(!b)return'no popup';const r=b.getBoundingClientRect(),h=document.querySelector('.hdr').getBoundingClientRect(),n=document.querySelector('nav.tabs').getBoundingClientRect(),end=n.top>innerHeight/2?n.top:innerHeight,seen=[[5,5],[r.width-5,5],[5,r.height-5],[r.width-5,r.height-5]].every(([x,y])=>b.contains(document.elementFromPoint(r.left+x,r.top+y)));return b.scrollHeight<=b.clientHeight+1&&r.top>=h.bottom&&r.bottom<=end&&r.left>=0&&r.right<=innerWidth&&seen||JSON.stringify([r.left,r.top,r.right,r.bottom,h.bottom,end,seen])});
   await page.evaluate(()=>{dm=()=>{};U.view='map';render();ValcrestCityMap.open('')});await page.waitForFunction(()=>document.querySelectorAll('.vk-marks [data-geo-place]').length>20);
   const spots=await page.evaluate(()=>[...document.querySelectorAll('.vk-marks [data-geo-place]')].map(e=>e.dataset.geoPlace).filter((id,i)=>i%7===0||['ARK-010','KRH-002','KIR-004'].includes(id)));
   const phone=page.viewportSize();
   for(const [width,height] of [[320,568],[phone.width,phone.height],[826,411],[1180,820]]){await page.setViewportSize({width,height});await page.waitForTimeout(150);
    for(const at of ['start','center','end']){await page.evaluate(at=>document.querySelector('.vk-view').scrollIntoView({block:at}),at);await page.waitForTimeout(60);
     for(const id of spots){const r=await page.evaluate(id=>{ValcrestCityMap.select(id);const v=document.querySelector('.vk-view').getBoundingClientRect(),h=document.querySelector('.hdr').getBoundingClientRect().bottom,n=document.querySelector('nav.tabs').getBoundingClientRect(),e=n.top>innerHeight/2?n.top:innerHeight;return Math.min(e,v.bottom)-Math.max(h,v.top)>60},id);if(r)assert.equal(await whole(),true,[name,width,height,at,id].join(' '))}}}
   await page.setViewportSize(phone);await page.waitForTimeout(150);await page.locator('.vk-pop .vk-x').click();await count('.vk-pop .vk-card',0);
   await page.evaluate(()=>ValcrestCityMap.district('hafen'));await page.keyboard.press('Tab');await page.locator('[data-vk-view]').focus();await page.keyboard.press('Escape');await count('.vk-pop .vk-card',0,'Escape closes the popup');
   const admin=await look('admin_dev');
   assert.equal(admin.admin,true);
   assert.equal(admin.exploration,true,name+': admin_dev still sees the city map');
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
   // admin_dev starts without fog and may switch on what players see.
   assert.deepEqual(await floors(),['−3','−2','−1','0'],name+': admin_dev has no fog of war');
   await page.locator('.vk-fl[data-v="-1"]').click();
   await count('[data-geo-place="TIE-019"]',1);assert.equal(await page.locator('[data-vk-lift]').isChecked(),true);await page.waitForSelector('.vk-fog',{state:'hidden'});
   await page.locator('[data-vk-lift]').uncheck();assert.deepEqual(await floors(),['−1','0']);
   // The fog is painted after the panel is built: wait for it instead of reading an empty canvas.
   const drawn=()=>page.waitForFunction(()=>document.querySelector('.vk-fog')?.getContext('2d').getImageData(4,4,1,1).data[3]>240);
   const mist=(x,y)=>page.evaluate(([x,y])=>document.querySelector('.vk-fog').getContext('2d').getImageData(x/2,y/2,1,1).data[3],[x,y]);
   assert.equal(await page.locator('.vk-fname').innerText(),'Kanalisation');assert.equal(await page.locator('.vk-title').textContent(),'Kanalisation');
   await drawn();assert(await mist(250,1012)<40,name+': the entrance lies open');assert(await mist(500,300)>240,name+': the rest lies in fog');
   await count('[data-geo-place="TIE-019"]',0,'nothing under the fog is named');
   await page.locator('[data-vk-lift]').check();await count('[data-geo-place="TIE-019"]',1);await page.waitForSelector('.vk-fog',{state:'hidden'});assert.deepEqual(await floors(),['−3','−2','−1','0'],'admin sees every level once the fog is lifted');
   await page.selectOption('[data-vk-map]','ARK-010');await page.locator('.vk-floors .vk-fl[data-v="-2"]:not([data-sealed])').click();await count('.vk-room[data-geo-place="ARK-108"]',1);await page.locator('.vk-floors .vk-fl[data-v="3"]').click();await count('.vk-room[data-geo-place="ARK-107"]',1);await page.locator('[data-vk-lift]').uncheck();await page.selectOption('[data-vk-map]','');
   await page.selectOption('[data-vk-map]','ARK-010');
   assert.deepEqual(await floors(),['−1','0','+1','+2','+3']);
   for(const n of ['-1','1','2','3','0']){await page.locator('.vk-fl[data-v="'+n+'"]').click();assert.equal(await page.locator('.vk-base img').getAttribute('src'),'img/innen_akademie_'+n.replace('-','k')+'.webp');if(images)await page.waitForFunction(()=>{const i=document.querySelector('.vk-base img');return i?.complete&&i.naturalWidth>1000})}
   await page.selectOption('[data-vk-map]','');
   await find('Schloss Valcrest');await page.locator('.vk-card [data-vk="open"]').click();
   assert.equal(await page.locator('[data-vk-map]').inputValue(),'KRH-002');
   await page.waitForFunction(()=>document.querySelector('.vk-fog').getContext('2d').getImageData(250,200,1,1).data[3]>240);
   assert(await mist(500,400)>240,name+': an undiscovered room lies in fog');assert(await mist(430,850)<10,name+': the courtyard does not');
   await page.locator('[data-vk-lift]').check();assert.equal(await page.locator('.vk-room[data-geo-place="KRH-003"] span').innerText(),'Thronsaal');await page.locator('[data-vk-lift]').uncheck();
   for(const [m,n,room] of [['KRH-004',['−1','0','+1'],'KRH-010'],['KIR-006',['0','+1'],'KIR-008']]){await page.selectOption('[data-vk-map]',m);assert.deepEqual(await floors(),n);await page.locator('[data-vk-lift]').check();await page.locator('.vk-floors .vk-fl[data-v="0"]').click();await count('.vk-room[data-geo-place="'+room+'"]',1);await page.locator('[data-vk-lift]').uncheck()}
   // The catalogue leads to the place, and the travel button is a plain one.
   await page.locator('[data-a="geoKnown"]').click();await page.locator('.vk-catalog details:not([open]) summary').first().click();const row=page.locator('.vk-catalog details[open] [data-a="geoShow"]').last();await row.click();assert.equal(await page.locator('.vk-catalog').isVisible(),false);await page.waitForSelector('.vk-card');
   await page.selectOption('[data-vk-map]','');
   const border=v=>page.waitForFunction(v=>{const e=document.querySelector('.vk-borders');return e&&getComputedStyle(e).opacity===v},v,{timeout:15000});await border('1');await page.locator('[data-vk-borders]').uncheck();await border('0');await page.locator('[data-vk-borders]').check();
   // State of war: admin_dev can look at each one; the sharp tiles take over from the overview, and the box switches the layer off.
   const layer=()=>page.evaluate(()=>{const v=e=>e&&getComputedStyle(e).visibility;return[document.querySelector('.vk-war')?.getAttribute('src')||'',v(document.querySelector('.vk-war')),v(document.querySelector('.vk-wt'))]});
   assert.deepEqual(await layer(),['',null,null],name+': peace at first');await page.selectOption('[data-vk-look]','krieg');await page.waitForSelector('.vk-war',{state:'attached'});await page.waitForFunction(()=>getComputedStyle(document.querySelector('.vk-war')).visibility==='visible');assert.equal((await layer())[0],'img/krieg_krieg_uebersicht.webp');
   if(images){for(let i=0;i<3;i++)await page.locator('[data-vk="in"]').click();await page.waitForFunction(()=>document.querySelector('.vk-plane.sharp')&&getComputedStyle(document.querySelector('.vk-wt')).visibility==='visible'&&getComputedStyle(document.querySelector('.vk-war')).visibility==='hidden');await page.locator('[data-vk="home"]').click();await page.waitForFunction(()=>ValcrestCityMap.state.k>1.2||getComputedStyle(document.querySelector('.vk-war')).visibility==='visible')}
   await page.locator('[data-vk-war]').uncheck();await page.waitForFunction(()=>['.vk-war','.vk-wt'].every(q=>getComputedStyle(document.querySelector(q)).visibility==='hidden'));await page.selectOption('[data-vk-look]','');await page.waitForFunction(()=>!document.querySelector('.vk-war')&&document.querySelector('.vk-dist'));await page.locator('[data-vk="home"]').click();
   // Events: an exclamation mark at the district and a golden sign at the place, only while they last.
   const ev=()=>page.evaluate(()=>[...document.querySelectorAll('.vk-dist')].filter(e=>e.querySelector('.vk-bang')).map(e=>e.dataset.v).join());
   const day=d=>page.evaluate(d=>{S.day=d;S.flags.train=2;render()},d),old=await page.evaluate(()=>S.day);
   await day(1);await page.waitForFunction(()=>document.querySelector('[data-geo-place="STE-006"].vk-ev'));assert((await ev()).includes('steinbezirk'));assert.equal(await page.locator('[data-geo-place="STE-006"]').isVisible(),true);
   await day(2);await page.waitForFunction(()=>document.querySelector('[data-geo-place="STE-006"]')&&!document.querySelector('[data-geo-place="STE-006"].vk-ev'));assert(!(await ev()).includes('steinbezirk'));await day(old);await page.waitForSelector('.vk-dist',{state:'attached'});
   await page.locator('[data-vk="in"]').click();
   await page.waitForFunction(()=>ValcrestCityMap.state.k>1.5);
   assert.equal(await saved(),before,name+': the map never writes the save');
   assert.deepEqual(errors,[]);
   console.log(name+': Stadtkarte für alle, Admin-Schalter nur für admin_dev, Namen in Deutsch und Englisch');
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
