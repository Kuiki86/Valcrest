'use strict';
// Questions to the mentor: in the squire's readings and in the mages' lecture, never in an exam, and without any effect on the save.
const A=require('node:assert/strict'),fs=require('node:fs'),{chromium,webkit}=require('playwright');
const url=process.env.VC_URL||'http://127.0.0.1:8765/',out='test-results/lehrfragen/';
(async()=>{fs.mkdirSync(out,{recursive:true});for(const name of(process.env.VC_ENGINES||'chromium,webkit').split(',')){
 const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})}),ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());await p.goto(url);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);await p.locator('[data-a="create"][data-n="1"]').click();
 const start=(origin,loc)=>p.evaluate(async([origin,loc])=>{window.gefragt=[];window.dms=0;dm=()=>{dms++};tutOpen=()=>{};recapOpen=()=>{};newGame({name:'Mira',gender:'w',origin,st:{STR:12,GES:12,KON:12,INT:16,WEI:12,CHA:10},skills:[],mature:false,look:1});if(origin!=='knappe')H().multi=[{o:'novize',i:0}];closeModal();S.prolog={phase:'main'};
  window.antwort={antwort:'Denk an einen Krug: Was klar aussieht, kann trotzdem krank machen. Koch es ab, dann ist es sicherer.',gedeckt:true};getSample=async()=>async t=>{gefragt.push(t);if(antwort instanceof Error)throw antwort;return{text:JSON.stringify(antwort)}};
  S.loc=loc;S.scene={loc,ort:'Hof',text:'Hof',options:[],speaker:null};S.pending=null;S.talk=null;U.screen='game';U.view='story';save();render();await flush()},[origin,loc]);
 // Readings of the squires
 await start('knappe','kronhuegel');await p.waitForFunction(()=>squirePracticeAllowed()&&!dirty&&!saving);
 await p.evaluate(()=>lzAct('disciplinae:open'));await p.locator('#mbox [data-v="disciplinae:section:wild"]').click();await p.locator('#mbox [data-v="disciplinae:lesson:WILD-L04"]').click();
 const box=p.locator('#mbox [data-lehrfragen="WILD-L04"]');await box.waitFor();const vorher=await p.evaluate(()=>JSON.stringify([H().xp,S.t,S.log?.length,S.flags,dms]));
 await box.locator('textarea').fill('Ist klares Wasser sicher?');await box.getByRole('button',{name:'Fragen',exact:true}).click();await box.locator('article').waitFor();
 A.match(await box.locator('article').textContent(),/Denk an einen Krug/);A.match(await box.locator('article a').first().getAttribute('href'),/^https:\/\/www\.cdc\.gov/);A.equal(await box.locator('textarea').inputValue(),'');
 const t=await p.evaluate(()=>gefragt[0]);A.match(t,/LEHRSTOFF/);A.match(t,/nicht automatisch Trinkwasser/);A.match(t,/Verrate nie die Lösung/);
 A.equal(await p.evaluate(()=>JSON.stringify([H().xp,S.t,S.log?.length,S.flags,dms])),vorher,'a question changes nothing');
 await p.evaluate(()=>{antwort={antwort:'Darüber sagt diese Lektion nichts. Frag im Skriptorium nach.',gedeckt:false}});await box.getByRole('button',{name:/Beispiel aus dem Alltag/}).click();await box.locator('article').nth(1).waitFor();
 A.match(await box.locator('article').nth(1).textContent(),/steht nicht in dieser Lektion/);A.equal(await box.locator('article').nth(1).locator('a').count(),0);A.match(await p.evaluate(()=>gefragt[1]),/BISHER GEFRAGT/);
 await p.evaluate(()=>{antwort=Object.assign(Error('x'),{code:'network'})});await box.locator('textarea').fill('Und Regen?');await box.getByRole('button',{name:'Fragen',exact:true}).click();await box.getByText('Gerade kommt keine Antwort',{exact:false}).waitFor();A.equal(await box.locator('textarea').inputValue(),'Und Regen?','a failed question stays');
 A.ok(await p.evaluate(()=>{const m=document.querySelector('#mbox');return m.scrollWidth<=m.clientWidth+1}));await box.scrollIntoViewIfNeeded();await p.screenshot({path:out+name+'-knappe.png'});
 await p.locator('#mbox [data-v="disciplinae:list"]').click();await p.locator('#mbox [data-v="disciplinae:section:practice"]').click();await p.locator('#mbox [data-v="disciplinae:lesson:WML-02"]').click();await p.getByRole('heading',{name:'Praktische Übung'}).waitFor();A.equal(await p.locator('[data-lehrfragen]').count(),0,'no questions beside an exercise');
 // A question is not a spell
 A.deepEqual(await p.evaluate(()=>['Was macht Funke?','Erkläre mir Funke','Wirkt Funke auch auf Holz?','Ich wirke Funke auf die Kerze','Wasserstrahl auf das Feuer','Werfe den Stein'].map(istFrage)),[true,true,true,false,false,false]);
 // The lecture of the mages, when the workshop is staged
 if(await p.evaluate(()=>fetch('data/spellcraft-workshop-runtime.mjs').then(r=>r.ok))){
  await start('gosse','arkanum');await p.evaluate(async()=>{S.scene={loc:S.loc,ort:'Zauberwerkstatt'};S.present=[SUBJ.bann[1]];S.min=720;H().mana=maxMana();Object.assign(H().mats,{staub:30,ess_bindung:10,tinte:10,arkankristall:10});S.spellcraft??={revision:0};S.spellcraft.nexus={...(S.spellcraft.nexus??{}),lastDrawDay:S.day};render();save();await flush()});await p.waitForFunction(()=>!dirty&&!saving&&!U.busy&&!U.play&&spellcraftResearchEntryAvailable());await p.evaluate(()=>void spellcraftOpenResearchWorkshop());
  const card=p.locator('#vc-native-research-workshop [data-research-task="ARC-001"]');await card.waitFor({timeout:30000});await card.getByRole('button',{name:'Unterricht & Übung',exact:true}).click();const f=p.frameLocator('#vc-native-research-workshop iframe'),m=f.locator('[data-lehrfragen="ARC-001"]');await m.waitFor();
  await p.evaluate(()=>{antwort={antwort:'Stell dir eine Saite vor, die zittert. Genau so zittert auch die Magie, nur feiner.',gedeckt:true}});await m.getByRole('button',{name:/noch einmal anders/}).click();await m.locator('article').waitFor();
  const q=await p.evaluate(()=>gefragt.at(-1));A.ok(q.length>900,'the lecture is handed over');await m.scrollIntoViewIfNeeded();await p.screenshot({path:out+name+'-magier.png'});fs.writeFileSync(out+name+'-auftrag.txt',q);
  await f.getByRole('button',{name:'Zur Übung',exact:true}).click();A.equal(await m.isVisible(),false);await f.getByRole('button',{name:'Forschungsprüfung beginnen',exact:true}).click();await f.locator('.vc-workbench-help summary').waitFor();A.equal(await f.locator('[data-lehrfragen]').count(),0,'no questions in the exam');console.log('PASS lecture '+name);
 }
 A.deepEqual(errors,[]);await b.close();console.log('PASS questions to the mentor '+name)}})().catch(e=>{console.error(e);process.exit(1)});
