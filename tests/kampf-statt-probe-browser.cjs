'use strict';
// Gemeldeter Fall im echten Spiel: Option „Schwert ziehen“ gegen das Raubtier öffnet das Kampffeld, ohne Athletikprobe.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const SZENE='Das Raubtier springt aus dem Unterholz. Kira zieht ihren Degen und weicht einen Schritt zurück.';
const TEXT='Ich ziehe mein Schwert und stelle mich schützend zwischen Kira und das Raubtier.';
const OPTS=[{text:TEXT,check:{skill:'Athletik',dc:15}},{text:'Ich weiche dem Raubtier aus.',check:{skill:'Akrobatik',dc:15}}];
const STARTS=[
 ['DM setzt den Kampf',{narration:'Du reißt die Klinge hoch.',options:[],combat:{enemies:[{name:'Schattenluchs',tier:'normal',element:'phys',level:2},{name:'Kira',tier:'normal',level:2}]}},['Schattenluchs']],
 ['DM vergisst den Kampf',{narration:'Du reißt die Klinge hoch.',options:[{text:'Weiter',check:null}]},['Raubtier']],
 ['DM verlangt trotzdem eine Probe',{narration:'Du reißt die Klinge hoch.',options:[],check:{skill:'Athletik',dc:15,reason:'Angriff'}},['Raubtier']]];
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME?{executablePath:process.env.CHROME}:{})});
 try{for(const [name,antwort,feinde] of STARTS){
  const p=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'}),errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
  await p.goto('http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>typeof newGame==='function');
  const tags=await p.evaluate(async({SZENE,OPTS,antwort})=>{
   tutOpen=()=>{};const echt=dm;dm=()=>{};newGame({name:'Mira',gender:'w',origin:'knappe',st:{STR:14,GES:12,KON:13,INT:10,WEI:10,CHA:10},skills:[],mature:false,look:1});dm=echt;closeModal();
   S.npcs.Kira={rel:40,role:'Jägerin'};S.comp={n:'Kira'};window.prompts=[];const queue=[{narration:SZENE,options:OPTS},antwort];
   getSample=async()=>async p=>{prompts.push(p);return{text:JSON.stringify(queue.shift()||antwort)}};
   await dm({kind:'free',say:'Ich folge den Spuren.',text:'Ich folge den Spuren.'});
   return[...document.querySelectorAll('[data-a="opt"]')].map((x,i)=>x.innerText+' '+JSON.stringify(S.opts[i].c))},{SZENE,OPTS,antwort});
  assert.match(tags[0],/⚔ Kampf/);assert.match(tags[0],/null$/);assert.doesNotMatch(tags[0],/Athletik/);assert.match(tags[1],/Akrobatik/,'Ausweichen bleibt eine Probe');
  if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'-optionen.png'});
  await p.locator('[data-a="opt"]').first().click();await p.waitForFunction(()=>!U.busy&&S.combat,null,{timeout:15000});
  const r=await p.evaluate(()=>({f:S.combat.en.map(e=>e.name),roll:S.log.some(e=>e.who==='roll'),pending:S.pending,vio:S.combat.vio||null,rule:/KAMPF \(verbindlich\)/.test(prompts.at(-1))}));
  assert.deepEqual(r,{f:feinde,roll:false,pending:null,vio:null,rule:true},name);assert.deepEqual(errs,[]);
  if(process.env.SHOT){await p.waitForTimeout(1500);await p.screenshot({path:process.env.SHOT+'-kampf.png'})}
  console.log('ok',name);await p.close()}
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
