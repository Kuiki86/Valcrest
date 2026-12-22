'use strict';
// Hextech machine in the real game: parts are dragged from the tray, turned by tap and run.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/hextech/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:1280,height:900}},'desktop'],['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
const hx=k=>'[data-hxm="'+k+'"]',entry='[data-a="hextechOpen"]';
(async()=>{
 const {RAETSEL}=await import('../integration/spellcraft/ports/hextech-raetsel.mjs');fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const boot=async()=>{await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading)};
   const start=async origin=>{await p.evaluate(async origin=>{U.slot=1;dm=()=>{};tutOpen=()=>{};newGame({name:'Maschine Test',gender:'w',origin,st:{STR:10,GES:12,KON:12,INT:15,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.loc='arkanum';S.scene={loc:'arkanum',ort:'Zauberwerkstatt'};S.present=[SUBJ.elementar[1].slice(0,40)];S.pending=null;S.talk=null;U.hausWahl=null;delete S.flags.hauswahl;U.view='spells';render();save();await flush();window.__hxmTest={}},origin);await p.waitForFunction(()=>!saving&&!dirty)};
   await boot();await start('knappe');A.equal(await p.evaluate(()=>spellcraftResearchEntryAvailable()),true,'a teacher is here');A.equal(await p.locator(entry).count(),0,'only for mages');
   await boot();await start('novize');await p.locator(entry).first().click();await p.locator('[data-hxm-state="menu"]').waitFor();A.equal(await p.locator(hx('raetsel-schwer')).isDisabled(),true,'second chamber closed');
   const hero=()=>p.evaluate(()=>({xp:H().xp+Array.from({length:H().level-1},(_,i)=>xpNeed(i+1)).reduce((a,b)=>a+b,0),done:hextechPassed(),wissen:permSk('Arkanes Wissen')}));const h0=await hero();
   const place=async s=>{const t=p.locator(hx('teil-'+s.type)),board=p.locator('canvas.feld');await board.scrollIntoViewIfNeeded();const a=await t.boundingBox(),c=await board.boundingBox(),z=c.width/480;
    // the tray can lie below a phone's fold: pick up with a tap, then drag on the board
    const lay=()=>p.evaluate(s=>{const q=window.__hxmTest.view.parts.filter(q=>q.type===s.type).at(-1);return q&&[q.x,q.y,q.dir]},s),mouse=(x,y)=>p.mouse.move(c.x+x*z,c.y+y*z);
    await t.click();const [x,y]=await lay();const e=await board.boundingBox(),k=e.width/480,m=(x,y,o)=>p.mouse.move(e.x+x*k,e.y+y*k,o);await board.scrollIntoViewIfNeeded();
    const f=await board.boundingBox();await p.mouse.move(f.x+x*k,f.y+y*k);await p.mouse.down();await p.mouse.move(f.x+s.x*k,f.y+s.y*k,{steps:6});await p.mouse.up();
    for(let i=0;i<9&&(await lay())[2]!==s.dir;i++)await p.locator(hx('drehen')).click();A.deepEqual(await lay(),[s.x,s.y,s.dir],s.type)};
   // an empty machine fails, costs nothing and leaves its trace
   await p.locator(hx('raetsel-bahn')).click();await p.locator(hx('start')).click();await p.locator('.hxm [role=status]').filter({hasText:'Noch nicht'}).waitFor({timeout:20000});A.deepEqual(await hero(),h0);await p.locator(hx('menu')).click();
   const solve=async L=>{await p.locator(hx('raetsel-'+L.id)).click();for(const s of L.solution)await place(s);await p.screenshot({path:out+label+'-'+L.id+'.png'});await p.locator(hx('start')).click();await p.locator('[data-hxm-state="passed"]').waitFor({timeout:30000});await p.waitForTimeout(200);await p.screenshot({path:out+label+'-'+L.id+'-gut.png'});await p.locator(hx('menu')).click()};
   for(const L of RAETSEL)await solve(L);
   const h1=await hero();A.equal(h1.done.length,12);A.equal(h1.xp-h0.xp,200);A.equal(h1.wissen-h0.wissen,1);await solve(RAETSEL[0]);A.deepEqual(await hero(),h1,'reward only once');
   // a forged round does not count
   A.match(await p.evaluate(async()=>{delete S.hextech.bahn;const mod=await import('./integration/spellcraft/ports/hextech-maschine.mjs'),data=await import('./integration/spellcraft/ports/hextech-raetsel.mjs');const t=hextechReward(S,U.slot||1,mod,data,{raetsel:'bahn',status:'passed',parts:[]});S.hextech.bahn=1;return t}),/nicht bestätigen/);
   await p.evaluate(async()=>{closeModal();save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await p.locator('[data-a="continue"]').first().click();await p.waitForFunction(()=>U.screen==='game');A.deepEqual((await hero()).done.length,12,'after reload');
   A.deepEqual(errors,[]);console.log('PASS Hextech-Maschine',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
