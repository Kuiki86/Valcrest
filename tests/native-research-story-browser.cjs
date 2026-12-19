'use strict';
// Test the actual Pages staged runtime. Only the starting scene and mentor
// are seeded in a regular non-admin save, not an assignment, solver or host.
const A=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const root='http://127.0.0.1:8765/';
const entry='details.offers [data-a="spellcraftResearchOpen"]';
const card='[data-research-task="ARC-001"][data-research-mode="study"]';
async function ready(page,url){await page.goto(url);await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);}
async function seed(page){
 await page.locator('[data-a="create"][data-n="1"]').click();
 await page.evaluate(async()=>{
  dm=()=>{};tutOpen=()=>{};
  // The canonical decision-57 fixture uses a non-novice character, so the
  // mandatory novice house selection cannot interrupt the workshop scene.
  newGame({name:'Werkstatt-Schueler',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});
  closeModal();S.loc='arkanum';S.scene={loc:S.loc,ort:'Zauberwerkstatt'};S.present=[SUBJ.bann[1]];
  S.min=720;S.pending=null;S.talk=null;U.view='story';H().mana=maxMana();
  // A genuinely arrived character has a completed narrative scene. Without
  // it dmRecoverOnLoad correctly starts a new introduction asynchronously.
  S.log=[{who:'dm',text:'Magister Corvin Hale erwartet dich in der Zauberwerkstatt.'}];
  render();save();await flush();
 });
 await page.waitForFunction(()=>!dirty&&!saving);
}
async function resume(page){await page.locator('[data-a="continue"][data-n="1"]').first().click();await page.waitForFunction(()=>U.screen==='game'&&!U.busy&&!U.play);}
const state=page=>page.evaluate(()=>({run:S.persist.run_id,rev:S.persist.revision,minutes:S.day*1440+S.min,mana:H().mana,mats:structuredClone(H().mats),heroXP:H().xp,level:H().level,cores:structuredClone(H().cores),coreXp:structuredClone(H().coreXp??{}),personal:structuredClone(S.spellcraft?.personal??{}),spells:structuredClone(S.spells),discovery:S.discovery??null,award:S.spellcraft?.workshop?.research?.awards?.['ARC-001']??null,attempts:Object.values(S.spellcraft?.workshop?.attempts??{}).filter(x=>x.taskId==='ARC-001').map(x=>({id:x.attemptId,status:x.status,seed:x.seed,help:x.helpLevel}))}));
async function ensureNexusToday(page){
 // The first real teacher visit must refer to the Nexus. Complete a genuine
 // 10% draw with no optional project so the old free-study tests still prove
 // the original actual lessons, costs, and persistence without fake awards.
 const needs=await page.evaluate(()=>typeof spellcraftNexusHere==='function'&&spellcraftNexusHere()&&S.spellcraft?.nexus?.lastDrawDay!==S.day&&S.spellcraft?.nexus?.closedDay!==S.day&&!Object.values(S.spellcraft?.workshop?.attempts??{}).some(x=>x.status==='open'));
 if(!needs)return;
 await page.locator(entry).click();const nexus=page.locator('#vc-native-nexus');await nexus.waitFor();
 await page.evaluate(()=>{const original=crypto.getRandomValues.bind(crypto);window.__restoreStudyRng=()=>{crypto.getRandomValues=original;delete window.__restoreStudyRng};crypto.getRandomValues=a=>{if(a instanceof Uint32Array&&a.length===1){a[0]=95;return a}return original(a)}});
 try{await nexus.getByRole('button',{name:'Nexus befragen',exact:true}).click();await nexus.getByRole('button',{name:'Heute nichts',exact:true}).click();}finally{await page.evaluate(()=>window.__restoreStudyRng?.())}
 await nexus.getByRole('button',{name:'Schließen',exact:true}).click();await page.waitForFunction(()=>!dirty&&!saving);
 A.equal(await page.evaluate(()=>S.spellcraft.nexus.order.reason),'declined');
}
async function open(page){
 await page.waitForFunction(()=>!$('#modal').classList.contains('on')&&!U.busy&&!U.play&&spellcraftResearchEntryAvailable());
 await ensureNexusToday(page);
 await page.locator(entry).click();
 const panel=page.locator('#vc-native-research-workshop');
 try{await panel.waitFor({state:'visible',timeout:30000})}catch(e){console.error('Workshop open diagnostic',await page.evaluate(()=>({gate:spellcraftResearchEntryAvailable(),paused:spellcraftReviewPaused(),formBlocked:typeof spellcraftFormBlocks==='function'&&spellcraftFormBlocks('spellcraftResearchOpen'),view:U.view,opening:spellcraftResearchOpening,modal:$('#modal').classList.contains('on'),dialog:$('#mbox').innerText.slice(0,500),toast:$('#toast').innerText,flags:S.flags,present:S.present})));throw e}
 return panel;
}

