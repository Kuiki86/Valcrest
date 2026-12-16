"use strict";
// Abbruch nach vollständig gelesener Erzählung: Text bleibt (kein neuer, anderer Text). Unvollständig: neuer Versuch mit sichtbarem Grund.
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const NARR='Magister Odo Brask mustert dich lange über den Rand seiner Brille. „Der Runentest prüft Geduld, nicht Talent“, sagt er schließlich und schiebt dir eine Tafel aus Schiefer zu.';
const GOOD={narration:NARR,options:[{text:'Ich nehme die Tafel.',check:null}],minuten:10};
const sse=(txt,cutAt)=>{const src=cutAt==null?txt:txt.slice(0,cutAt);const parts=[];for(let i=0;i<src.length;i+=40)parts.push(src.slice(i,i+40));let out=parts.map((t,i)=>'data: '+JSON.stringify({candidates:[{content:{parts:[{text:t}]},...(cutAt==null&&i===parts.length-1?{finishReason:'STOP'}:{})}],usageMetadata:{promptTokenCount:100,candidatesTokenCount:10}})+'\n\n').join('');
 // Abbruch mitten im Stream: Anbieter meldet einen Serverfehler.
 if(cutAt!=null)out+='data: '+JSON.stringify({error:{code:503,message:'Der Dienst ist überlastet.'}})+'\n\n';return out};
