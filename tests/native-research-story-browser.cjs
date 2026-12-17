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
async function open(page){
 await page.waitForFunction(()=>!$('#modal').classList.contains('on')&&!U.busy&&!U.play&&spellcraftResearchEntryAvailable());
 await page.locator(entry).click();
 const panel=page.locator('#vc-native-research-workshop');
 try{await panel.waitFor({state:'visible',timeout:30000})}catch(e){console.error('Workshop open diagnostic',await page.evaluate(()=>({gate:spellcraftResearchEntryAvailable(),paused:spellcraftReviewPaused(),formBlocked:typeof spellcraftFormBlocks==='function'&&spellcraftFormBlocks('spellcraftResearchOpen'),view:U.view,opening:spellcraftResearchOpening,modal:$('#modal').classList.contains('on'),dialog:$('#mbox').innerText.slice(0,500),toast:$('#toast').innerText,flags:S.flags,present:S.present})));throw e}
 return panel;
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
   const launched=await state(page);
   A.equal(launched.rev,before.rev+1);A.equal(launched.minutes,before.minutes+minutes);
   A.equal(launched.mana,before.mana);A.deepEqual(launched.mats,before.mats);
   A.equal(launched.attempts.length,1);A.equal(launched.attempts[0].status,'open');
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
   A.deepEqual(errors,[]);A.deepEqual(failed,[]);
   console.log('PASS published native story free study: '+engine.name()+' '+viewport.width+'x'+viewport.height+'; time '+minutes+' minutes, research XP '+done.award.xpHundredths/100+'; resume, help, completed and saved');
   await ctx.close();
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
