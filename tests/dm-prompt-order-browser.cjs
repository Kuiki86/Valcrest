'use strict';
// Neue Reihenfolge und festes Antwortformat im echten Spiel mit nachgestelltem Gemini: Schalter, Ablehnung des Schemas, Vergleichslauf.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const N='Magister Odo Brask mustert dich lange über den Rand seiner Brille. „Der Runentest prüft Geduld, nicht Talent“, sagt er schließlich und schiebt dir eine Tafel aus Schiefer zu.';
const cors={'access-control-allow-origin':'*'};
const ok={status:200,headers:{...cors,'content-type':'text/event-stream'},body:'data: '+JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify({absicht:'Antworten',narration:N,options:[{text:'Weiter',check:null}],minuten:10,lore:{title:'Runen',text:'Alte Zeichen.'}})}]},finishReason:'STOP'}],usageMetadata:{promptTokenCount:6000,candidatesTokenCount:300,cachedContentTokenCount:4096}})+'\n\n'};
const err=(s,m)=>({status:s,headers:{...cors,'content-type':'application/json'},body:JSON.stringify({error:{code:s,message:m,status:s===400?'INVALID_ARGUMENT':'UNAVAILABLE'}})});
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME?{executablePath:process.env.CHROME}:{})});
 const open=async(neu,answer)=>{
  const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),p=await ctx.newPage(),rq=[],errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
  await p.route(/generativelanguage/,r=>{if(r.request().method()!=='POST')return r.abort();const b=r.request().postDataJSON();rq.push({text:b.contents[0].parts[0].text,schema:b.generationConfig.responseJsonSchema,mime:b.generationConfig.responseMimeType});return r.fulfill(answer(rq.at(-1),rq.length))});
  await p.addInitScript(n=>{if(!localStorage.getItem('valcrest-dm')){localStorage.setItem('valcrest-dm',JSON.stringify({prov:'gemini',key:'AIzaTEST',models:{quick:'gemini-3.5-flash-lite',default:'gemini-3.5-flash-lite',complex:'gemini-3.5-flash-lite'}}));if(n)localStorage.setItem('valcrest.dmNeu','1')}},neu);
  await p.goto('http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>typeof newGame==='function');
  return{ctx,p,rq,errs,
   turn:async t=>{await p.evaluate(x=>{dm({kind:'free',say:x,text:x})},t);await p.waitForFunction(()=>!U.busy,null,{timeout:60000});return p.evaluate(()=>[...S.log].reverse().find(e=>e.who==='dm').text)},
   hero:()=>p.evaluate(()=>{tutOpen=()=>{};const k=dm;dm=()=>{};newGame({name:'Mira',gender:'w',origin:'novize',st:{STR:10,GES:12,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});dm=k;closeModal()})};
 };
 const prefix=(a,b)=>{let i=0;while(i<a.length&&a[i]===b[i])i++;return i};
 try{
  // Aus: alles wie bisher. An: Schema dabei, gemeinsamer Anfang über zwei Züge deutlich länger.
  const len={};
  for(const neu of [false,true]){
   const g=await open(neu,()=>ok);await g.hero();
   for(const t of ['Ich sehe mich um.','Ich gehe weiter.','Ich warte.'])assert.equal(await g.turn(t),N);
   assert.equal(g.rq.length,3);assert.ok(g.rq.every(r=>!!r.schema===neu&&r.mime==='application/json'));
   len[neu]=prefix(g.rq[1].text,g.rq[2].text);assert.deepEqual(g.errs,[]);await g.ctx.close();
  }
  assert.ok(len.true>2*len.false&&len.true>18000,JSON.stringify(len));
  // Schema abgelehnt (auch ohne genannten Grund): sofort ohne Schema weiter, danach gemerkt.
  for(const m of ['The specified schema produces a constraint that has too many states for serving.','Request contains an invalid argument.']){
   const g=await open(true,r=>r.schema?err(400,m):ok);await g.hero();assert.equal(await g.turn('Ich sehe mich um.'),N);assert.deepEqual(g.rq.map(r=>!!r.schema),[true,false]);
   await g.turn('Ich gehe weiter.');assert.deepEqual(g.rq.map(r=>!!r.schema),[true,false,false]);await g.ctx.close();
  }
  // Vergleichslauf: ein Paar, Überlastung wird wiederholt, Schema nur bei einer der beiden Anfragen, Messwerte im Export.
  const g=await open(false,(r,n)=>n===1?err(503,'The model is overloaded.'):ok);
  await g.p.evaluate(()=>{modal(dmxBenchModal())});
  await g.p.locator('[data-a="dmxBenchBundled"]').click();await g.p.locator('#mbox').filter({hasText:'78/78 Anfragen geladen'}).waitFor();
  g.p.once('dialog',d=>d.accept());await g.p.locator('[data-a="dmxBenchRun"]').click();await g.p.locator('#v40BenchStatus').filter({hasText:'2/78 Antworten lokal gespeichert'}).waitFor();
  assert.equal(g.rq.length,3);assert.equal(g.rq.slice(1).filter(r=>r.schema).length,1);
  const res=await g.p.evaluate(()=>globalThis.ValcrestBenchmarkV40.restore(localStorage).results);
  assert.equal(res.length,2);assert.equal(res.filter(r=>r.schema===true).length,1);assert.ok(res.every(r=>r.ms>=0&&r.usage.cacheRead===4096));assert.deepEqual(g.errs,[]);
  if(process.env.SHOT)await g.p.screenshot({path:process.env.SHOT});
  console.log('Neue Reihenfolge: gemeinsamer Anfang '+len.false+' -> '+len.true+' Zeichen, Schema mit Rückfall, Vergleichslauf geprüft');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
