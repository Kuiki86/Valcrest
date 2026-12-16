'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
const entry='[data-a="lz"][data-v="disciplinae:open"]';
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
   const ctx=await browser.newContext({...profile,viewport,serviceWorkers:'block'}),page=await ctx.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   await page.goto(URL);
   await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
   // Fixture only; actual offer rendering, modal, event dispatch, modules, solver and save are unmocked.
   await page.evaluate(()=>{
    dm=()=>{};tutOpen=()=>{};
    newGame({name:'Liber Test',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
    closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();
   });
   const press=loc=>profile.hasTouch?loc.tap({timeout:15000}):loc.click({timeout:15000});
   const choose=v=>press(page.locator('#mbox [data-a="lz"][data-v="disciplinae:'+v+'"]'));
   const state=()=>page.evaluate(()=>JSON.stringify({hero:H(),inv:S.inv,day:S.day,min:S.min,flags:S.flags,lanze:S.lanze,knowledge:S.rc11Knowledge,study:S.study}));
   // Establish the native checkpoint before checking the transaction delta.
   await page.evaluate(async()=>{save();await flush();});
   await page.waitForFunction(()=>!saving&&!dirty);
   const before=await state();
   const record='[data-v="disciplinae:record"]';
   const dispatchRecord=()=>page.evaluate(()=>lzAct('disciplinae:record'));
   const stamp=()=>page.evaluate(()=>JSON.stringify({knowledge:S.rc11Knowledge,persist:S.persist}));
   const unchanged=async action=>{const a=await stamp(),b=await state();await action();assert.equal(await stamp(),a);assert.equal(await state(),b);};
   const solve=async(id,seed)=>{for(const action of engine.solve(id,seed,1)[0])await choose('pick:'+action);};
   const evidence=()=>page.evaluate(()=>({rev:S.persist.revision,markers:(S.rc11Knowledge?.mastery||[]).filter(x=>x.startsWith('squire:practice:v1:')),receipts:S.persist.ledger.filter(x=>x.id.startsWith('squire:practice:v1:'))}));
   const resources=()=>page.evaluate(()=>{const copy=JSON.parse(JSON.stringify(S));for(const k of ['rc11Knowledge','persist','savedAt','log','memory'])delete copy[k];return copy;});
   const initialEvidence=await evidence();
   await press(page.locator(entry).first());
   await page.locator('#mbox [data-squire-practice="active"]').waitFor();
   assert.equal(await page.locator('#mbox [data-v^="disciplinae:lesson:"]').count(),12);
   await choose('lesson:WML-01');
   assert.equal(await page.locator('#mbox '+record).isDisabled(),true);
   await unchanged(dispatchRecord);
   await choose('pick:follow');
   assert.match(await page.locator('#mbox [role="status"]').textContent(),/nicht zulässig/);
   for(const action of engine.solve('WML-01',0,1)[0])await choose('pick:'+action);
   await unchanged(()=>choose('check'));
   assert.deepEqual(await evidence(),initialEvidence);
   assert.match(await page.locator('#mbox [role="status"]').textContent(),/Übung bestanden/);
   await choose('undo');await choose('check');
   assert.match(await page.locator('#mbox [role="status"]').textContent(),/Noch nicht bestanden/);
   await choose('next');await choose('list');
   await choose('section:wild');
   assert.equal(await page.locator('#mbox [data-v^="disciplinae:lesson:"]').count(),10);
   await choose('lesson:WILD-L04');
   assert.match(await page.locator('#mbox').textContent(),/Die Quelle des Lebens/);
   assert.equal(await page.locator('#mbox [data-v="disciplinae:check"]').count(),0);
   await choose('list');await choose('section:church');
   assert.equal(await page.locator('#mbox [data-v^="disciplinae:lesson:"]').count(),16);
   await page.evaluate(()=>lzAct('disciplinae:lesson:CH-theology-3'));
   assert.equal(await page.locator('#mbox [data-v^="disciplinae:lesson:"]').count(),16,'mastery draft must not be selectable');
   await choose('lesson:CH-theology-1');
   assert.match(await page.locator('#mbox').textContent(),/Licht und Glaube/);
   await choose('list');await choose('section:philosophy');
   assert.equal(await page.locator('#mbox [data-v^="disciplinae:lesson:"]').count(),18);
   await choose('lesson:PH-justice-1');
   assert.match(await page.locator('#mbox').textContent(),/Liber Aequitas/);
   assert.equal(await page.locator('#mbox [data-v="disciplinae:check"]').count(),0);
   await choose('list');await choose('section:practice');await choose('lesson:WML-12');
   await press(page.locator('#mbox [data-a="close"]').first());
   assert.equal(await state(),before,'practice must not mutate native progression or resources');
   await page.evaluate(()=>{S.loc='hafen';render();});
   assert.equal(await page.locator(entry).count(),0);
   await page.evaluate(()=>lzAct('disciplinae:open'));
   assert.equal(await page.locator('#modal.on').count(),0);
   await page.evaluate(()=>{S.loc='kronhuegel';render();});
   await press(page.locator(entry).first());
   await page.locator('#mbox [data-squire-practice="active"]').waitFor();
   await press(page.locator('#mbox [data-a="close"]').first());
   // First reload: a legacy-compatible checkpoint with no Squire markers.
   const slot=await page.evaluate(async()=>{save();await flush();return U.slot||1;});
   await page.waitForFunction(()=>!saving&&!dirty);
   await page.reload();
   await press(page.locator('[data-a="continue"][data-n="'+slot+'"]').first());
   await page.waitForFunction(()=>U.screen==='game');
   assert.equal(await page.evaluate(()=>H().origin),'knappe');
   assert.equal(await page.evaluate(()=>S.loc),'kronhuegel');
   assert.equal(await page.evaluate(()=>H().xp),JSON.parse(before).hero.xp);
   await press(page.locator(entry).first());
   await page.locator('#mbox [data-squire-practice="active"]').waitFor();
   assert.equal(await page.locator('#mbox [data-v^="disciplinae:lesson:"]').count(),12);
   assert.deepEqual((await evidence()).markers,[]);
   await choose('lesson:WML-01');await solve('WML-01',0);
   // Test fixture changes one actual host binding at a time; no resolver mocked.
   for(const binding of ['slot','run','revision','owner']){
    await page.evaluate(k=>{
     const q=squirePracticeSession;
     q.testBinding={slot:U.slot,run:S.persist.run_id,revision:S.persist.revision,owner:S};
     if(k==='slot')U.slot=(U.slot||1)===1?2:1;
     if(k==='run')S.persist.run_id+='-different';
     if(k==='revision')S.persist.revision++;
     if(k==='owner')S=JSON.parse(JSON.stringify(S));
    },binding);
    try{await unchanged(dispatchRecord);}finally{
     await page.evaluate(()=>{const q=squirePracticeSession,b=q.testBinding;S=b.owner;U.slot=b.slot;S.persist.run_id=b.run;S.persist.revision=b.revision;delete q.testBinding;});
    }
   }
   const preRecord=await evidence(),beforeResources=await resources();
   await choose('record');
   assert.match(await page.locator('#mbox [role="status"]').textContent(),/im Lernregister vermerkt/);
   const first=await evidence();
   assert.equal(first.rev,preRecord.rev+1);
   assert.deepEqual(first.markers,['squire:practice:v1:WML-01']);
   assert.equal(first.receipts.length,1);
   assert.equal(first.receipts[0].id,first.markers[0]);
   assert.equal(first.receipts[0].rev,first.rev);
   assert.equal(first.receipts[0].r.knowledgeId,first.markers[0]);
   assert.deepEqual(await resources(),beforeResources,'record must not grant gameplay resources');
   assert.equal(await page.locator('#mbox '+record).isDisabled(),true);
   await unchanged(dispatchRecord);
   await choose('next');await solve('WML-01',1);await unchanged(dispatchRecord);
   await choose('list');
   assert.match(await page.locator('[data-squire-progress]').textContent(),/1 \/ 12/);
   await choose('lesson:WML-02');await solve('WML-02',0);
   await choose('record');
   const second=await evidence();
   assert.equal(second.rev,first.rev+1);
   assert.deepEqual(second.markers,['squire:practice:v1:WML-01','squire:practice:v1:WML-02']);
   assert.equal(second.receipts.length,2);
   await choose('list');
   assert.match(await page.locator('[data-squire-progress]').textContent(),/2 \/ 12/);
   await press(page.locator('#mbox [data-a="close"]').first());
   await page.evaluate(async()=>{save();await flush();});
   await page.waitForFunction(()=>!saving&&!dirty);
   const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem(lkey(U.slot||1))));
   assert.deepEqual(stored.rc11Knowledge.mastery.filter(x=>x.startsWith('squire:practice:v1:')),second.markers);
   await page.reload();
   await press(page.locator('[data-a="continue"][data-n="'+slot+'"]').first());
   await page.waitForFunction(()=>U.screen==='game');
   assert.deepEqual(await evidence(),second);
   await press(page.locator(entry).first());
   await page.locator('#mbox [data-squire-practice="active"]').waitFor();
   assert.match(await page.locator('[data-squire-progress]').textContent(),/2 \/ 12/);
   await choose('lesson:WML-01');await solve('WML-01',0);
   assert.equal(await page.locator('#mbox '+record).isDisabled(),true);
   await unchanged(dispatchRecord);
   // Rotate the real bounded ledger using native tx; no reward or gameplay fields.
   await page.evaluate(()=>{for(let i=0;i<LEDMAX+1;i++)tx('squire-test-rotation:'+i,{i},()=>{S.squireTestRotation=i;});delete S.squireTestRotation;});
   assert.equal((await evidence()).receipts.length,0);
   await choose('list');await press(page.locator('#mbox [data-a="close"]').first());
   await press(page.locator(entry).first());await page.locator('#mbox [data-squire-practice="active"]').waitFor();
   await choose('lesson:WML-01');await solve('WML-01',0);await unchanged(dispatchRecord);
   assert.equal((await evidence()).receipts.length,0);
   // Fault injection: throw after the real record callback mutated knowledge;
   // native tx must restore its snapshot, including revision and ledger.
   await choose('list');await choose('lesson:WML-03');await solve('WML-03',0);
   await page.evaluate(()=>{window.squireTestTx=tx;tx=(id,payload,fn,o)=>window.squireTestTx(id,payload,()=>{fn();throw Error('SQUIRE_TEST_ROLLBACK');},o);});
   try{await unchanged(()=>choose('record'));}finally{await page.evaluate(()=>{tx=window.squireTestTx;delete window.squireTestTx;});}
   assert.equal(await page.locator('#modal.on').count(),0);
   // Save fork fixture: simulate another tab replacing the persisted checkpoint.
   await page.evaluate(async()=>{save();await flush();});
   await page.waitForFunction(()=>!saving&&!dirty);
   await press(page.locator(entry).first());await page.locator('#mbox [data-squire-practice="active"]').waitFor();
   await choose('lesson:WML-03');await solve('WML-03',0);
   const foreign=await page.evaluate(()=>{const key=lkey(U.slot||1),o=JSON.parse(localStorage.getItem(key));o.persist.revision++;const raw=JSON.stringify(o);localStorage.setItem(key,raw);return raw;});
   await unchanged(dispatchRecord);
   assert.equal(await page.evaluate(()=>Boolean(U.saveConflict)),true);
   assert.equal(await page.evaluate(()=>localStorage.getItem(lkey(U.slot||1))),foreign);
   assert.deepEqual(errors,[]);
   console.log('PASS native Liber Disciplinae',browserType.name(),viewport);
   await ctx.close();
  }finally{await browser.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