// P1b: exercise free level-one lessons in every discipline and continue
// Electrica through its third scalar reference trial. Each workshop scene
// with its approved existing mentor is a test fixture, NOT evidence of a
// full navigation/DM playthrough. No fabricated progress or host receipts.
const referenceTrials=require('../integration/spellcraft/Valcrest_Research_1.5/electrica/trials.js');
async function nativeProgress(page,taskId){
 return page.evaluate(id=>({run:S.persist.run_id,rev:S.persist.revision,
  minutes:S.day*1440+S.min,mana:H().mana,mats:structuredClone(H().mats),
  heroXP:H().xp,level:H().level,cores:structuredClone(H().cores),coreXp:structuredClone(H().coreXp??{}),
  personal:structuredClone(S.spellcraft?.personal??{}),spells:structuredClone(S.spells),
  discovery:S.discovery??null,award:S.spellcraft?.workshop?.research?.awards?.[id]??null,
  attempts:Object.values(S.spellcraft?.workshop?.attempts??{}).filter(x=>x.taskId===id).map(x=>structuredClone(x))}),taskId);
}
async function verifyDisciplineEntrances(page){
 // Complete the level-one free-study paths; ALC-004 is a paid practical
 // checkpoint and is intentionally deferred to a separate reservation test.
 const range=(mentor,prefix,start,end)=>Array.from({length:end-start+1},(_,i)=>[mentor,prefix+'-'+String(start+i).padStart(3,'0')]);
 const sequence=[...range('bann','ARC',2,4),...range('bann','MEC',1,9),
  ...range('bann','MAT',1,3),...range('bann','ALC',1,3),...range('bann','THE',1,2),
  ...range('elementar','ELE',1,6),...range('geist','OPT',1,3),...range('natur','VIT',1,3)];
 A.equal(sequence.length,32);
 const expected=new Set(['ARC-001']);let lastMentor=null;
 const allAwards=()=>page.evaluate(()=>structuredClone(S.spellcraft?.workshop?.research?.awards??{}));
 for(const [mentor,id] of sequence){
  if(mentor!==lastMentor){
   // Test fixture: the author-approved lead/deputy is already present in
   // the actual native workshop. Do not write study/award/attempt fields.
   await page.evaluate(async key=>{closeModal();S.scene={loc:S.loc,ort:'Zauberwerkstatt'};S.present=[SUBJ[key][1]];render();save();await flush()},mentor);
   await page.waitForFunction(()=>!saving&&!dirty);lastMentor=mentor;
  }
  const selector='[data-research-task="'+id+'"][data-research-mode="study"]';
  const nextId=id.slice(0,4)+String(Number(id.slice(4))+1).padStart(3,'0');
  const panel=await open(page),row=panel.locator(selector);
  await row.waitFor({state:'visible',timeout:30000});
  A.equal(await panel.locator('[data-research-task="'+nextId+'"][data-research-mode="study"]').count(),0,'cannot skip '+id);
  const quote=await row.textContent(),minutes=Number(quote.match(/(\d+) Minuten Spielzeit/)[1]),base=Number(quote.match(/Basis-Forschungs-XP beim ersten Erfolg: (\d+)/)[1]);
  A.match(quote,/Freies Studium/);A.match(quote,/0 Mana/);A.match(quote,/keine Materialien/);
  const before=await nativeProgress(page,id);A.equal(before.award,null);A.equal(before.attempts.length,0);
  await row.getByRole('button',{name:'Aufgabe öffnen',exact:true}).click();
  await page.waitForFunction(id=>Object.values(S.spellcraft?.workshop?.attempts??{}).some(x=>x.taskId===id&&x.status==='open')&&!saving&&!dirty,id);
  const launched=await nativeProgress(page,id);A.equal(launched.rev,before.rev+1);A.equal(launched.minutes,before.minutes+minutes);
  A.equal(launched.mana,before.mana);A.deepEqual(launched.mats,before.mats);
  const attempt=launched.attempts[0];
  if(attempt.trial==='arcane-structured-v1'){
   let frame=page.frameLocator('#vc-native-research-workshop iframe');
   await frame.locator('#mode').filter({hasText:'gebundener Versuch'}).waitFor({timeout:30000});
   let lab=page.frames().find(f=>f.url().includes('/integration/arcane-research/core/index.html'));
   A.ok(lab);await lab.waitForFunction(id=>typeof p!=='undefined'&&p.taskId===id,id);
   A.equal(await lab.evaluate(()=>p.seed),attempt.seed);
   if(id==='MEC-009'){
    A.equal(attempt.structured.modelRevision,'mec009-dynamics-001');
    A.equal(await frame.locator('[data-dynamics]').count(),4);A.equal(await frame.locator('[data-station]').count(),4);
    // Initial controls are legal but wrong for every generated dataset.
    A.equal(await lab.evaluate(()=>M.check(p,a).ok),false);
    await frame.locator('#submit').click();
    await frame.locator('#notice').filter({hasText:'Noch nicht richtig.'}).waitFor({timeout:30000});
    await page.waitForFunction(()=>!saving&&!dirty);
    const rejected=await nativeProgress(page,id);A.equal(rejected.award,null);A.equal(rejected.attempts[0].status,'open');
    await page.reload();await resume(page);A.deepEqual(await nativeProgress(page,id),rejected);
    const reopened=await open(page);await reopened.locator(selector).getByRole('button',{name:'Versuch fortsetzen',exact:true}).click();
    frame=page.frameLocator('#vc-native-research-workshop iframe');await frame.locator('#mode').filter({hasText:'gebundener Versuch'}).waitFor({timeout:30000});
    lab=page.frames().find(f=>f.url().includes('/integration/arcane-research/core/index.html'));A.ok(lab);
    A.equal(await lab.evaluate(()=>p.seed),attempt.seed);A.equal(await lab.evaluate(()=>p.revision),attempt.structured.modelRevision);
    A.deepEqual(await nativeProgress(page,id),rejected);
   }
   const answer=await lab.evaluate(controls=>{const solution=M.solve(p)[0];return controls.flatMap(c=>c.kind==='sequence'?solution[c.key]:[solution[c.key]]).map(String)},attempt.structured.controls);
   A.equal(await frame.locator('#controls select').count(),answer.length,id+' original controls');
   for(let i=0;i<answer.length;i++)await frame.locator('#controls select').nth(i).selectOption(answer[i]);
   await frame.locator('#submit').click();
   await frame.locator('#notice').filter({hasText:'Forschungsprüfung bestätigt.'}).waitFor({timeout:30000});
   await frame.getByRole('button',{name:'Versuch schließen',exact:true}).click();
  }else{
   const expectedTrial={'MEC-001':'weigh','OPT-001':'mirror','ELE-006':'nodeRead'}[id];
   A.ok(expectedTrial);A.equal(attempt.trial,expectedTrial);
   const frame=page.frameLocator('#vc-native-research-workshop iframe');
   await frame.locator('body[data-hosted-scalar="'+expectedTrial+'"]').waitFor({timeout:30000});
   const visual=frame.locator('#visual svg').first();await visual.waitFor({state:'visible'});
   const field=frame.locator('#controls select');A.equal(await field.count(),1);
   const max=expectedTrial==='weigh'?4:expectedTrial==='mirror'?5:100;
   const good=expectedTrial==='nodeRead'?referenceTrials.nodeRead(attempt.stage).other:
    Array.from({length:max},(_,i)=>i+1).find(n=>referenceTrials[expectedTrial](attempt.stage,n).win);
   A.ok(Number.isInteger(good)&&good>=1&&good<=max);
   const wrong=good===1?2:1;
   await field.selectOption(String(wrong));const beforeVisual=await visual.innerHTML();
   await field.selectOption(String(good));A.notEqual(await visual.innerHTML(),beforeVisual,'original graphic reacts to control');
   await field.selectOption(String(wrong));await frame.locator('#submit').click();
   await frame.locator('#notice').filter({hasText:'Noch nicht richtig.'}).waitFor({timeout:30000});
   await page.waitForFunction(()=>!saving&&!dirty);
   const rejected=await nativeProgress(page,id);A.equal(rejected.award,null);A.equal(rejected.attempts[0].status,'open');
   A.equal(rejected.minutes,launched.minutes);A.deepEqual(rejected.mats,before.mats);
   await field.selectOption(String(good));await frame.locator('#submit').click();
   await frame.locator('#notice').filter({hasText:'Forschungsprüfung bestätigt.'}).waitFor({timeout:30000});
   await frame.getByRole('button',{name:'Versuch schließen',exact:true}).click();
  }
  await page.waitForFunction(()=>!saving&&!dirty);
  const done=await nativeProgress(page,id);
  A.equal(done.attempts[0].status,'completed');A.equal(done.award.baseXP,base);A.equal(done.award.helpLevel,0);A.equal(done.award.xpHundredths,base*120);
  A.equal(done.minutes,launched.minutes);A.equal(done.heroXP,before.heroXP);A.equal(done.level,before.level);
  A.deepEqual(done.cores,before.cores);A.deepEqual(done.coreXp,before.coreXp);A.deepEqual(done.personal,before.personal);A.deepEqual(done.spells,before.spells);
  A.equal(done.discovery,null);A.deepEqual(done.mats,before.mats);A.equal(done.mana,before.mana);
  await panel.getByRole('button',{name:'Schließen',exact:true}).waitFor({timeout:30000});
  A.equal(await panel.locator(selector).count(),0,'completed lesson cannot repeat: '+id);
  if(id!=='ELE-006')await panel.locator('[data-research-task="'+nextId+'"][data-research-mode="study"]').waitFor({timeout:30000});
  await panel.getByRole('button',{name:'Schließen',exact:true}).click();
  expected.add(id);
  A.deepEqual(Object.keys(await allAwards()).sort(),[...expected].sort(),'one canonical award per solved task');
  console.log('PASS native discipline '+id+' / '+attempt.trial+' / '+done.award.xpHundredths/100+' research XP');
 }
 const awards=await allAwards();A.equal(Object.keys(awards).length,33);
 await page.reload();await resume(page);
 A.deepEqual(await allAwards(),awards,'all 33 real completions survive reload');
 console.log('PASS all eight native discipline entrances + all three scalar trials, 33 completed tasks, no synthetic grants');
}

