'use strict';
// One look for the whole surface (decision 141): start page, buttons, cards, the way out of a window, dark combat plates.
const A=require('node:assert/strict'),fs=require('node:fs'),{chromium,webkit,devices}=require('playwright');
const url=process.env.VC_URL||'http://127.0.0.1:8765/',out='test-results/feinschliff/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(','),chrome=process.env.CHROME?{executablePath:process.env.CHROME}:{};
const lum=c=>{const v=c.match(/[\d.]+/g).slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
async function lauf(b,label,profile){
 const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[],shot=n=>p.screenshot({path:out+label+'-'+n+'.png'});p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
 await p.goto(url);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);await p.locator('.vc-ki').waitFor();
 // Start page: no developer talk, the missing narrator comes first and leads to the setup.
 A.doesNotMatch(await p.locator('.vc-title').innerText(),/LITE|RC4|Pilot|Beta|V1\.0/);A.ok((await p.locator('.vc-ki').boundingBox()).y<(await p.locator('.vc-free').first().boundingBox()).y);await shot('start');
 await p.locator('.vc-ki button').click();await p.locator('#mbox h2',{hasText:'KI-Dungeonmaster'}).waitFor();await p.locator('#mbox .vc-mx').click();await p.waitForFunction(()=>!document.querySelector('#modal').classList.contains('on'));
 await p.evaluate(()=>{dm=()=>{};tutOpen=()=>{};recapOpen=()=>{};newGame({name:'Mira',gender:'w',origin:'novize',st:{STR:10,GES:12,KON:12,INT:15,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.prolog={phase:'main'};S.flags.hauswahl=1;render();hausOpen()});
 await p.waitForFunction(()=>{const b=[...document.querySelectorAll('#modal.tut.on .tut-act button')];return b.length===2&&b.every(e=>e.getBoundingClientRect().height>=43.9)});await p.evaluate(()=>document.fonts.ready);
 // The prism: the words stay inside their button.
 // Measured in one step: the game draws this window a second time shortly after opening, which would leave a handle to a removed button.
 const tasten=await p.evaluate(()=>[...document.querySelectorAll('#modal.tut .tut-act button')].map(e=>{const g=document.createRange();g.selectNodeContents(e);const t=g.getBoundingClientRect(),r=e.getBoundingClientRect();return t.top>=r.top+5&&t.bottom<=r.bottom-5&&r.height>=43.9}));
 A.deepEqual(tasten,[true,true]);
 await shot('prisma');await p.evaluate(()=>{U.hausWahl=0;delete S.flags.hauswahl;S.acad??={house:'glut',pts:{glut:0,quell:0,sturm:0,wurzel:0,nacht:0},cups:0,month:0};closeModal();render()});
 // Windows: exactly one way out at the top, still there after scrolling; Escape works as before.
 for(const fenster of ['shopModal','boardModal','homeModal','codexModal','chronikModal','talkModal']){
  await p.evaluate(f=>{S.loc=Object.keys(DIST).find(d=>DIST[d].shop==='markt');modal(eval(f)());const b=document.querySelector('#mbox');b.scrollTop=b.scrollHeight},fenster);
  const m=await p.evaluate(()=>{const b=document.querySelector('#mbox'),x=b.querySelectorAll('.vc-mx'),r=x[0]?.getBoundingClientRect(),q=b.getBoundingClientRect();return {n:x.length,size:[r?.width,r?.height],top:r&&r.top-q.top,hit:r&&document.elementFromPoint(r.x+22,r.y+22)===x[0],wide:b.scrollWidth<=b.clientWidth+1,name:x[0]?.getAttribute('aria-label'),label:document.getElementById(b.getAttribute('aria-labelledby'))?.tagName}});
  A.deepEqual([m.n,m.size,m.hit,m.wide,m.name,m.label],[1,[44,44],true,true,'Schließen','H2'],fenster+JSON.stringify(m));A.ok(m.top>=0&&m.top<50,fenster+m.top);
  if(fenster==='boardModal')await shot('auftraege');await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.querySelector('#modal').classList.contains('on'));}
 // A decision keeps its buttons together at the bottom.
 A.equal(await p.evaluate(()=>{modal('<h2>Wirklich?</h2><p>Frage</p><div class="row"><button class="pri">Ja</button><button class="ghost" data-a="close">Abbrechen</button></div>');const n=document.querySelectorAll('.vc-mhead').length;closeModal();return n}),0);
 // Chosen buttons differ from the others; the ornate frame is left to the main action.
 await p.evaluate(()=>{U.view='hero';U.htab='opt';render()});
 // from here on the pictures of the old dress are measured
 await p.evaluate(()=>{if(kleidFein()){kleidSetze(false);render()}});
 const k=await p.evaluate(()=>{const g=e=>getComputedStyle(e).backgroundImage,a=[...document.querySelectorAll('.pick button')],w=a.filter(e=>e.classList.contains('on')),n=a.filter(e=>!e.classList.contains('on')&&!e.classList.length);return {an:new Set(w.map(g)).size,aus:new Set(n.map(g)).size,gleich:g(w[0])===g(n[0]),bild:[...w,...n].some(e=>/webp/.test(g(e))),pri:/webp/.test(g(document.querySelector('.card button.pri'))),nav:g(document.querySelector('nav.tabs button:not(.on)'))}});
 A.deepEqual(k,{an:1,aus:1,gleich:false,bild:false,pri:true,nav:'none'});
 // Outside the story the head leaves room for the page; the story keeps the wide view of the city.
 const kopf=v=>p.evaluate(v=>{U.view=v;render();scrollTo(0,0);return document.querySelector('header.hdr').getBoundingClientRect().height},v);
 const weit=await kopf('story');for(const v of ['map','inv','spells','craft','hero']){const h=await kopf(v);if(label!=='rechner'&&label!=='ipad'||h<weit)A.ok(h<=weit-60,v+' '+h+' / '+weit);A.ok(await p.locator('.hdr .m-cu').isVisible());}
 A.deepEqual(await p.evaluate(()=>Object.keys(GODS).filter(k=>!ICO['g_'+k]||!GODCOL['g_'+k])),[],'a god without a sign');
 // Gods and weapons have a sign of their own; rows that cost too much stay readable.
 for(const [ort,f,n] of [['tempel','templeModal',13],['hafen','trainModal',8]]){await p.evaluate(([o,f])=>{S.loc=o;H().cu=0;render();modal(eval(f)())},[ort,f]);const z=await p.evaluate(()=>[[...document.querySelectorAll('#mbox .opt .vc-sign')].map(e=>e.innerHTML),Math.min(...[...document.querySelectorAll('#mbox .opt:disabled')].map(e=>+getComputedStyle(e).opacity))]);A.ok(z[0].length>=n);A.equal(new Set(z[0]).size,z[0].length,f);A.ok(z[1]>=.75);A.ok(z[0].every(x=>x.includes('<path')));await p.waitForTimeout(150);await shot(ort);await p.evaluate(()=>closeModal());}
 A.doesNotMatch(await p.evaluate(()=>craftView()+chronikModal()),/Einzelrezeptbedarf|Bedarfsanzeige|Story-Rückgrat: Szene/);
 // Combat: dark plates, readable text.
 await p.evaluate(()=>{U.view='story';startCombat([{name:'Wegelagerer',tier:'normal',element:'phys',level:1}]);render()});await p.locator('.bt-plates .bt-plate').nth(1).waitFor();
 const t=await p.locator('.bt-plates .bt-plate').first().evaluate(e=>[getComputedStyle(e).backgroundImage.match(/rgba?\([^)]*\)/)[0],getComputedStyle(e).color]);A.ok(lum(t[0])<.06);A.ok((lum(t[1])+.05)/(lum(t[0])+.05)>=7);await shot('kampf');
 A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));A.deepEqual(errors,[]);await ctx.close();console.log('PASS Feinschliff',label);
}
(async()=>{fs.mkdirSync(out,{recursive:true});for(const [n,type] of [['chromium',chromium],['webkit',webkit]]){if(!engines.includes(n))continue;const b=await type.launch({headless:true,...(n==='chromium'?chrome:{})});try{if(n==='chromium'){await lauf(b,'handy',{viewport:{width:390,height:844},hasTouch:true,isMobile:true});await lauf(b,'schmal',{viewport:{width:320,height:568},hasTouch:true,isMobile:true});await lauf(b,'rechner',{viewport:{width:1280,height:900}})}else await lauf(b,'ipad',{...devices['iPad Pro 11']})}finally{await b.close()}}})().catch(e=>{console.error(e);process.exit(1)});
