'use strict';
const A=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const root='http://127.0.0.1:8765/';
const entry='details.offers [data-a="devLehre"]',panelId='#vc-native-research-workshop';
const disciplines=['ARC','MEC','ELE','OPT','ALC','THE','MAT','VIT'];
async function seed(page,name){
 await page.goto(root+'legacy/index.html');await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
 await page.locator('[data-a="create"][data-n="1"]').click();
 await page.evaluate(async name=>{
  dm=()=>{};tutOpen=()=>{};
  newGame({name,gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});
  closeModal();S.log=[{who:'dm',text:'Du bist in der Gosse angekommen.'}];
  S.scene={loc:S.loc,ort:'Gasse'};S.present=[];render();save();await flush();
 },name);
 await page.waitForFunction(()=>!saving&&!dirty);
 await page.goto(root+'index.html');await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
 await resume(page);
}
async function resume(page){await page.locator('[data-a="continue"][data-n="1"]').first().click();await page.waitForFunction(()=>U.screen==='game'&&!U.busy&&!U.play)}
const snapshot=page=>page.evaluate(()=>({run:S.persist.run_id,rev:S.persist.revision,loc:S.loc,scene:structuredClone(S.scene),
 minutes:S.day*1440+S.min,mana:H().mana,mats:structuredClone(H().mats),xp:H().xp,cores:structuredClone(H().cores),
 personal:structuredClone(S.spellcraft?.personal??{}),awards:structuredClone(S.spellcraft?.workshop?.research?.awards??{}),
 attempts:structuredClone(S.spellcraft?.workshop?.attempts??{}),discovery:S.discovery??null}));
