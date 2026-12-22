'use strict';
// Actual staged Pages runtime, world entry, real Nexus frame controls,
// inventory/XP/save, not a mock host or an injected completed assignment.
const A=require('node:assert/strict'),{chromium,webkit,devices}=require('playwright');
const Model=require('../integration/arcane-research/core/nexus2/model');
const Approved=require('../integration/arcane-research/core/host/nexus-approved-catalog.cjs');
const url='http://127.0.0.1:8765/';
const entry='details.offers [data-a="spellcraftNexusOpen"]',teacher='details.offers [data-a="spellcraftResearchOpen"]',root='#vc-native-nexus';
async function seed(page){
 await page.goto(url);await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
 await page.locator('[data-a="create"][data-n="1"]').click();
 await page.evaluate(async()=>{
  dm=()=>{};tutOpen=()=>{};newGame({name:'Nexus-Schueler',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});H().multi=[{o:'novize',i:0}]; // decision 101: only mages use the Nexus
  closeModal();S.loc='arkanum';S.scene={loc:S.loc,ort:'Zauberwerkstatt'};S.present=[SUBJ.bann[1]];
  S.min=720;S.pending=null;S.talk=null;U.view='story';H().mana=maxMana();H().cores=H().cores.filter(k=>k!=='funke');S.spells=S.spells.filter(k=>k.core!=='funke');
  Object.assign(H().mats,{staub:30,ess_bindung:10,tinte:10,arkankristall:10});
  S.log=[{who:'dm',text:'Magister Corvin Hale erwartet dich in der Zauberwerkstatt.'}];render();save();await flush();
 });
 await page.waitForFunction(()=>!dirty&&!saving);
}
async function forcedDraw(page,roll){
 // RNG fixture only. All target, seed, cost and award decisions still happen
 // in the actual native host and saved transaction.
 await page.evaluate(roll=>{const original=crypto.getRandomValues.bind(crypto);let calls=0;window.__restoreNexusRng=()=>{crypto.getRandomValues=original;delete window.__restoreNexusRng};crypto.getRandomValues=a=>{if(a instanceof Uint32Array&&a.length===1){a[0]=calls++===0?roll:0;return a}return original(a)}},roll);
 await page.locator(root).getByRole('button',{name:'Nexus befragen',exact:true}).click();
 await page.waitForFunction(()=>S.spellcraft?.nexus?.order?.drawDay===S.day);
 await page.evaluate(()=>window.__restoreNexusRng?.());
 A.equal(await page.evaluate(()=>S.spellcraft.nexus.order.category),roll<25?'core':roll<65?'fusion':roll<90?'core-xp':'no-result');
}
const order=page=>page.evaluate(()=>structuredClone(S.spellcraft.nexus.order));
const materials=page=>page.evaluate(()=>structuredClone(H().mats));
async function open(page){
 await page.waitForFunction(()=>!$('#modal').classList.contains('on')&&!U.busy&&!U.play&&spellcraftNexusHere());
 await page.locator(entry).click();await page.locator(root).waitFor();
}
const frame=page=>page.frameLocator(root+' iframe');
async function puzzle(page,index,drag=false){
 const f=frame(page);await f.locator('#n2-profile').filter({hasText:'Prüfung '+(index+1)+'/3'}).waitFor();
 A.equal(await f.locator('#n2-type').isVisible(),false);A.equal(await f.locator('#n2-hint').isVisible(),false);
 const o=await order(page),t=o.tasks[index],spec=o.target?Approved.puzzle(o.target.id,o.target.revision,index,t.seed):Model.generate(t.type,t.tier,t.seed);
 const a=Model.solve(spec).solutions[0];
 for(const [k,v] of Object.entries(a)){
  if(t.answer[k]===v)continue;
  const before=await materials(page),hex=f.locator('#n2-board [data-key="'+k+'"]'),tile=f.locator('[data-aspect="'+v+'"].n2-tile');
  if(drag){
   // Both the palette and intended target must be in the actual visible iframe
   // before starting a physical pointer drag; log hits rather than silently
   // falling back to clicks when embedded layout prevents the operation.
   await tile.scrollIntoViewIfNeeded();const hitPath=hex.locator('path').first();await hitPath.scrollIntoViewIfNeeded();
   const h=await hitPath.boundingBox(),b=await tile.boundingBox();A.ok(h&&b);
   const hits=await page.evaluate(({b,h,root})=>{const frame=document.querySelector(root+' iframe'),r=frame.getBoundingClientRect(),doc=frame.contentDocument;const at=x=>{const a=doc.elementFromPoint(x.x+x.width/2-r.x-frame.clientLeft,x.y+x.height/2-r.y-frame.clientTop);return {tile:a?.closest('button[data-aspect]')?.dataset.aspect,hex:a?.closest('#n2-board g[data-key]')?.dataset.key,hitTag:a?.tagName,hitId:a?.id,parent:document.elementFromPoint(x.x+x.width/2,x.y+x.height/2)?.tagName}};return {tile:at(b),hex:at(h),frame:{width:r.width,height:r.height}}},{b,h,root});
   A.equal(hits.tile.tile,v,JSON.stringify(hits));A.equal(hits.hex.hex,k,JSON.stringify(hits));A.equal(hits.tile.parent,'IFRAME',JSON.stringify(hits));A.equal(hits.hex.parent,'IFRAME',JSON.stringify(hits));
   await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(h.x+h.width/2,h.y+h.height/2,{steps:10});await page.mouse.up();drag=false;
  }
  else{await hex.locator('path').first().click();await tile.click();}
  try{await page.waitForFunction(({index,k,v})=>S.spellcraft.nexus.order.tasks[index].answer[k]===v,{index,k,v},{timeout:8000});}catch(e){console.error('Nexus placement diagnostic',await f.locator('#n2-status').textContent(),await order(page),{index,k,v});throw e}
  A.equal((await materials(page)).staub,before.staub-1);
 }
 await f.locator('#n2-check').click();await page.waitForFunction(i=>S.spellcraft.nexus.order.tasks[i].solved,index);
}
async function run(){
 for(const [engine,profile,viewport] of [[chromium,{}, {width:1280,height:900}],[webkit,devices['iPad Pro 11'],{width:834,height:1194}]]){
  const b=await engine.launch({headless:true});
  try{
   const ctx=await b.newContext({...profile,viewport,serviceWorkers:'block'}),page=await ctx.newPage();page.on('pageerror',e=>console.error('Nexus page error:',String(e.message).slice(0,300)));page.on('console',m=>{if(m.type()==='warning'&&m.text().includes('Liber Inventorum:'))console.error(m.text().slice(0,300));});page.on('response',r=>{if(r.status()>=400&&r.url().includes('/integration/discovery/'))console.error('Nexus Discovery module HTTP',r.status(),r.url());});await seed(page);
   // No order: the actual workshop's teacher refers the hero to Nexus.
   await page.locator(teacher).click();await page.locator(root).waitFor();
   await forcedDraw(page,50);const xp=await page.evaluate(()=>({xp:H().xp,level:H().level}));
   const before=await materials(page);await puzzle(page,0,engine===chromium);
   A.ok((await materials(page)).staub<before.staub);const persisted=await order(page);
   await page.locator(root).getByRole('button',{name:'Schließen',exact:true}).click();await page.waitForFunction(()=>!dirty&&!saving);
   await page.reload();await page.waitForFunction(()=>!U.loading);await page.locator('[data-a="continue"][data-n="1"]').first().click();await page.waitForFunction(()=>U.screen==='game'&&!U.busy&&!U.play);
   A.deepEqual(await order(page),persisted);
   await open(page);await puzzle(page,1);await puzzle(page,2);
   A.equal((await order(page)).reward.characterXpBase,50);A.ok(await page.evaluate(x=>H().xp>x.xp||H().level>x.level,xp));
   A.equal(await page.locator(root).getByRole('button',{name:'Nexus befragen'}).count(),0);
   console.log('PASS real Nexus world, native materials, three puzzles, reload, daily lock: '+engine.name());
   // Next-day fixture: this is a real in-game day transition in the native save,
   // not resetting the daily record. Verify a voluntary existing Liber draft.
   await page.locator(root).getByRole('button',{name:'Schließen',exact:true}).click();await page.evaluate(async()=>{S.day++;render();save();await flush()});await open(page);
   await page.evaluate(()=>{window.__restoreNexusRng?.()});await forcedDraw(page,95);
   await page.locator(root).getByRole('button',{name:'Eigene Forschungsarbeit beginnen'}).click();const reserved=(await order(page)).discoveryId;A.ok(reserved);
   await page.locator(root).getByRole('button',{name:'Liber Inventorum öffnen'}).click();
   const panel=page.locator('#vc-discovery-panel');try{await panel.waitFor()}catch(e){console.error('Nexus Liber diagnostic',await page.evaluate(()=>({view:U.view,screen:U.screen,busy:U.busy,play:U.play,modal:$('#modal').classList.contains('on'),box:$('#mbox').innerText.slice(0,400),host:!!discoveryUiHost(),probe:!!spellcraftDiscoveryProbe,nexusStage:spellcraftNexusOrder()?.stage,nexusHere:spellcraftNexusHere(),saveConflict:!!U.saveConflict,toast:$('#toast')?.innerText})));throw e}A.equal(await page.evaluate(()=>U.view),'story','Nexus opens existing Liber in the workshop');await panel.getByText('Neue Entdeckung',{exact:true}).click();
   await panel.getByLabel('Name',{exact:true}).fill('Nexus-Forschungsentwurf');await panel.getByLabel('Wirkungsidee').fill('Eine bekannte Zauberwirkung gezielt anders ausrichten und untersuchen.');
   await panel.getByRole('button',{name:'Entwurf anlegen'}).click();
   await page.waitForFunction(id=>S.discovery?.records?.some(r=>r.id===id&&r.stage==='candidate'),reserved);
   A.equal((await order(page)).stage,'discovery');A.equal(await page.evaluate(()=>S.discovery.records.length),1);
   console.log('PASS real voluntary Nexus-Liber discovery identity: '+engine.name());
   // The former direct fuse action cannot bypass the actual active Nexus order,
   // even with all normal requirements and materials met.
   const blocked=await page.evaluate(()=>{
    closeModal();const id='dampfstoss',pair=FUSION[id],cores=pair.map(el=>Object.keys(CORES).find(k=>CORES[k].el===el&&!CORES[k].fus));
    H().cores=cores;H().coreXp=Object.fromEntries(cores.map(k=>[k,10]));H().level=4;ACAD();const q=spellcraftNexusClassicQuote(id);H().cu=q.copper;Object.assign(H().mats,q.materials);
    H().pend.core=1;const eligible=spellcraftNexusClassicQuote(id).canComplete,before=JSON.stringify(H());
    const b=document.createElement('button');b.dataset.a='fuse';b.dataset.v=id;document.body.appendChild(b);b.click();b.dataset.a='learnCore';b.click();b.remove();
    return {eligible,unchanged:JSON.stringify(H())===before,granted:H().cores.includes(id)};
   });A.deepEqual(blocked,{eligible:true,unchanged:true,granted:false});
   await ctx.close();
  }finally{await b.close()}
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
