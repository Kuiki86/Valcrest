'use strict';
// The church's examinations in the real game: seals, relics and verdicts through the real controls.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-church/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:1280,height:900}},'desktop'],['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
const entry='[data-a="lz"][data-v="disciplinae:open"]',kir=k=>'[data-kir="'+k+'"]';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const press=l=>profile.hasTouch?l.tap({timeout:15000}):l.click({timeout:15000}),state=(s,t=20000)=>p.locator('[data-kir-state="'+s+'"]').waitFor({timeout:t});
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading)};
   await boot();await p.evaluate(async()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'Kirche Test',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();save();await flush();window.__churchTest={}});
   await press(p.locator(entry).first());await press(p.locator('#mbox [data-v="disciplinae:section:church"]'));await press(p.locator('#mbox [data-v="disciplinae:kirche:open"]'));await state('menu');
   const base=await p.evaluate(async()=>{window.__church=await import(new globalThis.URL('integration/squire/kirchenspiele.mjs',document.baseURI).href);return document.baseURI});A.ok(base);
   // Seals are drawn with real pointer moves on the canvas; the next one comes after a human pause.
   const drawer=()=>p.evaluate(()=>{const K=window.__church,g=window.__churchTest.game,cv=document.querySelector('.kir canvas');cv.setPointerCapture=()=>{};const ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:3,clientX:x,clientY:y}));
    const id=setInterval(()=>{if(g.status!=='active'||!cv.isConnected){clearInterval(id);return}if(!g.list.length)return;const o=[...g.list].sort((a,b)=>b.z-a.z)[0],sign=g.power>=K.FULL&&o.z>.7?'kreis':o.signs[0],r=cv.getBoundingClientRect(),P=K.SIEGEL[sign].path,at=v=>[r.left+r.width*.3+v[0]*140,r.top+r.height*.4+v[1]*130];
     ev('pointerdown',...at(P[0]));for(let i=1;i<P.length;i++)for(let k=1;k<=4;k++)ev('pointermove',...at([P[i-1][0]+(P[i][0]-P[i-1][0])*k/4,P[i-1][1]+(P[i][1]-P[i-1][1])*k/4]));ev('pointerup',0,0)},1050)});
   const hero=()=>p.evaluate(()=>({xp:H().xp+Array.from({length:H().level-1},(_,i)=>xpNeed(i+1)).reduce((a,b)=>a+b,0),ehre:S.lanze?.ehre??0,sk:['Arkanes Wissen','Nachforschung','Einblick'].map(k=>permSk(k)),done:CHURCH_KEYS.map(k=>churchPassed(k).length),wahl:Object.values(S.lanze?.kirche?.gericht??{}).map(x=>x.wahl.length)}));
   const h0=await hero();A.equal(await p.locator(kir('exam-siegel2')).isDisabled(),true);const game=f=>p.evaluate(f);
   const play=async(k,n,mode)=>{await press(p.locator(kir(mode+'-'+k+n)));await state('active');
    if(k==='siegel'){await drawer();await p.waitForTimeout(8000);await p.screenshot({path:out+label+'-siegel'+n+'.png'})}
    for(let i=0;i<400;i++){const s=await p.locator('.kir').getAttribute('data-kir-state');if(s!=='active')return s;
     if(await game(()=>window.__churchTest.game.status!=='active')){await p.waitForTimeout(100);continue}
     if(k==='siegel'){await p.waitForTimeout(400);continue}
     if(k==='reliquie'){if(!i)await p.screenshot({path:out+label+'-reliquie'+n+'.png'});const [row,at]=await game(()=>[window.__church.relicNow(window.__churchTest.game)?.wrong??null,window.__churchTest.game.i]);await press(p.locator(kir(row?'row-'+row:'echt')));await p.waitForFunction(at=>{const g=window.__churchTest.game;return g.status!=='active'||g.i>at&&!document.querySelector('[data-kir=echt]').disabled},at)}
     if(k==='gericht'){const side=await game(()=>{const K=window.__church,g=window.__churchTest.game,f=K.caseNow(g),cost=q=>K.weight(g,f[q]).reduce((a,v,i)=>a+((g.m[i]+v-50)/50)**4,0);return cost('links')<cost('rechts')?'links':'rechts'}),at=await game(()=>window.__churchTest.game.i);
      if(i%2){const b=await p.locator('.kir-tisch').boundingBox();if(!i||i===1)await p.waitForTimeout(400);await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down();await p.mouse.move(b.x+b.width/2+(side==='links'?-130:130),b.y+b.height/2,{steps:4});if(i===1)await p.screenshot({path:out+label+'-gericht'+n+'.png'});await p.mouse.up()}else await press(p.locator(kir(side)));
      await p.waitForFunction(at=>{const g=window.__churchTest.game;return g.i>at&&(g.status!=='active'||!document.querySelector('.kir-wahl button').disabled)},at)}}
    throw Error('never ended')};
   const win=async(k,n,mode)=>{let s;for(let t=0;t<6;t++){s=await play(k,n,mode);if(s==='passed')break;await press(p.locator(kir('menu')))}A.equal(s,'passed',k+mode+n);await press(p.locator(kir('menu')))};
   await win('gericht',1,'practice');await win('reliquie',1,'practice');A.deepEqual(await hero(),h0,'practice grants nothing');
   await press(p.locator(kir('exam-siegel1')));await state('active');await state('failed',300000);A.deepEqual(await hero(),h0,'doing nothing loses and costs nothing');await press(p.locator(kir('menu')));
   for(const k of ['siegel','reliquie','gericht'])for(let n=1;n<=3;n++)await win(k,n,'exam');
   const h1=await hero();A.deepEqual(h1.done,[3,3,3]);A.equal(h1.xp-h0.xp,180);A.equal(h1.ehre-h0.ehre,9);A.deepEqual(h1.sk.map((v,i)=>v-h0.sk[i]),[1,1,1]);A.deepEqual(h1.wahl,[8,11,14]);
   await win('reliquie',1,'exam');A.deepEqual(await hero(),h1,'reward only once');await press(p.locator(kir('back')));await p.locator('[data-v="disciplinae:kirche:open"]').filter({hasText:'9/9'}).waitFor();
   await p.evaluate(async()=>{closeModal();save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await press(p.locator('[data-a="continue"]').first());await p.waitForFunction(()=>U.screen==='game');A.deepEqual(await hero(),h1,'after reload');
   A.deepEqual(errors,[]);console.log('PASS Kirchenspiele',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