// P1c: actual first paid lesson; inventory fixture only, no research grants.
// Decision 54, ALC-004: one herb, zero mana, 100% loss on failure.
async function verifyPaidAlchemy(page){
 const id='ALC-004',selector='[data-research-task="ALC-004"][data-research-mode="study"]';
 await page.evaluate(async()=>{closeModal();S.scene={loc:S.loc,ort:'Zauberwerkstatt'};S.present=[SUBJ.bann[1]];
  H().mats.kraeuter=Math.max(H().mats.kraeuter??0,2);render();save();await flush()});
 await page.waitForFunction(()=>!saving&&!dirty);
 const before=await nativeProgress(page,id);A.equal(before.award,null);A.equal(before.attempts.length,0);
 const frame=page.frameLocator('#vc-native-research-workshop iframe');
 async function launch(panel){
  const row=panel.locator(selector);await row.waitFor({timeout:30000});
  const quote=await row.textContent();A.match(quote,/0 Mana/);A.match(quote,/1 × /);A.match(quote,/Verlust bei Fehlschlag: 100 %/);
  const minutes=Number(quote.match(/(\d+) Minuten Spielzeit/)[1]),base=Number(quote.match(/Basis-Forschungs-XP beim ersten Erfolg: (\d+)/)[1]);
  const prior=await nativeProgress(page,id);
  await row.getByRole('button',{name:'Aufgabe öffnen',exact:true}).click();
  await frame.locator('#mode').filter({hasText:'gebundener Versuch'}).waitFor({timeout:30000});
  await page.waitForFunction(()=>!saving&&!dirty);
  const started=await nativeProgress(page,id),a=started.attempts.find(t=>t.status==='open');
  A.ok(a);A.equal(started.minutes,prior.minutes+minutes);A.equal(started.mana,prior.mana);
  A.equal(started.mats.kraeuter,prior.mats.kraeuter-1);
  A.equal(a.resourceReservation.status,'reserved');A.deepEqual(a.resourceReservation.recipe,{mana:0,materials:{kraeuter:1}});
  return {a,started,base,minutes};
 }
 async function answer(a,correct){
  const lab=page.frames().find(f=>f.url().includes('/integration/arcane-research/core/index.html'));A.ok(lab);
  await lab.waitForFunction(id=>typeof p!=='undefined'&&p.taskId===id,id);
  A.equal(await lab.evaluate(()=>p.seed),a.seed);
  const values=await lab.evaluate(({controls,correct})=>{
   const good=M.solve(p)[0];let chosen=good;
   if(!correct){chosen=null;for(const c of controls)for(const v of c.values){const candidate={...good,[c.key]:v},r=M.check(p,candidate);if(!chosen&&r.valid!==false&&!r.ok)chosen=candidate;}}
   return chosen&&controls.map(c=>String(chosen[c.key]));
  },{controls:a.structured.controls,correct});
  A.ok(values);A.equal(await frame.locator('#controls select').count(),values.length);
  for(let i=0;i<values.length;i++)await frame.locator('#controls select').nth(i).selectOption(values[i]);
  await frame.locator('#submit').click();
  await frame.locator('#notice').filter({hasText:correct?'Forschungsprüfung bestätigt.':'Prüfung nicht bestanden.'}).waitFor({timeout:30000});
  await page.waitForFunction(()=>!saving&&!dirty);
 }
 let panel=await open(page);const first=await launch(panel);
 await page.reload();await resume(page);A.deepEqual(await nativeProgress(page,id),first.started);
 panel=await open(page);await panel.locator(selector).getByRole('button',{name:'Versuch fortsetzen',exact:true}).click();
 await frame.locator('#mode').filter({hasText:'gebundener Versuch'}).waitFor({timeout:30000});
 A.deepEqual(await nativeProgress(page,id),first.started,'paid resume does not reserve twice');
 await answer(first.a,false);
 const failed=await nativeProgress(page,id),closed=failed.attempts.find(a=>a.attemptId===first.a.attemptId);
 A.equal(failed.award,null);A.equal(failed.minutes,first.started.minutes);A.deepEqual(failed.mats,first.started.mats);
 A.equal(closed.resourceReservation.status,'settled');A.equal(closed.resourceReservation.settlement.outcome,'failure');
 A.deepEqual(closed.resourceReservation.settlement.consumed,{mana:0,materials:{kraeuter:1}});
 A.equal(failed.attempts.filter(a=>a.status==='open').length,0);
 await frame.getByRole('button',{name:'Versuch schließen',exact:true}).click();
 const second=await launch(panel);A.notEqual(second.a.attemptId,first.a.attemptId);
 await answer(second.a,true);
 const done=await nativeProgress(page,id),completed=done.attempts.find(a=>a.attemptId===second.a.attemptId);
 A.equal(completed.status,'completed');A.equal(completed.resourceReservation.settlement.outcome,'success');
 A.equal(done.award.xpHundredths,second.base*120);A.equal(done.mats.kraeuter,before.mats.kraeuter-2);
 A.equal(done.minutes,before.minutes+first.minutes+second.minutes);
 for(const k of ['heroXP','level','cores','coreXp','personal','spells','discovery','mana'])A.deepEqual(done[k],before[k],k);
 await frame.getByRole('button',{name:'Versuch schließen',exact:true}).click();
 await panel.locator('[data-research-task="ALC-005"][data-research-mode="study"]').waitFor({timeout:30000});
 A.equal(await panel.locator(selector).count(),0);
 await page.reload();await resume(page);A.deepEqual(await nativeProgress(page,id),done);
 console.log('PASS paid ALC-004: actual UI, reservation, reload, failure, fresh attempt, success, next lesson');
}

