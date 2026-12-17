'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
const teacher='[data-vc-teacher="active"]';
const profiles=[[chromium,{}, {width:1280,height:900},'chromium'],[webkit,devices['iPad Pro 11'],{width:834,height:1194},'webkit portrait'],[webkit,devices['iPad Pro 11'],{width:1194,height:834},'webkit landscape']];
(async()=>{
for(const [type,profile,viewport,name] of profiles){
 const browser=await type.launch({headless:true});
 try{
  const ctx=await browser.newContext({...profile,viewport,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
  await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
  const press=l=>profile.hasTouch?l.tap({timeout:15000}):l.click({timeout:15000});
  await press(p.locator('[data-a="create"][data-n="1"]'));
  await p.evaluate(async()=>{
   window.teachingCalls=[];window.storyCalls=[];window.directCasts=[];window.nextTeaching='valid';
   dm=a=>{storyCalls.push(a)};tutOpen=()=>{};
   newGame({name:'Lehrmeister Test',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
   closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();save();await flush();
   getSample=async()=>async prompt=>{
    const packet=JSON.parse(prompt.split('UNTERRICHTSDATEN (JSON):\n').at(-1));teachingCalls.push(packet);
    const valid={status:'answered',paragraphs:[{text:'Testantwort zur ausgewählten Quelle.',evidenceIds:[packet.evidence[0].id]}]};
    if(nextTeaching==='bad')return {text:JSON.stringify({...valid,xp:500,mana:-20})};
    if(nextTeaching==='deferred')return new Promise(r=>window.finishTeaching=()=>r({text:JSON.stringify(valid)}));
    return {text:JSON.stringify(valid)};
   };
   storyCalls.length=0;
  });
  await p.waitForFunction(()=>!saving&&!dirty);
  const state=()=>p.evaluate(()=>JSON.stringify(S));
  const select=v=>press(p.locator('#mbox [data-v="disciplinae:'+v+'"]'));
  const question=async(t)=>{await p.locator(teacher+' textarea').fill(t);await press(p.locator('[data-vc-teacher-send]'));};
  const idle=()=>p.locator('[data-vc-teacher-send]').isEnabled();
  const open=async()=>{await press(p.locator('[data-v="disciplinae:open"]').first());await p.locator('[data-squire-practice="active"]').waitFor();await select('section:wild');await select('lesson:WILD-L04');await p.locator(teacher).waitFor();};
  await open();const before=await state();
  await question('Warum ist klares Wasser nicht sicher?');
  await p.locator('[data-vc-teacher-log] article').first().waitFor();
  assert.match(await p.locator('[data-vc-teacher-log]').textContent(),/CDC/);
  assert.equal(await p.locator('[data-vc-teacher-log] a').first().getAttribute('href'),'https://www.cdc.gov/drinking-water/prevention/water-treatment-hiking-camping-traveling.html');
  await question('Und warum?');await p.waitForFunction(()=>document.querySelectorAll('[data-vc-teacher-log] article').length===2);
  assert.equal(await p.evaluate(()=>teachingCalls[1].history.length),1);
  // Actual free-text dispatcher must route a spell-name question in active teaching
  // through the read-only teacher, not story DM, creative action or direct cast.
  await p.evaluate(()=>{U.draft='Was bedeutet Feuerball?';sendFree()});
  await p.waitForFunction(()=>document.querySelectorAll('[data-vc-teacher-log] article').length===3);
  assert.equal(await p.evaluate(()=>storyCalls.length),0);assert.equal(await state(),before);
  await p.evaluate(()=>nextTeaching='bad');await question('Wasser?');
  await p.waitForFunction(()=>document.querySelector('[data-vc-teacher-status]')?.textContent.includes('nicht zuverlässig'));
  assert.equal(await p.locator('[data-vc-teacher-log] article').count(),3);assert.equal(await state(),before);
  await p.evaluate(()=>nextTeaching='deferred');await question('Wasser?');await p.waitForFunction(()=>typeof finishTeaching==='function');
  await press(p.locator('#mbox [data-a="close"]').first());await p.evaluate(()=>finishTeaching());
  assert.equal(await p.locator(teacher).count(),0);assert.equal(await state(),before);
  await open();assert.equal(await p.locator('[data-vc-teacher-log] article').count(),0);
  await select('list');await select('lesson:WILD-L01');const count=await p.evaluate(()=>teachingCalls.length);
  await question('Welche Fährte?');await p.waitForFunction(()=>document.querySelector('[data-vc-teacher-status]')?.textContent.includes('keine ausreichenden'));
  assert.equal(await p.evaluate(()=>teachingCalls.length),count);assert.equal(await state(),before);
  await press(p.locator('#mbox [data-a="close"]').first());
  // Native route regression: provide one known spell via host fixture and spy
  // only on terminal action boundaries, leaving sendFree and parser unchanged.
  const routes=await p.evaluate(()=>{
   const spell={id:'fixture',name:'Testfeuer',core:Object.keys(CORES)[0]};S.spells=[spell];
   castOutside=(sp,t)=>{directCasts.push([sp.name,t]);return true};reveal=()=>{directCasts.push(['reveal']);};fskAuto=()=>false;
   for(const t of ['Was ist Testfeuer?','Ich will Testfeuer nicht wirken','Ich benutze den Schlüssel','Ich gehe zum Markt','Ich wirke Testfeuer auf die Fackel.']){U.draft=t;sendFree()}
   return {story:storyCalls.map(a=>a.say),casts:directCasts};
  });
  assert.deepEqual(routes.story,['Was ist Testfeuer?','Ich will Testfeuer nicht wirken','Ich benutze den Schlüssel','Ich gehe zum Markt']);
  assert.deepEqual(routes.casts,[['Testfeuer','Ich wirke Testfeuer auf die Fackel.']]);assert.deepEqual(errors,[]);
  console.log('PASS native teaching read-only, real catalog, follow-up, stale, unreviewed, free-text routes '+name);
 }finally{await browser.close()}
}
})().catch(e=>{console.error(e);process.exitCode=1;});
