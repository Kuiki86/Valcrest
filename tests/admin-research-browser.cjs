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
 for(const [engine,profile,viewport] of [[chromium,{}, {width:1280,height:900}],[webkit,devices['iPad Pro 11'],{width:834,height:1194}],[webkit,devices['iPad Pro 11'],{width:1194,height:834}],[chromium,devices['Pixel 7'],{width:393,height:873}]]){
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
   A.equal(await picker.locator('#vc-admin-task option').count(),135);
   const auditPhone=viewport.width<480;
   const tasks=auditPhone?await picker.locator('#vc-admin-task option').evaluateAll(os=>os.map(o=>o.value).filter(v=>/^[A-Z]{3}-\d{3}$/.test(v))):['ARC-001','ARC-002','MEC-001','ELE-006','OPT-001','ALC-007','THE-012','MAT-014','VIT-016'];
   for(const task of tasks){
    await picker.locator('#vc-admin-task').selectOption(task);
    await picker.locator('body[data-admin-lab-task="'+task+'"]').waitFor();
    if(task==='ARC-002'){
     const canvas=picker.locator('[data-potency-draw]');
     await canvas.scrollIntoViewIfNeeded();
     const box=await canvas.boundingBox();
     A.ok(box&&box.width>100);
     const trace=async cycles=>{
      const point=i=>[box.x+1+(box.width-2)*i/72,box.y+box.height*(.5-.3*Math.sin(2*Math.PI*cycles*i/72))];
      await q.mouse.move(...point(0));await q.mouse.down();
      for(let i=1;i<=72;i++)await q.mouse.move(...point(i));
      await q.mouse.up();
     };
     await trace(2);
     A.equal(await picker.locator('[data-potency-amplitude]').isDisabled(),true);
     await picker.locator('#submit').click();
     A.match(await picker.locator('#notice').textContent(),/Stimme zuerst/);
     // A new draw after scroll uses the updated on-screen geometry.
     await canvas.scrollIntoViewIfNeeded();
     Object.assign(box,await canvas.boundingBox());
     await trace(3);
     A.match(await picker.locator('[data-potency-result]').textContent(),/Resonanz stimmt/);
     await picker.locator('[data-potency-plus]').click();
     A.equal(await picker.locator('[data-potency-amplitude]').inputValue(),'2');
     await picker.locator('#submit').click();
     A.match(await picker.locator('#notice').textContent(),/^Gut gemacht\./);
     A.equal(await picker.locator('#vc-admin-approve').isEnabled(),true);
     await picker.locator('#vc-admin-task').evaluate(el=>({width:el.ownerDocument.documentElement.scrollWidth,inner:el.ownerDocument.defaultView.innerWidth})).then(x=>A.ok(x.width<=x.inner+2));
     console.log('PASS drawn Arkane Potenz '+viewport.width+'×'+viewport.height);
     continue;
    }
    A.ok(await picker.locator('#goal').isVisible());
    A.ok(await picker.locator('#visual').isVisible());
    A.ok(await picker.locator('#controls select').first().isVisible());
    A.ok(await picker.locator('.vc-lab-banner img').isVisible());
    if(auditPhone){
     const lab=q.frames().find(f=>f.url().includes('/integration/arcane-research/core/index.html'));
     // Discover the actual field binding by changing the original select, then
     // select the solver's value through the same UI event. Never write a/p.
     const evidence=await lab.evaluate(async()=>{
      const wanted=M.solve(p)[0];
      const difference=(left,right,path=[])=>{
       if(Object.is(left,right))return null;
       if(left&&right&&typeof left==='object'&&typeof right==='object'){
        for(const k of new Set([...Object.keys(left),...Object.keys(right)])){
         const d=difference(left[k],right[k],[...path,k]);if(d)return d;
        }return null;
       }return path;
      };
      for(let i=0;i<document.querySelectorAll('#controls select').length;i++){
       const select=document.querySelectorAll('#controls select')[i],before=structuredClone(a),other=[...select.options].findIndex((o,j)=>j!==select.selectedIndex&&!o.disabled);
       if(other<0)continue;
       select.selectedIndex=other;select.dispatchEvent(new Event('change',{bubbles:true}));
       const path=difference(before,a);if(!path)throw Error('Control has no effect: '+i);
       const value=path.reduce((x,k)=>x[k],wanted);
       select.value=String(value??'');if(select.selectedIndex<0)throw Error('Solution not in control: '+i);
       select.dispatchEvent(new Event('change',{bubbles:true}));
      }
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      return {ok:M.check(p,a).ok,wide:document.documentElement.scrollWidth>innerWidth+2,touches:[...document.querySelectorAll('#controls select')].every(x=>x.getBoundingClientRect().height>=44)};
     });
     if(evidence.wide)console.error('Overflow '+task,await lab.evaluate(()=>[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>innerWidth+2&&!el.closest('.vc-scene-scroll')&&el.getBoundingClientRect().width>0).slice(0,20).map(el=>[el.tagName,el.id,el.getAttribute('class'),el.getBoundingClientRect().right])));
     A.deepEqual(evidence,{ok:true,wide:false,touches:true},task);
     await picker.locator('#submit').click();
     A.match(await picker.locator('#notice').textContent(),/^Gut gemacht\./,task);
     A.equal(await picker.locator('#vc-admin-approve').isEnabled(),true);
     console.log('PASS phone guided lesson '+task);
    }
   }
   for(let i=0;i<10;i++){
    const id=i===0?'NEXUS':'NEXUS-'+i;
    await picker.locator('#vc-admin-task').selectOption(id);
    A.ok(await picker.locator('#n2-board').isVisible());
    if(auditPhone){
     const lab=q.frames().find(f=>f.url().includes('/integration/arcane-research/core/index.html'));
     const solution=await lab.evaluate(i=>{const tier=Nexus2.minTiers[i],p=Nexus2.generate(i,tier,17);return {tier,initial:p.initial,answer:Nexus2.solve(p).solutions[0]};},i);
     A.equal(await picker.locator('#n2-tier').inputValue(),String(solution.tier));
     for(const key of new Set([...Object.keys(solution.initial),...Object.keys(solution.answer)])){
      const hex=picker.locator('#n2-board g.nexus-editable[data-key="'+key+'"]');
      // Click the actual hexagon, not the group bounds (which include the atlas artwork).
      await hex.locator(':scope > path').first().click();
      A.equal(await hex.getAttribute('aria-pressed'),'true',id+' selected '+key);
      if(solution.answer[key])await picker.locator('#n2-rack [data-aspect="'+solution.answer[key]+'"]').click();
      else await picker.locator('#n2-remove').click();
     }
     await picker.locator('#n2-check').click();
     A.match(await picker.locator('#n2-status').textContent(),/^Das Lehrnetz ist geschlossen/);
     A.equal(await picker.locator('#vc-admin-approve').isEnabled(),true);
    }
   }
   for(const kind of ['optics','circuit']){
    await picker.locator('#vc-admin-task').selectOption('BUILD-'+kind);
    A.ok(await picker.locator('#build-board').isVisible());
    if(auditPhone){
     const lab=q.frames().find(f=>f.url().includes('/integration/arcane-research/core/index.html'));
     const answer=await lab.evaluate(kind=>{const p=ResearchConstruction.generate(kind,17);return ResearchConstruction.solve(p).solutions[0];},kind);
     for(const [key,val] of Object.entries(answer)){
      const part=picker.locator('#build-board [data-build-key="'+key+'"]');
      if(kind==='circuit')await picker.locator('#build-part').selectOption(val);
      await part.click();if(kind==='optics'&&val===1)await part.click();
     }
     await picker.locator('#build-check').click();A.match(await picker.locator('#build-status').textContent(),/^Lehrbauplan erfüllt/);
     A.equal(await picker.locator('#vc-admin-approve').isEnabled(),true);
    }
   }
   if(auditPhone){
    await picker.locator('#vc-admin-approve').click();
    A.match(await picker.locator('#vc-admin-progress').textContent(),/^1\/135 persönlich abgenommen/);
    await picker.locator('#vc-admin-task').selectOption('ARC-001');
    A.equal(await picker.locator('#vc-admin-approve').isDisabled(),true);
    await picker.locator('#vc-admin-task').selectOption('BUILD-circuit');
    A.match(await picker.locator('#vc-admin-progress').textContent(),/Abgenommen$/);
    await picker.getByRole('button',{name:'Abnahme zurücknehmen'}).click();
    A.match(await picker.locator('#vc-admin-progress').textContent(),/^0\/135 persönlich abgenommen/);
   }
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
