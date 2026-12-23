'use strict';
// The games on virtue in the real game: real taps where they matter, the rest played through the real rules.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-virtue/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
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
   await boot();await p.evaluate(async()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'Tugend Test',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();save();await flush();window.__virtueTest={};window.__T=await import(new globalThis.URL('integration/squire/tugendspiele.mjs',document.baseURI).href)});
   await press(p.locator(entry).first());await press(p.locator('#mbox [data-v="disciplinae:section:philosophy"]'));
   // Every reading that names a game opens it and gets its reader back.
   for(const [id,first] of [['PH-mercy-1','hand'],['PH-steadfastness-3','anker']]){await press(p.locator('#mbox [data-v="disciplinae:lesson:'+id+'"]'));await press(p.locator('#mbox [data-v="disciplinae:spiel"]'));await state('menu');await p.locator(tug('practice-'+first+'1')).waitFor();await press(p.locator(tug('back')));await press(p.locator('#mbox [data-v="disciplinae:list"]'))}
   await press(p.locator('#mbox [data-v="disciplinae:tugend:open"]'));await state('menu');
   const hero=()=>p.evaluate(()=>({xp:H().xp+Array.from({length:H().level-1},(_,i)=>xpNeed(i+1)).reduce((a,b)=>a+b,0),ehre:S.lanze?.ehre??0,sk:['Überzeugen','Nachforschung','Einschüchtern'].map(k=>permSk(k)),save:M().save||0,done:VIRTUE_KEYS.map(k=>trialPassed(k))})),h0=await hero();
   const begin=async(k,n,mode)=>{await press(p.locator(tug(mode+'-'+k+n)));await state('active');await p.waitForTimeout(700)};
   // Real fingers: ask a guest by tapping the portrait, drag a gift to him.
   await begin('hand',1,'practice');await p.waitForFunction(()=>__virtueTest.game.platz.some(Boolean),null,{timeout:15000});const box=await p.locator('.tug canvas').boundingBox(),place=()=>p.evaluate(()=>{const g=__virtueTest.game,i=g.platz.findIndex(q=>q&&!q.geht&&!q.gefragt);return i}),i=await place();
   const at=[box.x+box.width*(i+.5)/3,box.y+16+(box.height-150)*.5-14];if(profile.hasTouch)await p.touchscreen.tap(...at);else await p.mouse.click(...at);await p.waitForFunction(i=>__virtueTest.game.platz[i]?.gefragt,i,{timeout:6000});
   const need=await p.evaluate(i=>[...__virtueTest.game.s.waren,'ohr'].indexOf(__virtueTest.game.platz[i].not),i),from=[box.x+box.width*(need+.5)/4,box.y+box.height-96];await p.mouse.move(...from);await p.mouse.down();await p.mouse.move((from[0]+at[0])/2,(from[1]+at[1])/2,{steps:4});await p.mouse.move(...at,{steps:4});await p.mouse.up();await p.waitForFunction(()=>__virtueTest.game.gut===1,null,{timeout:8000});await shot('hand');await press(p.locator(tug('cancel')));
   // Dragging the wheel turns the ship, holding the bucket bails.
   await begin('anker',1,'practice');const h=await p.evaluate(()=>__virtueTest.game.h);await p.mouse.move(box.x+120,box.y+box.height*.5);await p.mouse.down();await p.mouse.move(box.x+200,box.y+box.height*.5,{steps:4});await p.waitForFunction(h=>__virtueTest.game.h>h+.3,h);await shot('anker');await p.mouse.up();const bk=await p.locator(tug('schoepfen')).boundingBox();await p.mouse.move(bk.x+46,bk.y+46);await p.mouse.down();await p.waitForFunction(()=>__virtueTest.game.schoepft);await p.mouse.up();await p.waitForFunction(()=>!__virtueTest.game.schoepft);await press(p.locator(tug('cancel')));
   // The knight follows the finger, the horn is used up.
   await begin('eskorte',1,'practice');const y=await p.evaluate(()=>__virtueTest.game.ritter.y);await p.mouse.move(box.x+box.width/2,box.y+box.height*.45);await p.mouse.down();await p.waitForFunction(y=>Math.abs(__virtueTest.game.ritter.y-y)>.4,y);await shot('eskorte');await p.mouse.up();await press(p.locator(tug('horn')));await p.waitForFunction(()=>document.querySelector('[data-tug="horn"]').disabled);await press(p.locator(tug('cancel')));A.deepEqual(await hero(),h0,'practice grants nothing');
   const end=async()=>{const s=await Promise.race([state('passed',60000).then(()=>'passed'),state('failed',60000).then(()=>'failed')]);return s};
   const spiele={hand:()=>p.evaluate(()=>{const g=__virtueTest.game,T=__T;for(let k=0;k<60*300&&g.status==='active';k++){T.handStep(g);if(g.tun)continue;g.platz.forEach((q,i)=>{if(q&&!q.geht&&!g.tun){if(q.not!=='ohr')g.vorrat[q.not]=3;T.geben(g,i,q.not)}})}}),
    eskorte:()=>p.evaluate(()=>{const g=__virtueTest.game,T=__T;for(let k=0;k<60*200&&g.status==='active';k++){const m=g.pilger[Math.floor(g.pilger.length/2)],w=g.woelfe.find(w=>w.phase==='springt')??g.woelfe.find(w=>w.phase==='lauert');let z=[m.x,m.y+.4];if(w){const q=g.pilger[w.ziel],l=Math.hypot(w.x-q.x,w.y-q.y)||1;z=[q.x+(w.x-q.x)/l*.8,q.y+(w.y-q.y)/l*.8]}T.eskorteStep(g,z)}}),
    anker:()=>p.evaluate(()=>{const g=__virtueTest.game,T=__T;for(let k=0;k<60*120&&g.status==='active';k++){const q=T.naechsteWelle(g),d=q&&T.sichtbar(g,q)?T.winkel(g.h,q.von):0;T.ankerStep(g,Math.max(-1,Math.min(1,d*1.8)),Math.abs(d)<.12&&Math.abs(g.w)<.2)}}),
    zeugen:async()=>{for(let f=0;f<3;f++){if(!f){await press(p.locator(tug('nachpruefen')));await press(p.locator(tug('pruefe-0')));await shot('zeugen')}const t=await p.evaluate(()=>__T.jetzt(__virtueTest.game).taeter);await press(p.locator(tug('urteil-'+t)));await press(p.locator(tug('weiter')))}}};
   for(const k of ['hand','zeugen','eskorte','anker'])for(let n=1;n<=3;n++){let s;for(let t=0;t<4;t++){await begin(k,n,'exam');await spiele[k]();s=await end();if(s==='passed')break;await press(p.locator(tug('menu')))}A.equal(s,'passed',k+n);await press(p.locator(tug('menu')))}
   const h1=await hero();A.deepEqual(h1.done,[[1,2,3],[1,2,3],[1,2,3],[1,2,3]]);A.equal(h1.xp-h0.xp,480);A.equal(h1.ehre-h0.ehre,12);A.deepEqual(h1.sk.map((v,i)=>v-h0.sk[i]),[1,1,1]);A.equal(h1.save-h0.save,1);
   await begin('zeugen',1,'exam');await spiele.zeugen();await state('passed');A.deepEqual(await hero(),h1,'reward only once');await press(p.locator(tug('menu')));await press(p.locator(tug('back')));await p.locator('[data-v="disciplinae:tugend:open"]').filter({hasText:'12/12'}).waitFor();
   await p.evaluate(async()=>{closeModal();save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await press(p.locator('[data-a="continue"]').first());await p.waitForFunction(()=>U.screen==='game');A.deepEqual(await hero(),h1,'after reload');
   A.deepEqual(errors,[]);console.log('PASS Tugendspiele',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
