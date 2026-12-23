'use strict';
// The alchemist's laboratory in the real game: atoms are dragged onto the lattice, flasks are thrown.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/alchemie/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:1280,height:900}},'desktop'],['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
const al=k=>'[data-alc="'+k+'"]',entry='[data-a="alchemyOpen"]';
(async()=>{
 const {RAETSEL}=await import('../integration/spellcraft/ports/alchemie-raetsel.mjs');fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading)};
   const start=async origin=>{await p.evaluate(async origin=>{U.slot=1;dm=()=>{};tutOpen=()=>{};newGame({name:'Labor Test',gender:'w',origin,st:{STR:10,GES:12,KON:12,INT:15,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.loc='arkanum';S.scene={loc:'arkanum',ort:'Zauberwerkstatt'};S.present=[SUBJ.elementar[1].slice(0,40)];S.pending=null;S.talk=null;U.hausWahl=null;delete S.flags.hauswahl;U.view='spells';render();save();await flush();window.__alchTest={}},origin);await p.waitForFunction(()=>!saving&&!dirty)};
   await boot();await start('knappe');A.equal(await p.evaluate(()=>spellcraftResearchEntryAvailable()),true,'a teacher is here');A.equal(await p.locator(entry).count(),0,'only for mages');
   await boot();await start('novize');await p.locator(entry).first().click();await p.locator('[data-alc-state="menu"]').waitFor();A.equal(await p.locator(al('raetsel-m6')).isDisabled(),true,'second chamber closed');
   const hero=()=>p.evaluate(()=>({xp:H().xp+Array.from({length:H().level-1},(_,i)=>xpNeed(i+1)).reduce((a,b)=>a+b,0),gitter:alchemyPassed('gitter').length,wacht:alchemyPassed('wacht').length,natur:permSk('Natur'),medizin:permSk('Medizin')}));const h0=await hero();
   const cv=p.locator('.alc canvas'),drag=async(from,to)=>{const f=await cv.boundingBox();await p.mouse.move(f.x+from[0],f.y+from[1]);await p.mouse.down();await p.mouse.move(f.x+to[0],f.y+to[1],{steps:4});await p.mouse.up()};
   // a slow engine needs a moment for the first frame, and only then the board has its places
   const laid=()=>p.waitForFunction(()=>window.__alchTest.at?.slot(0).every(Number.isFinite));
   const solve=async(L,shot)=>{await p.locator(al('raetsel-'+L.id)).click();await p.waitForTimeout(250);await laid();let k=0;const left=Object.entries(L.loesung).filter(([c])=>!L.fest[c]);
    for(const [c,e] of left){const [a,z]=await p.evaluate(([c,e])=>{const t=window.__alchTest,i=t.game.tray.indexOf(e);return [t.at.slot(i),t.at.pos(c)]},[c,e]);await drag(a,z);A.equal(await p.evaluate(c=>window.__alchTest.game.board[c],c),e,L.title);if(shot&&++k===Math.ceil(left.length*.6)){await p.waitForTimeout(120);await p.screenshot({path:out+label+'-'+L.id+'.png'})}await p.waitForTimeout(40)}
    await p.locator('[data-alc-state="passed"]').waitFor({timeout:8000});if(shot){await p.waitForTimeout(500);await p.screenshot({path:out+label+'-'+L.id+'-gut.png'})}await p.locator(al('cancel')).click()};
   // an atom can be taken back into the tray
   await p.locator(al('raetsel-m2')).click();await p.waitForTimeout(250);await laid();{const c=RAETSEL[1].felder[0],[a,z]=await p.evaluate(c=>[window.__alchTest.at.slot(0),window.__alchTest.at.pos(c)],c);await drag(a,z);A.equal(await p.evaluate(()=>window.__alchTest.game.tray.length),2);await p.waitForTimeout(60);const f=await cv.boundingBox();await p.mouse.click(f.x+z[0],f.y+z[1]);A.equal(await p.evaluate(()=>window.__alchTest.game.tray.length),3)}await p.locator(al('cancel')).click();
   for(const [i,L] of RAETSEL.entries())await solve(L,[4,9,13,14].includes(i));
   const h1=await hero();A.equal(h1.gitter,15);A.equal(h1.xp-h0.xp,250);A.equal(h1.natur-h0.natur,1);await solve(RAETSEL[0]);A.deepEqual(await hero(),h1,'reward only once');
   // the watch: an idle night fails, a bot with the right flasks passes
   A.equal(await p.locator(al('exam-2')).isDisabled(),true);await p.locator(al('exam-1')).click();await p.locator('[data-alc-state="failed"]').waitFor({timeout:300000});A.deepEqual(await hero(),h1);await p.locator(al('menu')).click();
   const night=async n=>{await p.locator(al('exam-'+n)).click();await p.locator('[data-alc-state="active"]').waitFor();await p.evaluate(async()=>{const K=await import(new URL('integration/spellcraft/ports/alchemie-wacht.mjs',document.baseURI).href),g=window.__alchTest.game,cv=document.querySelector('.alc canvas');const id=setInterval(()=>{if(g.status!=='active'||!cv.isConnected){clearInterval(id);return}if(g.phase==='wahl'){document.querySelector('[data-alc^="hilfe-"]')?.click();return}if(g.wait>0||!g.list.length)return;const o=[...g.list].sort((a,b)=>Math.hypot(a.x-.5,a.y-.56)-Math.hypot(b.x-.5,b.y-.56)).find(o=>o.x>0&&o.x<1&&o.y>0&&o.y<K.TALL&&!g.throws.some(t=>Math.hypot(t.x-o.x,t.y-o.y)<.09));if(!o)return;document.querySelector('[data-alc="flasche-'+K.WESEN[o.kind].gut[0]+'"]').click();const r=cv.getBoundingClientRect();cv.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:2,clientX:r.left+o.x*r.width,clientY:r.top+o.y/K.TALL*r.height}))},700)});
    await p.waitForTimeout(12000);await p.screenshot({path:out+label+'-wacht'+n+'.png'});for(let i=0;i<2400;i++){const s=await p.locator('.alc').getAttribute('data-alc-state');if(s!=='active')return s;await p.waitForTimeout(500)}throw Error('never ended')};
   for(let n=1;n<=3;n++){let s;for(let t=0;t<5;t++){s=await night(n);await p.locator(al('menu')).click();if(s==='passed')break}A.equal(s,'passed','watch '+n)}
   const h2=await hero();A.equal(h2.wacht,3);A.equal(h2.xp-h1.xp,120);A.equal(h2.medizin-h1.medizin,1);
   // a forged molecule does not count
   A.match(await p.evaluate(async()=>{const day=S.alchemie.gitter.m2;delete S.alchemie.gitter.m2;const mod=await import('./integration/spellcraft/ports/alchemie-gitter.mjs'),data=await import('./integration/spellcraft/ports/alchemie-raetsel.mjs');const t=alchemyReward(S,U.slot||1,mod,data,'gitter','m2',{game:'gitter',raetsel:'m2',status:'passed',board:{}});S.alchemie.gitter.m2=day;return t}),/nicht bestätigen/);
   await p.evaluate(async()=>{closeModal();save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await p.locator('[data-a="continue"]').first().click();await p.waitForFunction(()=>U.screen==='game');A.deepEqual(await hero(),h2,'after reload');
   A.deepEqual(errors,[]);console.log('PASS Alchemistenlabor',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
