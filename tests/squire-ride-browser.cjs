'use strict';
// The courier ride in the real game: a rider steers through the real rules, buttons and the save are real.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-ride/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:1280,height:900}},'desktop'],['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
const entry='[data-a="lz"][data-v="disciplinae:open"]',bot=k=>'[data-bot="'+k+'"]';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const press=l=>profile.hasTouch?l.tap({timeout:15000}):l.click({timeout:15000}),state=(s,t=20000)=>p.locator('[data-bot-state="'+s+'"]').waitFor({timeout:t});
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading)};
   await boot();await p.evaluate(async()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'Boten Test',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();save();await flush();window.__botenTest={}});
   // The reading opens the game, and the way back leads to the reading.
   await press(p.locator(entry).first());await press(p.locator('#mbox [data-v="disciplinae:section:philosophy"]'));await press(p.locator('#mbox [data-v="disciplinae:lesson:PH-steadfastness-2"]'));await press(p.locator('#mbox [data-v="disciplinae:spiel"]'));await state('menu');
   await press(p.locator(bot('back')));await p.locator('#mbox h3').filter({hasText:'Die Pflicht im Sturm'}).waitFor();await press(p.locator('#mbox [data-v="disciplinae:list"]'));await press(p.locator('#mbox [data-v="disciplinae:section:practice"]'));
   await press(p.locator('#mbox [data-v="disciplinae:boten:open"]'));await state('menu');A.equal(await p.locator(bot('exam-2')).isDisabled(),true);
   const hero=()=>p.evaluate(()=>({xp:H().xp+Array.from({length:H().level-1},(_,i)=>xpNeed(i+1)).reduce((a,b)=>a+b,0),ehre:S.lanze?.ehre??0,gasse:permSk('Gassenwissen'),done:rideDone(),echo:echoOwned('windross')})),h0=await hero();
   // A real finger: drag on the canvas and the horse gallops; the button makes the rider dismount.
   await press(p.locator(bot('practice-1')));await state('active');await p.waitForTimeout(900);await p.locator('.bot canvas').scrollIntoViewIfNeeded();
   const dir=await p.evaluate(()=>{const g=window.__botenTest.game;g.npcs=[];return [Math.cos(g.h),Math.sin(g.h)]}),box=await p.locator('.bot canvas').boundingBox(),at=[box.x+box.width*.35,box.y+box.height*.6];
   await p.mouse.move(...at);await p.mouse.down();await p.mouse.move(at[0]+dir[0]*60,at[1]+dir[1]*60,{steps:5});await p.waitForFunction(()=>window.__botenTest.game.v0>3);await p.screenshot({path:out+label+'-ritt.png'});await p.mouse.up();
   await p.waitForFunction(()=>window.__botenTest.game.v0<.2);await press(p.locator(bot('steigen')));await p.waitForFunction(()=>!window.__botenTest.game.oben);await p.locator(bot('steigen')).filter({hasText:'Aufsteigen'}).waitFor();await press(p.locator(bot('steigen')));await p.waitForFunction(()=>window.__botenTest.game.oben);
   await press(p.locator(bot('horn')));await p.waitForFunction(()=>document.querySelector('[data-bot="horn"]').disabled);
   // Time runs out: nothing gained, nothing lost.
   await p.evaluate(()=>{window.__botenTest.game.strafe=9999});await state('failed');A.deepEqual(await hero(),h0);await press(p.locator(bot('menu')));
   // Exams: the parcels are carried by a rider with a map; the clock and the judgement stay real.
   const win=async(n,mode)=>{await press(p.locator(bot(mode+'-'+n)));await state('active');await p.waitForTimeout(800);await p.evaluate(async()=>{const B=await import(new globalThis.URL('integration/squire/botenritt.mjs',document.baseURI).href),g=window.__botenTest.game;g.npcs=[];g.dampf=[];for(const o of g.orders)for(const [s,st] of [[o.von,'offen'],[o.nach,'dabei']]){while(o.stand===st&&g.status==='active'){g.oben=!s.foot;g.x=s.x;g.y=s.y;g.v0=0;await new Promise(r=>setTimeout(r,20))}}});await state('passed');await press(p.locator(bot('menu')))};
   await win(1,'practice');let h=await hero();A.deepEqual({...h},h0,'practice only keeps the time');A.ok(await p.evaluate(()=>S.lanze.boten.zeit[1]>0));
   const bond=await p.evaluate(()=>LZ().horse.bond);for(let n=1;n<=4;n++)await win(n,'exam');
   h=await hero();A.deepEqual(h.done,[1,2,3,4]);A.equal(h.xp-h0.xp,215);A.equal(h.ehre-h0.ehre,4);A.equal(h.gasse-h0.gasse,1);A.equal(await p.evaluate(()=>LZ().horse.bond),Math.min(100,bond+12));await win(1,'exam');A.equal((await hero()).xp,h.xp,'reward only once');
   // The hidden echo: always the same quarter for this save, never in the ordinary pool, granted once.
   const w=await p.evaluate(()=>({n:rideWind(),again:rideWind(),pool:Array.from({length:4000},()=>pickSig('wind','boss')).includes('windross')}));A.equal(w.n,w.again);A.equal(w.pool,false);
   await press(p.locator(bot('practice-'+(w.n%4+1))));await state('active');A.equal(await p.evaluate(()=>window.__botenTest.game.wind.phase),'laub');await p.evaluate(()=>{const q=window.__botenTest.game.wind;q.phase='gefangen'});await p.waitForFunction(()=>echoOwned('windross'));
   A.equal(await p.evaluate(()=>H().echoes.includes('windross')),true);await p.waitForTimeout(500);await p.screenshot({path:out+label+'-echo.png'});await press(p.locator(bot('cancel')));A.equal(await p.evaluate(()=>rideWind()),null);
   await press(p.locator(bot('back')));await p.locator('[data-v="disciplinae:boten:open"]').filter({hasText:'4/4'}).waitFor();
   await p.evaluate(async()=>{closeModal();save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await press(p.locator('[data-a="continue"]').first());await p.waitForFunction(()=>U.screen==='game');const h2=await hero();A.deepEqual(h2.done,[1,2,3,4]);A.equal(h2.echo,true);
   // In combat it gives one more field each turn and speed; others meet it only with elites, very rarely.
   const c=await p.evaluate(()=>{startCombat([{name:'Wegelagerer',tier:'elite',element:'phys',level:1}]);const a=rc11MoveBudget(),i=M().init;H().echoes=H().echoes.filter(k=>k!=='windross');U.mc=null;const r={a,b:rc11MoveBudget(),i,j:M().init};S.combat=null;return r});A.equal(c.a-c.b,1);A.equal(c.i-c.j,2);
   const drop=await p.evaluate(()=>{const R=Math.random,once=(origin,tier,v)=>{H().origin=origin;H().echoes=[];H().echoBook=[];startCombat([{name:'Wegelagerer',tier,element:'phys',level:1}]);const c=S.combat;c.en.forEach(e=>{e.sig=null;e.hp=0});Math.random=()=>v;try{victory()}finally{Math.random=R}S.combat=null;return echoOwned('windross')};const o=H().origin,r=[once('gosse','elite',.001),once('novize','elite',.001),once('knappe','elite',.001),once('gosse','normal',.001),once('gosse','elite',.02)];H().origin=o;return r});A.deepEqual(drop,[true,true,false,false,false]);
   A.deepEqual(errors,[]);console.log('PASS Botenritt',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
