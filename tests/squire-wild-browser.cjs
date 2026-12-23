'use strict';
// The wilderness examinations in the real game: shelter, companion and arrows through the real controls.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-wild/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:1280,height:900}},'desktop'],['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
const entry='[data-a="lz"][data-v="disciplinae:open"]',wil=k=>'[data-wil="'+k+'"]';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const press=l=>profile.hasTouch?l.tap({timeout:15000}):l.click({timeout:15000}),state=(s,t=20000)=>p.locator('[data-wil-state="'+s+'"]').waitFor({timeout:t});
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading)};
   await boot();await p.evaluate(async()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'Wildnis Test',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();save();await flush();window.__wildTest={}});
   await press(p.locator(entry).first());await press(p.locator('#mbox [data-v="disciplinae:section:wild"]'));await press(p.locator('#mbox [data-v="disciplinae:wildnis:open"]'));await state('menu');
   await p.evaluate(async()=>{window.__wild=await import(new globalThis.URL('integration/squire/wildnisspiele.mjs',document.baseURI).href)});const game=(f,x)=>p.evaluate(f,x);
   const BAU=[[[[2,0],[4,3]],[[4,3],[6,0]]],[[[1,0],[2,3]],[[2,3],[4,4]],[[4,4],[7,3]],[[7,3],[8,0]]]];
   // The shelter is dragged on the canvas like a player would: node to node, then a tap for the leaves.
   const build=async st=>{await press(p.locator(wil('ort-stein')));await p.locator(wil('sturm')).waitFor();await p.waitForTimeout(250);const r=await p.locator('.wil canvas').boundingBox(),u=Math.min(r.width*.9/8.6,r.height*.16),at=([x,y])=>[r.x+r.width*(.05+.9*(x+.3)/8.6),r.y+r.height*.87-y*u];
    for(const [a,b] of BAU[st>1?1:0]){const A1=at(a),B1=at(b);await p.mouse.move(...A1);await p.mouse.down();await p.mouse.move(...B1,{steps:4});await p.mouse.up();await p.mouse.click((A1[0]+B1[0])/2,(A1[1]+B1[1])/2)}
    A.equal(await game(()=>window.__wildTest.game.sticks.filter(s=>s.leaf).length),BAU[st>1?1:0].length,'roof covered');await p.screenshot({path:out+label+'-lager'+st+'.png'});await press(p.locator(wil('sturm')))};
   // The hunter sneaks while the animal eats and gives the signs with real gestures.
   const tamer=()=>p.evaluate(()=>{const K=window.__wild,g=window.__wildTest.game,cv=document.querySelector('.wil canvas');cv.setPointerCapture=()=>{};const ev=(t,x,y)=>{const r=cv.getBoundingClientRect();cv.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:3,clientX:r.left+r.width*x,clientY:r.top+r.height*y}))};let down=false,still=false;
    const id=setInterval(()=>{if(g.status!=='active'||!cv.isConnected){clearInterval(id);return}if(still)return;if(g.phase!=='zeichen'){const want=g.phase==='futter'||g.mood==='frisst';if(want!==down){down=want;ev(want?'pointerdown':'pointerup',.5,.6)}return}
     if(down){ev('pointercancel',.5,.6);down=false;return}const q=K.situation(g);if(!q||g.rest>0||g.clock>g.s.time-.8)return;if(q[1]==='warten'){ev('pointerdown',.5,.6);still=true;setTimeout(()=>{ev('pointerup',.5,.6);still=false},700);return}
     if(q[1]==='bewachen'){ev('pointerdown',.8,.5);for(let i=1;i<=26;i++)ev('pointermove',.5+.3*Math.cos(i/26*6.2),.5+.2*Math.sin(i/26*6.2));ev('pointerup',.8,.5)}else{const s=q[1]==='folgen'?1:-1;ev('pointerdown',.5,.5-s*.2);for(let i=1;i<=8;i++)ev('pointermove',.5,.5-s*.2+s*.4*i/8);ev('pointerup',.5,.5+s*.2)}},100)});
   const hero=()=>p.evaluate(()=>({xp:H().xp+Array.from({length:H().level-1},(_,i)=>xpNeed(i+1)).reduce((a,b)=>a+b,0),ehre:S.lanze?.ehre??0,sk:['Überleben','Tierkunde','Wahrnehmung'].map(k=>permSk(k)),done:WILD_KEYS.map(k=>wildPassed(k).length)}));
   const h0=await hero();A.equal(await p.locator(wil('exam-lager2')).isDisabled(),true);
   const play=async(k,n,mode)=>{await press(p.locator(wil(mode+'-'+k+n)));await state('active');if(k==='lager'){await p.waitForTimeout(700);await build(n)}if(k==='gefaehrte'){await tamer();await p.waitForTimeout(5000);await p.screenshot({path:out+label+'-gefaehrte'+n+'.png'})}if(k==='pfeile'){await p.waitForTimeout(900);await p.screenshot({path:out+label+'-pfeile'+n+'.png'})}
    for(let i=0;i<2400;i++){const s=await p.locator('.wil').getAttribute('data-wil-state');if(s!=='active')return s;
     if(k==='pfeile'&&await game(()=>window.__wildTest.game.rest<=0&&window.__wildTest.game.status==='active')&&await p.locator(wil('spitze-blatt')).isEnabled()){const w=await game(()=>window.__wild.wanted(window.__wild.target(window.__wildTest.game)));for(const [a,b] of Object.entries(w))await press(p.locator(wil(a+'-'+b)))}
     else await p.waitForTimeout(150)}throw Error('never ended')};
   const win=async(k,n,mode)=>{let s;for(let t=0;t<6;t++){s=await play(k,n,mode);if(s==='passed')break;await press(p.locator(wil('menu')))}A.equal(s,'passed',k+mode+n);await press(p.locator(wil('menu')))};
   await win('lager',1,'practice');A.deepEqual(await hero(),h0,'practice grants nothing');
   await press(p.locator(wil('exam-gefaehrte1')));await state('active');await state('failed',300000);A.deepEqual(await hero(),h0,'doing nothing loses and costs nothing');await press(p.locator(wil('menu')));
   for(const k of ['lager','gefaehrte','pfeile'])for(let n=1;n<=3;n++)await win(k,n,'exam');
   const h1=await hero();A.deepEqual(h1.done,[3,3,3]);A.equal(h1.xp-h0.xp,360);A.equal(h1.ehre-h0.ehre,9);A.deepEqual(h1.sk.map((v,i)=>v-h0.sk[i]),[1,1,1]);
   await win('lager',1,'exam');A.deepEqual(await hero(),h1,'reward only once');await press(p.locator(wil('back')));await p.locator('[data-v="disciplinae:wildnis:open"]').filter({hasText:'9/9'}).waitFor();
   await p.evaluate(async()=>{closeModal();save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await press(p.locator('[data-a="continue"]').first());await p.waitForFunction(()=>U.screen==='game');A.deepEqual(await hero(),h1,'after reload');
   A.deepEqual(errors,[]);console.log('PASS Wildnisspiele',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
