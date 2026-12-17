'use strict';
const A=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
const teacher='[data-vc-teacher="active"]';
(async()=>{
for(const [type,profile,viewport,name] of [[chromium,{}, {width:1280,height:900},'chromium'],[webkit,devices['iPad Pro 11'],{width:834,height:1194},'webkit portrait'],[webkit,devices['iPad Pro 11'],{width:1194,height:834},'webkit landscape']]){
 const browser=await type.launch({headless:true});
 try{
  const ctx=await browser.newContext({...profile,viewport,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
  await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
  const press=l=>profile.hasTouch?l.tap({timeout:15000}):l.click({timeout:15000});
  await press(p.locator('[data-a="create"][data-n="1"]'));
  await p.evaluate(async()=>{
   window.researchQuestions=[];
   dm=()=>{};tutOpen=()=>{};
   newGame({name:'Research Teacher',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
   closeModal();S.loc='arkanum';S.scene={loc:S.loc,ort:'Zauberwerkstatt'};S.present=[SUBJ.bann[1],SUBJ.elementar[1],SUBJ.geist[1]];
   S.pending=null;S.talk=null;U.view='spells';render();save();await flush();
   getSample=async()=>async prompt=>{
    const packet=JSON.parse(prompt.split('UNTERRICHTSDATEN (JSON):\n').at(-1));researchQuestions.push(packet);
    return {text:JSON.stringify({status:'answered',paragraphs:[{text:'Fachliche Testantwort ohne Versuchslösung.',evidenceIds:[packet.evidence[0].id]}]})};
   };
  });
  await p.waitForFunction(()=>!saving&&!dirty&&window.ValcrestDiscoveryHost?.enabled===true);
  const state=()=>p.evaluate(()=>JSON.stringify({hero:H(),inv:S.inv,persist:S.persist,day:S.day,min:S.min,knowledge:S.rc11Knowledge,study:S.study,spellcraft:S.spellcraft,discovery:S.discovery}));
  const before=await state();
  await press(p.locator('[data-a="spellcraftResearchOpen"]').first());
  const workshop=p.locator('#vc-native-research-workshop');
  await workshop.getByText('Verfügbare Forschungsaufträge',{exact:true}).waitFor();
  const mec=workshop.locator('[data-vc-research-teacher="MEC-001"]');
  await mec.waitFor();await press(mec);await p.locator(teacher).waitFor();
  await p.locator(teacher+' textarea').fill('Was bedeutet Drehmoment?');
  await press(p.locator('[data-vc-teacher-send]'));await p.locator('[data-vc-teacher-log] article').first().waitFor();
  const packet=await p.evaluate(()=>researchQuestions[0]);
  A.equal(packet.lesson.id,'MEC-001');A.ok(packet.evidence.some(e=>e.source.id==='NASA-TORQUE'));
  A.ok(packet.evidence.every(e=>e.lessonId==='MEC-001'));
  A.equal(Object.hasOwn(packet,'attemptId'),false);A.equal(Object.hasOwn(packet,'seed'),false);
  A.equal(await state(),before,'free-study question must not start a paid attempt or mutate save');
  const opt=workshop.locator('[data-vc-research-teacher="OPT-001"]');
  await opt.waitFor();await press(opt);A.equal(await p.locator(teacher).count(),1);
  A.equal(await p.locator('[data-vc-teacher-log] article').count(),0);
  await p.locator(teacher+' textarea').fill('Wie funktioniert Reflexion?');
  await press(p.locator('[data-vc-teacher-send]'));await p.locator('[data-vc-teacher-log] article').first().waitFor();
  const second=await p.evaluate(()=>researchQuestions[1]);A.equal(second.lesson.id,'OPT-001');A.deepEqual(second.history,[]);
  A.equal(await state(),before);
  // Open the actual native reference trial. The free teaching panel must close
  // before the host's legitimate launch transaction, not bypass it.
  const row=opt.locator('..');
  await press(row.getByRole('button',{name:'Aufgabe öffnen',exact:true}));
  await workshop.locator('[data-spellcraft-trial]').waitFor();
  A.equal(await p.locator(teacher).count(),0);
  A.equal(await p.evaluate(()=>S.persist.revision),JSON.parse(before).persist.revision+1);
  await press(workshop.getByRole('button',{name:'Schließen',exact:true}));
  await workshop.getByText('Verfügbare Forschungsaufträge',{exact:true}).waitFor();
  // Existing open attempt prevents free questions elsewhere in the workshop.
  const old=workshop.locator('[data-vc-research-teacher="MEC-001"]');
  if(await old.count()){await press(old);A.equal(await p.locator(teacher).count(),0);}
  A.deepEqual(errors,[]);
  console.log('PASS native research pre-study teacher, no save mutation, actual trial isolation '+name);
 }finally{await browser.close()}
}
})().catch(e=>{console.error(e);process.exitCode=1;});
