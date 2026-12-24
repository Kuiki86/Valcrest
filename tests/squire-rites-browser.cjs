'use strict';
// The church trials in the real game: real taps where they matter, the rest played through the real rules.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-rites/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:1280,height:900}},'desktop'],['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
const entry='[data-a="lz"][data-v="disciplinae:open"]',tug=k=>'[data-tug="'+k+'"]';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const press=l=>profile.hasTouch?l.tap({timeout:15000}):l.click({timeout:15000}),state=(s,t=20000)=>p.locator('[data-tug-state="'+s+'"]').waitFor({timeout:t}),shot=n=>p.screenshot({path:out+label+'-'+n+'.png'});
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading)};
   await boot();await p.evaluate(async()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'Kirche Test',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();save();await flush();window.__virtueTest={};window.__T=await import(new globalThis.URL('integration/squire/kirchenproben.mjs',document.baseURI).href)});
   await press(p.locator(entry).first());await press(p.locator('#mbox [data-v="disciplinae:section:church"]'));
   // Every church reading leads to a game.
   const lehren=await p.locator('#mbox [data-v^="disciplinae:lesson:"]').evaluateAll(l=>l.map(b=>b.dataset.v));A.equal(lehren.length,16);for(const v of lehren){await press(p.locator('#mbox [data-v="'+v+'"]'));await p.locator('#mbox [data-v="disciplinae:spiel"]').waitFor();await press(p.locator('#mbox [data-v="disciplinae:list"]'))}
   await press(p.locator('#mbox [data-v="disciplinae:lesson:CH-soul-2"]'));await press(p.locator('#mbox [data-v="disciplinae:spiel"]'));await state('menu');await press(p.locator(tug('back')));await press(p.locator('#mbox [data-v="disciplinae:list"]'));await press(p.locator('#mbox [data-v="disciplinae:meister:open"]'));await state('menu');
   const hero=()=>p.evaluate(()=>({xp:H().xp+Array.from({length:H().level-1},(_,i)=>xpNeed(i+1)).reduce((a,b)=>a+b,0),ehre:S.lanze?.ehre??0,sk:['Einblick','Medizin','Religion','Geschichte'].map(k=>permSk(k)),done:MASTER_KEYS.church.map(k=>trialPassed(k))})),h0=await hero();
   const begin=async(k,n,mode)=>{await press(p.locator(tug(mode+'-'+k+n)));await state('active');await p.waitForTimeout(700)},end=()=>Promise.race([state('passed',90000).then(()=>'passed'),state('failed',90000).then(()=>'failed')]);
   const spiele={
    echo:async()=>{for(let k=0;k<9;k++){const a=await p.evaluate(()=>{const g=__virtueTest.game;return g.status==='active'?__T.fallJetzt(g).art:null});if(!a)break;await press(p.locator(tug('urteil-'+a)));await press(p.locator(tug('weiter')))}},
    aura:()=>p.evaluate(()=>{const g=__virtueTest.game,T=__T;for(let k=0;k<60*200&&g.status==='active';k++){const q=[...g.schlaege].sort((a,b)=>a.t-b.t)[0],z=q&&g.schlaege.filter(o=>Math.abs(o.t-q.t)<.1),m=z&&[z.reduce((a,o)=>a+o.x,0)/z.length,z.reduce((a,o)=>a+o.y,0)/z.length];T.auraStep(g,m&&Math.hypot(m[0]-g.x,m[1]-g.y)>.5?m:null)}}),
    weihe:async()=>{const f=await p.evaluate(()=>__virtueTest.game.folge);for(const k of f)await press(p.locator(tug('schritt-'+k)));await press(p.locator(tug('beginnen')));await p.evaluate(()=>{const g=__virtueTest.game,T=__T;let t=0;for(let k=0;k<60*200&&g.status==='active';k++){const a=g.akt;t+=T.STEP;let u=null;if(a.pause<=0)u=({reinigen:()=>[Math.sin(t*6)*.7,.2],salz:()=>a.wert<a.ziel-.02?[0,0]:null,ruehren:()=>[Math.cos(t*4)*.6,Math.sin(t*4)*.6],zeichen:()=>T.STERN[a.punkt%5].map(q=>q*.78),stille:()=>null,glocke:()=>Math.abs(T.pendel(a))<.2&&!a.war?[0,0]:null})[a.k]();T.weiheStep(g,u)}})},
    schrift:async n=>{for(let i=0;i<n;i++){await p.evaluate(()=>{const g=__virtueTest.game;for(const w of __T.blatt(g).worte)w.da=true});await p.locator(tug('note-0')).waitFor();const e=await p.evaluate(()=>__T.blatt(__virtueTest.game).echt);await press(p.locator(tug('note-'+e)));await press(p.locator(tug('blaettern')))}}};
   // Real light: a finger over the page finds a word. A real drag moves the priestess. A wrong order costs a try.
   await begin('schrift',1,'practice');{const b=await p.locator('.tug canvas').first().boundingBox(),z=await p.evaluate(()=>{const w=__T.blatt(__virtueTest.game).worte.find(w=>w.licht==='kerze');return [w.x,w.y]}),bw=Math.min(b.width-18,(b.height-2)*.86),x=b.x+(b.width-bw)/2+z[0]*bw,y=b.y+9+z[1]*(b.height-18);await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down();for(let k=0;k<14;k++){await p.mouse.move(x+(k%2?30:-30),y,{steps:3});await p.waitForTimeout(70)}await p.mouse.up();await p.waitForFunction(()=>__T.blatt(__virtueTest.game).worte.some(w=>w.da));await shot('schrift')}await press(p.locator(tug('cancel')));
   await begin('aura',1,'practice');{const b=await p.locator('.tug canvas').first().boundingBox(),y=await p.evaluate(()=>__virtueTest.game.y);await p.mouse.move(b.x+b.width/2,b.y+b.height*.25);await p.mouse.down();await p.waitForFunction(y=>__virtueTest.game.y<y-.5,y);await shot('aura');await p.mouse.up()}await press(p.locator(tug('cancel')));
   await begin('weihe',1,'practice');for(const k of await p.evaluate(()=>[...__virtueTest.game.folge].reverse()))await press(p.locator(tug('schritt-'+k)));await press(p.locator(tug('beginnen')));await p.waitForFunction(()=>__virtueTest.game.leben===2);await shot('weihe');await press(p.locator(tug('cancel')));A.equal(await p.locator(tug('exam-echo2')).isDisabled(),true);A.deepEqual(await hero(),h0,'practice grants nothing');
   for(const k of ['echo','aura','weihe','schrift'])for(let n=1;n<=3;n++){let s;for(let t=0;t<5;t++){await begin(k,n,'exam');await spiele[k](n);s=await end();if(s==='passed')break;await press(p.locator(tug('menu')))}A.equal(s,'passed',k+n);await press(p.locator(tug('menu')))}
   await begin('echo',3,'practice');await p.waitForTimeout(1500);await shot('echo');await press(p.locator(tug('probe-rufen')));await press(p.locator(tug('cancel')));
   const h1=await hero();A.deepEqual(h1.done,[[1,2,3],[1,2,3],[1,2,3],[1,2,3]]);A.equal(h1.xp-h0.xp,240);A.equal(h1.ehre-h0.ehre,12);A.deepEqual(h1.sk.map((v,i)=>v-h0.sk[i]),[1,1,1,1]);
   await press(p.locator(tug('back')));await p.locator('[data-v="disciplinae:meister:open"]').filter({hasText:'12/12'}).waitFor();
   await p.evaluate(async()=>{closeModal();save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await press(p.locator('[data-a="continue"]').first());await p.waitForFunction(()=>U.screen==='game');A.deepEqual(await hero(),h1,'after reload');
   A.deepEqual(errors,[]);console.log('PASS Kirchenproben',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
