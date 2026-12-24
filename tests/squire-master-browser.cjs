'use strict';
// The games for hunters and weapons in the real game: real taps where they matter, the rest played through the real rules.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-master/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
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
   await boot();await p.evaluate(async()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'Meister Test',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();save();await flush();window.__virtueTest={};window.__T=await import(new globalThis.URL('integration/squire/meisterproben.mjs',document.baseURI).href)});
   await press(p.locator(entry).first());
   // The practical lesson opens its game, and the way back leads to the lesson.
   for(const [id,first] of [['WML-04','befehle'],['WML-09','schulen']]){await press(p.locator('#mbox [data-v="disciplinae:lesson:'+id+'"]'));await press(p.locator('#mbox [data-v="disciplinae:spiel"]'));await state('menu');await p.locator(tug('practice-'+first+'1')).waitFor();await press(p.locator(tug('back')));await press(p.locator('#mbox [data-v="disciplinae:list"]'))}
   const hero=()=>p.evaluate(()=>({xp:H().xp+Array.from({length:H().level-1},(_,i)=>xpNeed(i+1)).reduce((a,b)=>a+b,0),ehre:S.lanze?.ehre??0,sk:['Tierkunde','Überleben','Natur','Athletik'].map(k=>permSk(k)),done:[...MASTER_KEYS.wild,...MASTER_KEYS.practice].map(k=>trialPassed(k))})),h0=await hero();
   const begin=async(k,n,mode)=>{await press(p.locator(tug(mode+'-'+k+n)));await state('active');await p.waitForTimeout(700);await p.locator('.tug canvas').scrollIntoViewIfNeeded()},wisch=async(dx,dy)=>{const b=await p.locator('.tug canvas').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx*45,y+dy*45,{steps:3});await p.mouse.move(x+dx*90,y+dy*90,{steps:3});await p.mouse.up()},ZUG={hoch:[0,-1],runter:[0,1],links:[-1,0],rechts:[1,0]};
   const end=()=>Promise.race([state('passed',90000).then(()=>'passed'),state('failed',90000).then(()=>'failed')]);
   const spiele={
    befehle:async n=>{for(let k=0;k<160;k++){const z=await p.evaluate(()=>{const g=__virtueTest.game;return g.status==='active'?__T.loese(g.feld)[0]:null});if(!z)break;if(ZUG[z]){if(n===1)await wisch(...ZUG[z]);else await p.evaluate(z=>__T.tu(__virtueTest.game,z),z)}else await press(p.locator(tug('zeichen-'+z)))}},
    himmel:async()=>{for(let k=0;k<60;k++){const z=await p.evaluate(()=>{const g=__virtueTest.game;if(g.status!=='active')return null;return g.wetter==='sturm'?(g.umwege?'umweg':'rasten'):'gehen'});if(!z)break;await press(p.locator(tug(z)));if(await p.evaluate(()=>__virtueTest.game.status)==='active')await press(p.locator(tug('morgen')))}},
    bestie:()=>p.evaluate(()=>{const g=__virtueTest.game,T=__T;for(let k=0;k<60*300&&g.status==='active';k++){T.bestieStep(g);if(g.phase==='droht'&&!g.wich)T.weiche(g,g.seite);else if(g.phase==='offen')T.stich(g,g.wahr)}}),
    schulen:()=>p.evaluate(()=>{const g=__virtueTest.game,T=__T;for(let k=0;k<60*300&&g.status==='active';k++){T.schulenStep(g);const v=T.vorn(g);if(v&&v.t>.5)T.greif(g,v.art)}})};
   // The eight schools: a real tap on the right weapon counts.
   await press(p.locator('#mbox [data-v="disciplinae:meister:open"]'));await state('menu');await begin('schulen',1,'practice');await p.waitForFunction(()=>__T.vorn(__virtueTest.game));const art=await p.evaluate(()=>__T.vorn(__virtueTest.game).art);await press(p.locator(tug('waffe-'+art)));await p.waitForFunction(()=>__virtueTest.game.gut===1);await shot('schulen');await press(p.locator(tug('cancel')));A.deepEqual(await hero(),h0);
   const alle=async k=>{for(let n=1;n<=3;n++){let s;for(let t=0;t<5;t++){await begin(k,n,'exam');await spiele[k](n);s=await end();if(s==='passed')break;await press(p.locator(tug('menu')))}A.equal(s,'passed',k+n);await press(p.locator(tug('menu')))}};
   await alle('schulen');await press(p.locator(tug('back')));await p.locator('[data-v="disciplinae:meister:open"]').filter({hasText:'3/3'}).waitFor();
   await press(p.locator('#mbox [data-v="disciplinae:section:wild"]'));await press(p.locator('#mbox [data-v="disciplinae:meister:open"]'));await state('menu');
   // The beast: a real swipe dodges, a real tap strikes the spot.
   await begin('bestie',1,'practice');await p.waitForFunction(()=>__virtueTest.game.phase==='droht',null,{timeout:20000});const seite=await p.evaluate(()=>{const g=__virtueTest.game;g.s={...g.s,offen:30};g.z=3;return g.seite});await wisch(...{links:[-1,0],rechts:[1,0],unten:[0,1]}[seite]);await p.waitForFunction(()=>__virtueTest.game.phase==='offen',null,{timeout:10000});await p.waitForTimeout(400);await shot('bestie');
   {const b=await p.locator('.tug canvas').boundingBox();let hit=false;for(let y=.25;y<.8&&!hit;y+=.07)for(let x=.15;x<.9&&!hit;x+=.09){await p.mouse.click(b.x+b.width*x,b.y+b.height*y);hit=await p.evaluate(()=>Object.keys(__virtueTest.game.wissen).length>0)}A.ok(hit,'a spot can be tapped')}await press(p.locator(tug('cancel')));
   A.equal(await p.locator(tug('exam-himmel3')).isDisabled(),true);
   for(const k of ['befehle','himmel','bestie'])await alle(k);
   await begin('befehle',3,'practice');await press(p.locator(tug('rat')));await shot('befehle');await press(p.locator(tug('cancel')));await begin('himmel',3,'practice');await press(p.locator(tug('zeichen0')));await shot('himmel');await press(p.locator(tug('cancel')));
   const h1=await hero();A.deepEqual(h1.done,[[1,2,3],[1,2,3],[1,2,3],[1,2,3]]);A.equal(h1.xp-h0.xp,240);A.equal(h1.ehre-h0.ehre,12);A.deepEqual(h1.sk.map((v,i)=>v-h0.sk[i]),[1,1,1,1]);
   await press(p.locator(tug('back')));await p.locator('[data-v="disciplinae:meister:open"]').filter({hasText:'9/9'}).waitFor();
   await p.evaluate(async()=>{closeModal();save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await press(p.locator('[data-a="continue"]').first());await p.waitForFunction(()=>U.screen==='game');A.deepEqual(await hero(),h1,'after reload');
   A.deepEqual(errors,[]);console.log('PASS Meisterproben',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
