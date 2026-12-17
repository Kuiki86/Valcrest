'use strict';
// Actual dmSample and JSON parser, with simulated model responses.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=require('./helpers/game-source.cjs').html();
function slice(start,end){const a=html.indexOf(start),b=html.indexOf(end,a);assert(a>=0&&b>a);return html.slice(a,b)}
const DRR=require('../data/dm-v2-drr.js'),Usage=require('../data/dm-v2-usage.js');
let shown=[],queue=[],requests=[],waits=[],sessions=[],enabled=false,v22=false,neu=false;
const memory=Array.from({length:40},(_,i)=>'Memory '+i);
const sandbox={DM_ROLE_END:'',setTimeout,clearTimeout,S:{memory,day:1,kanon:[]},STY:()=>({conseq:[]}),ValcrestPromptV22:{compose(p,ctx,on){assert.equal(on,true);assert.equal(ctx.due.length,0);return {prompt:p+' V22'}}},dmUsage:Usage.create({storage:null}),ValcrestDRR:{create(records){const session=DRR.create(records);sessions.push(session);return session}},localStorage:{getItem:k=>((k==='valcrest.dmV2.drr'&&enabled)||(k==='valcrest.dmV22.prompt'&&v22)||(k==='valcrest.dmNeu'&&neu))?'1':null},buildPrompt:()=> 'TEST JSON',dmTier:(a,p,t)=>t?'default':'quick',liveUpdate(e){shown.push(e.text)},sleepMs:async n=>waits.push(n),getSample:async()=>async(p,o)=>{requests.push({p,o});assert(queue.length,'Unexpected model request');const next=queue.shift();if(typeof next==='object'&&next.code)throw next;if(o.onText){shown.push(null);o.onText({text:next})}return {text:next}}};
vm.createContext(sandbox);
vm.runInContext(slice('function extractNarr(','function heroSheet()')+'\n'+slice('const DM_FLOSKELN=','function dmFaultsRecord(')+'\n'+slice('// Feststehende Ergebnisse der vorigen Züge','function dmFaultHtml(')+'\n'+slice('async function dmSample(','/* ============ Erzähler-Modell'),sandbox);
function setup(items,drr=false){queue=items.slice();requests=[];waits=[];sessions=[];enabled=drr}
const run=()=>sandbox.dmSample({kind:'work'},{text:''});
const ok='{"narration":"Die Werkstatt ist offen.","options":[]}';
(async()=>{
 setup(['invalid','invalid',ok]);
 assert.equal((await run()).j.narration,'Die Werkstatt ist offen.');
 assert.equal(requests.length,3);assert.deepEqual(waits,[2000,4000]);
 assert.equal(requests[0].o.usageTurn,requests[2].o.usageTurn);
 assert.equal(requests[0].o.requestBudget.remaining,12);
 assert.equal(requests[0].o.requestBudget,requests[2].o.requestBudget);
 assert.deepEqual(requests.map(r=>r.o.modelTier),['quick','default','default']);
 setup([{code:'rate_limited'},ok]);
 await run();assert.deepEqual(waits,[5000]);
 setup([{code:'overloaded'},{code:'overloaded'},ok]);
 await run();assert.deepEqual(waits,[5000,15000],'Überlastung: länger warten');
 // Aufgebrauchtes Anfragebudget verdeckt den eigentlichen Grund nicht.
 setup([{code:'overloaded'},{code:'request_budget'}]);await assert.rejects(run(),e=>e.code==='overloaded'&&e.tries===1);
 for(const code of ['not_granted','forbidden','permission_denied','auth','billing','model','request_budget']){
  setup([{code}]);await assert.rejects(run(),e=>e.code===code);assert.equal(requests.length,1);
 }
 setup(['invalid','invalid','invalid']);
 await assert.rejects(run(),e=>e.code==='parse');assert.equal(requests.length,3);
 setup(['{"drr":["mem0"]}','{"drr":["mem1"]}',ok],true);
 await run();assert.equal(requests.length,3);
 assert(requests[0].p.includes('mem19'));assert(!requests[0].p.includes('mem20'));
 assert(requests[1].p.includes('Memory 10'));assert(requests[2].p.includes('Memory 11'));
 assert(!requests[2].p.includes('OPTIONALE RÜCKFRAGE'));
 assert(!requests[2].p.includes('Memory 30'));assert(sessions[0].summary().closed);
 setup(['{"drr":["mem999"]}','{"drr":["mem999"]}',ok],true);
 await run();assert(requests[2].p.includes('unavailable'));assert.equal(sessions[0].summary().count,0);
 setup(['{"drr":["mem0"]}',ok],false);
 await run();assert.equal(sessions.length,0);assert(!requests[0].p.includes('OPTIONALE RÜCKFRAGE'));
 v22=true;setup([ok]);await run();assert.equal(requests[0].p,'TEST JSON V22');
 // Since 08.12.2026 V2.2 is always on (pure wording compression); the old flag no longer switches it off.
 v22=false;setup([ok]);await run();assert.equal(requests[0].p,'TEST JSON V22');
 // Exercise the real browser modules (UMD globals), not only the compose spy.
 const realBase='TEST JSON\n1 Silber = 50 Kupfer, 1 Gold = 10 Silber = 500 Kupfer, 1 Krone (Platinmünze mit königlichem Wappen) = 125 Gold.';
 sandbox.buildPrompt=()=>realBase;
 vm.runInContext(fs.readFileSync('data/dm-v22-prompt.js','utf8'),sandbox);
 v22=true;setup([ok]);await run();
 const optimized=requests[0].p;
 v22=false;setup([ok]);await run();assert.equal(requests[0].p,optimized,'flag off: still optimized');
 assert.notEqual(optimized,realBase);
 assert(optimized.includes('1 Silber=50 Kupfer; 1 Gold=10 Silber=500 Kupfer; 1 Krone (Platin, Königswappen)=125 Gold.'));
 assert(optimized.startsWith('TEST JSON'));
 setup(['{"drr":["mem0"]}',ok],true);await run();
 assert(requests[0].p.startsWith(optimized));assert(requests[1].p.includes('Memory 10'));
 v22=false;setup([ok]);await run();assert.equal(requests[0].p,optimized);
 v22=true;vm.runInContext('globalThis.ValcrestPromptV22 = undefined',sandbox);assert.equal(vm.runInContext('typeof globalThis.ValcrestPromptV22',sandbox),'undefined');setup([ok]);await run();assert.equal(requests[0].p,realBase);
 // Neue Reihenfolge mit Antwortschema: nur mit Schalter, nur bei erkanntem Aufbau, ohne Modul wie bisher.
 vm.runInContext(fs.readFileSync('data/dm-v22-prompt.js','utf8'),sandbox);
 vm.runInContext(fs.readFileSync('data/dm-prompt-order.js','utf8'),sandbox);
 const fixture='ANTWORTFORMAT (JSON): narration, options Pflicht; null/leere Felder, 0, false weglassen.\nquest: {"add":{"id":"kurz-id","title":"","goal":"","giver":"","reward":""}} | {"update":{"id":"","note":""}} | {"done":"id"}.';
 sandbox.buildPrompt=()=>fixture;
 v22=false;neu=false;setup([ok]);await run();assert.equal(requests[0].p,fixture);assert(!('schema' in requests[0].o));
 neu=true;setup([ok]);await run();assert.equal(requests[0].p,fixture,'unbekannter Aufbau bleibt unverändert');assert.deepEqual([...requests[0].o.schema.required],['absicht','narration','options']);
 setup([ok],true);await run();assert(!('schema' in requests[0].o),'Rückfragen brauchen ein eigenes Format');
 const ordered=['Du bist der Dungeonmaster von Test.','','HERKUNFT DES HELDEN','Knappe','','WÄHRUNG','Geld. Der Held hat 2 Gold. Ende.','','REGELN FÜR DICH','- Regel','','HELD','Mira','','ORT UND ZEIT','07:10 Uhr','','MISSIONEN','- keine','','FIGUREN','- keine','','BISHERIGE EREIGNISSE','- nichts','','AKTUELL','Los.','','ANTWORTFORMAT (JSON): x','','REGIEREGELN (verbindlich): y'].join('\n');
 sandbox.buildPrompt=()=>ordered;setup([ok]);await run();const n=requests[0].p;assert(n.indexOf('ANTWORTFORMAT')<n.indexOf('HERKUNFT')&&n.indexOf('HERKUNFT')<n.indexOf('07:10 Uhr')&&n.indexOf('07:10 Uhr')<n.indexOf('\nAKTUELL\n')&&n.includes('\nDer Held hat 2 Gold.\n'));
 sandbox.buildPrompt=()=>fixture;
 neu=false;setup([ok]);await run();assert.equal(requests[0].p,fixture);
 neu=true;vm.runInContext('globalThis.ValcrestPromptOrder=undefined',sandbox);setup([ok]);await run();assert.equal(requests[0].p,fixture);
 neu=false;
 // Szenensprung vor dem Lesen abfangen (Fall 10.12.: Bibliothek → Übungsarena): Absicht steht vor der Erzählung,
 // die gesprungene Erzählung wird nie angezeigt, ein einziger Neuversuch mit KORREKTUR folgt.
 neu=false;sandbox.buildPrompt=()=>'TEST JSON';
 vm.runInContext(`S.srt={on:true,cur:'HN01-S03'};U={srt:{sc:{'HN01-S03':{t:'Übungsarena'}}}};S.log=[{who:'dm',text:'Am Tresen blickt die Bibliothekarin auf.'},{who:'you',text:'Ich frage nach einem Buch über Runenmechanik.'}];`,sandbox);
 const jumpA='{"absicht":"Die Novizin zur Übungsarena führen","narration":"Der feine Sand der Übungsarena knirscht unter deinen Stufen.","options":[]}';
 const stayA='{"absicht":"Die Frage nach dem Buch beantworten","narration":"Die Bibliothekarin schüttelt den Kopf: Das Buch ist verliehen.","options":[]}';
 const ask=()=>sandbox.dmSample({kind:'free',text:'Ich frage nach einem Buch über Runenmechanik.'},{text:''});
 setup([jumpA,stayA]);shown=[];let res=await ask();
 assert.equal(requests.length,2);assert.match(requests[1].p,/KORREKTUR: .*Übungsarena/);assert(!requests[0].p.includes('KORREKTUR'));
 assert.equal(res.j.narration,'Die Bibliothekarin schüttelt den Kopf: Das Buch ist verliehen.');
 assert(!shown.some(t=>t&&t.includes('Sand der Übungsarena')),'gesprungene Erzählung nie angezeigt');assert.deepEqual(waits,[],'kein Warten beim Neuversuch');
 // Auch der zweite Sprung bleibt unsichtbar. Kein dritter Versuch.
 setup([jumpA,jumpA]);shown=[];
 await assert.rejects(ask(),err=>err.code==='sprung');
 assert.equal(requests.length,2);
 assert(!shown.some(t=>t&&t.includes('Übungsarena')));
 assert.deepEqual(waits,[]);
 // Spieler geht selbst zur Arena: kein Abfangen.
 setup([jumpA]);await sandbox.dmSample({kind:'free',text:'Ich gehe zur Übungsarena.'},{text:''});assert.equal(requests.length,1);
 // Ohne Story-Szene: kein Abfangen.
 vm.runInContext(`S.srt=null`,sandbox);setup([jumpA]);await ask();assert.equal(requests.length,1);
 // Feststehende Ergebnisse des vorigen Zugs.
 vm.runInContext(`S.log=[{who:'you',text:'a'},{who:'dm',text:'x'},{who:'you',text:'Ich frage nach dem Buch.'},{who:'roll',text:'Nachforschung: W20 7 +3 = 10 → Misserfolg',ok:false},{who:'dm',text:'Sie findet nichts.'},{who:'you',text:'Ich gehe.'},{who:'dm',text:'',live:true}]`,sandbox);
 assert.equal(sandbox.dmLastFact({kind:'free',say:'Ich gehe.'}),'\nFESTSTEHEND (Ergebnisse der vorigen Züge, nicht umdeuten oder wiederholen): Probe Nachforschung: W20 7 +3 = 10 → Misserfolg (misslungen)');
 assert.equal(sandbox.dmLastFact({kind:'roll'}),'');
 vm.runInContext(`S.log.splice(-1,0,{who:'roll',text:'Heimlichkeit: W20 12 = 12 → Erfolg',ok:true})`,sandbox);
 assert(!sandbox.dmLastFact({kind:'option',say:'Ich gehe.',rollTxt:'Heimlichkeit: W20 12 = 12 → Erfolg'}).includes('Heimlichkeit'),'aktuelle Probe nicht als vorige');
 vm.runInContext(`S.log=[{who:'you',text:'a'},{who:'roll',text:'alt',ok:true},{who:'dm',text:'x'},{who:'you',text:'b'},{who:'dm',text:'y'},{who:'you',text:'c'},{who:'dm',text:'',live:true}]`,sandbox);
 assert.equal(sandbox.dmLastFact({kind:'free',say:'c'}),'','nur der vorige Zug');
 assert.equal(sandbox.dmAbsicht('{"absicht":"Zur \\"Arena\\" gehen","narration":"'),'Zur \\"Arena\\" gehen');assert.equal(sandbox.dmAbsicht('{"absicht":"unvollständ'),null);
 // Spielerrolle-Erinnerung steht als allerletzte Zeile jeder Anfrage, auch nach KORREKTUR.
 sandbox.DM_ROLE_END='\nERINNERUNG: Spieler bestimmt.';setup([ok]);await run();assert(requests[0].p.endsWith('\nERINNERUNG: Spieler bestimmt.'));
 vm.runInContext(`S.srt={on:true,cur:'HN01-S03'};S.log=[{who:'dm',text:'Am Tresen.'}]`,sandbox);setup([jumpA,stayA]);await ask();assert(requests[1].p.endsWith('\nERINNERUNG: Spieler bestimmt.'));assert(requests[1].p.includes('KORREKTUR'));
 sandbox.DM_ROLE_END='';
 console.log('Host DM sample: retry ceiling, backoff, terminal errors, shared usage group and bounded DRR passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
