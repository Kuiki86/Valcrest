'use strict';
// The ranger's companion in the real game (decision 147): chosen once, fights beside him, never dies.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-tierbegleiter/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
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
   const kn=v=>p.locator('[data-a="tier"][data-v="'+v+'"]'),tap=async l=>{await l.scrollIntoViewIfNeeded();await l.tap()},passt=async()=>{A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));for(const h of await p.locator('#mbox button:visible').evaluateAll(l=>l.filter(e=>!e.closest('.x')).map(e=>e.getBoundingClientRect().height)))A.ok(h>=40,'button '+h)};
   const jagd=[4,0],pruefung=n=>p.evaluate(n=>{(S.lanze.wildnis??={}).gefaehrte=Object.fromEntries([1,2,3].slice(0,n).map(i=>[i,1]));U.view='story';S.opts=[];render()},n);
   // Only the ranger, and only after the third examination.
   await boot();await neu('knappe','Kira',jagd);await p.evaluate(()=>tierLaden());await p.waitForFunction(()=>!!TIE);await pruefung(2);A.equal(await kn('wahl').count(),0);await pruefung(3);A.equal(await kn('wahl').count(),1);
   await tap(kn('wahl'));await p.locator('.tier-wahl').waitFor();await p.waitForFunction(()=>[...document.querySelectorAll('.tier-wahl img')].every(i=>i.naturalWidth===384));await p.waitForTimeout(250);await shot('wahl');await passt();await tap(kn('art:wolf'));await p.locator('#tierName').fill('<b>');await tap(kn('bund:wolf'));A.equal(await p.evaluate(()=>!!S.lanze.tier),false,'a name is needed');await p.locator('#tierName').fill('Grau<i>fell');await p.waitForTimeout(200);await shot('name');await passt();await tap(kn('bund:wolf'));await p.waitForFunction(()=>!!tier());A.equal(await p.evaluate(()=>tier().name),'Grauifell');
   A.equal(await p.locator('.opt[data-a="tier"][data-v="wahl"]').count(),0);A.match(await p.evaluate(()=>buildPrompt({kind:'free',text:'x',say:'x'})),/TIERBEGLEITER: Grauifell, ein Wolf[^\n]*stirbt nie/);
   // Care once a day.
   await tap(kn('pflege'));await p.waitForFunction(()=>tier().bindung>10);const b1=await p.evaluate(()=>tier().bindung);A.ok(b1>=15&&b1<=18);A.equal(await kn('pflege').count(),0);

   // In the fight it stands beside him, obeys signs without costing the turn, and bites through the real turn.
   const kampf=(o={})=>p.evaluate(o=>{S.combat=null;S.comp=null;H().hp=maxHp();startCombat([{name:'Räuber',tier:'normal'},{name:'Späher',tier:'normal',veil:o.veil}]);const c=S.combat;for(const e of c.en){e.hp=e.max=400;e.atk=-99;e.ac=5}localStorage.setItem('vc_btspeed','sofort');U.view='story';U.cmenu='tak';render();const a=tierUnit(c);return a&&{x:Math.max(Math.abs(a.x-c.g.h[0]),Math.abs(a.y-c.g.h[1])),hp:a.hp,ac:a.ac,atk:a.atk,mv:a.movement,rk:AC(M())}},o);
   let a=await kampf();A.ok(a);A.equal(a.x,1);A.equal(a.hp,12);await p.waitForFunction(()=>{const e=document.querySelector('[data-ally]');return e&&/begleiter\/wolf/.test(e.innerHTML)});await p.waitForTimeout(250);await shot('kampf');
   const r0=await p.evaluate(()=>S.combat.round);await tap(kn('zeichen'));await p.waitForTimeout(200);await shot('zeichen');await passt();await tap(kn('befehl:hold'));A.deepEqual(await p.evaluate(()=>[tier().befehl,S.combat.round]),['hold',r0]);await p.evaluate(()=>tierBefehl('attack'));
   A.ok(await p.evaluate(()=>{const z=Math.random;Math.random=()=>.6;try{const c=S.combat,v=c.en.reduce((s,e)=>s+e.hp,0);c.g.t={};for(let i=0;i<4;i++)combatRun('enemyPhaseStart',c);return c.en.reduce((s,e)=>s+e.hp,0)<v}finally{Math.random=z}}),'the wolf bites');
   // It finds the way round a wall instead of standing in front of it.
   A.deepEqual(await p.evaluate(()=>{const c=S.combat,a=tierUnit(c),e=c.en[0],W=gW(),keep=JSON.stringify([c.g.t,c.g.h,c.g.cp,c.en.map(x=>[x.x,x.y]),a.x,a.y]);c.g.t={};c.g.cp=null;c.g.h=[0,0];c.en[1].x=W-1;c.en[1].y=0;for(let x=0;x<W-1;x++)c.g.t[x+',2']='deckung';e.x=0;e.y=1;a.x=0;a.y=3;const o=[];for(let i=0;i<4;i++){tierSchritt(c,a,e,3);o.push(spellcraftAdj(a,e))}const frei=o.at(-1)&&!o[0];c.g.t[(W-1)+',2']='deckung';a.x=0;a.y=4;tierSchritt(c,a,e,9);const vor=a.y===3;const k=JSON.parse(keep);[c.g.t,c.g.h,c.g.cp]=k;c.en.forEach((x,i)=>[x.x,x.y]=k[3][i]);a.x=k[4];a.y=k[5];return [frei,vor]}),[true,true]);
   // Down is wounded, not dead: gone until the next sleep, or until it is tended.
   A.deepEqual(await p.evaluate(()=>{const c=S.combat,a=tierUnit(c);allyLose(c,a,999,'Treffer');return [!!tierUnit(c),!!S.flags.tierWund,!!S.lanze.tier]}),[false,true,true]);await p.evaluate(()=>{S.combat=null;render()});A.equal(await kampf(),null,'it rests');await p.evaluate(()=>{S.combat=null;H().mats.kraeuter=0;U.view='story';render()});A.equal(await kn('wunde').count(),0);await p.evaluate(()=>{H().mats.kraeuter=1;render()});await tap(kn('wunde'));await p.waitForFunction(()=>!S.flags.tierWund);A.equal(await p.evaluate(()=>H().mats.kraeuter),0);A.equal(await p.evaluate(()=>DAILYF.includes('tierWund')),true);
   // A won fight brings both closer, once a day; a duel is the hero's alone.
   A.deepEqual(await p.evaluate(()=>{const e=dm;dm=()=>{};try{const o=[];for(let i=0;i<2;i++){startCombat([{name:'Räuber',tier:'normal'}]);gEnsure();for(const x of S.combat.en)x.hp=0;const v=tier().bindung;victory();closeModal();o.push(tier().bindung-v)}return o}finally{dm=e;S.pending=null}}),[2,0]);
   A.equal(await p.evaluate(()=>{startCombat([{name:'Kamerad',tier:'normal'}]);S.combat.duel={kind:'uebung',name:'Kamerad'};gEnsure();const r=!!tierUnit(S.combat);S.combat=null;return r}),false);

   // Saved and loaded, shown on the hero's page, and it may go its own way.
   await p.evaluate(async()=>{S.lanze.tier.bindung=80;save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await p.locator('[data-a="continue"]').first().tap();await p.waitForFunction(()=>U.screen==='game'&&!!TIE&&!!tier());A.equal((await kampf()).atk-a.atk,2,'the howl');await p.evaluate(()=>{S.combat=null;closeModal();U.view='hero';U.htab='welt';render()});await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('.tier-karte').scrollIntoView({block:'center'}));await p.waitForTimeout(200);await shot('karte');await passt();A.match(await p.locator('.tier-karte').innerText(),/Bindung 80\/100/);
   await tap(p.locator('.tier-karte summary'));await tap(kn('abschied'));A.equal(await p.evaluate(()=>!!tier()),true,'asks once more');await p.evaluate(()=>document.querySelector('.tier-karte details').open=true);await tap(kn('abschied'));await p.waitForFunction(()=>!tier());A.equal(await p.evaluate(()=>[tierFrei(),(S.day+=7,tierFrei())].join()),'false,true');

   // The bear guards, the falcon sees; nobody reaches the falcon.
   const mit=(art,bindung)=>p.evaluate(([art,bindung])=>{S.lanze.tier={art,name:'Probe',bindung};delete S.flags.tierWund;U.mc=null},[art,bindung]);
   await mit('baer',10);const ohne=await p.evaluate(()=>{S.flags.tierWund=1;U.mc=null;const r=AC(M());delete S.flags.tierWund;U.mc=null;return r});a=await kampf();A.equal(a.hp,30);const nah=()=>p.evaluate(()=>{const c=S.combat,a=tierUnit(c),v=[a.x,a.y];U.mc=null;const n=AC(M());a.x=99;U.mc=null;const f=AC(M());[a.x,a.y]=v;return n-f});A.equal(await nah(),1);await mit('baer',80);await kampf();A.equal(await nah(),2);
   await mit('falke',10);a=await kampf({veil:{type:'illusion',level:2}});A.deepEqual(await p.evaluate(()=>{const c=S.combat,a=tierUnit(c);return [ALLY_KINDS.tier.targetable(c,a),(()=>{c.round=1;for(const e of c.en)e.cond={};c.target=c.en[0].id;tierHandelt(c,a);return !!c.en[0].cond.marked})(),(()=>{c.round=2;c.en[0].cond={};tierHandelt(c,a);return !!c.en[0].cond.marked})(),c.en.filter(e=>e.veil).every(e=>e.scInsight?.veil)]}),[false,true,false,true]);await shot('falke');
   A.deepEqual(await p.evaluate(()=>{S.combat=null;const w=()=>{U.mc=null;return M().checks.Wahrnehmung||0};const o=[];for(const b of [10,30,80]){S.lanze.tier.bindung=b;o.push(w())}return o.map(x=>x-o[0])}),[0,1,2]);

   // Nobody else: the monster hunter, the paladin, the thief.
   for(const [o,g] of [['knappe',[4,1]],['knappe',[0,0]],['gosse',[0,0]]]){await neu(o,'Eid',g);A.equal(await p.evaluate(()=>{if(S.lanze||H().origin==='knappe'){LZ().wildnis={gefaehrte:{1:1,2:1,3:1}};LZ().tier={art:'wolf',name:'Fremd'}}startCombat([{name:'Räuber',tier:'normal'}]);gEnsure();const r=!tierUnit(S.combat)&&!tierOffer().length&&!tierCard()&&!tierPrompt();S.combat=null;return r}),true)}
   A.deepEqual(errors,[]);console.log('PASS Tierbegleiter',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
