'use strict';
// Jousting in the real game: a bot rides and strikes through the real controls.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-tilt/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:1280,height:900}},'desktop'],['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
const entry='[data-a="lz"][data-v="disciplinae:open"]',tjo=k=>'[data-tjo="'+k+'"]';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const press=l=>profile.hasTouch?l.tap({timeout:15000}):l.click({timeout:15000}),state=(s,t=20000)=>p.locator('[data-tjo-state="'+s+'"]').waitFor({timeout:t});
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading)};
   await boot();await p.evaluate(async()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'Lanze Test',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();save();await flush();window.__tiltTest={}});
   await press(p.locator(entry).first());await press(p.locator('#mbox [data-v="disciplinae:tjost:open"]'));await state('menu');
   // The bot taps the hoof beat, holds the lance on the shield and lets go shortly before the clash.
   await p.evaluate(async()=>{window.__tilt=await import(new globalThis.URL('integration/squire/tjost.mjs',document.baseURI).href)});
   const bot=()=>p.evaluate(()=>{const T=window.__tilt,g=window.__tiltTest.game,cv=document.querySelector('.tjo canvas');cv.setPointerCapture=()=>{};let down=false;const ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:3,pointerType:'mouse',clientX:x,clientY:y}));
    const step=()=>{if(g.status!=='active'||!cv.isConnected)return;requestAnimationFrame(step);const r=cv.getBoundingClientRect();
     if(g.phase==='takt'){down=false;for(let i=0;i<T.SCHLAEGE;i++)if(!g.taps[i]&&Math.abs(g.t-T.beatTime(i))<.06)ev('pointerdown',r.left+90,r.top+90)}
     if(g.phase==='ritt'){if(g.s.ride-g.t<.15){if(down)ev('pointerup',0,0);down=false;return}const q=T.rider(g),z=T.ZONEN[1];ev(down?'pointermove':'pointerdown',r.left+(q.x+z.dx*q.k)*r.width,r.top+(q.y+z.dy*q.k)*r.height);down=true}};step()});
   const hero=()=>p.evaluate(()=>({xp:H().xp+Array.from({length:H().level-1},(_,i)=>xpNeed(i+1)).reduce((a,b)=>a+b,0),ehre:S.lanze?.ehre??0,tier:permSk('Tierkunde'),done:tiltPassed()}));
   const h0=await hero();A.equal(await p.locator(tjo('exam-2')).isDisabled(),true);
   const play=async(n,mode)=>{await press(p.locator(tjo(mode+'-'+n)));await state('active');await bot();await p.waitForFunction(()=>window.__tiltTest.game.phase==='ritt'&&window.__tiltTest.game.t>1.9,null,{timeout:30000});await p.screenshot({path:out+label+'-'+mode+n+'.png'});for(let i=0;i<300;i++){const s=await p.locator('.tjo').getAttribute('data-tjo-state');if(s!=='active')return s;await p.waitForTimeout(400)}throw Error('never ended')};
   const win=async(n,mode)=>{let s;for(let t=0;t<6;t++){s=await play(n,mode);if(s==='passed')break;await press(p.locator(tjo('menu')))}A.equal(s,'passed',mode+n);await press(p.locator(tjo('menu')))};
   await win(1,'practice');A.deepEqual(await hero(),h0,'practice grants nothing');
   await press(p.locator(tjo('exam-1')));await state('active');await state('failed',300000);A.deepEqual(await hero(),h0,'doing nothing loses and costs nothing');await press(p.locator(tjo('menu')));
   const b0=await p.evaluate(()=>LZ().horse.bond);for(let n=1;n<=3;n++)await win(n,'exam');
   const h1=await hero();A.deepEqual(h1.done,[1,2,3]);A.equal(h1.xp-h0.xp,190);A.equal(h1.ehre-h0.ehre,6);A.equal(h1.tier-h0.tier,1);A.equal(await p.evaluate(()=>S.lanze.horse.bond),b0+15);
   await win(1,'exam');A.deepEqual(await hero(),h1,'reward only once');await press(p.locator(tjo('back')));await p.locator('[data-v="disciplinae:tjost:open"]').filter({hasText:'3/3'}).waitFor();
   await p.evaluate(async()=>{closeModal();save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await press(p.locator('[data-a="continue"]').first());await p.waitForFunction(()=>U.screen==='game');A.deepEqual(await hero(),h1,'after reload');
   A.deepEqual(errors,[]);console.log('PASS Lanzenstechen',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
