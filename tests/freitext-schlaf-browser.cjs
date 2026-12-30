'use strict';
// Sleeping through free text must rest the hero like the sleep button, even when the
// DM answer marks the place unsafe or reports a long time jump (bug 21.12.2026).
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'}),errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.evaluate(()=>{
   tutOpen=()=>{};window.realDM=dm;dm=()=>{};
   newGame({name:'Test',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});
   closeModal();dm=window.realDM;
  });
  const setup=()=>page.evaluate(()=>{S.loc=homeLoc();S.safe=true;S.scene={loc:S.loc,ort:'eigenes Zimmer'};S.combat=null;S.min=23*60;S.awake=20;advMin(4*60);return {exh:H().exh,ok:canSleep()}});
  // Start the turn, then ask for its result: Chromium 145 sometimes drops a promise that the test itself waits for
  // during a memory clean-up ("Promise was collected"), and Playwright reports that as a navigation.
  const run=async(text,j)=>{
   await page.evaluate(([text,j])=>{
    window.turn=null;dmSample=async()=>({j});const before=S.day;
    dm({kind:'free',text,say:text}).then(()=>{window.turn={exh:H().exh,awake:S.awake,min:S.min,day:S.day-before,slept:S.log.some(e=>e.who==='sys'&&/^Du schläfst\./.test(e.text||''))}},e=>{window.turn={error:String(e)}});
   },[text,j]);
   for(let n=0;n<300;n++){const r=await page.evaluate(()=>window.turn);if(r){assert.equal(r.error,undefined);return r}await new Promise(r=>setTimeout(r,50))}
   assert.fail('the turn did not finish');
  };
  let s=await setup();assert(s.exh>0,'hero must be exhausted before sleeping');assert.equal(s.ok,true);
  let r=await run('Ich lege mich schlafen.',{narration:'Du legst dich hin.',minuten:480,safe:false,szene:{ort:'Gasse'},options:[]});
  assert.equal(r.slept,true,'free-text sleep must run the real night');assert.equal(r.exh,0);
  await page.evaluate(()=>{S.log=S.log.filter(e=>!(e.who==='sys'&&/^Du schläfst\./.test(e.text||'')))});
  s=await setup();assert(s.exh>0);
  r=await run('Ich penne jetzt.',{narration:'Du schläfst ein.',minuten:0,safe:true,options:[]});
  assert.equal(r.slept,true,'"pennen" counts as sleeping');assert.equal(r.exh,0);
  // No safe place: the night is refused and the DM cannot skip hours anyway.
  await page.evaluate(()=>{S.log=S.log.filter(e=>!(e.who==='sys'&&/^Du schläfst\./.test(e.text||'')));S.loc=homeLoc()==='hafen'?'gosse':'hafen';S.safe=false;S.scene={loc:S.loc,ort:'Gasse'};});
  const m0=await page.evaluate(()=>S.min);
  r=await run('Ich lege mich schlafen.',{narration:'Hier findest du keine Ruhe.',minuten:480,safe:false,options:[]});
  assert.equal(r.slept,false);assert((r.min-m0+1440)%1440<=60,'refused sleep must not pass the night');
  assert.deepEqual(errors,[]);
  console.log('Free-text sleep: rests like the button, unsafe answer ignored, refusal stays short');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
