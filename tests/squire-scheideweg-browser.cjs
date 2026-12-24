'use strict';
// The crossroads in the real game (decision 136): only the player's own confirmed choice leads there, and there is a way back.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-scheideweg/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['chromium',{viewport:{width:320,height:640},hasTouch:true,isMobile:true},'schmal'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);await p.evaluate(()=>{tutOpen=()=>{};recapOpen=()=>{}})},shot=async n=>{await p.evaluate(()=>$('#toast')?.replaceChildren());return p.screenshot({path:out+label+'-'+n+'.png'})};
   const neu=(origin,held='Eid',weg=[0,0])=>p.evaluate(async([origin,held,weg])=>{tutOpen=()=>{};const echt=window.__dm??=dm;dm=()=>{};newGame({name:held,gender:'w',origin,st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.prolog={phase:'main'};S.loc='gildenring';S.pending=null;S.talk=null;S.opts=[];S.scene={ort:'Markt',anwesend:[]};U.view='story';H().level=6;H().path=weg[0];H().sub=weg[1];H().pend={};dm=echt;await tugendEnsure();
     // Only the model is replaced; prompt, validation, transaction and rendering are the real ones.
     dmSample=async a=>{window.__a=a;window.__prompt=buildPrompt(a);const j=window.__j.shift();if(!j)throw new Error('offline');return {j:{narration:'Es geschieht.',options:[],...j}}};window.__j=[];render();save();await flush()},[origin,held,weg]);
   // One day, one place, one turn: the option was offered and marked, the player tapped it.
   const tag=(tat,extra={})=>p.evaluate(async([tat,extra])=>{S.day++;S.scene={ort:'Ort '+S.day,anwesend:[]};window.__j=[{krise:5,phase:5,gefallen:true,...extra}];await dm({kind:'option',text:'Ich tue es.',say:'Ich tue es.',...(tat?{tat}:{})});await flush()},[tat,extra]);
   const w=()=>p.evaluate(()=>{const s=wegStand();return {phase:eidPhase(),route:s.route,station:s.station,dienst:s.dienst.length,saetze:s.grundsaetze.length,pct:heiligPct(),kerne:[...H().cores],sub:subName()}}),lz=(v,um='')=>p.locator(um+'[data-a="lz"][data-v="'+v+'"]'),box='#mbox ',tap=async l=>{await l.scrollIntoViewIfNeeded();await l.tap()};
   const vier=()=>p.evaluate(()=>{S.lanze.krise=EID.setze(S.lanze.krise,4,S.day);S.lanze.wache={1:{tag:1},2:{tag:1},3:{tag:1}};U.view='story';S.opts=[];render()}),passt=async()=>{A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));for(const h of await p.locator('#mbox button:visible').evaluateAll(l=>l.filter(e=>!e.closest('.x')).map(e=>e.getBoundingClientRect().height)))A.ok(h>=40,'button '+h)};
   // One day of a sought scene: the offer is tapped, the DM offers the deed, the player takes it.
   const gang=async tat=>{await p.evaluate(tat=>{S.day++;U.view='story';S.opts=[];render();window.__j=[{options:[{text:'Ich tue es.',tat}]}]},tat);await tap(lz('tugend:w:gang'));await p.waitForFunction(()=>!U.busy&&S.opts.length===1);await p.evaluate(()=>{window.__j=[{}]});await tap(p.locator('[data-a="opt"]').first());await p.waitForFunction(()=>!U.busy&&!S.opts.length)};

   // The DM cannot make anyone fall, and nothing is shown before the oath is broken.
   await boot();await neu('knappe');await tag('versorgt');A.equal((await w()).phase,0);A.equal(await p.evaluate(()=>/niederlegen|Scheideweg/.test(eidWegModal()+tugendCard()+buildPrompt({kind:'free',text:'x',say:'x'}))),false);
   const e0=await w();await vier();A.equal((await w()).phase,4);await tap(lz('tugend:weg').first());await tap(lz('tugend:scheideweg',box));await p.locator('.weg-szene').waitFor();await p.waitForTimeout(300);await shot('niederlegen');await passt();A.equal((await w()).phase,4);
   await tap(lz('tugend:weg',box));A.equal((await w()).phase,4,'looking is not choosing');await tap(lz('tugend:scheideweg',box));await tap(lz('tugend:w:fallen',box));await p.waitForFunction(()=>eidPhase()===5);await p.waitForTimeout(300);await shot('scheideweg-nebel');
   A.equal(await p.locator(box+'[data-v^="tugend:w:waehle:"]').count(),1,'only the penitent is known');A.doesNotMatch(await p.locator('#mbox').innerText(),/Eidlose|Schattenpaladin|Blutritter|Leere/);A.doesNotMatch(await p.evaluate(()=>buildPrompt({kind:'free',text:'x',say:'x'})),/EIDLOS|Schattenpaladin|Blutritter|Ritter der Leere/);
   let s=await w();A.deepEqual([s.pct,s.kerne,s.sub],[-30,e0.kerne,e0.sub],'nothing is taken away');

   // The penitent: confession, seven days, the vigil without a gift, the oath once more.
   await tap(lz('tugend:w:waehle:penitent',box));A.equal((await w()).route,null,'asks once more');await tap(lz('tugend:w:waehle:penitent',box));await p.waitForFunction(()=>wegStand().route==='penitent');await p.waitForTimeout(200);await shot('buesser');await passt();
   await tap(p.locator(box+'[data-v^="tugend:w:bekenne:"]').first());await p.waitForFunction(()=>!!wegStand().bruch);await gang('eingesehen');s=await w();A.equal(s.station,1);
   await tag('versorgt');A.equal((await w()).dienst,0,'only the sought service counts');await gang('versorgt');await gang('geopfert');A.equal((await w()).dienst,2);await tag('verweigert');A.equal((await w()).dienst,1,'a new break sets him back');for(const t of ['geschuetzt','verschont','versorgt','geopfert','geschuetzt'])await gang(t);A.deepEqual([(await w()).station,(await w()).dienst],[1,6]);await gang('verschont');A.equal((await w()).station,2);
   A.equal(await p.evaluate(()=>[wegWeihe(3,{taken:1}),wegWeihe(2,{taken:0})].join('')),'');A.match(await p.evaluate(()=>wegWeihe(3,{taken:0})),/Weihe ist vollbracht/);A.equal((await w()).station,3);
   await p.evaluate(async()=>{save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await p.locator('[data-a="continue"]').first().tap();await p.waitForFunction(()=>U.screen==='game');await p.evaluate(()=>tugendEnsure());s=await w();A.deepEqual([s.phase,s.route,s.station],[5,'penitent',3],'after loading');
   await p.evaluate(()=>{U.view='hero';U.htab='welt';render()});A.match(await p.locator('.hero-lead').innerText(),/Der Büßer/);await tap(lz('tugend:weg').first());await tap(lz('tugend:w:schwur',box));await p.waitForFunction(()=>eidPhase()===4);s=await w();A.equal(s.route,null);await p.evaluate(()=>closeModal());A.equal(await p.evaluate(()=>EID.beginne(S.lanze.krise,EID.lage(S.lanze.krise).brueche[0].id,S.day)!==null),true,'the way back is open');

   // The oathless: discovered by acting on his own conviction, three sentences, weapon damage, and he may turn back.
   await neu('knappe');await vier();await p.evaluate(()=>{S.day++;S.opts=[{t:'Ich führe den Befehl nicht aus.',c:null,lock:null,tat:'befehl'}];render()});A.equal(await p.locator('.tg-eid').count(),0);const vor=await p.evaluate(()=>JSON.stringify(TUG.stand(S.lanze.tugend).stand));await p.evaluate(()=>{window.__j=[{}]});await tap(p.locator('[data-a="opt"]').first());await p.waitForFunction(()=>!U.busy&&wegStand().eigen.length===1);A.equal(await p.evaluate(()=>JSON.stringify(TUG.stand(S.lanze.tugend).stand)),vor,'neither good nor bad');
   await p.evaluate(()=>{U.view='story';render()});await tap(lz('tugend:weg').first());await tap(lz('tugend:scheideweg',box));await tap(lz('tugend:w:fallen',box));await p.waitForFunction(()=>eidPhase()===5);await p.waitForTimeout(300);await shot('scheideweg-offen');A.equal(await p.locator(box+'[data-v^="tugend:w:waehle:"]').count(),2);
   await tap(lz('tugend:w:waehle:oathless',box));await tap(lz('tugend:w:waehle:oathless',box));await p.locator('.weg-saetze').waitFor();await passt();for(const k of ['mercy','courage'])await tap(p.locator('[data-satz="'+k+'"]'));await tap(lz('tugend:w:saetze',box));A.equal((await w()).saetze,0,'three are needed');await tap(p.locator('[data-satz="wisdom"]'));await p.locator('[data-satztext="wisdom"]').fill('Ich frage <b>immer</b> zuerst.');await shot('saetze');await tap(lz('tugend:w:saetze',box));await p.waitForFunction(()=>wegStand().grundsaetze.length===3);await p.waitForTimeout(200);await shot('eidlos');
   const macht=()=>p.evaluate(()=>[wegHaltung(),M().wdmg||0]),m0=await macht();await p.evaluate(()=>{S.lanze.tugend=TUG.setze(S.lanze.tugend,{mercy:80,courage:80,wisdom:80});U.mc=null});const m1=await macht();A.deepEqual([m0[0],m1[0],m1[1]-m0[1]],[0,6,6]);
   const texte=await p.evaluate(()=>[tugendWarnung('gequaelt'),tugendWarnung('bestechlich'),wegPrompt()]);A.match(texte[0],/deinem Grundsatz · Mitgefühl/);A.match(texte[1],/Das senkt Gerechtigkeit/);A.match(texte[2],/Ich frage b immer \/b zuerst|Ich frage b immer \/b/);A.doesNotMatch(texte[2],/<b>/);
   await p.evaluate(()=>closeModal());await p.evaluate(()=>wegAct('tugend:w:bekenne:'+EID.lage(S.lanze.krise).brueche[0].id));await gang('eingesehen');s=await w();A.deepEqual([s.phase,s.route,s.station],[5,'penitent',1]);A.equal((await macht())[0],0);

   // Nobody else ever sees any of it.
   for(const g of [[1,0],[2,0]]){await neu('knappe','Eid',g);await p.evaluate(()=>{S.lanze??={};LZ().krise={phase:5};wegAct('tugend:w:fallen');wegAct('tugend:scheideweg')});A.equal(await p.evaluate(()=>eidPhase()===0&&!eidPrompt()&&!wegName()&&!$('#modal').classList.contains('on')),true)}
   A.deepEqual(errors,[]);console.log('PASS Scheideweg',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
