'use strict';
// The three dark ways in the real game (decision 140): found by what was lived, existing cores, one price each, and a way back.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-dunkle-wege/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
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
   const lz=(v,um='')=>p.locator(um+'[data-a="lz"][data-v="'+v+'"]'),box='#mbox ',tap=async l=>{await l.scrollIntoViewIfNeeded();await l.tap()};
   const w=()=>p.evaluate(()=>{const s=wegStand(),m=M();return {phase:eidPhase(),route:s.route,stufe:wegStufe(),mass:s.mass,kerne:H().cores.filter(c=>['schatten','blut','leere'].includes(CORES[c].el)),pct:[m.elPct.schatten||0,m.elPct.blut||0,m.elPct.leere||0],reden:m.checks['Überzeugen']||0,drohen:m.checks['Einschüchtern']||0,licht:heiligPct()}});
   const passt=async()=>{A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));for(const h of await p.locator('#mbox button:visible').evaluateAll(l=>l.filter(e=>!e.closest('.x')).map(e=>e.getBoundingClientRect().height)))A.ok(h>=40,'button '+h)};
   const texte=()=>p.evaluate(()=>{const o=S.opts;S.opts=[];U.view='story';render();const t=document.body.innerText+(eidPhase()===5?'':eidWegModal())+tugendCard()+buildPrompt({kind:'free',text:'x',say:'x'});S.opts=o;return t}),geheim=/Schattenpaladin|Blutritter|Ritter der Leere|SCHATTENPALADIN|BLUTRITTER/;
   // The oath breaks, he lays it down and stands at the crossroads.
   const fallen=async()=>{await p.evaluate(()=>{S.lanze.krise=EID.setze(S.lanze.krise,4,S.day);U.view='story';S.opts=[];render()});await tap(lz('tugend:weg').first());await tap(lz('tugend:scheideweg',box));await tap(lz('tugend:w:fallen',box));await p.waitForFunction(()=>eidPhase()===5);await p.waitForTimeout(250)};
   const geh=async r=>{await tap(lz('tugend:w:waehle:'+r,box));A.equal((await w()).route,null,'asks once more');await tap(lz('tugend:w:waehle:'+r,box));await p.waitForFunction(r=>wegStand().route===r,r);await p.waitForTimeout(200)};
   // A real fight, won: the enemies fall as given, own blood is paid through the real payment.
   const kampf=(o={})=>p.evaluate(o=>{const h=H();h.hp=maxHp();S.comp=null;S.scene={ort:'Moor',anwesend:o.leute||[]};startCombat([{name:'Räuber',tier:'normal'},{name:'Späher',tier:'normal'}]);const c=S.combat;for(const e of c.en){e.hp=0;e.cond.cursed=o.fluch?2:0}let paid=0;for(let i=0;i<(o.blut||0);i++){h.hp=maxHp();if(payCost({hpCost:o.je||8,mana:0},null))paid+=o.je||8}{const echt=dm;dm=()=>{};victory();dm=echt}closeModal();S.pending=null;return paid},o);
   // One day of a sought scene: the offer is tapped, the DM offers the deed, the player takes it.
   const gang=async tat=>{await p.evaluate(tat=>{S.day++;U.view='story';S.opts=[];render();window.__j=[{options:[{text:'Ich tue es.',tat}]}]},tat);await tap(lz('tugend:w:gang'));await p.waitForFunction(()=>!U.busy&&S.opts.length===1);await p.evaluate(()=>{window.__j=[{}]});await tap(p.locator('[data-a="opt"]').first());await p.waitForFunction(()=>!U.busy&&!S.opts.length)};

   // Before the fall nothing is shown, whatever was lived.
   await boot();await neu('knappe');await p.evaluate(()=>{S.lanze.wache={1:{tag:1},2:{tag:1},3:{tag:1},4:{tag:2,wahl:['morgen:behalten'],gaben:2}}});await kampf({leute:[{wer:'Müllerin'}],blut:1,je:99});await kampf({blut:3});A.equal(await p.evaluate(()=>wegStand().blut),false,'nobody was there to be saved');
   A.equal(await p.evaluate(()=>{const e=spellStats({core:'blutpakt',form:'geschoss',runes:[]});return e.hpCost}),0);await kampf({leute:[{wer:'Müllerin'}],blut:3});A.equal(await p.evaluate(()=>wegStand().blut),true);
   A.doesNotMatch(await texte(),geheim);await p.evaluate(()=>{S.lanze.krise=EID.setze(S.lanze.krise,3,S.day)});A.doesNotMatch(await texte(),geheim);

   // The shadow paladin: figures fear him, cursed enemies lead him deeper.
   await fallen();await shot('scheideweg');await passt();A.equal(await p.locator(box+'[data-v^="tugend:w:waehle:"]').count(),3);A.match(await p.locator('.weg-bild').getAttribute('src'),/\/dunkel\.webp/);await p.waitForFunction(()=>document.querySelector('.weg-bild').naturalWidth===1000);A.doesNotMatch(await p.locator('#mbox').innerText(),/Leere|Eidlose/);
   const v0=await w();await geh('shadow');await shot('schatten');await passt();let s=await w();A.deepEqual([s.stufe,s.pct[0],s.licht],[1,5+v0.pct[0],-30]);A.deepEqual([s.reden-v0.reden,s.drohen-v0.drohen],[-1,1]);A.deepEqual(s.kerne,['fluchnadel']);A.equal(await p.evaluate(()=>S.spells.some(x=>x.core==='fluchnadel')),true);A.match(await texte(),/SCHATTENPALADIN/);A.doesNotMatch(await texte(),/BLUTRITTER|RITTER DER LEERE/);
   await p.evaluate(()=>closeModal());await kampf();A.equal((await w()).mass,0,'only the cursed count');for(let i=0;i<3;i++)await kampf({fluch:1});s=await w();A.deepEqual([s.mass,s.stufe,s.pct[0]-v0.pct[0],s.reden-v0.reden],[6,2,10,-2]);A.ok(s.kerne.includes('loafluch'));for(let i=0;i<5;i++)await kampf({fluch:1});s=await w();A.deepEqual([s.stufe,s.pct[0]-v0.pct[0]],[3,15]);A.ok(s.kerne.includes('todesgriff'));
   // It survives saving and loading, and a confession leads back; what was learned stays.
   await p.evaluate(async()=>{save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await p.locator('[data-a="continue"]').first().tap();await p.waitForFunction(()=>U.screen==='game');await p.evaluate(async()=>{await tugendEnsure();dmSample=async a=>{window.__prompt=buildPrompt(a);const j=window.__j.shift();if(!j)throw new Error('offline');return {j:{narration:'Es geschieht.',options:[],...j}}};window.__j=[]});s=await w();A.deepEqual([s.route,s.stufe,s.pct[0]-v0.pct[0]],['shadow',3,15],'after loading');
   await p.evaluate(()=>{closeModal();U.view='hero';U.htab='welt';render()});A.match(await p.locator('.hero-lead').innerText(),/Der Schattenpaladin/);await p.evaluate(()=>document.querySelector('.eid-teil').scrollIntoView({block:'center'}));await p.waitForTimeout(400);await shot('heldenblatt');await tap(lz('tugend:weg').first());await tap(p.locator(box+'summary'));await tap(p.locator(box+'[data-v^="tugend:w:bekenne:"]').first());await p.waitForFunction(()=>wegStand().umkehr);await gang('eingesehen');s=await w();A.deepEqual([s.route,s.stufe,s.pct[0],s.reden],['penitent',0,v0.pct[0],v0.reden]);A.equal(s.kerne.length,3,'nothing learned is lost');

   // The blood knight: his blood spells cost his own life.
   await neu('knappe');await kampf({leute:[{wer:'Müllerin'}],blut:3});await fallen();await geh('blood');await shot('blut');await passt();s=await w();A.deepEqual([s.stufe,s.pct[1],s.kerne[0]],[1,5,'blutpakt']);
   const preis=await p.evaluate(()=>{const f=c=>{const st=spellStats({core:c,form:'geschoss',runes:[]});return [st.mana,st.hpCost]},r=spellStats({core:'blutpakt',form:'geschoss',runes:['blutzoll']});return {blut:f('blutpakt'),andere:f('fluchnadel'),rune:r.hpCost}});A.equal(preis.blut[0],0);A.ok(preis.blut[1]>=4);A.equal(preis.andere[1],0);A.equal(preis.rune,preis.blut[1],'never twice');
   A.equal(await p.evaluate(()=>{const h=H(),st=spellStats(S.spells.find(x=>x.core==='blutpakt'));h.hp=st.hpCost;const r=payCost(st,null);const hp=h.hp;h.hp=maxHp();return r===false&&hp===st.hpCost}),true,'never deadly');
   await p.evaluate(()=>closeModal());await kampf({blut:5});s=await w();A.deepEqual([s.mass,s.stufe,s.pct[1]],[40,2,10]);A.ok(s.kerne.includes('lebensband'));

   // The knight of the void: all virtues low, still going on; every step costs a memory.
   await neu('knappe');await p.evaluate(()=>{S.lanze.tugend=TUG.setze(S.lanze.tugend,Object.fromEntries(Object.keys(TUG.TUGENDEN).map(k=>[k,30])));S.memory=['Tag 1: Der Vater hat ihr das Reiten <b>beigebracht</b>.','Tag 2: Am See hat sie zum ersten Mal gelacht.','Tag 2: Mara hat ihr verziehen.']});await tag();A.equal(await p.evaluate(()=>wegStand().leer),false);await tag();A.equal(await p.evaluate(()=>wegStand().leer),true);A.doesNotMatch(await texte(),geheim);
   await fallen();await geh('void');s=await w();A.deepEqual([s.stufe,s.pct[2],s.kerne.length],[0,0,0],'the void wants something first');await shot('leere');await passt();const e=p.locator(box+'[data-v*="vergiss:"]');A.equal(await e.count(),3);await tap(e.filter({hasText:'Reiten'}));A.equal((await w()).stufe,0,'asks once more');await shot('hergeben');await tap(p.locator(box+'[data-v*="vergiss:"]'));await p.waitForFunction(()=>wegStufe()===1);await p.waitForTimeout(200);await shot('verblasst');s=await w();A.deepEqual([s.pct[2],s.kerne],[5,['leerenblick']]);A.equal(await p.locator(box+'[data-v*="vergiss:"]').count(),0,'not every day');
   A.match(await p.evaluate(()=>{S.scene={ort:'Moor',anwesend:[]};return buildPrompt({kind:'free',text:'x',say:'x'})}),/erinnert er sich nicht mehr[^\n]*Reiten b beigebracht/);
   await p.evaluate(()=>{for(const t of ['Tag 2: Am See hat sie zum ersten Mal gelacht.','Tag 2: Mara hat ihr verziehen.']){S.day+=3;const k=wegErinnerungen(wegStand()).find(x=>x.k===t).k;wegAct('tugend:w:vergiss:'+k);wegAct('tugend:w:vergiss:'+k)}closeModal()});s=await w();A.deepEqual([s.stufe,s.pct[2]],[3,15]);A.ok(s.kerne.includes('leerenblitz'));

   // Nobody else: squires of the other paths and other origins feel nothing of it.
   for(const [o,g] of [['knappe',[1,0]],['knappe',[2,0]],['gosse',[0,0]],['novize',[0,0]]]){await neu(o,'Eid',g);await kampf({leute:[{wer:'Müllerin'}],blut:3,fluch:1});A.equal(await p.evaluate(()=>!S.lanze?.weg?.blut&&!wegStufe()&&spellStats({core:'blutpakt',form:'geschoss',runes:[]}).hpCost===0),true)}
   A.deepEqual(errors,[]);console.log('PASS Dunkle Wege',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
