'use strict';
// The way of light in the real game (decision 153): the night, the oath, four steps, the exorcism, death and reincarnation.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-lichtweg/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['chromium',{viewport:{width:320,height:640},hasTouch:true,isMobile:true},'schmal'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194},deviceScaleFactor:1},'ipad']].filter(p=>engines.includes(p[0]));
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);await p.evaluate(()=>{tutOpen=()=>{};recapOpen=()=>{}})},shot=async n=>{await p.evaluate(()=>$('#toast')?.replaceChildren());await p.waitForTimeout(250);return p.screenshot({path:out+label+'-'+n+'.png'})};
   const neu=(weg=[0,0],pend={},origin='knappe')=>p.evaluate(async([weg,pend,origin])=>{tutOpen=()=>{};const echt=window.__dm??=dm;dm=()=>{};newGame({name:'Kira',gender:'w',origin,st:{STR:14,GES:12,KON:14,INT:10,WEI:12,CHA:12},skills:[],mature:false,look:1});closeModal();S.prolog={phase:'main'};S.loc='gildenring';S.pending=null;S.talk=null;S.opts=[];S.scene={ort:'Markt',anwesend:[]};U.view='story';H().level=8;H().path=weg[0];H().sub=weg[1];H().pend=pend;H().hp=maxHp();dm=echt;await tugendEnsure();await lichtLaden();
     // Only the model is replaced; prompt, validation, transaction and rendering are the real ones.
     dmSample=async a=>{window.__prompt=buildPrompt(a);const j=window.__j.shift();if(!j)throw new Error('offline');return {j:{narration:'Es geschieht.',options:[],...j}}};window.__j=[];render();save();await flush()},[weg,pend,origin]);
   const lz=(v,um='')=>p.locator(um+'[data-a="lz"][data-v="'+v+'"]'),box='#mbox ',tap=async l=>{await l.scrollIntoViewIfNeeded();await l.tap()},st=()=>p.evaluate(()=>({...lichtStand(),wirkt:lichtStufe(),pct:heiligPct(),sub:H().sub}));
   const passt=async()=>{A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&$('#mbox').scrollWidth<=$('#mbox').clientWidth+1),'fits');for(const h of await p.locator('#mbox .opt:visible, #mbox .row button:visible').evaluateAll(l=>l.map(e=>e.getBoundingClientRect().height)))A.ok(h>=40,'button '+h)};
   const nacht=async(eid,wahl=[0,0,0])=>{for(const i of wahl)await tap(lz('licht:nacht:'+i,box));await tap(lz('licht:eid:'+eid,box));await tap(lz('licht:schwoeren:'+eid,box))};
   const tugend=n=>p.evaluate(n=>{S.lanze.tugend=TUG.setze(S.lanze.tugend,Object.fromEntries(Object.keys(TUG.TUGENDEN).map(k=>[k,n])));U.view='story';S.opts=[];render()},n);
   // One sought scene: the offer is tapped, the DM offers the deed, the player takes it.
   const gang=async(tat,extra={})=>{await p.evaluate(([tat,extra])=>{closeModal();S.day++;U.view='story';S.opts=[];render();window.__j=[{options:[{text:'Ich tue es.',tat}],...extra}]},[tat,extra]);await tap(lz('licht:gang').first());await p.waitForFunction(()=>!U.busy&&S.opts.length===1);await p.evaluate(()=>{window.__j=[{licht:4,stufe:4}]});await tap(p.locator('[data-a="opt"]').first());await p.waitForFunction(()=>!U.busy&&!S.opts.length)};

   // Level 5: the button opens the night. Leaving changes nothing; the oath is the player's own.
   await boot();await neu([0,null],{sub:1});await p.evaluate(()=>{U.view='hero';U.htab=null;render()});const cha=await p.evaluate(()=>JSON.stringify(H().st));
   await tap(p.locator('[data-a="sub"][data-i="0"]'));await p.locator('.licht-nacht').waitFor();await shot('nacht');await passt();await tap(lz('licht:nacht:spaeter',box));A.deepEqual(await p.evaluate(()=>[H().sub,H().pend.sub]),[null,1]);
   await tap(p.locator('[data-a="sub"][data-i="0"]'));for(const i of [0,0,2])await tap(lz('licht:nacht:'+i,box));await shot('eide');await passt();A.equal(await p.locator('.licht-eide .rat').count(),1);await tap(lz('licht:eid:gnade',box));await tap(lz('licht:nacht:zurueck',box));A.equal((await st()).sub,null,'looking is not swearing');
   await tap(lz('licht:eid:schutz',box));await shot('eid');await passt();await tap(lz('licht:schwoeren:schutz',box));let s=await st();A.deepEqual([s.eid,s.stufe,s.sub,s.wirkt],['schutz',1,0,1]);A.notEqual(await p.evaluate(()=>JSON.stringify(H().st)),cha);A.equal(await p.evaluate(()=>H().pend.sub),0);
   A.match(await p.evaluate(()=>buildPrompt({kind:'free',text:'x',say:'x'})),/WEG DES LICHTS: Der Held hat den Eid des Schutzes/);
   // The other subclass and the other origins never see it.
   await neu([0,null],{sub:1});await p.evaluate(()=>{U.view='hero';render()});await tap(p.locator('[data-a="sub"][data-i="1"]'));A.deepEqual(await p.evaluate(()=>[H().sub,$('#modal').classList.contains('on'),lichtOffers().length,lichtPrompt(),lichtKampfButtons({})]),[1,false,0,'','']);

   // An old save: a paladin without an oath keeps everything and is offered the night.
   await neu();A.deepEqual(await p.evaluate(()=>[lichtStufe(),lichtPct(),lichtStand().eid]),[0,0,null]);await tap(lz('licht:zeigen').first());await tap(lz('licht:nacht:los',box));await nacht('gerechtigkeit');s=await st();A.deepEqual([s.eid,s.stufe],['gerechtigkeit',1]);await p.evaluate(()=>closeModal());

   // Second step: only ripe virtues, only the sought scene, only a great deed of the own oath; then the weapon.
   A.equal(await lz('licht:gang').count(),0);await tugend(60);await p.evaluate(async()=>{window.__j=[{}];await dm({kind:'option',text:'x',say:'x',tat:'vertreten'})});A.equal((await st()).getan,false,'not sought');await p.evaluate(()=>{S.day++});await gang('verschont');A.equal((await st()).getan,false,'another oath');await gang('vertreten');A.equal((await st()).getan,true);
   await p.evaluate(()=>{const it=makeItem('langschwert');S.inv.items.push(it);autoPlace(it);window.__w=it.uid;U.mc=null;render()});await tap(lz('licht:steigen').first());await tap(p.locator(box+'[data-v="licht:waffe:'+await p.evaluate(()=>__w)+'"]'));await p.locator('.licht-2').first().waitFor();await shot('waffe');s=await st();A.deepEqual([s.stufe,s.waffe===await p.evaluate(()=>__w)],[2,true]);A.deepEqual(await p.evaluate(()=>{const i=S.inv.items.find(i=>i.uid===__w);return[lichtWaffe(i),lichtWaffe({uid:'x'}),lichtPct()]}),[4,0,5]);
   await p.evaluate(()=>{closeModal();U.view='inv';render()});A.ok(await p.locator('.cell.geweiht,.ruck-teil.geweiht').count()>0,'the weapon shines in the bag');

   // Third step: the exorcism, six steps, two of them games of the church.
   await tugend(70);await gang('nachgefragt',{szene:{ort:'Weberhaus',anwesend:[{wer:'Hanne',rolle:'Weberin'}]}});s=await st();A.equal(s.ritus.stage,1);await tap(lz('licht:zeigen').first());await p.evaluate(()=>lichtAct('licht:rit:weihwasser'));A.equal((await st()).ritus.stage,1,'no holy water');
   await p.evaluate(()=>{const it=makeItem('weihwasser');S.inv.items.push(it);autoPlace(it);modal(lichtModal())});await shot('ritus');await passt();await tap(lz('licht:rit:weihwasser',box));A.deepEqual(await p.evaluate(()=>[lichtStand().ritus.stage,S.inv.items.filter(i=>i.def==='weihwasser').length]),[2,0]);await gang('geschuetzt');A.equal((await st()).ritus.stage,3);
   await p.evaluate(()=>{window.__trialTest={};window.__churchTest={};modal(lichtModal())});await tap(lz('licht:rit:name',box));await p.locator('[data-gpr="exam-exorzismus2"]').waitFor();A.equal(await p.locator('[data-gpr^="exam-"]').count(),1);A.equal((await st()).ritus.stage,3,'opening is not winning');await p.evaluate(()=>lichtSpiel('siegel'));await p.locator('[data-kir="exam-siegel2"]').waitFor();A.equal(await p.locator('[data-kir^="exam-"]').count(),1);
   // The games have their own tests; here their results are handed in through the same door the views use.
   for(const [art,falsch,richtig] of [['name',{status:'passed',game:'exorzismus',stage:1},{status:'passed',game:'exorzismus',stage:2}],['siegel',{status:'failed',game:'siegel',stage:2},{status:'passed',game:'siegel',stage:2}]]){const vor=(await st()).ritus.stage;await p.evaluate(([a,r])=>lichtSpielPasst(a,r),[art,falsch]);A.equal((await st()).ritus.stage,vor);await p.evaluate(([a,r])=>lichtSpielPasst(a,r),[art,richtig]);A.equal((await st()).ritus.stage,vor+1)}
   A.match(await p.evaluate(()=>buildPrompt({kind:'free',text:'x',say:'x'})),/WEG DES LICHTS/);await p.evaluate(async()=>{save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await p.locator('[data-a="continue"]').first().tap();await p.waitForFunction(()=>U.screen==='game');await p.evaluate(async()=>{await tugendEnsure();await lichtLaden();dmSample=async a=>{window.__prompt=buildPrompt(a);const j=window.__j.shift();return {j:{narration:'Es geschieht.',options:[],...j}}};render()});A.equal((await st()).ritus.stage,5,'after loading');
   await gang('versorgt');A.match(await p.evaluate(()=>S.lanze.lichtRit.wer),/Hanne/);A.equal((await st()).getan,true);await tap(lz('licht:steigen').first());A.equal((await st()).stufe,3);A.match(await p.locator('#mbox').innerText(),/Hanne grüßt dich/);

   // Fourth step: a sacrifice. Then death is not the end, once a day.
   await tugend(80);await gang('geopfert');await tap(lz('licht:steigen').first());await shot('reinkarnation');await passt();s=await st();A.deepEqual([s.stufe,s.pct],[4,30]);await p.evaluate(()=>closeModal());
   const kampf=()=>p.evaluate(()=>{H().hp=maxHp();H().mana=maxMana();startCombat([{name:'Ghul',tier:'normal',element:'schatten'},{name:'Räuber',tier:'normal',element:'phys'}]);const c=S.combat;for(const e of c.en){e.max=e.hp=400;e.sur=0}c.en[0].x=c.g.h[0]+1;c.en[0].y=c.g.h[1];c.target=0;U.view='story';U.mc=null;render()});
   await kampf();const tod=await p.evaluate(()=>{const c=C(),v=c.en.map(e=>e.hp);H().hc.poisoned=3;H().hp=5;hurtHero(9999,'phys',c.en[0]);U.mc=null;return{hp:H().hp,halb:Math.ceil(maxHp()*.5),gift:H().hc.poisoned||0,licht:c.en.map((e,i)=>v[i]-e.hp),blind:c.en[0].cond.blinded||0,g:c.wegGestalt?.route,wdmg:M().wdmg,flag:S.flags.reinkarnation}});A.deepEqual([tod.hp,tod.gift,tod.g,tod.flag],[tod.halb,0,'licht',1]);A.ok(tod.licht[0]>0&&tod.blind>0);
   await p.evaluate(()=>render());await shot('gestalt');A.equal(await p.locator('.weg-gestalt.g-licht').count(),1);A.ok(await p.evaluate(()=>{const v=C();H().hp=5;hurtHero(9999,'phys',v.en[0]);return H().hp<=0}),'only once a day');await p.evaluate(()=>{H().hp=maxHp();const c=C();for(let i=0;i<4;i++)combatRun('roundStart',c)});A.equal(await p.evaluate(()=>!!C().wegGestalt),false);A.ok(await p.evaluate(()=>DAILYF.includes('reinkarnation')));
   await p.evaluate(()=>{S.combat=null;render()});

   // The three oaths in a fight: aura, power once per fight, the consecrated weapon.
   for(const eid of ['schutz','gerechtigkeit','gnade']){await p.evaluate(eid=>{S.lanze.licht={...S.lanze.licht,eid,stufe:3};U.mc=null},eid);await kampf();
    const r=await p.evaluate(eid=>{const c=C(),h=H();h.hp=10;h.hc.poisoned=3;const vor=c.en[0].hp,x=c.en[0].x,mana=h.mana;const kn=lichtKampfButtons(c);lichtKraft(eid,3);const nach={kn:/licht:kraft/.test(kn)&&/licht:aura/.test(kn),schaden:vor-c.en[0].hp,schild:c.shield||0,hp:h.hp,gift:h.hc.poisoned||0,x:c.en[0].x-x,zwei:lichtKraft(eid,3)};wegAuraCast(eid,3);nach.aura=c.scAura.effectId;nach.mana=mana-h.mana;nach.malus=spellcraftAuraOn('schild');const hp0=h.hp;spellcraftAuraTick(c);nach.heil=h.hp-hp0;nach.name=spellcraftAuraName(c.scAura);return nach},eid);
    A.equal(r.kn,true);A.equal(r.zwei,false);A.equal(r.aura,'weg:'+eid);A.equal(r.mana,4);if(eid==='schutz'){A.equal(r.schild,25);A.equal(r.malus,3);A.equal(r.x,1)}if(eid==='gerechtigkeit')A.ok(r.schaden>0);if(eid==='gnade'){A.ok(r.hp>10&&r.gift===0&&r.heil>=3)}
    if(eid==='gnade'){await p.evaluate(()=>{U.cmenu='zau';render()});await shot('kampf')}await p.evaluate(()=>{S.combat=null;render()})}

   // While the oath breaks everything rests; who lays it down begins again and is reborn with his scars.
   await p.evaluate(()=>{S.lanze.licht={...S.lanze.licht,eid:'schutz',stufe:4};S.lanze.krise=EID.setze(S.lanze.krise,3,S.day);U.mc=null;render()});A.deepEqual(await p.evaluate(()=>[lichtStufe(),heiligPct(),lichtOffers().length,lichtPrompt(),lichtStand().stufe]),[0,-15,0,'',4]);
   await p.evaluate(()=>{S.lanze.krise=EID.setze(S.lanze.krise,4,S.day);wegAct('tugend:w:fallen')});A.deepEqual(await p.evaluate(()=>[eidPhase(),lichtStand(),S.lanze.licht.eid??null]),[5,null,null]);
   await p.evaluate(()=>{closeModal();S.lanze.weg={...S.lanze.weg,route:'penitent',station:3};wegAct('tugend:w:schwur')});A.deepEqual(await p.evaluate(()=>[eidPhase(),lichtOffers().length]),[4,0]);await p.evaluate(()=>{closeModal();S.lanze.krise=EID.setze(S.lanze.krise,0,S.day);U.view='story';render()});
   await tap(lz('licht:zeigen').first());await tap(lz('licht:nacht:los',box));await nacht('gnade');s=await st();A.deepEqual([s.eid,s.stufe,s.wieder],['gnade',1,true]);await shot('narbe');A.equal(await p.locator('#mbox .naht').count(),2);
   await p.evaluate(()=>{closeModal();S.lanze.licht.stufe=4;delete S.flags.reinkarnation;U.mc=null});await kampf();A.deepEqual(await p.evaluate(()=>{H().hp=1;hurtHero(9999,'phys',C().en[0]);return[C().wegGestalt.route,H().hp===Math.ceil(maxHp()*.35)]}),['narbe',true]);await p.evaluate(()=>{S.combat=null;U.view='hero';U.htab='welt';render()});await p.locator('.tg-card').scrollIntoViewIfNeeded();await shot('karte');
   A.deepEqual(errors,[]);console.log('PASS Weg des Lichts',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
