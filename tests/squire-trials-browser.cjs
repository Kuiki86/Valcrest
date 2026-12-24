'use strict';
// Name, light and water in the real game: syllables carried, rings turned, a filter laid and the water boiled.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-trials/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:1280,height:900}},'desktop'],['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
const entry='[data-a="lz"][data-v="disciplinae:open"]',gpr=k=>'[data-gpr="'+k+'"]';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const press=l=>profile.hasTouch?l.tap({timeout:15000}):l.click({timeout:15000}),state=(s,t=20000)=>p.locator('[data-gpr-state="'+s+'"]').waitFor({timeout:t});
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading)};
   await boot();await p.evaluate(async()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'Proben Test',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();save();await flush();window.__trialTest={}});
   const enter=async(section,op)=>{await press(p.locator('#mbox [data-v="disciplinae:section:'+section+'"]'));await press(p.locator('#mbox [data-v="disciplinae:'+op+':open"]'));await state('menu')};
   await press(p.locator(entry).first());await p.evaluate(async()=>{window.__rules=await import(new globalThis.URL('integration/squire/glaubensproben.mjs',document.baseURI).href)});
   const hero=()=>p.evaluate(()=>({xp:H().xp+Array.from({length:H().level-1},(_,i)=>xpNeed(i+1)).reduce((a,b)=>a+b,0),ehre:S.lanze?.ehre??0,sk:['Religion','Einblick','Medizin'].map(k=>permSk(k)),done:TRIAL_KEYS.map(k=>trialPassed(k).length)}));
   const cv=p.locator('.gpr canvas'),box=()=>cv.boundingBox(),go=async(a,z)=>{const f=await box();await p.mouse.move(f.x+a[0],f.y+a[1]);await p.mouse.down();if(z)await p.mouse.move(f.x+z[0],f.y+z[1],{steps:4});await p.mouse.up()},laid=()=>p.waitForFunction(()=>window.__trialTest.at&&(window.__trialTest.at.home?.(0)??window.__trialTest.at.mid())[0]>20);
   const begin=async(k,n,mode)=>{await p.evaluate(()=>{window.__trialTest.at=null});await press(p.locator(gpr(mode+'-'+k+n)));await state('active');await cv.evaluate(n=>n.scrollIntoView({block:'center'}));await laid()};
   const solve={
    async exorzismus(n){const at=await p.evaluate(()=>{const {game:g,at}=window.__trialTest;return g.name.map((s,i)=>[at.home(g.pool.indexOf(s)),at.slot(i)])});await go(...at[0]);for(const [a] of at.slice(1))await go(a);A.equal(await p.evaluate(()=>window.__trialTest.game.slots.join()===window.__trialTest.game.name.join()),true,'laid by hand');await p.screenshot({path:out+label+'-name'+n+'.png'});await press(p.locator(gpr('sprechen')))},
    async fenster(n){await p.screenshot({path:out+label+'-fenster'+n+'.png'});for(let i=0;i<40;i++){const m=await p.evaluate(()=>{const {game:g,at}=window.__trialTest,K=window.__rules;if(g.status!=='active')return null;const done=new Set,order=[];while(order.length<g.gaps.length){const k=g.gaps.findIndex((_,k)=>!done.has(k)&&!g.links.some(l=>l.to===k&&!done.has(l.from)));done.add(k);order.push(k)}const k=order.find(k=>g.gaps[k]!==g.sun);let f=K.wrap(g.sun-g.gaps[k]);if(f>6)f-=12;return {mid:at.mid(),r:at.ring(k),f}});if(!m)return;
      const b=await box(),pt=a=>[b.x+m.mid[0]+Math.cos(a)*m.r,b.y+m.mid[1]+Math.sin(a)*m.r],end=m.f*Math.PI/6;await p.mouse.move(...pt(0));await p.mouse.down();for(let q=1;q<=Math.abs(m.f)*3;q++)await p.mouse.move(...pt(end*q/(Math.abs(m.f)*3)));await p.mouse.up()}},
    async wasser(n){if(n>1){await p.screenshot({path:out+label+'-quelle'+n+'.png'});await press(p.locator(gpr('quelle-'+await p.evaluate(()=>window.__trialTest.game.sources.findIndex(q=>!q.poison)))));await p.locator(gpr('giessen')).waitFor();await p.waitForTimeout(200);await cv.evaluate(n=>n.scrollIntoView({block:'center'}))}
     const at=await p.evaluate(n=>{const {game:g,at}=window.__trialTest,used=[];return (n===1?['kies','sand','tuch']:['kies','sand','kohle','tuch']).map((k,s)=>{const i=g.tray.findIndex((x,j)=>x===k&&!used.includes(j));used.push(i);return [at.home(i),at.slot(s)]})},n);await go(...at[0]);for(const [a] of at.slice(1))await go(a);await p.screenshot({path:out+label+'-filter'+n+'.png'});await press(p.locator(gpr('giessen')));await p.locator(gpr('zweig')).waitFor();
     for(let i=0;i<900;i++){const [s,h,lo,hi]=await p.evaluate(()=>{const g=window.__trialTest.game;return [g.status,g.heat,...g.s.heat]});if(s!=='active')return;if(h<(lo+hi)/2-7)await p.locator(gpr('zweig')).click({timeout:5000}).catch(()=>{});await p.waitForTimeout(60)}}};
   const win=async(k,n,mode)=>{await begin(k,n,mode);await solve[k](n);await state('passed');await press(p.locator(gpr('menu')));await state('menu')};
   const h0=await hero();await enter('church','name');A.equal(await p.locator(gpr('exam-fenster2')).isDisabled(),true);A.equal(await p.locator(gpr('exam-wasser1')).count(),0,'water belongs to the hunters');
   await win('exorzismus',1,'practice');A.deepEqual(await hero(),h0,'practice grants nothing');
   // three wrong names put out the candles and cost nothing
   await begin('exorzismus',1,'exam');await p.evaluate(()=>{const g=window.__trialTest.game,w=[...g.name].reverse();w.forEach((s,i)=>window.__rules.place(g,s,i))});for(let i=0;i<3;i++)await press(p.locator(gpr('sprechen')));await state('failed');A.deepEqual(await hero(),h0);await press(p.locator(gpr('menu')));
   for(const k of ['exorzismus','fenster'])for(let n=1;n<=3;n++)await win(k,n,'exam');await press(p.locator(gpr('back')));await p.locator('[data-v="disciplinae:name:open"]').filter({hasText:'6/6'}).waitFor();
   await enter('wild','wasser');for(let n=1;n<=3;n++)await win('wasser',n,'exam');
   const h1=await hero();A.deepEqual(h1.done,[3,3,3]);A.equal(h1.xp-h0.xp,180);A.equal(h1.ehre-h0.ehre,9);A.deepEqual(h1.sk.map((v,i)=>v-h0.sk[i]),[1,1,1]);await win('wasser',1,'exam');A.deepEqual(await hero(),h1,'reward only once');
   await p.evaluate(async()=>{closeModal();save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await press(p.locator('[data-a="continue"]').first());await p.waitForFunction(()=>U.screen==='game');A.deepEqual(await hero(),h1,'after reload');
   A.deepEqual(errors,[]);console.log('PASS Name, Licht und Wasser',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
