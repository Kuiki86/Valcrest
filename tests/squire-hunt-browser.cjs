'use strict';
// Jägerhandwerk in the real game: a bot plays through the real controls.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-hunt/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:1280,height:900}},'desktop'],['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
const entry='[data-a="lz"][data-v="disciplinae:open"]',jag=k=>'[data-jag="'+k+'"]';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message+' '+String(e.stack||'').split('\n').slice(0,3).join(' | ')));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const press=l=>profile.hasTouch?l.tap({timeout:15000}):l.click({timeout:15000}),state=(s,t=20000)=>p.locator('[data-jag-state="'+s+'"]').waitFor({timeout:t});
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading)};
   await boot();await p.evaluate(async()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'Jagd Test',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();save();await flush();window.__huntTest={}});
   await press(p.locator(entry).first());await press(p.locator('#mbox [data-v="disciplinae:section:wild"]'));await press(p.locator('#mbox [data-v="disciplinae:jagd:open"]'));await state('menu');
   // The bot reads the round and answers with pointer events on the canvas, as a finger would.
   const bot=kind=>p.evaluate(kind=>{const J={g:window.__huntTest.game},cv=document.querySelector('.jag canvas'),b=()=>cv.getBoundingClientRect(),ev=(t,x,y,el=cv)=>el.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:1,clientX:x,clientY:y}));cv.setPointerCapture=()=>{};
    const places=[[14,46],[38,40],[62,44],[86,40],[24,66],[50,62],[76,66],[34,88],[68,88]];let down=false,phase=0,done=null,plan=null,blow=false;
    const id=setInterval(()=>{const g=J.g,r=b();if(g.status!=='active'||!cv.isConnected){clearInterval(id);return}
     if(kind==='feuer'){if(g.phase==='reiben'){if(!down){ev('pointerdown',r.left+r.width*.5,r.top+r.height*.5);down=true}const now=performance.now();phase+=Math.min(.12,(now-(J.t??now))/1000)*(g.speed<3?1.15:.9);J.t=now;const s=(phase*3)%1.2,x=.2+(s<.6?s:1.2-s);ev('pointermove',r.left+r.width*x,r.top+r.height*.5)}
      else{if(down){ev('pointerup',r.left,r.top);down=false}J.t=undefined;const w=g.flame<(blow?70:57),k=document.querySelector('[data-jag="blow"]');if(w!==blow){blow=w;ev(w?'pointerdown':'pointerup',0,0,k)}}}
     if(kind==='schuss'){for(const f of g.fig)if(f.hit===null&&!f.friend&&g.t>f.at+.25&&g.t<f.until){const [x,y]=places[f.place],u=Math.min(r.width*.2,r.height*.26)*(.62+.38*(y-38)/50);ev('pointerdown',r.left+r.width*x/100,r.top+r.height*y/100-u*.62)}}
     /* Vor dem ersten gezeichneten Bild nimmt das Feld noch keinen Finger an; ein Mensch ist nie so schnell. */
     if(kind==='faehrte'&&g.t<.2)return;
     if(kind==='faehrte'){const T=g.trails[g.at];if(g.phase==='raten'){if(down){ev('pointerup',0,0);down=false}document.querySelector('[data-jag="tier-'+T.kind+'"]')?.click();J.q=0;return}
      if(g.held){if(down){ev('pointerup',0,0);down=false}J.q=g.p;return}const ww=Math.min(r.width,r.height*1.15),now=performance.now();/* the finger came down before the field was measured: lift it and start again, as a player would */if(g.p>0||!down)J.z=now;else if(now-J.z>1500){ev('pointerup',0,0);down=false;J.q=0;return}J.q=Math.min(99,g.p+3,(J.q??0)+(now-(J.u??now))/1000*30);J.u=now;const [x,y]=T.path[Math.floor(J.q)],X=r.left+(r.width-ww)/2+x*ww,Y=r.top+y*r.height;ev(down?'pointermove':'pointerdown',X,Y);down=true}
     if(kind==='korb'&&g.t-g.at>.7){const f=g.finds[g.card],x=r.left+r.width/2,y=r.top+r.height/2,q=(f.take?1:-1)*r.width*.4;ev('pointerdown',x,y);ev('pointermove',x+q,y);ev('pointerup',x+q,y)}
     if(kind==='lauf'){const swipe=(dx,dy)=>{const x=r.left+r.width/2,y=r.top+r.height/2;ev('pointerdown',x,y);ev('pointermove',x+dx,y+dy);ev('pointerup',x+dx,y+dy)},w=g.rows.find(w=>!w.done);if(!w)return;const time=(w.z-g.z)/g.v;
      if(w!==done&&time<.75){done=w;const cost=l=>{const o=w.row.find(o=>o.lane===l);return Math.abs(l-g.lane)*2+(!o?0:o.kind==='dicht'?99:1)},l=[-1,0,1].sort((a,b)=>cost(a)-cost(b))[0];while(g.lane!==l)swipe(g.lane<l?60:-60,0);plan=w.row.find(o=>o.lane===l)?.kind}
      if(plan&&time<.3){swipe(0,plan==='tief'?-60:60);plan=null}}},12)},kind);
   const hero=()=>p.evaluate(()=>({xp:H().xp+Array.from({length:H().level-1},(_,i)=>xpNeed(i+1)).reduce((a,b)=>a+b,0),ehre:S.lanze?.ehre??0,ueb:permSk('Überleben'),ath:permSk('Athletik'),init:M().init,tier:permSk('Tierkunde'),natur:permSk('Natur'),done:Object.keys(HUNT_GAIN).map(huntPassed)}));
   const h0=await hero();A.equal(await p.locator(jag('exam-lauf2')).isDisabled(),true);
   const play=async(kind,n,mode)=>{await press(p.locator(jag(mode+'-'+kind+n)));await state('active');await bot(kind);await p.waitForTimeout(kind==='lauf'?6500:kind==='schuss'?2600:kind==='faehrte'?2600:kind==='korb'?1500:4000);await p.screenshot({path:out+label+'-'+kind+n+'.png'});for(let i=0;i<600;i++){const s=await p.locator('.jag').getAttribute('data-jag-state');if(s!=='active')return s;await p.waitForTimeout(500)}throw Error('never ended '+kind+n)};
   // practice first: no reward; doing nothing fails and costs nothing
   A.equal(await play('feuer',1,'practice'),'passed');A.deepEqual(await hero(),h0);await press(p.locator(jag('menu')));
   await press(p.locator(jag('exam-schuss1')));await state('active');await state('failed',90000);A.deepEqual(await hero(),h0);await press(p.locator(jag('menu')));
   // the same hand on a very slow device must not count as faster
   if(name==='chromium'){const c=await ctx.newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:20});A.equal(await play('feuer',1,'practice'),'passed','slow device');await c.send('Emulation.setCPUThrottlingRate',{rate:1});await press(p.locator(jag('menu')))}
   for(const kind of ['feuer','schuss','lauf','faehrte','korb'])for(let n=1;n<=3;n++){let s;for(let t=0;t<3;t++){s=await play(kind,n,'exam');await press(p.locator(jag('menu')));if(s==='passed')break}A.equal(s,'passed',kind+n)}
   const h1=await hero();A.deepEqual(h1.done,Array(5).fill([1,2,3]));A.equal(h1.xp-h0.xp,300);A.equal(h1.ehre-h0.ehre,15);A.equal(h1.tier-h0.tier,1);A.equal(h1.natur-h0.natur,1);A.equal(h1.ueb-h0.ueb,1);A.equal(h1.ath-h0.ath,1);A.equal(h1.init-h0.init,1);
   A.equal(await play('schuss',1,'exam'),'passed');A.deepEqual(await hero(),h1,'reward only once');await press(p.locator(jag('menu')));await press(p.locator(jag('back')));await p.locator('[data-v="disciplinae:jagd:open"]').filter({hasText:'15/15'}).waitFor();
   await p.evaluate(async()=>{closeModal();save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await press(p.locator('[data-a="continue"]').first());await p.waitForFunction(()=>U.screen==='game');A.deepEqual(await hero(),h1,'after reload');
   A.deepEqual(errors,[]);console.log('PASS Jägerhandwerk',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
