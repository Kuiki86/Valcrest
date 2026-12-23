'use strict';
// Waffengang in the real game: a bot fights the three masters through the real controls.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-duel/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:1280,height:900}},'desktop'],['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
const entry='[data-a="lz"][data-v="disciplinae:open"]',wag=k=>'[data-wag="'+k+'"]';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const press=l=>profile.hasTouch?l.tap({timeout:15000}):l.click({timeout:15000}),state=(s,t=20000)=>p.locator('[data-wag-state="'+s+'"]').waitFor({timeout:t});
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading)};
   await boot();await p.evaluate(async()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'Duell Test',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();save();await flush();window.__duelTest={}});
   await press(p.locator(entry).first());await press(p.locator('#mbox [data-v="disciplinae:duell:open"]'));await state('menu');
   // The bot reads the duel and answers with swipes and taps on the canvas, as a finger would.
   const bot=()=>p.evaluate(()=>{const g=window.__duelTest.game,cv=document.querySelector('.wag canvas'),spots=[[34,60],[66,60],[50,44],[38,80],[62,80]];cv.setPointerCapture=()=>{};const ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:3,clientX:x,clientY:y}));let done=0;
    const id=setInterval(()=>{if(g.status!=='active'||!cv.isConnected){clearInterval(id);return}const r=cv.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
     if(g.phase==='wind'&&g.left<.3&&g.blows!==done&&g.lock<=0){done=g.blows;const [dx,dy]={left:[-60,0],right:[60,0],up:[0,-60],down:[0,60]}[g.show];ev('pointerdown',x,y);ev('pointermove',x+dx,y+dy);ev('pointerup',x+dx,y+dy)}
     if(g.phase==='open'&&g.spots.length){const [a,b]=spots[g.spots[0]];ev('pointerdown',r.left+r.width*a/100,r.top+r.height*b/100);ev('pointerup',r.left+r.width*a/100,r.top+r.height*b/100)}},12)});
   const hero=()=>p.evaluate(()=>({xp:H().xp+Array.from({length:H().level-1},(_,i)=>xpNeed(i+1)).reduce((a,b)=>a+b,0),ehre:S.lanze?.ehre??0,m:['klinge','wucht','schild'].map(wmPts),done:duelPassed()}));
   const h0=await hero();A.equal(await p.locator(wag('exam2')).isDisabled(),true);
   const play=async(n,mode)=>{await press(p.locator(wag(mode+n)));await state('active');for(let i=0;i<60&&!await p.evaluate(()=>window.__duelTest.game.phase==='wind'&&window.__duelTest.game.left<.45);i++)await p.waitForTimeout(40);await p.screenshot({path:out+label+'-'+mode+n+'.png'});await bot();if(mode==='exam'){for(let i=0;i<200&&!await p.evaluate(()=>window.__duelTest.game.phase==='wind'&&window.__duelTest.game.show==='down');i++)await p.waitForTimeout(30);await p.screenshot({path:out+label+'-schwer'+n+'.png'})}for(let i=0;i<600;i++){const s=await p.locator('.wag').getAttribute('data-wag-state');if(s!=='active')return s;await p.waitForTimeout(500)}throw Error('never ended')};
   A.equal(await play(1,'practice'),'passed');A.deepEqual(await hero(),h0,'practice grants nothing');await press(p.locator(wag('menu')));
   await press(p.locator(wag('exam1')));await state('active');await state('failed',90000);A.deepEqual(await hero(),h0,'standing still loses and costs nothing');await press(p.locator(wag('menu')));
   for(let n=1;n<=3;n++){let s;for(let t=0;t<3;t++){s=await play(n,'exam');await press(p.locator(wag('menu')));if(s==='passed')break}A.equal(s,'passed','master '+n)}
   const h1=await hero();A.deepEqual(h1.done,[1,2,3]);A.equal(h1.xp-h0.xp,190);A.equal(h1.ehre-h0.ehre,6);A.deepEqual(h1.m.map((v,i)=>v-h0.m[i]),[5,7.5,10]);
   A.equal(await play(1,'exam'),'passed');A.deepEqual(await hero(),h1,'reward only once');await press(p.locator(wag('menu')));await press(p.locator(wag('back')));await p.locator('[data-v="disciplinae:duell:open"]').filter({hasText:'3/3'}).waitFor();
   await p.evaluate(async()=>{closeModal();save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await press(p.locator('[data-a="continue"]').first());await p.waitForFunction(()=>U.screen==='game');A.deepEqual(await hero(),h1,'after reload');
   A.deepEqual(errors,[]);console.log('PASS Waffengang',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