async function open(page,id){
 await page.waitForFunction(()=>devLehreAllowed()&&!$('#modal').classList.contains('on'));
 await page.locator(entry).click();
 const menu=page.locator('[data-dev-lehre-menu]');
 await menu.waitFor();A.deepEqual(await menu.locator('button').evaluateAll(bs=>bs.map(b=>b.dataset.v)),disciplines);
 await menu.locator('[data-v="'+id+'"]').click();
 const panel=page.locator(panelId);
 try{await panel.waitFor({timeout:30000})}catch(e){console.error('Admin test access diagnostic',await page.evaluate(()=>({loc:S.loc,scene:S.scene,present:S.present,gate:spellcraftResearchEntryAvailable(),allowed:devLehreAllowed(),toast:$('#toast').innerText,dialog:$('#mbox').innerText})));throw e}
 await page.waitForFunction(()=>!devLehreOpening&&!saving&&!dirty);
 return panel;
}
(async()=>{
 for(const [engine,profile,viewport] of [[chromium,{}, {width:1280,height:900}],[webkit,devices['iPad Pro 11'],{width:834,height:1194}],[webkit,devices['iPad Pro 11'],{width:1194,height:834}]]){
  const b=await engine.launch({headless:true});
  try{
   const ctx=await b.newContext({...profile,viewport,serviceWorkers:'block'});await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
   await seed(page,'Normaler Held');A.equal(await page.locator(entry).count(),0);
   const regular=await snapshot(page);
   // Direct calls cannot bypass the UI gate.
   await page.evaluate(async()=>{devLehreMenu();devLehreMountPicker();await devLehrePick('ARC');await spellcraftOpenResearchWorkshop('ARC')});
   A.deepEqual(await snapshot(page),regular);A.equal(await page.locator(panelId).count(),0);
   await ctx.close();
   const admin=await b.newContext({...profile,viewport,serviceWorkers:'block'});await admin.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const q=await admin.newPage();q.on('pageerror',e=>errors.push(String(e)));
   await seed(q,'admin_dev');A.equal(await q.locator(entry).count(),1);
   const original=await snapshot(q);
   await q.locator(entry).click();
   const picker=q.frameLocator('#vc-admin-lab-picker iframe');
   await picker.locator('[data-admin-lab-picker]').waitFor({timeout:30000});
   A.equal(await picker.locator('#vc-admin-task option').count(),124);
   for(const task of ['ARC-001','MEC-001','ELE-006','OPT-001','ALC-007','THE-012','MAT-014','VIT-016']){
    await picker.locator('#vc-admin-task').selectOption(task);
    await picker.locator('body[data-admin-lab-task="'+task+'"]').waitFor();
    A.ok(await picker.locator('#goal').isVisible());
    A.ok(await picker.locator('#visual').isVisible());
    A.ok(await picker.locator('#controls select').first().isVisible());
    A.ok(await picker.locator('.vc-lab-banner img').isVisible());
   }
   await picker.locator('#vc-admin-task').selectOption('NEXUS');
   A.ok(await picker.locator('#n2-board').isVisible());
   A.deepEqual(await snapshot(q),original,'admin picker is save-neutral');
   await q.locator('#mbox button[data-a="close"]').last().click();

   for(const id of disciplines){
    const panel=await open(q,id);
    const rows=await panel.locator('[data-research-task]').evaluateAll(rs=>rs.map(r=>r.dataset.researchTask));
    A.ok(rows.includes(id+'-001'),id+' first lesson available');A.ok(rows.every(t=>t.startsWith(id+'-')));
    const after=await snapshot(q);A.equal(after.loc,'arkanum');A.equal(after.scene.ort,'Zauberwerkstatt');
    for(const k of ['run','minutes','mana','mats','xp','cores','personal','awards','attempts','discovery'])A.deepEqual(after[k],original[k],id+' opening preserves '+k);
    await panel.getByRole('button',{name:'Schließen',exact:true}).click();
   }
   const teaching=await open(q,'ARC');
   await teaching.locator('[data-research-task="ARC-001"]').getByRole('button',{name:'Unterricht & Übung',exact:true}).click();
   const lesson=q.frameLocator(panelId+' iframe');
   await lesson.locator('body[data-hosted-lesson="ARC-001"]').waitFor({timeout:30000});
   const art=lesson.locator('.vc-lab-banner img');await art.waitFor({state:'visible'});
   await A.doesNotReject(async()=>{await art.evaluate(img=>img.decode());});
   A.equal(await art.getAttribute('src'),'visuals/lab-art/n2-background-ARC.webp');
   A.ok(await lesson.locator('#intro').isVisible());A.ok(await lesson.locator('#lecture').isVisible());
   A.match(await lesson.locator('#lecture').textContent(),/Corvin Hale/);
   await lesson.locator('#choices button').nth(1).click();A.match(await lesson.locator('#prediction-feedback').textContent(),/Richtig/);
   await lesson.getByRole('button',{name:'Zur Übung',exact:true}).click();
   A.ok(await lesson.locator('#goal').isVisible());A.ok(await lesson.locator('#visual svg.chart').first().isVisible());
   const control=lesson.locator('#controls select').first();await control.selectOption({index:0});
   const firstValue=await control.inputValue();await lesson.locator('.vc-rune-controls button').nth(1).click();A.notEqual(await control.inputValue(),firstValue);
   A.ok(await lesson.locator('.vc-bench-art').isVisible());
   await lesson.getByRole('button',{name:'Übung überprüfen',exact:true}).click();
   const taught=await snapshot(q);for(const k of ['run','minutes','mana','mats','xp','cores','personal','awards','attempts','discovery'])A.deepEqual(taught[k],original[k],'teaching neutral '+k);
   await lesson.getByRole('button',{name:'Zurück zur Werkstatt',exact:true}).click();
   await teaching.getByRole('button',{name:'Schließen',exact:true}).click();
   const panel=await open(q,'ARC');
   await panel.locator('[data-research-task="ARC-001"]').getByRole('button',{name:'Aufgabe öffnen',exact:true}).click();
   const frame=q.frameLocator(panelId+' iframe');
   await frame.locator('#mode').filter({hasText:'gebundener Versuch'}).waitFor({timeout:30000});
   await q.waitForFunction(()=>!dirty&&!saving);
   const started=await snapshot(q),attempt=Object.values(started.attempts).find(t=>t.taskId==='ARC-001');
   A.equal(attempt.status,'open');A.equal(started.minutes,original.minutes+30);A.deepEqual(started.awards,{});
   await q.reload();await resume(q);
   const resumed=await open(q,'ARC');await resumed.locator('[data-research-task="ARC-001"]').getByRole('button',{name:'Versuch fortsetzen',exact:true}).click();
   await frame.locator('#mode').filter({hasText:'gebundener Versuch'}).waitFor({timeout:30000});
   const again=await snapshot(q);A.equal(again.minutes,started.minutes);A.deepEqual(again.attempts,started.attempts);
   const lab=q.frames().find(f=>f.url().includes('/integration/arcane-research/core/index.html'));
   const answer=await lab.evaluate(controls=>{const solution=M.solve(p)[0];return controls.map(c=>String(solution[c.key]))},attempt.structured.controls);
   for(let i=0;i<answer.length;i++)await frame.locator('#controls select').nth(i).selectOption(answer[i]);
   await frame.locator('#submit').click();await frame.locator('#notice').filter({hasText:'Forschungsprüfung bestätigt.'}).waitFor({timeout:30000});
   await q.waitForFunction(()=>!saving&&!dirty);
   const done=await snapshot(q);A.equal(done.awards['ARC-001'].xpHundredths,1200);A.equal(done.xp,original.xp);A.deepEqual(done.cores,original.cores);A.deepEqual(done.personal,original.personal);
   await frame.getByRole('button',{name:'Versuch schließen',exact:true}).click();
   await resumed.locator('[data-research-task="ARC-002"]').waitFor();A.equal(await resumed.locator('[data-research-task="ARC-001"]').count(),0);
   await q.reload();await resume(q);A.deepEqual((await snapshot(q)).awards,done.awards);
   A.deepEqual(errors,[]);
   console.log('PASS admin Lehre: eight real workshop menus, normal hero denied, neutral access, native study resume and award '+engine.name()+' '+viewport.width+'x'+viewport.height);
   await admin.close();
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
