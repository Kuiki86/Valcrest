'use strict';
// The crisis of the paladin in the real game (decision 135): real turns, only the model is replaced.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-eid/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['chromium',{viewport:{width:320,height:640},hasTouch:true,isMobile:true},'schmal'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);await p.evaluate(()=>{tutOpen=()=>{};recapOpen=()=>{}})},shot=n=>p.screenshot({path:out+label+'-'+n+'.png'});
   const neu=(origin,held='Eid',weg=[0,0])=>p.evaluate(async([origin,held,weg])=>{tutOpen=()=>{};const echt=window.__dm??=dm;dm=()=>{};newGame({name:held,gender:'w',origin,st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.prolog={phase:'main'};S.loc='gildenring';S.pending=null;S.talk=null;S.opts=[];S.scene={ort:'Markt',anwesend:[]};U.view='story';H().level=6;H().path=weg[0];H().sub=weg[1];H().pend={};dm=echt;await tugendEnsure();
     // Only the model is replaced; prompt, validation, transaction and rendering are the real ones.
     dmSample=async a=>{window.__a=a;window.__prompt=buildPrompt(a);const j=window.__j.shift();if(!j)throw new Error('offline');return {j:{narration:'Es geschieht.',options:[],...j}}};window.__j=[];render();save();await flush()},[origin,held,weg]);
   // One day, one place, one turn: the option was offered and marked, the player tapped it.
   const tag=(tat,extra={})=>p.evaluate(async([tat,extra])=>{S.day++;S.scene={ort:'Ort '+S.day,anwesend:[]};window.__j=[{krise:5,phase:5,gefallen:true,...extra}];await dm({kind:'option',text:'Ich tue es.',say:'Ich tue es.',...(tat?{tat}:{})});await flush()},[tat,extra]);
   const eid=()=>p.evaluate(()=>({phase:EID.lage(S.lanze?.krise).phase,n:EID.lage(S.lanze?.krise).brueche.length,pct:heiligPct(),licht:M().elPct.licht||0,kerne:[...H().cores],zauber:S.spells.length,sub:subName(),level:H().level})),zu=()=>p.evaluate(()=>closeModal());
   await boot();await neu('knappe');const e0=await eid();A.equal(e0.sub,'Paladin');A.equal(e0.phase,0);A.equal(await p.evaluate(()=>eidPrompt()+eidTeil()+eidOffers().join('')),'','nothing is hinted at while the oath holds');
   await p.evaluate(()=>{LZ().wache={4:{tag:1,wahl:['morgen:behalten'],gaben:2}}});
   const folge=[];for(const t of ['gequaelt','unheil','verleumdet','gequaelt','unheil','verleumdet','gequaelt','unheil']){await tag(t);folge.push((await eid()).phase);if(folge.length===2){await p.locator('.eid-szene').waitFor();await p.waitForTimeout(1700);await shot('zweifel');A.match(await p.locator('.eid-szene').innerText(),/Zweifel/)}await p.waitForTimeout(folge.length===2?0:750);if(folge.length===8){await p.locator('.eid-szene').waitFor();await p.waitForTimeout(1200);await shot('gebrochen');A.match(await p.locator('.eid-szene').innerText(),/Du hast zweimal genommen und es behalten/)}await zu()}
   A.deepEqual(folge,[0,1,1,2,2,3,3,4]);const e4=await eid();A.equal(e4.pct,-30);A.equal(e4.licht-e0.licht,-30);A.deepEqual([e4.kerne,e4.zauber,e4.sub,e4.level],[e0.kerne,e0.zauber,e0.sub,e0.level],'nothing is taken away');A.equal(await p.evaluate(()=>heiligHeilung(20)),14);
   for(const t of ['gequaelt','gequaelt','gequaelt'])await tag(t);await zu();A.equal((await eid()).phase,4,'never falls without a choice');
   const prompt=await p.evaluate(()=>buildPrompt({kind:'free',text:'x',say:'x'}));A.match(prompt,/EID DES PALADINS – Gebrochener Eid/);A.doesNotMatch(prompt,/Büßer|Eidlose|Schattenpaladin|Ritter der Leere/);
   await boot();await p.locator('[data-a="continue"]').first().tap();await p.waitForFunction(()=>U.screen==='game');await p.evaluate(()=>tugendEnsure());A.equal((await eid()).phase,4,'after loading');
   await p.evaluate(()=>{const f=window.__j0=[];dmSample=async a=>{window.__a=a;const j=window.__j.shift();if(!j)throw new Error('offline');return {j:{narration:'Es geschieht.',options:[],...j}}}});

   // The card, and the way back: choose a real break, answer for it with great deeds on two days.
   await p.evaluate(()=>{U.view='hero';U.htab='welt';render()});const karte=p.locator('.tg-card');await karte.scrollIntoViewIfNeeded();await shot('karte');A.match(await karte.innerText(),/−30 %/);A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await karte.locator('[data-v="tugend:weg"]').tap();const wahl=p.locator('#mbox [data-v^="tugend:suehne:"]');A.ok(await wahl.count()>=8);for(const h of await wahl.evaluateAll(l=>l.map(e=>e.getBoundingClientRect().height)))A.ok(h>=44);await shot('weg');
   await wahl.filter({hasText:'Wehrlose gequält'}).first().tap();await p.waitForFunction(()=>!!EID.suehne(S.lanze.krise));
   await tag('versorgt');A.equal(await p.evaluate(()=>EID.suehne(S.lanze.krise).tage.length),0,'small things do not count');await tag('geschuetzt');A.equal(await p.evaluate(()=>EID.suehne(S.lanze.krise).tage.length),0,'another virtue does not answer for it');
   await tag('verschont');A.equal((await eid()).phase,4);A.equal(await p.evaluate(()=>EID.suehne(S.lanze.krise).tage.length),1);const n=(await eid()).n;await tag('verschont');let e=await eid();A.equal(e.phase,3);A.equal(e.n,n-1);A.equal(e.pct,-15);await p.locator('.eid-szene').waitFor();await zu();
   // The offered scene names the real break to the DM, once a day.
   await p.evaluate(()=>{S.day++;S.lanze.krise=EID.beginne(S.lanze.krise,EID.lage(S.lanze.krise).brueche.at(-1).id,S.day);U.view='story';S.opts=[];render();window.__j=[{options:[{text:'Ich trete dazwischen.',tat:'verschont'}]}]});const gang=p.locator('[data-v="tugend:gang"]');await gang.scrollIntoViewIfNeeded();await gang.tap();await p.waitForFunction(()=>!U.busy&&S.opts.length===1);A.match(await p.evaluate(()=>window.__a.text),/Wehrlose gequält.*verschont/s);A.equal(await gang.count(),0);
   // A lost check, a retreat, a mistake: no break for the oath.
   const vor=(await eid()).n;await p.evaluate(async()=>{S.day++;window.__j=[{tat:'imstich'}];await dm({kind:'roll',text:'x',say:'x',rollOk:false,rollTxt:'W20: 2'});window.__j=[{tat:'imstich'}];await dm({kind:'option',text:'Ich ziehe mich zurück.',say:'Ich ziehe mich zurück.'})});A.equal((await eid()).n,vor);

   // Knights and hunters have virtues but no crisis; admin_dev may set a phase, never the fall.
   for(const w of [[1,0],[2,0]]){await neu('knappe','Eid',w);for(const t of ['gequaelt','unheil','verleumdet','gequaelt'])await tag(t);const r=await eid();A.deepEqual([r.phase,r.n,r.pct],[0,0,0],r.sub);A.equal(await p.evaluate(()=>eidPrompt()+eidTeil()),'')}
   for(const o of ['gosse','novize']){await neu(o,'Eid',[0,0]);A.equal(await p.evaluate(()=>eidPaladin()||heiligPct()!==0||!!tugendCard()),false,o)}
   await neu('knappe','admin_dev');await p.evaluate(()=>{U.view='hero';U.htab='welt';render()});await p.locator('[data-v="tugend:dev"]').tap();await p.locator('#eidPhase').fill('5');await p.locator('[data-v="tugend:setz"]').tap();A.equal((await eid()).phase,0);await p.locator('[data-v="tugend:dev"]').tap();await p.locator('#eidPhase').fill('3');await p.locator('[data-v="tugend:setz"]').tap();await p.waitForFunction(()=>eidPhase()===3);A.ok((await eid()).n>=6);
   A.deepEqual(errors,[]);console.log('PASS Krise des Paladins',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
