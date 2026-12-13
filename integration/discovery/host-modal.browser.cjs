'use strict';
// Browser acceptance of native modal mounting with read-only fixture services.
// No deployed authentication, cast, research, GitHub or Save mutation.
// Test fixture clears the novice house-selection flag to isolate the spellbook UI.
const A=require('node:assert/strict');
const {chromium}=require('playwright');
const source=require('../../tests/helpers/game-source.cjs');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const viewport of [{width:385,height:844},{width:1280,height:800}]){
   const context=await browser.newContext({viewport,hasTouch:viewport.width<500,isMobile:viewport.width<500,serviceWorkers:'block'});
   await context.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
   await context.route(u=>u.pathname==='/index.html',async route=>{
    const html=source.html(),anchor='U.loading=true;render();',at=html.lastIndexOf(anchor);A.ok(at>=0);
    const hook=`window.__vcDiscoveryTest={calls:0,init(){newGame({name:'Test',gender:'m',origin:'novize',st:Object.fromEntries(ST.map(k=>[k,14])),skills:[],mature:false,look:1});delete S.flags.hauswahl;U.hausWahl=0;U.busy=false;U.screen='game';U.view='spells';closeModal();render()},configure(enabled){const row={id:'D1',title:'<img src=x>',intent:'Forschungsversuch',kind:'core',stage:'candidate',stageLabel:'Entdeckung',schoolName:'Arkana',mentorNames:[],questions:[],actions:['classify'],experimental:true};window.ValcrestDiscoveryHost={enabled,readScreen:async()=>({runId:S.persist.run_id,saveRevision:S.persist.revision,hostReady:false,canCreate:true,schools:[],records:[row]}),execute:async()=>{this.calls++},newId:()=> 'req1'};render()},configureResearch(){let rev=S.persist.revision;const row={id:'D2',title:'Hebel',intent:'Forschung',revision:2,stage:'researching',stageLabel:'Forschung',mentorNames:[],questions:[],actions:[],research:{planId:'P1',tasks:[{assignmentId:'A1',taskId:'weigh',disciplineId:'Electrica',status:'available'}]}};window.ValcrestDiscoveryHost={enabled:true,readScreen:async()=>({runId:S.persist.run_id,saveRevision:rev,hostReady:true,canCreate:false,schools:[],records:[row]}),execute:async()=>{},newId:()=> 'req-'+(++this.calls),openResearch:async()=>{rev++;return {attemptId:'T1',trial:'weigh',prompt:{left:2,arm:2,right:1}}},completeResearch:async q=>{this.answer=q;rev++;return {attemptId:'T1',success:true,saveRevision:rev}}};render()},configureProposal(){let rev=S.persist.revision;const row={id:'D4',title:'Resonanz',intent:'Forschung',revision:2,stage:'researching',stageLabel:'Forschung',mentorNames:[],questions:[],actions:['queueProposal'],proposal:{status:'preview',category:'innovation-proposal',publicId:'DISC-1',publicPreviewDigest:'a'.repeat(64),missingCapabilities:['future'],score:null,content:{title:'<img src=x>',summary:'Redigierte Idee',school:'Arkana',mechanics:['Wirkung'],requirements:['Adapter'],openQuestions:['Grenzen'],acceptanceCriteria:['Test'],visualRequirements:[]}}};window.ValcrestDiscoveryHost={enabled:true,readScreen:async()=>({runId:S.persist.run_id,saveRevision:rev,hostReady:true,canCreate:false,schools:[],records:[row]}),execute:async q=>{this.proposalAnswer=q;rev++;row.proposal.status=q.type==='queueProposal'?'reconcile':'sent';row.actions=[];},newId:()=> 'req-'+(++this.calls)};render()},configureAdmin(){const target={ownerId:'P1',runId:'R2',discoveryId:'D3'};window.ValcrestDiscoveryHost={enabled:true,listAdmin:async()=>[{...target,label:'<b>Prüfung</b>'}],readAdmin:async()=>({...target,saveRevision:7,stage:'submitted',category:'innovation-proposal',proposal:{title:'<img src=x>',body:'Öffentlicher Entwurf',status:'sent'},preparedDecision:{decisionId:'review1',action:'accept-development'}}),applyAdmin:async q=>{this.adminAnswer=q}};render()},becomeAdmin(){H().name='admin_dev';render()},snapshot(){return {revision:S.persist.revision,hero:JSON.stringify(S.hero),calls:this.calls}}};`;
    new (require('node:vm').Script)(hook);
    await route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html.slice(0,at)+hook+html.slice(at)});
   });
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(String(e)));
   await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>typeof window.__vcDiscoveryTest?.init==='function');
   await page.evaluate(()=>window.__vcDiscoveryTest.init());
   const before=await page.evaluate(()=>window.__vcDiscoveryTest.snapshot());
   const entry=page.getByRole('button',{name:'Liber Inventorum',exact:true});
   A.equal(await entry.count(),0);
   await page.evaluate(()=>window.__vcDiscoveryTest.configure(false));A.equal(await entry.count(),0);
   await page.evaluate(()=>window.__vcDiscoveryTest.configure(true));await entry.click();
   const panel=page.locator('#vc-discovery-panel');
   await panel.getByText('Nur Leseansicht',{exact:false}).waitFor();
   const row=panel.getByRole('button',{name:'<img src=x> · Entdeckung',exact:true});
   if(viewport.width<500)await row.tap();else await row.click();
   A.equal(await panel.locator('img').count(),0);
   A.equal(await panel.getByRole('button',{name:'Einordnen'}).count(),0);
   A.equal(await panel.getByText('Persönlich experimentell freigegeben.').count(),0);
   A.equal(await panel.getByText('Neue Entdeckung').count(),0);
   A.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+4),'layout overflow');
   A.equal(await page.locator('#mbox').getAttribute('aria-labelledby'),'vc-discovery-title');
   await page.keyboard.press('Escape');
   await page.locator('#modal.on').waitFor({state:'hidden'});
   await entry.click();
   await page.locator('#vc-discovery-panel').getByRole('button',{name:'Schließen',exact:true}).click();
   await page.locator('#modal.on').waitFor({state:'hidden'});
   A.deepEqual(await page.evaluate(()=>window.__vcDiscoveryTest.snapshot()),before);
   await page.evaluate(()=>window.__vcDiscoveryTest.configureResearch());await entry.click();
   await panel.getByRole('button',{name:'Hebel · Forschung'}).click();await panel.getByRole('button',{name:'Aufgabe öffnen'}).click();
   await panel.getByRole('heading',{name:'Runenwaage'}).waitFor();await panel.getByLabel('Antwort').selectOption('4');await panel.getByRole('button',{name:'Antwort einreichen'}).click();
   await panel.getByText('Forschungsantwort bestätigt.').waitFor();A.equal(await page.evaluate(()=>window.__vcDiscoveryTest.answer.answer),4);A.equal(await page.evaluate(()=>window.__vcDiscoveryTest.answer.seed),undefined);
   await panel.getByRole('button',{name:'Schließen',exact:true}).click();await page.locator('#modal.on').waitFor({state:'hidden'});
   await page.evaluate(()=>window.__vcDiscoveryTest.configureProposal());await entry.click();
   await panel.getByRole('button',{name:'Resonanz · Forschung'}).click();await panel.getByText('Redigierte Idee',{exact:true}).waitFor();A.equal(await panel.locator('img').count(),0);
   const send=panel.getByRole('button',{name:'Vorschlag zum Versand vormerken'});A.equal(await send.isEnabled(),false);await panel.getByRole('checkbox').check();await send.click();
   await panel.getByText('Versand ungeklärt – kein erneuter Versand').waitFor();A.equal(await send.count(),0);A.equal(await page.evaluate(()=>window.__vcDiscoveryTest.proposalAnswer.publicPreviewDigest),'a'.repeat(64));A.equal(await page.evaluate(()=>window.__vcDiscoveryTest.proposalAnswer.content),undefined);
   await panel.getByRole('button',{name:'Schließen',exact:true}).click();await page.locator('#modal.on').waitFor({state:'hidden'});
   await page.evaluate(()=>window.__vcDiscoveryTest.configureAdmin());const admin=page.getByRole('button',{name:'Discovery · Entwicklerprüfung',exact:true});A.equal(await admin.count(),0);await page.evaluate(()=>window.__vcDiscoveryTest.becomeAdmin());await admin.click();
   const ap=page.locator('#vc-discovery-admin');await ap.getByLabel('Autorisierte Entdeckung').selectOption('0');await ap.getByText('<img src=x>',{exact:true}).waitFor();A.equal(await ap.locator('img').count(),0);const apply=ap.getByRole('button',{name:'Entscheidung anwenden'});A.equal(await apply.isEnabled(),false);await ap.getByRole('checkbox').check();await apply.click();await ap.getByText('Entscheidung gespeichert. Bitte neu laden.').waitFor();A.equal(await page.evaluate(()=>window.__vcDiscoveryTest.adminAnswer.decisionId),'review1');
   await page.keyboard.press('Escape');await page.locator('#modal.on').waitFor({state:'hidden'});
   A.deepEqual(errors,[]);
   console.log('PASS native Discovery modal, read-only gate, text safety, focus/escape, '+viewport.width+' px');
   await context.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
