'use strict';
// Spoils and disagreement in the real game: real taps where they matter, the rest played through the real rules.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-courage/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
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
   await boot();await p.evaluate(async()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'Mut Test',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();save();await flush();window.__virtueTest={};window.__T=await import(new globalThis.URL('integration/squire/beutewort.mjs',document.baseURI).href)});
   await press(p.locator(entry).first());
   await press(p.locator('#mbox [data-v="disciplinae:lesson:WML-02"]'));await press(p.locator('#mbox [data-v="disciplinae:spiel"]'));await state('menu');await press(p.locator(tug('back')));await press(p.locator('#mbox [data-v="disciplinae:list"]'));
   await press(p.locator('#mbox [data-v="disciplinae:section:philosophy"]'));await press(p.locator('#mbox [data-v="disciplinae:lesson:PH-courage-3"]'));await press(p.locator('#mbox [data-v="disciplinae:spiel"]'));await state('menu');
   const hero=()=>p.evaluate(()=>({xp:H().xp+Array.from({length:H().level-1},(_,i)=>xpNeed(i+1)).reduce((a,b)=>a+b,0),ehre:S.lanze?.ehre??0,sk:['Überleben','Überzeugen'].map(k=>permSk(k)),done:COURAGE_KEYS.map(k=>trialPassed(k))})),h0=await hero();
   const begin=async(k,n,mode)=>{await press(p.locator(tug(mode+'-'+k+n)));await state('active');await p.waitForTimeout(700)},end=()=>Promise.race([state('passed',90000).then(()=>'passed'),state('failed',90000).then(()=>'failed')]);
   // A real drag brings a find to its place, a tap explains it.
   await begin('beute',1,'practice');
   await p.evaluate(()=>{const g=__virtueTest.game;g.list=g.list.slice(0,g.i);g.tisch=g.tisch.map(()=>null);g.tisch[0]={id:99,art:'geweih',frisch:0,da:1}});await p.waitForTimeout(150);
   {const b=await p.locator('.tug canvas').first().boundingBox();let at=null;for(let y=.12;y<.6&&!at;y+=.05)for(let x=.05;x<.95&&!at;x+=.06){const q=[b.x+b.width*x,b.y+b.height*y];await p.mouse.click(...q);if(await p.evaluate(()=>/Geweih/.test(__virtueTest.game.message)))at=q}A.ok(at,'a find can be tapped');const ziel=b.width>620?[b.x+b.width*.7,b.y+b.height-60]:[b.x+b.width*.25,b.y+b.height-45];await p.mouse.move(...at);await p.mouse.down();await p.mouse.move((at[0]+ziel[0])/2,(at[1]+ziel[1])/2,{steps:4});await p.mouse.move(...ziel,{steps:4});await shot('beute');await p.mouse.up();await p.waitForFunction(()=>__virtueTest.game.gut===1)}
   await state('failed');await press(p.locator(tug('menu')));
   // Two linked skills are built by tapping, spoken in the right moment; the preview showed the link.
   await begin('widerspruch',1,'practice');const paar=await p.evaluate(()=>{const g=__virtueTest.game;for(const a of g.hand)for(const b of g.hand)if(a!==b&&__T.KARTEN[b].nach[a])return [a,b];return null});
   const zwei=paar||(await p.evaluate(()=>__virtueTest.game.hand.filter(k=>__T.KARTEN[k].atem===1).slice(0,2)));for(const k of zwei)await press(p.locator(tug('karte-'+k)));if(paar)await p.locator('.bw-kette .hilft').waitFor();await shot('wort');await press(p.locator(tug('sprechen')));await p.waitForTimeout(500);await press(p.locator(tug('sprechen')));await p.waitForFunction(()=>__virtueTest.game.zug===2);await p.locator('.bw-rede').waitFor();await press(p.locator(tug('cancel')));A.deepEqual(await hero(),h0,'practice grants nothing');
   A.ok(await p.evaluate(()=>Math.abs(__virtueTest.game.werte.Einblick-permSk('Einblick'))<1e-9),'the hero brings his own skills');
   const spiele={beute:()=>p.evaluate(()=>{const g=__virtueTest.game,T=__T;let t=0;for(let k=0;k<60*300&&g.status==='active';k++){T.beuteStep(g);if(g.t<t)continue;for(let i=0;i<g.tisch.length;i++){const q=g.tisch[i];if(!q)continue;const o=T.faul(q)?'grube':T.FUNDE[q.art].ort;if(T.ORTE[o].plaetze<99&&g.arbeit[o].length>=T.ORTE[o].plaetze)continue;T.bringe(g,i,o);t=g.t+.6;break}}}),
    widerspruch:async()=>{for(let z=0;z<9;z++){const l=await p.evaluate(()=>{const g=__virtueTest.game,T=__T;if(g.status!=='active')return null;let best=null;const go=(a,r)=>{if(a.length){const w=T.rechne(g,a),f=g.gesicht+w.gesicht,s=w.einsicht+(f<30?-90:0)+w.gesicht*(f<50?.7:.25);if(!best||s>best.s)best={a,s}}for(const k of g.hand)if(!a.includes(k)&&r>=T.KARTEN[k].atem)go([...a,k],r-T.KARTEN[k].atem)};go([],T.ATEM);return best.a});if(!l)break;for(const k of l)await press(p.locator(tug('karte-'+k)));await press(p.locator(tug('sprechen')));await p.waitForTimeout(560);await press(p.locator(tug('sprechen')))}}};
   for(const k of ['beute','widerspruch'])for(let n=1;n<=3;n++){let s;for(let t=0;t<6;t++){await begin(k,n,'exam');await spiele[k]();s=await end();if(s==='passed')break;await press(p.locator(tug('menu')))}A.equal(s,'passed',k+n);await press(p.locator(tug('menu')))}
   const h1=await hero();A.deepEqual(h1.done,[[1,2,3],[1,2,3]]);A.equal(h1.xp-h0.xp,120);A.equal(h1.ehre-h0.ehre,6);A.deepEqual(h1.sk.map((v,i)=>v-h0.sk[i]),[1,1]);
   await press(p.locator(tug('back')));await p.locator('#mbox h3').filter({hasText:'Mut zum Widerspruch'}).waitFor();
   await p.evaluate(async()=>{closeModal();save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await press(p.locator('[data-a="continue"]').first());await p.waitForFunction(()=>U.screen==='game');A.deepEqual(await hero(),h1,'after reload');
   A.deepEqual(errors,[]);console.log('PASS Beute und Widerspruch',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
