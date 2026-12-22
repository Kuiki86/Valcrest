'use strict';
// Exact release staging, not a mock DOM or injected Discovery provider.
// Only character, location and present mentor are seeded fixtures. All modals,
// learning record, solver, shared save, Discovery and research host are native.
const A=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',entry='[data-a="lz"][data-v="disciplinae:open"]';
(async()=>{
 const {createPracticalExamEngine}=await import('../integration/squire/practical-exams.mjs');
 const engine=createPracticalExamEngine();
 for(const [browserType,profile,viewport] of [
  [chromium,{}, {width:1280,height:900}],
  [webkit,devices['iPad Pro 11'],{width:834,height:1194}],
  [webkit,devices['iPad Pro 11'],{width:1194,height:834}]
 ]){
  const browser=await browserType.launch({headless:true});
  try{
   const ctx=await browser.newContext({...profile,viewport,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[],failed=[];
   p.on('pageerror',e=>errors.push(String(e)));
   p.on('response',r=>{if(r.status()>=400&&/spellcraft-workshop-runtime|\/integration\/(squire|spellcraft|arcane-research|discovery)\//.test(r.url()))failed.push(r.status()+' '+r.url());});
   await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
   // Select the real save slot through the title screen before seeding the hero.
   // newGame() alone bypasses the create action which assigns U.slot; Squire
   // can use the implicit slot-1 fallback, but native research requires 1–3.
   const create=p.locator('[data-a="create"][data-n="1"]');
   if(profile.hasTouch)await create.tap({timeout:15000});else await create.click({timeout:15000});
   A.equal(await p.evaluate(()=>U.slot),1,'native title-screen slot selection');
   await p.evaluate(async()=>{
    dm=()=>{};tutOpen=()=>{};
    newGame({name:'Squire Shared Runtime',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
    closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();save();await flush();
   });
   await p.waitForFunction(()=>!saving&&!dirty);
   const press=loc=>profile.hasTouch?loc.tap({timeout:15000}):loc.click({timeout:15000});
   const act=v=>press(p.locator('#mbox [data-v="disciplinae:'+v+'"]'));
   const stamp=()=>p.evaluate(()=>JSON.stringify({run:S.persist.run_id,slot:U.slot,rev:S.persist.revision,ledger:S.persist.ledger,knowledge:S.rc11Knowledge,hero:H(),inv:S.inv,day:S.day,min:S.min,discovery:S.discovery,spellcraft:S.spellcraft}));
   await press(p.locator(entry).first());await p.locator('[data-squire-practice="active"]').waitFor();
   await act('lesson:WML-01');for(const id of engine.solve('WML-01',0,1)[0])await act('pick:'+id);
   const before=await p.evaluate(()=>({rev:S.persist.revision,run:S.persist.run_id,slot:U.slot}));
   await act('record');
   A.equal(await p.evaluate(()=>S.persist.revision),before.rev+3); // learning record, Nexus draw, declined
   A.equal(await p.evaluate(()=>rc11Known('mastery','squire:practice:v1:WML-01')),true);
   await press(p.locator('#mbox [data-a="close"]').first());await p.evaluate(async()=>{save();await flush();});
   await p.waitForFunction(()=>!saving&&!dirty);
   // Same actual save/run and native modal host. A test location fixture
   // puts the hero at an existing research mentor, without faking services.
   await p.evaluate(()=>{
    S.loc='arkanum';S.scene={loc:S.loc,ort:'Zauberwerkstatt'};S.present=[SUBJ.elementar[1]];
    S.pending=null;S.talk=null;U.view='spells';render();
   });
   await p.waitForFunction(()=>window.ValcrestDiscoveryHost?.enabled===true);
   const context=await p.evaluate(()=>({valid:persistValid(S),slot:U.slot,run:S.persist?.run_id,discoveryAbsent:S.discovery===undefined,owner:S.discovery?.ownerId,discoveryRun:S.discovery?.runId}));
   A.equal(context.valid,true,'native save validity');A.equal(context.slot,before.slot,'same native slot');
   A.match(context.run,/^[A-Za-z0-9_.-]{1,60}$/);A.equal(context.run,before.run);
   if(!context.discoveryAbsent){A.match(context.owner,/^[A-Za-z0-9_.-]{1,60}$/);A.equal(context.discoveryRun,context.run);}
   const identity=await p.evaluate(async()=>{
    const runtime=await import(new URL('data/spellcraft-workshop-runtime.mjs',document.baseURI).href);
    const screen=await window.ValcrestDiscoveryHost.readScreen();
    return {research:typeof runtime.createNativeResearchWorkshop,discovery:typeof runtime.createNativeDiscoveryHost,
     source:runtime.researchSourceCommit,run:screen.runId,rev:screen.saveRevision,slot:U.slot,mode:window.ValcrestDiscoveryHost.researchMode};
   });
   A.equal(identity.research,'function');A.equal(identity.discovery,'function');
   A.match(identity.source,/^[a-f0-9]{40}$/);A.equal(identity.run,before.run);A.equal(identity.slot,before.slot);A.equal(identity.rev,before.rev+1);A.equal(identity.mode,'native');
   const readOnly=await stamp();
   await press(p.locator('[data-a="discoveryOpen"]').first());
   const discovery=p.locator('#vc-discovery-panel');
   await discovery.getByRole('button',{name:'Schließen',exact:true}).waitFor();
   await press(discovery.getByRole('button',{name:'Schließen',exact:true}));
   await p.locator('#modal.on').waitFor({state:'hidden'});
   A.equal(await stamp(),readOnly,'Discovery read must preserve Squire evidence and save');
   // Decision 95: the mentor sends the hero to the Nexus first. A real draw without
   // result (only the random number is fixed) opens the free study of the day.
   await p.evaluate(()=>{const o=crypto.getRandomValues.bind(crypto);window.__rng=()=>{crypto.getRandomValues=o};crypto.getRandomValues=a=>{if(a instanceof Uint32Array&&a.length===1){a[0]=95;return a}return o(a)}});
   await press(p.locator('[data-a="spellcraftResearchOpen"]').first());const nexus=p.locator('#vc-native-nexus');
   await press(nexus.getByRole('button',{name:'Nexus befragen',exact:true}));await press(nexus.getByRole('button',{name:'Heute nichts',exact:true}));await p.evaluate(()=>window.__rng());
   await press(nexus.getByRole('button',{name:'Schließen',exact:true}));await p.locator('#modal.on').waitFor({state:'hidden'});await p.waitForFunction(()=>!saving&&!dirty);
   const evaluated=await stamp();
   await press(p.locator('[data-a="spellcraftResearchOpen"]').first());
   const workshop=p.locator('#vc-native-research-workshop');
   await workshop.getByText('Verfügbare Forschungsaufträge',{exact:true}).waitFor();
   await press(workshop.getByRole('button',{name:'Schließen',exact:true}));
   await p.locator('#modal.on').waitFor({state:'hidden'});
   A.equal(await stamp(),evaluated,'Research selection must not spend time/resources or replace Squire evidence');
   // The original pinned laboratory is present in the published site.
   const lab=await p.request.get(new globalThis.URL('integration/arcane-research/core/index.html',URL).href);
   A.equal(lab.ok(),true);A.match(await lab.text(),/<script\b/);
   await p.evaluate(()=>{S.loc='kronhuegel';S.scene=null;S.present=[];U.view='story';render();});
   const returned=await stamp();
   await press(p.locator(entry).first());await p.locator('[data-squire-practice="active"]').waitFor();
   await act('lesson:WML-01');A.equal(await p.locator('[data-v="disciplinae:record"]').isDisabled(),true);
   await act('list');await act('section:wild');await act('oculus:open');
   // Solving a round and the rewards are covered by squire-oculus-browser.cjs.
   await p.locator('[data-ocu="practice1"]').click();await p.locator('[data-ocu-state="active"]').waitFor();
   await p.waitForFunction(()=>{const i=document.querySelector('.ocu-pic img');return i&&i.complete&&i.naturalWidth===1600});
   await p.locator('[data-ocu="cancel"]').click();await p.locator('[data-ocu-state="menu"]').waitFor();
   await press(p.locator('#mbox [data-a="close"]').first());
   A.equal(await stamp(),returned,'Oculus must preserve existing research/discovery and learning record');
   await p.evaluate(async()=>{save();await flush();});await p.waitForFunction(()=>!saving&&!dirty);
   await p.reload({waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
   await press(p.locator('[data-a="continue"][data-n="'+before.slot+'"]').first());
   await p.waitForFunction(()=>U.screen==='game');
   A.equal(await p.evaluate(()=>S.persist.run_id),before.run);
   A.equal(await p.evaluate(()=>rc11Known('mastery','squire:practice:v1:WML-01')),true);
   A.equal(await p.evaluate(()=>S.persist.revision),before.rev+3); // learning record, Nexus draw, declined
   A.deepEqual(errors,[]);A.deepEqual(failed,[]);
   console.log('PASS published shared runtime: Squire receipt, native Discovery, research selection, Oculus and same-slot reload',browserType.name(),viewport);
   await ctx.close();
  }finally{await browser.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
