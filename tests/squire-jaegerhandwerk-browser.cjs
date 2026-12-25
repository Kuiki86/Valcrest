'use strict';
// The hunter's craft in the real game (decision 154): trail, beast, spoil, camp, arrows; nobody but the hunter sees it.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-jaegerhandwerk/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['chromium',{viewport:{width:320,height:640},hasTouch:true,isMobile:true},'schmal'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);await p.evaluate(()=>{tutOpen=()=>{};recapOpen=()=>{};window.__zufall=Math.random})},shot=async n=>{await p.evaluate(()=>$('#toast')?.replaceChildren());await p.waitForTimeout(250);return p.screenshot({path:out+label+'-'+n+'.png'})};
   const neu=(weg=[2,0],origin='knappe')=>p.evaluate(async([weg,origin])=>{Math.random=__zufall;const echt=window.__dm??=dm;dm=()=>{};newGame({name:'Runa',gender:'w',origin,st:{STR:12,GES:16,KON:14,INT:10,WEI:14,CHA:10},skills:[],mature:false,look:1});closeModal();S.prolog={phase:'main'};S.loc='hain';S.safe=false;S.pending=null;S.talk=null;S.opts=[];S.scene={loc:'hain',ort:'Waldrand',anw:[]};U.view='story';H().level=8;H().path=weg[0];H().sub=weg[1];H().pend={};H().hp=maxHp();await tugendEnsure();await jagdLaden();S.min=600;U.mc=null;render();save();await flush()},[weg,origin]);
   const jg=(v,um='')=>p.locator(um+'[data-a="lz"][data-v="jagd:'+v+'"]'),box='#mbox ',tap=async l=>{await l.scrollIntoViewIfNeeded();await l.tap()},wuerfel=n=>p.evaluate(n=>{Math.random=n==null?__zufall:()=>n},n),mats=()=>p.evaluate(()=>({...H().mats}));
   const passt=async()=>{A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&$('#mbox').scrollWidth<=$('#mbox').clientWidth+1),'fits');for(const h of await p.locator('#mbox .opt:visible').evaluateAll(l=>l.map(e=>e.getBoundingClientRect().height)))A.ok(h>=40,'button '+h)};
   await boot();const pfad=await p.evaluate(()=>PATHS.knappe.findIndex(x=>x[0]==='Jagd'));A.ok(pfad>=0);
   // Only the path of the hunt knows any of it.
   for(const w of [0,1]){await neu([w,1]);A.deepEqual(await p.evaluate(()=>[istJaeger(),jagdOffers().length,jagdPrompt(),jagd()]),[false,0,'',null])}
   await neu([pfad,0]);A.equal(await p.evaluate(()=>istJaeger()),true);

   // A trail: read, followed, the beast observed. A good roll names it, following costs time.
   await tap(jg('zeigen').first());await p.locator('#mbox h2').waitFor();await wuerfel(.93);const m0=await p.evaluate(()=>gameMin());await tap(jg('suchen',box));const spur=await p.evaluate(()=>S.lanze.jagd.spur);A.equal(spur.obs.status,'observed');A.equal(spur.obs.findings.creatureType,spur.trail.creatureType);await shot('faehrte');await passt();A.equal(await p.evaluate(()=>gameMin()),m0+30);
   A.match(await p.evaluate(()=>buildPrompt({kind:'free',text:'x',say:'x'})),/FÄHRTE: Der Held hat eine Spur gefunden/);await p.evaluate(async()=>{save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await p.locator('[data-a="continue"]').first().tap();await p.waitForFunction(()=>U.screen==='game');await p.evaluate(async()=>{await tugendEnsure();await jagdLaden();closeModal();render()});
   await tap(jg('folgen').first());await p.locator('#mbox h2').waitFor();await shot('tier');await passt();const art=await p.evaluate(()=>S.lanze.jagd.ziel.art);await wuerfel(.93);await tap(jg('beobachten',box));A.deepEqual(await p.evaluate(()=>S.lanze.jagd.kunde),[art]);A.equal(await p.evaluate(()=>jagdZiel()),null);A.equal(await p.evaluate(()=>{const o=jagdOffers();return /jagd:folgen|jagd:ziel/.test(o.join(''))}),false);
   A.deepEqual(await p.evaluate(()=>[jagdKunde({id:'x',name:JAG.TIERE[S.lanze.jagd.kunde[0]].name}),jagdKunde({id:'x',name:'Räuber'})]),[10,0]);

   // The hunt: a real fight, then the spoil, once.
   await p.evaluate(()=>{S.lanze.jagd.ziel={art:'wolf',tag:S.day,loc:S.loc};render()});await wuerfel(null);await tap(jg('ziel').first());await tap(jg('jagen',box));await p.waitForFunction(()=>!!S.combat);A.equal(await p.evaluate(()=>S.combat.en[0].name),'Wolf');
   await p.evaluate(()=>{const c=S.combat;c.en.push({...c.en[0],id:'mensch',name:'Räuber',cond:{}});for(const e of c.en)e.hp=0;victory();closeModal();U.view='story';S.opts=[];render()});await p.waitForFunction(()=>!S.combat);A.deepEqual(await p.evaluate(()=>jagdStrecke().map(x=>x.art)),['wolf']);
   const v=await mats();await wuerfel(.93);await tap(jg('zeigen').first());await shot('beute');await tap(p.locator(box+'[data-v^="jagd:zerlegen:"]').first());const n=await mats();A.deepEqual([n.leder-(v.leder||0),n.fleisch,n.horn],[1,1,1]);A.equal(await p.evaluate(()=>jagdStrecke().length),0);

   // A camp makes the grove a place to sleep; water gives back the short rest, meat becomes a ration, arrows are carved.
   await p.evaluate(()=>{closeModal();Object.assign(H().mats,{holz:5,giftkraut:1,glas:1,horn:3,stoff:1,staub:1});S.safe=false;render()});A.equal(await p.evaluate(()=>canSleep()),false);await tap(jg('zeigen').first());await tap(jg('lager',box));A.deepEqual(await p.evaluate(()=>[S.safe,S.scene.ort,canSleep()]),[true,'Lagerplatz im Hain',true]);
   A.equal(await jg('wasser',box).isDisabled(),true);await p.evaluate(()=>{shortRest();modal(jagdModal())});await tap(jg('wasser',box));A.equal(await p.evaluate(()=>S.shortUsed),0);const ration=()=>p.evaluate(()=>S.inv.items.filter(i=>i.def==='feldration').length),r0=await ration();await tap(jg('essen',box));A.equal(await ration(),r0+1);
   for(const k of ['gift','saeure','fessel','bann'])await tap(jg('pfeil:'+k,box));await shot('lager');await passt();A.deepEqual(await p.evaluate(()=>S.lanze.jagd.pfeile),{gift:3,saeure:3,fessel:3,bann:3});A.equal(await jg('pfeil:gift',box).isDisabled(),true);

   // In the fight: laid on for free, spent with the shot, effective on a hit only.
   await p.evaluate(()=>{closeModal();S.inv.items=[];const w=makeItem('kurzbogen'),a=makeItem('pfeile');S.inv.items.push(w,a);w.placed=a.placed=true;w.x=0;w.y=0;w.rot=0;const f=[];for(let y=0;y<6;y++)for(let x=0;x<6;x++)f.push([x,y]);for(const [x,y] of f){a.x=x;a.y=y;a.rot=0;U.mc=null;try{if(M().ammo[w.uid])break}catch(e){}}window.__w=w.uid;U.mc=null});
   A.ok(await p.evaluate(()=>!!M().ammo[__w]),'arrows lie beside the bow');
   const ziel=(nm)=>p.evaluate(nm=>{startCombat([{name:nm,tier:'normal',element:'phys'}]);const c=S.combat,e=c.en[0];e.hp=e.max=900;e.ac=5;e.veil=null;e.x=c.g.h[0]+1;e.y=c.g.h[1];c.g.t={};c.target=0;U.view='story';U.cmenu='atk';U.mc=null;render()},nm);
   const schuss=(id,z)=>p.evaluate(([id,z])=>{const c=S.combat,e=c.en[0];jagdPfeilWahl(id);const lag=c.pfeil;Math.random=()=>z;attack(S.inv.items.find(i=>i.uid===__w));Math.random=__zufall;return{lag,rest:S.lanze.jagd.pfeile[id],offen:c.pfeil,cond:{...e.cond},rk:e.scCorrosion??e.corrosion??null,schaden:900-e.hp}},[id,z]);
   await ziel('Räuber');await shot('kampf');A.equal(await p.locator('[data-v^="pfeil:"]').count(),4);let q=await schuss('gift',.001);A.deepEqual([q.lag,q.rest,q.offen,q.cond.poisoned||0],['gift',2,null,0],'a miss spends the arrow');q=await schuss('gift',.8);A.equal(q.rest,1);A.ok(q.schaden>0&&q.cond.poisoned>=2);q=await schuss('fessel',.8);A.ok(q.cond.slowed>=2);q=await schuss('bann',.8);A.ok(q.cond.marked>0&&!q.cond.stunned);const ac=await p.evaluate(()=>S.combat.en[0].ac);q=await schuss('saeure',.8);A.match(await p.evaluate(()=>JSON.stringify(S.combat.log)),/Säurepfeil: Die Rüstung/);
   await p.evaluate(()=>{S.combat=null});await ziel('Skelettritter');q=await schuss('bann',.8);A.ok(q.cond.stunned>0||q.cond.marked>0);await p.evaluate(()=>{S.combat=null;render()});
   A.deepEqual(errors,[]);console.log('PASS Jägerhandwerk',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
