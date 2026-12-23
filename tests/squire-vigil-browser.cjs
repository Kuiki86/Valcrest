'use strict';
// Night vigil in the real game: a bot holds the light through the real controls.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-vigil/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:1280,height:900}},'desktop'],['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
const entry='[data-a="lz"][data-v="disciplinae:open"]',wac=k=>'[data-wac="'+k+'"]';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const press=l=>profile.hasTouch?l.tap({timeout:15000}):l.click({timeout:15000}),state=(s,t=20000)=>p.locator('[data-wac-state="'+s+'"]').waitFor({timeout:t});
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading)};
   await boot();await p.evaluate(async()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'Wache Test',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();save();await flush();window.__vigilTest={}});
   await press(p.locator(entry).first());await press(p.locator('#mbox [data-v="disciplinae:section:church"]'));await press(p.locator('#mbox [data-v="disciplinae:wache:open"]'));await state('menu');
   // The bot looks four times a second, points at the nearest danger and lets souls pass.
   const bot=()=>p.evaluate(()=>{const g=window.__vigilTest.game,cv=document.querySelector('.wac canvas'),A=[.5,.84];cv.setPointerCapture=()=>{};let down=false,k=0;const ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:3,clientX:x,clientY:y}));
    const id=setInterval(()=>{if(g.status!=='active'||!cv.isConnected){clearInterval(id);return}if(g.phase==='frage'){if(down){ev('pointerup',0,0);down=false}const b=document.querySelectorAll('.wac-frage button');b[k++%b.length]?.click();return}
     const r=cv.getBoundingClientRect(),D=o=>Math.hypot(o.x-A[0],o.y-A[1]),W=o=>Math.atan2(o.y-A[1],o.x-A[0]),o=g.list.filter(o=>o.kind!=='seele').sort((a,b)=>D(a)-D(b))[0],soul=o&&D(o)>.2&&g.list.some(q=>q.kind==='seele'&&q.lit>.15&&Math.abs(W(q)-W(o))<.4);
     /* a short press on the ember would accept the gift: this bot never starts there */const ember=!down&&g.gift&&o&&Math.hypot(o.x-.5,o.y-.6)<.2;if(o&&D(o)<.72&&!g.dim&&!soul&&!ember){ev(down?'pointermove':'pointerdown',r.left+o.x*r.width,r.top+o.y*r.height);down=true}else if(down){ev('pointerup',0,0);down=false}},120)});
   const hero=()=>p.evaluate(()=>({xp:H().xp+Array.from({length:H().level-1},(_,i)=>xpNeed(i+1)).reduce((a,b)=>a+b,0),ehre:S.lanze?.ehre??0,rel:permSk('Religion'),done:vigilPassed(),wahl:Object.values(S.lanze?.wache??{}).map(x=>x.wahl.length)}));
   const h0=await hero();A.equal(await p.locator(wac('exam-2')).isDisabled(),true);
   const play=async(n,mode)=>{await press(p.locator(wac(mode+'-'+n)));await state('active');await bot();await p.waitForTimeout(9000);await p.screenshot({path:out+label+'-'+mode+n+'.png'});for(let i=0;i<600;i++){const s=await p.locator('.wac').getAttribute('data-wac-state');if(s!=='active')return s;await p.waitForTimeout(400)}throw Error('never ended')};
   const win=async(n,mode)=>{let s;for(let t=0;t<6;t++){s=await play(n,mode);if(s==='passed')break;await press(p.locator(wac('menu')))}A.equal(s,'passed',mode+n);await press(p.locator(wac('menu')))};
   await win(1,'practice');A.deepEqual(await hero(),h0,'practice grants nothing');
   await press(p.locator(wac('exam-1')));await state('active');await state('failed',90000);A.deepEqual(await hero(),h0,'standing still loses and costs nothing');await press(p.locator(wac('menu')));
   // one question is left open for the picture
   await press(p.locator(wac('practice-2')));await state('active');await p.evaluate(()=>{const g=window.__vigilTest.game;g.t=99;g.list=[]});await p.locator('.wac-frage button').first().waitFor();await p.screenshot({path:out+label+'-frage.png'});await press(p.locator(wac('cancel')));await state('menu');
   for(let n=1;n<=4;n++)await win(n,'exam');
   const h1=await hero();A.deepEqual(h1.done,[1,2,3,4]);A.equal(h1.xp-h0.xp,290);A.equal(h1.ehre-h0.ehre,8);A.equal(h1.rel-h0.rel,1);A.deepEqual(h1.wahl,[1,2,2,2]);A.equal(await p.evaluate(()=>S.lanze.wache[4].gaben),0);
   // the temptation: the gift is taken by a tap, costs the oath, and the last choice stays with the player
   await press(p.locator(wac('practice-4')));await state('active');await p.waitForFunction(()=>window.__vigilTest.game.gift&&window.__vigilTest.game.gift.left<5,null,{timeout:60000});await p.screenshot({path:out+label+'-stimme.png'});{const f=await p.locator('.wac canvas').boundingBox();await p.mouse.click(f.x+f.width*.5,f.y+f.height*.6)}
   A.deepEqual(await p.evaluate(()=>[window.__vigilTest.game.taken,window.__vigilTest.game.oath]),[1,66]);await bot();await p.waitForTimeout(1500);await p.screenshot({path:out+label+'-macht.png'});await p.evaluate(()=>{const g=window.__vigilTest.game;g.wave=g.s.waves-1;g.t=99;g.list=[];while(g.fragen.length<g.s.waves-1)g.fragen.push(g.fragen[0]);g.phase='wache'});
   await p.waitForFunction(()=>window.__vigilTest.game.status==='passed',null,{timeout:20000});await state('passed');A.match(await p.evaluate(()=>window.__vigilTest.game.choices.at(-1)),/^morgen:/);await press(p.locator(wac('menu')));A.deepEqual(await hero(),h1,'practice notes nothing');
   await win(1,'exam');A.deepEqual(await hero(),h1,'reward only once');await press(p.locator(wac('back')));await p.locator('[data-v="disciplinae:wache:open"]').filter({hasText:'4/4'}).waitFor();
   await p.evaluate(async()=>{closeModal();save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await press(p.locator('[data-a="continue"]').first());await p.waitForFunction(()=>U.screen==='game');A.deepEqual(await hero(),h1,'after reload');
   A.deepEqual(errors,[]);console.log('PASS Nachtwache',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
