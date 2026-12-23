'use strict';
// Meisterschuss in the real game: practice, exam I-III with real aiming, reward once,
// unlocked bow techniques in combat, reload.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-bow/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:1280,height:900}},'desktop'],['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
const entry='[data-a="lz"][data-v="disciplinae:open"]',bog=k=>'[data-bog="'+k+'"]';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const press=l=>profile.hasTouch?l.tap({timeout:15000}):l.click({timeout:15000}),state=(s,t=20000)=>p.locator('[data-bog-state="'+s+'"]').waitFor({timeout:t});
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading)};
   await boot();await p.evaluate(async()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'Bogen Test',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();save();await flush();window.__bowTest={};
    // the finger on the string: touch the bow, pull back along the aim, let go
    window.__draw=(angle,power)=>{const cv=document.querySelector('.bog canvas'),b=cv.getBoundingClientRect(),q=window.__bowTest.pull(),l=q.full*power,ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:7,clientX:b.left+x,clientY:b.top+y}));cv.setPointerCapture=()=>{};ev('pointerdown',q.x,q.y);ev('pointermove',q.x-Math.cos(angle)*l,q.y+Math.sin(angle)*l);ev('pointerup',q.x-Math.cos(angle)*l,q.y+Math.sin(angle)*l)}});
   const open=async()=>{await press(p.locator(entry).first());await press(p.locator('#mbox [data-v="disciplinae:bogen:open"]'));await state('menu')};
   // The next shot is searched from the real current state and fired in the same step, in
   // the same engine as the game: swinging targets do not move on in between.
   const shot=()=>p.evaluate(async()=>{const B=await import(new globalThis.URL('integration/squire/bogenpruefung.mjs',document.baseURI).href),real=window.__bowTest.game;let level=[{g:real,first:null}];
    const depth=real.left.length;let pick=null;for(let n=0;n<depth&&!pick;n++){const next=[];for(const {g,first} of level)for(let a=-6;a<=74&&!pick;a+=2)for(const power of [100,85,70]){const z=first??{a,power},c=structuredClone(g);if(B.play(c,{angle:a*Math.PI/180,power:power/100})==='passed'){pick=z;break}next.push({g:c,first:z,v:B.standing(c)})}next.sort((a,b)=>a.v-b.v);level=next.slice(0,6)}
    pick??=level[0]?.first;const before=real.left.length;window.__draw(pick.a*Math.PI/180,pick.power/100);return before-real.left.length});
   const ready=()=>p.waitForFunction(()=>{const w=document.querySelector('.bog');if(w.dataset.bogState!=='active')return w.dataset.bogState;return w.dataset.bogReady==='true'&&'ready'},null,{timeout:120000}).then(h=>h.jsonValue());
   const solve=async(id,done)=>{for(;;){const s=await ready();if(s!=='ready'){A.equal(s,done,id);return}A.equal(await p.locator('.bog').getAttribute('data-bog-task'),id);A.equal(await shot(),1)}};
   const hero=()=>p.evaluate(()=>({xp:H().xp+Array.from({length:H().level-1},(_,i)=>xpNeed(i+1)).reduce((a,b)=>a+b,0),ehre:S.lanze?.ehre??0,fern:wmPts('fern'),done:bowPassed()}));
   await open();A.equal(await p.locator(bog('exam2')).isDisabled(),true);const h0=await hero();
   await press(p.locator(bog('practice1a')));await state('active');await p.waitForFunction(()=>window.__bowTest.atBow(),null,{timeout:120000});await p.screenshot({path:out+label+'-uebung.png'});
   // draw the string with the pointer: back and down, release shoots
   const cv=p.locator('.bog canvas');await cv.scrollIntoViewIfNeeded();const box=await cv.boundingBox(),q=await p.evaluate(()=>window.__bowTest.pull()),at=[box.x+q.x,box.y+q.y];A.ok(q.x-q.full>=0,'room for a full pull');
   await p.mouse.move(...at);await p.mouse.down();await p.mouse.move(at[0]-20,at[1]+8,{steps:4});await p.mouse.move(at[0]-q.full*.9,at[1]+q.full*.35,{steps:6});await p.screenshot({path:out+label+'-spannen.png'});await p.mouse.up();
   await p.waitForFunction(()=>window.__bowTest.game.left.length===3);await press(p.locator(bog('reset')));await state('active');await solve('1a','passed');A.deepEqual(await hero(),h0,'practice grants nothing');await press(p.locator(bog('menu')));
   const exam=async(stage,ids)=>{await press(p.locator(bog('exam'+stage)));for(let i=0;i<3;i++){await state('active');if(i===2){await p.waitForTimeout(2600);await p.screenshot({path:out+label+'-pruefung'+stage+'.png'})}await solve(ids[i],i<2?'passed':'exam-passed');if(i<2)await press(p.locator(bog('next')))}};
   // one failed try is allowed, the second ends the examination
   await press(p.locator(bog('exam1')));for(const end of ['failed','exam-failed']){await state('active');for(let i=0;i<4;i++){A.equal(await ready(),'ready');await p.evaluate(()=>window.__draw(1.38,.4))}await state(end,120000);if(end==='failed')await press(p.locator(bog('retry')))}
   A.deepEqual(await hero(),h0);await press(p.locator(bog('menu')));
   await exam(1,['1a','1b','1c']);const h1=await hero();A.equal(h1.xp-h0.xp,30);A.equal(h1.ehre-h0.ehre,2);A.equal(h1.fern-h0.fern,5);A.deepEqual(h1.done,[1]);await press(p.locator(bog('menu')));
   await exam(1,['1a','1b','1c']);A.deepEqual(await hero(),h1,'reward only once');await press(p.locator(bog('menu')));
   await exam(2,['2a','2b','2c']);await press(p.locator(bog('menu')));await exam(3,['3a','3b','3c']);await p.screenshot({path:out+label+'-ende.png'});
   const h3=await hero();A.deepEqual(h3.done,[1,2,3]);A.equal(h3.xp-h0.xp,190);await press(p.locator(bog('menu')));await press(p.locator(bog('back')));await p.locator('[data-v="disciplinae:bogen:open"]').filter({hasText:'3/3'}).waitFor();
   await p.evaluate(async()=>{closeModal();save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await press(p.locator('[data-a="continue"]').first());await p.waitForFunction(()=>U.screen==='game');A.deepEqual(await hero(),h3,'after reload');
   A.deepEqual(errors,[]);console.log('PASS Meisterschuss',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
