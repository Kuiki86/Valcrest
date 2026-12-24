'use strict';
// Decision 144 in the real game: a smith repairs what acid has eaten, and lasting bonuses from the exams stop at +2.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/katalog/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['chromium',{viewport:{width:320,height:640},hasTouch:true,isMobile:true},'schmal'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);await p.evaluate(()=>{dm=()=>{};tutOpen=()=>{};recapOpen=()=>{}})};
   const tap=async l=>{await l.scrollIntoViewIfNeeded();await l.tap()};
   await boot();await p.evaluate(async()=>{newGame({name:'Runa',gender:'w',origin:'knappe',st:{STR:14,GES:12,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.prolog={phase:'main'};S.pending=null;S.talk=null;S.opts=[];S.scene={ort:'Markt',anwesend:[]};S.day=2;S.loc='gildenring';U.view='story';const l=(d,dur)=>{const it=S.inv.items.find(i=>i.def===d);it.placed=true;it.dur=dur;return it};l('holzschild',0);l('wappenrock',40);H().cu=5000;U.mc=null;render();save();await flush()});
   const lage=()=>p.evaluate(()=>({cu:H().cu,dur:Object.fromEntries(['holzschild','wappenrock'].map(d=>[d,S.inv.items.find(i=>i.def===d).dur??100])),ac:AC(M())}));
   const v=await lage();A.deepEqual(v.dur,{holzschild:0,wappenrock:40});
   // Only where a smith works, and only while the shops are open.
   A.deepEqual(await p.evaluate(()=>Object.keys(DIST).filter(d=>{S.loc=d;return !!schmiedTeil()}).sort()),['gildenring','gosse','kronhuegel','steinbezirk']);await p.evaluate(()=>{S.loc='gildenring'});
   A.equal(await p.evaluate(()=>{const o=S.day;while(!restDay())S.day++;const r=schmiedTeil();S.day=o;return r}),'');
   A.match(await p.evaluate(()=>vcOwnedItemModal(S.inv.items.find(i=>i.def==='holzschild'))),/Haltbarkeit 0\/100 – unbrauchbar.*ein Schmied bessert sie aus/);
   await p.evaluate(()=>modal(shopModal()));const k=p.locator('#mbox [data-a="schmied"]');A.equal(await k.count(),2);A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await p.screenshot({path:out+label+'-schmied.png'});
   const preis=await p.evaluate(()=>schmiedPreis(S.inv.items.find(i=>i.def==='holzschild')));A.ok(preis>=25);
   await tap(k.filter({hasText:'Holzschild'}));let n=await lage();A.equal(n.dur.holzschild,100);A.equal(v.cu-n.cu,preis);A.ok(n.ac>v.ac,'the shield protects again');A.equal(await k.count(),1);
   // Without money nothing happens, and nothing is paid twice.
   await p.evaluate(()=>{H().cu=0;modal(shopModal())});A.equal(await k.isDisabled(),true);await p.evaluate(()=>schmiedRepariert(S.inv.items.find(i=>i.def==='wappenrock').uid));n=await lage();A.deepEqual([n.cu,n.dur.wappenrock],[0,40]);
   await p.evaluate(()=>{H().cu=5000;schmiedRepariert(S.inv.items.find(i=>i.def==='holzschild').uid)});A.equal((await lage()).cu,5000);await p.evaluate(()=>modal(shopModal()));await tap(k);n=await lage();A.equal(n.dur.wappenrock,100);A.equal(await k.count(),0);
   await p.evaluate(async()=>{closeModal();save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await p.locator('[data-a="continue"]').first().tap();await p.waitForFunction(()=>U.screen==='game');A.deepEqual((await lage()).dur,{holzschild:100,wappenrock:100});
   // Lasting bonuses: every exam counts, but no skill gets more than +2 from them.
   const sk=['Überleben','Tierkunde','Religion','Einblick','Akrobatik','Gassenwissen'],werte=()=>p.evaluate(sk=>{U.mc=null;return [...sk.map(k=>permSk(k)),M().init]},sk),w0=await werte();
   await p.evaluate(()=>{const L=LZ(),a={1:1,2:1,3:1};L.oculus={...a};L.jagd={feuer:{...a},schuss:{...a},faehrte:{...a}}});let w=await werte();A.deepEqual(w.map((x,i)=>x-w0[i]),[2,1,0,0,0,0,1]);A.equal(await p.evaluate(()=>uebungText('Kundig: Überleben dauerhaft +1.')),'Kundig: Überleben dauerhaft +1.');
   await p.evaluate(()=>{const L=LZ(),a={1:1,2:1,3:1,4:1};L.wildnis={lager:a,gefaehrte:a,pfeile:a};L.kirche={siegel:a,reliquie:a,gericht:a};L.proben=Object.fromEntries(['exorzismus','fenster','wasser','befehle','himmel','echo','weihe','beute','leerehand','feld'].map(k=>[k,a]));L.boten=a;L.tjost=a;L.wache=a});w=await werte();A.deepEqual(w.map((x,i)=>x-w0[i]),[2,2,2,2,1,1,1]);
   A.match(await p.evaluate(()=>uebungText('Kundig: Überleben dauerhaft +1.')),/mehr als \+2 geben die Übungen nicht/);
   A.deepEqual(errors,[]);console.log('PASS Katalog',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