const FULL=JSON.stringify(GOOD),AFTER=FULL.indexOf('"options"'),INSIDE=FULL.indexOf('Geduld');
async function run(browser,replies,probe,pre){
 const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
 const p=await ctx.newPage(),errs=[],reqs=[];p.on("pageerror",e=>errs.push(e.message));
 await ctx.route(u=>u.hostname!=="127.0.0.1"&&!/generativelanguage\.googleapis\.com/.test(u.href),r=>r.abort());
 await p.route(/generativelanguage\.googleapis\.com/,async route=>{const body=route.request().url()+'\n'+(route.request().postData()||'');const n=reqs.length;reqs.push(body);const rep=replies[Math.min(n,replies.length-1)];
  if(rep.delay)await new Promise(r=>setTimeout(r,rep.delay));
  await route.fulfill({status:200,headers:{'content-type':'text/event-stream','access-control-allow-origin':'*'},body:sse(rep.text,rep.cut)})});
 await p.addInitScript(()=>{localStorage.setItem('valcrest-dm',JSON.stringify({prov:'gemini',key:'AIzaTEST',models:{quick:'gemini-3.5-flash-lite',default:'gemini-3.5-flash-lite',complex:'gemini-3.5-flash-lite'}}))});
 await p.goto("http://127.0.0.1:8765/index.html");
 await p.waitForFunction(()=>typeof newGame==='function');
 // Die automatische Eröffnung würde die erste simulierte Antwort vor der eigentlichen Aktion verbrauchen.
 await p.evaluate(()=>{
  tutOpen=()=>{};
  const startTurn=dm;
  dm=()=>{};
  try{
   newGame({name:'Mira',gender:'w',origin:'gosse',st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});
  }finally{dm=startTurn}
  closeModal();
 });
 assert.equal(reqs.length,0,'Die Testaktion muss die erste Anfrage auslösen');
 if(pre)await pre(p);
 await p.evaluate(()=>{dm({kind:'free',say:'Nach dem Runentest fragen.',text:'Die Heldin fragt nach dem Runentest.'})});
 const out=await probe(p,reqs);
 const fin=await p.evaluate(()=>{const e=[...S.log].reverse().find(row=>row.who==='dm')||{};return {busy:!!U.busy,live:!!e.live,text:e.text||'',err:e.err||'',opts:(S.opts||[]).map(o=>o.t||o.text)}});
 assert.deepEqual(errs,[]);await ctx.close();return {fin,reqs,out};
}
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  // 1) Abbruch nach vollständiger Erzählung -> genau dieser Text bleibt, Option „Weiter“, kein zweiter Aufruf.
  let r=await run(browser,[{text:FULL,cut:AFTER}],async p=>{await p.waitForFunction(()=>!U.busy,null,{timeout:30000})});
  assert.equal(r.reqs.length,1);
  assert.equal(r.fin.text,NARR);assert.deepEqual(r.fin.opts,['Weiter']);assert.equal(r.fin.err,'');
  // 2) Abbruch mitten in der Erzählung -> Ersatzmodell desselben Anbieters springt im selben Versuch ein.
  r=await run(browser,[{text:FULL,cut:INSIDE},{text:FULL}],async p=>{await p.waitForFunction(()=>!U.busy,null,{timeout:30000})});
  assert.equal(r.reqs.length,2);
    const mdl=x=>(x.match(/models\/([^:]+):/)||[])[1];assert.equal(mdl(r.reqs[0]),'gemini-3.5-flash-lite');assert.equal(mdl(r.reqs[1]),'gemini-4-hydrogen','zweiter Aufruf mit Ersatzmodell');
  assert.equal(r.fin.text,NARR);assert.deepEqual(r.fin.opts,['Ich nehme die Tafel.']);
  // 2b) Ersatz scheitert auch -> neuer Versuch, der Grund steht in der Statuszeile.
  r=await run(browser,[{text:FULL,cut:INSIDE},{text:FULL,cut:INSIDE},{text:FULL,cut:INSIDE},{text:FULL,delay:3000}],async p=>{
   await p.waitForFunction(()=>/Versuch 2 von 3/.test((S.log.slice(-1)[0]||{}).text||''),null,{timeout:30000});
   const mid=await p.evaluate(()=>(S.log.slice(-1)[0]||{}).text);
   await p.waitForFunction(()=>!U.busy,null,{timeout:40000});return {mid};
  });
  assert.match(r.out.mid,/Versuch 2 von 3 – /,'Grund sichtbar');
  assert.equal(r.fin.text,NARR);
  // 3) Gültige Antwort: ein Aufruf, volle Optionen.
  r=await run(browser,[{text:FULL}],async p=>{await p.waitForFunction(()=>!U.busy,null,{timeout:30000})});
  assert.equal(r.reqs.length,1);assert.equal(r.fin.text,NARR);assert.deepEqual(r.fin.opts,['Ich nehme die Tafel.']);
  // 4) Englisch (experimentell) über das Auswahlfeld: Prompt enthält den Sprachblock, Auswahl bleibt gespeichert.
  r=await run(browser,[{text:FULL}],async p=>{await p.waitForFunction(()=>!U.busy,null,{timeout:30000});return p.evaluate(()=>localStorage.getItem('valcrest.dmLang'))},async p=>{
   await p.evaluate(()=>modal(dmxModal()));await p.locator('#dmLangSel').selectOption('en');
   await p.locator('#mbox').filter({hasText:'Nur der Dungeonmaster erzählt auf Englisch'}).waitFor();await p.evaluate(()=>closeModal())});
  assert.equal(r.out,'en');assert.ok(r.reqs[0].includes('OUTPUT LANGUAGE: ENGLISH'),'Sprachblock im Prompt');
  r=await run(browser,[{text:FULL}],async p=>{await p.waitForFunction(()=>!U.busy,null,{timeout:30000})});
  assert.ok(!r.reqs[0].includes('OUTPUT LANGUAGE'),'Standard bleibt Deutsch');
  // Recurring scene jumps after the single correction never become story text.
  const jumped=JSON.stringify({...GOOD,absicht:'Zur Übungsarena wechseln.',narration:'Die Übungsarena öffnet sich vor dir.'});
  r=await run(browser,[{text:jumped}],async p=>{await p.waitForFunction(()=>!U.busy,null,{timeout:30000})},async p=>{
   await p.evaluate(async()=>{await srtIndex();S.srt={on:1,fam:'HN',cur:'HN01-S03',done:[]}});
  });
  assert.equal(r.reqs.length,2);
  assert.doesNotMatch(r.fin.text,/öffnet sich vor dir/);
  assert.match(r.fin.err,/übersprungen/i);
  // Repair the quote in the actual DM pipeline while retaining original options.
  const missingQuote=JSON.stringify({...GOOD,narration:'Nimm die Tafel, ruft er.'});
  const repairedQuote=JSON.stringify({narration:'„Nimm die Tafel“, ruft er.',options:[{text:'Fremde Option'}]});
  r=await run(browser,[{text:missingQuote},{text:repairedQuote}],async p=>{await p.waitForFunction(()=>!U.busy,null,{timeout:30000})});
  assert.equal(r.reqs.length,2);
  assert.equal(r.fin.text,'„Nimm die Tafel“, ruft er.');
  assert.deepEqual(r.fin.opts,['Ich nehme die Tafel.']);
  console.log('PASS chromium DM-Abbruch: gelesene Erzählung bleibt, unvollständige wird mit Grund neu versucht; Englisch per Auswahl');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