(async()=>{
 for(const [engine,profile,viewport] of [[chromium,{}, {width:1280,height:900}],[webkit,devices['iPad Pro 11'],{width:834,height:1194}],[webkit,devices['iPad Pro 11'],{width:1194,height:834}]]){
  const b=await engine.launch({headless:true});
  try{
   const ctx=await b.newContext({...profile,viewport,serviceWorkers:'block'});
   await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const page=await ctx.newPage(),errors=[],failed=[];
   page.on('pageerror',e=>errors.push(String(e)));
   page.on('response',r=>{if(r.status()>=400&&/\/(?:integration\/|data\/spellcraft-workshop-runtime)/.test(r.url()))failed.push(r.status()+' '+r.url())});
   page.on('console',m=>{if(/Forschungswerkstatt:/.test(m.text()))console.error(m.text())});
   await ready(page,root+'legacy/index.html');await seed(page);
   await ready(page,root+'index.html');await resume(page);
   await page.waitForFunction(()=>S.loc==='arkanum'&&S.scene?.ort==='Zauberwerkstatt');
   await ensureNexusToday(page);
   const before=await state(page);
   A.equal(before.discovery,null);A.equal(before.award,null);A.equal(before.attempts.length,0);
   A.equal(await page.locator(entry).count(),1);
   const panel=await open(page),row=panel.locator(card);
   try{await row.waitFor({timeout:30000})}catch(e){console.error('Actual workshop state:',await page.evaluate(()=>({html:document.querySelector('#vc-native-research-workshop')?.innerText??null,dialog:document.querySelector('#mbox')?.innerText?.slice(0,500),busy:U.busy,play:U.play,view:U.view,scene:S.scene,present:S.present,gate:spellcraftResearchEntryAvailable()})));throw e}
   const quote=await row.textContent();
   A.match(quote,/Freies Studium/);A.match(quote,/0 Mana/);A.match(quote,/keine Materialien/);
   const minutes=Number(quote.match(/(\d+) Minuten Spielzeit/)[1]);
   const base=Number(quote.match(/Basis-Forschungs-XP beim ersten Erfolg: (\d+)/)[1]);
   A.deepEqual(await state(page),before,'opening is neutral');
   await row.getByRole('button',{name:'Aufgabe öffnen',exact:true}).click();
   let frame=page.frameLocator('#vc-native-research-workshop iframe');
   await frame.locator('#mode').filter({hasText:'gebundener Versuch'}).waitFor({timeout:30000});
   await page.waitForFunction(()=>!saving&&!dirty);
   // Hosted UI must not expose preview copy, and core controls stay reachable.
   A.equal(await frame.locator('.vc-hosted-workbench').count(),1);
   A.equal(await frame.getByText('Lokale Vorschau W18.6',{exact:false}).first().isVisible(),false);
   A.ok(await frame.locator('.vc-workbench-title').isVisible());
   A.ok(await frame.locator('#goal').isVisible());
   A.ok(await frame.locator('#controls select').first().isVisible());
   A.ok(await frame.locator('#visual svg.chart').first().isVisible());
   A.equal(await frame.locator('.vc-advanced-experiment').count(),1);
   A.equal(await frame.locator('.vc-advanced-experiment').getAttribute('open'),null);
   A.ok(await frame.locator('#submit').isVisible());
   const launched=await state(page);
   A.equal(launched.rev,before.rev+1);A.equal(launched.minutes,before.minutes+minutes);
   A.equal(launched.mana,before.mana);A.deepEqual(launched.mats,before.mats);
   A.equal(launched.attempts.length,1);A.equal(launched.attempts[0].status,'open');
   await frame.locator('.vc-workbench-help summary').click();
   await frame.getByRole('button',{name:'I · Denkanstoß',exact:true}).click();
   await frame.locator('#hints').filter({hasText:'Magister'}).waitFor({timeout:30000});
   await page.waitForFunction(()=>!saving&&!dirty);
   const helped=await state(page);A.equal(helped.attempts[0].help,1);
   // Native save/reload must retain seed, costs and help.
   await page.reload();await resume(page);
   A.deepEqual(await state(page),helped);
   const resumed=await open(page);
   await resumed.locator(card).getByRole('button',{name:'Versuch fortsetzen',exact:true}).click();
   frame=page.frameLocator('#vc-native-research-workshop iframe');
   await frame.locator('#mode').filter({hasText:'gebundener Versuch'}).waitFor({timeout:30000});
   A.deepEqual(await state(page),helped,'resume is neutral');
   const lab=page.frames().find(f=>f.url().includes('/integration/arcane-research/core/index.html'));
   A.ok(lab);await lab.waitForFunction(()=>typeof p!=='undefined'&&p.taskId==='ARC-001');
   A.equal(await lab.evaluate(()=>p.seed),launched.attempts[0].seed);
   // Original solver provides test input only. Actual UI and native host
   // independently validate and persist the attempt.
   const keys=await page.evaluate(()=>Object.values(S.spellcraft.workshop.attempts).find(x=>x.taskId==='ARC-001').structured.controls.map(c=>c.key));
   const inputs=await lab.evaluate(keys=>{
    const good=ArcanaModel.solve(p)[0];let wrong=null;
    for(const k of keys)for(const v of (k==='frequency'?p.frequencies:p.wavelengths)){
     const a={...good,[k]:v},r=ArcanaModel.check(p,a);if(r.valid&&!r.ok&&!wrong)wrong=a;
    }
    return {good:keys.map(k=>String(good[k])),wrong:wrong&&keys.map(k=>String(wrong[k]))};
   },keys);
   A.ok(inputs.wrong,'valid but incorrect answer exists');
   for(let i=0;i<inputs.wrong.length;i++)await frame.locator('#controls select').nth(i).selectOption(inputs.wrong[i]);
   await frame.locator('#submit').click();
   await frame.locator('#notice').filter({hasText:'Noch nicht richtig.'}).waitFor({timeout:30000});
   await page.waitForFunction(()=>!saving&&!dirty);
   const rejected=await state(page);
   A.equal(rejected.award,null);A.equal(rejected.attempts[0].status,'open');
   A.equal(rejected.minutes,launched.minutes);A.deepEqual(rejected.cores,before.cores);
   A.deepEqual(rejected.personal,before.personal);A.deepEqual(rejected.mats,before.mats);
   for(let i=0;i<inputs.good.length;i++)await frame.locator('#controls select').nth(i).selectOption(inputs.good[i]);
   await frame.locator('#submit').click();
   await frame.locator('#notice').filter({hasText:'Forschungsprüfung bestätigt.'}).waitFor({timeout:30000});
   await page.waitForFunction(()=>!saving&&!dirty);
   const done=await state(page);
   A.equal(done.attempts[0].status,'completed');A.equal(done.award.baseXP,base);A.equal(done.award.helpLevel,1);A.equal(done.award.xpHundredths,base*110);
   A.equal(done.minutes,launched.minutes);A.equal(done.heroXP,before.heroXP);A.equal(done.level,before.level);
   A.deepEqual(done.cores,before.cores,'free study must not bypass core unlocks');A.deepEqual(done.coreXp,before.coreXp,'research is not application mastery');A.deepEqual(done.personal,before.personal,'no personal spell entitlement from free study');A.deepEqual(done.spells,before.spells,'no automatic spell grant');
   A.equal(done.discovery,null,'free study is not a Discovery record');A.equal(done.rev,rejected.rev+1);
   await frame.getByRole('button',{name:'Versuch schließen',exact:true}).click();
   await resumed.locator('[data-research-mode="study"]').first().waitFor();
   A.equal(await resumed.locator(card).count(),0,'completed lesson cannot repeat');
   await resumed.locator('[data-research-task="ARC-002"][data-research-mode="study"]').waitFor();
   await page.reload();await resume(page);
   A.deepEqual(await state(page),done,'persisted actual completed research');
   const next=await open(page);
   await next.locator('[data-research-mode="study"]').first().waitFor();
   A.equal(await next.locator(card).count(),0);
   await page.evaluate(()=>{closeModal();S.present=[];render()});
   A.equal(await page.locator(entry).count(),0,'no mentor, no free-study access');
   await verifyDisciplineEntrances(page);
   await verifyPaidAlchemy(page);
   A.deepEqual(errors,[]);A.deepEqual(failed,[]);
   console.log('PASS published native story free study: '+engine.name()+' '+viewport.width+'x'+viewport.height+'; time '+minutes+' minutes, research XP '+done.award.xpHundredths/100+'; resume, help, completed and saved');
   await ctx.close();
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
