'use strict';
// Holy water in the real game (decision 146): consecrated by those who learned it, sold in the temple, deadly only for the dead.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-weihwasser/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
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
   const lz=v=>p.locator('[data-a="lz"][data-v="'+v+'"]'),tap=async l=>{await l.scrollIntoViewIfNeeded();await l.tap()},n=()=>p.evaluate(()=>S.inv.items.filter(i=>i.def==='weihwasser').length);
   const gib=k=>p.evaluate(k=>{for(let i=0;i<k;i++){const it=makeItem('weihwasser');S.inv.items.push(it);autoPlace(it)}},k),passt=async()=>A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   // The consecration belongs to those who passed „Die Weihe des Wassers“; every stage is one vial a day.
   await boot();await neu('knappe');await p.evaluate(()=>weihEnsure());await p.waitForFunction(()=>!!WEIH);await p.evaluate(()=>{H().mats.glas=3;H().mana=maxMana();render()});A.equal(await lz('weihe').count(),0,'not learned yet');
   await p.evaluate(()=>{(S.lanze.proben??={}).weihe={1:1,2:1};render()});const v=await p.evaluate(()=>[H().mana,S.min]);await lz('weihe').scrollIntoViewIfNeeded();await p.waitForTimeout(200);await shot('angebot');await passt();await tap(lz('weihe'));await p.waitForFunction(()=>S.inv.items.filter(i=>i.def==='weihwasser').length===2);
   A.deepEqual(await p.evaluate(()=>[H().mana,S.min,H().mats.glas]),[v[0]-3,v[1]+30,1]);A.equal(await lz('weihe').count(),0,'once a day');await p.evaluate(()=>{S.day++;H().mana=maxMana();render()});A.match(await lz('weihe').innerText(),/Eine Phiole/);await tap(lz('weihe'));await p.waitForFunction(()=>S.inv.items.filter(i=>i.def==='weihwasser').length===3);await p.evaluate(()=>{S.day++;render()});A.equal(await lz('weihe').count(),0,'no glass left');
   await p.evaluate(async()=>{save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await p.locator('[data-a="continue"]').first().tap();await p.waitForFunction(()=>U.screen==='game'&&!!WEIH);A.equal(await n(),3,'after loading, rules are ready');
   await p.evaluate(()=>{closeModal();U.view='inv';U.sel=S.inv.items.find(i=>i.def==='weihwasser').uid;render()});await p.waitForTimeout(400);await p.evaluate(()=>{if(kleidFein())panOpen(vcOwnedItemModal(S.inv.items.find(i=>i.uid===U.sel)),'tutD')});A.match(await p.locator('body').innerText(),/Nur gegen Untote und Dämonen/);await p.evaluate(()=>closeModal());A.equal(await p.evaluate(async()=>{const i=new Image();i.src='img/item_weihwasser.webp';await i.decode();return i.naturalWidth}),384);await shot('rucksack');

   // In the fight, through the real menu: the dead burn and lose their armour, a guard only gets wet, a demon burns without acid.
   const kampf=(name,o={})=>p.evaluate(([name,o])=>{S.combat=null;S.comp=null;H().hp=maxHp();startCombat([{name,tier:'normal'}]);const c=S.combat,e=c.en[0];e.hp=e.max=400;e.atk=-99;e.veil=null;if(o.res)e.res={...o.res};e.cond={};c.target=e.id;localStorage.setItem('vc_btspeed','sofort');U.cmenu='item';render();return {hp:e.hp,ac:e.ac,db:e.db||0}},[name,o]);
   const wirf=async()=>{const vor=await n();await tap(p.locator('[data-a="useC"]').filter({hasText:'Weihwasser'}).first());await p.waitForFunction(v=>S.inv.items.filter(i=>i.def==='weihwasser').length===v-1&&!U.play,vor,{timeout:20000});return p.evaluate(()=>{const e=S.combat.en[0];return {hp:e.hp,ac:e.ac,db:e.db||0,cond:Object.keys(e.cond).filter(k=>e.cond[k]>0),corr:e.scCorr?.level||0,res:e.res&&{...e.res},ww:!!e.wwRes}})};
   await gib(6);let a=await kampf('Skelettkrieger');await p.waitForTimeout(200);await shot('kampfmenue');await passt();let r=await wirf();A.ok(r.hp<a.hp);A.deepEqual([r.corr,r.ac,r.db],[1,a.ac-1,a.db-1]);A.ok(r.cond.includes('burning'));
   A.equal(await p.evaluate(()=>{const e=S.combat.en[0];wardTick();const rost=e.ac;for(let i=0;i<3;i++)combatRun('roundStart',S.combat);wardTick();return e.ac-rost}),1,'the guard check keeps the corrosion, and it ends');
   a=await kampf('Stadtwache');r=await wirf();A.deepEqual([r.hp,r.corr,r.ac],[a.hp,0,a.ac],'only water');A.ok(r.cond.includes('wet')&&!r.cond.includes('burning'));
   a=await kampf('Dämon der Gier');r=await wirf();A.ok(r.hp<a.hp&&r.cond.includes('burning'));A.equal(r.corr,0,'the acid only eats the dead');
   a=await kampf('Ghul',{res:{schatten:.5,feuer:.1}});r=await wirf();A.deepEqual([r.corr,Math.round(r.res.schatten*100),r.res.feuer,r.ww],[0,30,.1,true]);await p.evaluate(()=>{for(let i=0;i<3;i++)combatRun('roundStart',S.combat)});A.deepEqual(await p.evaluate(()=>[Math.round(S.combat.en[0].res.schatten*100),!!S.combat.en[0].wwRes]),[50,false],'it grows back');
   // Lived virtue strengthens it like all holy magic.
   A.deepEqual(await p.evaluate(()=>{const z=Math.random,o=[];Math.random=()=>.5;try{for(const v of [50,90]){S.lanze.tugend=TUG.setze(S.lanze.tugend,Object.fromEntries(Object.keys(TUG.TUGENDEN).map(k=>[k,v])));U.mc=null;const e=S.combat.en[0];e.res={};e.cond={};const b=e.hp;const it=S.inv.items.find(i=>i.def==='weihwasser');weihWurf(it,IT.weihwasser);o.push(b-e.hp)}}finally{Math.random=z}return o[1]>o[0]}),true);

   // Outside a fight it belongs to the story: one vial, one clear order to the narrator, no invented undead.
   await p.evaluate(()=>{S.combat=null;U.view='inv';U.sel=S.inv.items.find(i=>i.def==='weihwasser').uid;render()});const da=await n();await tap(p.locator('[data-a="use"]').first());await p.locator('#weihHow').fill('den blassen <b>Fremden</b>');await p.waitForTimeout(200);await shot('erzaehlung');await passt();A.equal(await n(),da,'opening costs nothing');await p.evaluate(()=>{window.__j=[{}];dmSample=async a=>{window.__a=a;const j=window.__j.shift();if(!j)throw new Error('offline');return {j:{narration:'Es geschieht.',options:[],...j}}}});await tap(p.locator('[data-a="weihOut"][data-v="pruefen"]'));await p.waitForFunction(()=>!U.busy&&!!window.__a);A.equal(await n(),da-1);A.match(await p.evaluate(()=>window.__a.text),/Mache niemanden nachträglich dazu/);A.match(await p.evaluate(()=>window.__a.say),/blassen/);
   // Whoever signed the pact can no longer hold it.
   A.deepEqual(await p.evaluate(()=>{const k=S.inv.items.filter(i=>i.def==='weihwasser').length;S.lanze.pakt={tag:1};H().mats.glas=3;S.day++;const it=S.inv.items.find(i=>i.def==='weihwasser');weihOut(it.uid,'segnen');startCombat([{name:'Skelett',tier:'normal'}]);const w=weihWurf(it,IT.weihwasser);S.combat=null;return [w,weihOffer().length,S.inv.items.filter(i=>i.def==='weihwasser').length-k]}),[false,0,0]);

   // Everybody can buy it in the temple and throw it; only squires consecrate.
   for(const o of ['gosse','novize']){await neu(o);await p.evaluate(()=>weihEnsure());A.equal(await p.evaluate(()=>{const d=Object.keys(DIST).find(k=>DIST[k].shop==='tempel');delete S.shops?.[d];return shopStock(d).filter(i=>i.def==='weihwasser').length}),2);A.equal(await p.evaluate(()=>{const it=makeItem('weihwasser');S.inv.items.push(it);H().mats.glas=3;startCombat([{name:'Zombie',tier:'normal'}]);const e=S.combat.en[0];e.hp=e.max=400;S.combat.target=e.id;const r=weihWurf(it,IT.weihwasser)&&e.hp<400&&e.scCorr.level===1&&!lzOffers().length;S.combat=null;return r}),true)}
   A.deepEqual(errors,[]);console.log('PASS Weihwasser',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
