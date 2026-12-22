'use strict';
// Exercise a real ordinary save through the actual staged Pages runtime.
// Only character resources, learned core, and workshop scene are fixtures;
// no Discovery records, research award, attempt or host is injected.
const A=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const root='http://127.0.0.1:8765/';
const entry='[data-a="discoveryOpen"]';
const trial=require('../integration/spellcraft/Valcrest_Research_1.5/electrica/trials.js');
const idle=p=>p.waitForFunction(()=>!saving&&!dirty&&!U.busy&&!U.play);
async function open(p){
 await p.locator(entry).waitFor({timeout:30000});await p.locator(entry).click();
 const panel=p.locator('#vc-discovery-panel');
 await panel.getByText('Meine Entdeckungen',{exact:true}).waitFor();return panel;
}
async function resume(p){
 await p.reload();await p.locator('[data-a="continue"][data-n="1"]').first().click();
 await p.waitForFunction(()=>U.screen==='game'&&!U.busy&&!U.play);
 await p.evaluate(()=>{U.view='spells';render()});
 await idle(p);
}
(async()=>{
 for(const [engine,profile,viewport] of [[chromium,{hasTouch:true,isMobile:true},{width:393,height:873}],[webkit,devices['iPad Pro 11'],{width:834,height:1194}],[webkit,devices['iPad Pro 11'],{width:1194,height:834}]]){
  const browser=await engine.launch({headless:true});
  try{
   const ctx=await browser.newContext({...profile,viewport,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];
   p.on('pageerror',e=>{if(!String(e).includes('vc_update=')||!String(e).includes('access control checks'))errors.push(e.message)});
   await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   await p.goto(root+'index.html');await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
   await p.locator('[data-a="create"][data-n="1"]').click();
   await p.evaluate(async()=>{
    dm=()=>{};tutOpen=()=>{};
    newGame({name:'Inventorum-Schueler',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});
    closeModal();S.loc='arkanum';S.scene={loc:S.loc,ort:'Zauberwerkstatt'};S.present=[SUBJ.bann[1]];S.min=720;
    S.pending=null;S.talk=null;U.view='spells';H().level=8;H().mana=maxMana();
    H().mats.tinte=20;H().mats.staub=20;H().mats.teile=20;
    S.spellcraft={revision:0,progress:{coreMastery:{'002':1}}};
    S.log=[{who:'dm',text:'Magister Corvin Hale erwartet dich in der Zauberwerkstatt.'}];
    render();save();await flush();
   });
   await idle(p);A.equal(await p.evaluate(()=>S.discovery??null),null);
   const heroXP=await p.evaluate(()=>H().xp);
   let panel=await open(p);
   await panel.getByText('Neue Entdeckung',{exact:true}).click();
   await panel.getByLabel('Name',{exact:true}).fill('Runensiegel');
   await panel.getByLabel('Wirkungsidee',{exact:true}).fill('Eine Rune, die einen Durchgang versiegelt.');
   // Exact accessible name must remain independent of the school options.
   const primary=panel.getByRole('combobox',{name:'Hauptschule',exact:true});
   await primary.selectOption({label:'Runenmagie'});
   const schoolId=await primary.inputValue();A.ok(schoolId);
   await panel.getByRole('button',{name:'Entwurf anlegen'}).click();
   await panel.getByRole('heading',{name:'Runensiegel',exact:true}).waitFor();
   A.equal(await p.evaluate(()=>S.discovery.records[0].draft.primarySchoolId),schoolId);
   for(let i=0;i<10;i++){
    const answer=panel.getByRole('button',{name:'Antwort bestätigen',exact:true});
    if(!await answer.count())break;
    const rev=await p.evaluate(()=>S.persist.revision);
    await answer.first().click();
    await p.waitForFunction(n=>S.persist.revision>n,rev);
    await panel.getByRole('button',{name:'Aktualisieren',exact:true}).waitFor();
    await p.waitForFunction(()=>!document.querySelector('#vc-discovery-panel button[disabled]'));
   }
   await panel.getByRole('button',{name:'Einordnen',exact:true}).click();
   await p.waitForFunction(()=>S.discovery.records[0].stage==='classified');
   await panel.getByRole('button',{name:'Forschung beginnen',exact:true}).click();
   await p.waitForFunction(()=>S.discovery.records[0].stage==='researching');
   A.equal(await panel.getByRole('button',{name:'Forschungsabschlüsse prüfen',exact:true}).count(),0);
   const id=await p.evaluate(()=>S.discovery.records[0].id);
   await panel.getByRole('button',{name:'Forschungswerkstatt öffnen',exact:true}).click();
   const workshop=p.locator('#vc-native-research-workshop'),frame=workshop.frameLocator('iframe');
   await workshop.locator('[data-research-mode="assignment"][data-research-task="ARC-011"]').waitFor({timeout:30000});
   let completed=0;
   for(let i=0;i<6;i++){
    const row=workshop.locator('[data-research-mode="assignment"]').first();
    if(!await row.count())break;
    const task=await row.getAttribute('data-research-task');
    await row.getByRole('button',{name:'Aufgabe öffnen',exact:true}).click();
    await frame.locator('#mode').filter({hasText:'gebundener Versuch'}).waitFor({timeout:30000});
    const attempt=await p.evaluate(({id,task})=>Object.values(S.spellcraft.workshop.attempts).find(t=>t.discoveryId===id&&t.taskId===task&&t.status==='open'),{id,task});
    A.ok(attempt,'actual assigned attempt '+task);
    const lab=p.frames().find(f=>f.url().includes('/integration/arcane-research/core/index.html'));A.ok(lab);
    let values;
    if(attempt.trial==='arcane-structured-v1'){
     await lab.waitForFunction(id=>typeof p!=='undefined'&&p.taskId===id,task);
     A.equal(await lab.evaluate(()=>p.seed),attempt.seed);
     values=await lab.evaluate(controls=>{const solution=M.solve(p)[0];return controls.flatMap(c=>c.kind==='sequence'?solution[c.key]:[solution[c.key]]).map(String)},attempt.structured.controls);
    }else{
     const max=attempt.trial==='weigh'?4:attempt.trial==='mirror'?5:100;
     const good=attempt.trial==='nodeRead'?trial.nodeRead(attempt.stage).other:Array.from({length:max},(_,j)=>j+1).find(n=>trial[attempt.trial](attempt.stage,n).win);
     A.ok(good);values=[String(good)];
    }
    A.equal(await frame.locator('#controls select').count(),values.length);
    for(let j=0;j<values.length;j++)await frame.locator('#controls select').nth(j).selectOption(values[j]);
    await frame.locator('#submit').click();
    await frame.locator('#notice').filter({hasText:'Forschungsprüfung bestätigt.'}).waitFor({timeout:30000});
    await frame.getByRole('button',{name:'Versuch schließen',exact:true}).click();
    await workshop.getByText('Verfügbare Forschungsaufträge',{exact:true}).waitFor();
    A.equal(await p.evaluate(a=>S.spellcraft.workshop.attempts[a].status,attempt.attemptId),'completed');
    completed++;
   }
   A.ok(completed>0);A.equal(await workshop.locator('[data-research-mode="assignment"]').count(),0);
   await workshop.getByRole('button',{name:'Schließen',exact:true}).click();await idle(p);
   panel=await open(p);await panel.getByRole('button',{name:/Runensiegel ·/}).click();
   await panel.getByRole('button',{name:'Forschungsabschlüsse prüfen',exact:true}).click();
   await p.waitForFunction(()=>S.discovery.records[0].stage==='balancing');
   A.equal(await p.evaluate(()=>H().xp),heroXP);
   await panel.getByRole('button',{name:'Schließen',exact:true}).click();await idle(p);
   await resume(p);A.equal(await p.evaluate(()=>S.discovery.records[0].stage),'balancing');
   panel=await open(p);await panel.getByRole('button',{name:/Runensiegel ·/}).click();
   await panel.getByText('Entdeckung überarbeiten',{exact:true}).click();
   await panel.getByLabel('Neue Wirkungsidee',{exact:true}).fill('Eine neue Funktion des Runensiegels.');
   A.equal(await panel.getByRole('combobox',{name:'Neue Hauptschule',exact:true}).inputValue(),schoolId);
   await panel.getByRole('button',{name:'Überarbeitung verbindlich speichern',exact:true}).click();
   await p.waitForFunction(()=>S.discovery.records[0].stage==='candidate');
   A.equal(await p.evaluate(()=>S.discovery.records[0].draft.intent),'Eine neue Funktion des Runensiegels.');
   A.equal(await p.evaluate(()=>S.discovery.records[0].researchAssignment??null),null);
   await panel.getByRole('button',{name:'Schließen',exact:true}).click();await idle(p);
   await resume(p);A.equal(await p.evaluate(()=>S.discovery.records[0].id),id);A.equal(await p.evaluate(()=>S.discovery.records[0].stage),'candidate');
   A.deepEqual(errors,[]);
   console.log('PASS published Discovery: created, classified, '+completed+' real assigned laboratory checks, completed, revised and persisted '+engine.name()+' '+viewport.width+'x'+viewport.height);
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
