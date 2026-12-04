// Generate blinded model-input bundles from actual captured Valcrest prompts.
// A/B is ONLY conservative seven-rule compaction, not the combined synthetic architecture.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const report=JSON.parse(await fs.readFile('dm-base-sections-report.json','utf8'));
const captures=(await fs.readdir('.')).filter(x=>/^dm-runtime-capture-.*\.json$/.test(x)).sort();
let capture;for(const f of captures){const r=JSON.parse(await fs.readFile(f,'utf8'));if(r.hostSha===report.hostSha&&r.rows.length===25&&r.rows.every(x=>typeof x.prompt==='string'&&x.profile))capture=r}
assert(capture,'matching actual capture required');
const digest=s=>createHash('sha256').update(s).digest('hex');
const jobs=[],key=[];
for(const r of capture.rows){
 const candidate=report.rows.find(x=>x.id===r.id);assert(candidate&&typeof candidate.candidate==='string');
 const versions=[['original',r.prompt],['compact',candidate.candidate]];
 for(const [variant,prompt] of versions){const task=digest('v1.6-pilot:'+r.id+':'+variant).slice(0,12);jobs.push({task,prompt,sha256:digest(prompt)});key.push({task,id:r.id,variant,sha256:digest(prompt)})}
}
jobs.sort((a,b)=>a.task.localeCompare(b.task));key.sort((a,b)=>a.task.localeCompare(b.task));
assert.equal(new Set(jobs.map(x=>x.task)).size,50);
await fs.mkdir('dm-model-pilot',{recursive:true});
await fs.mkdir('dm-model-pilot/inputs',{recursive:true});
for(const j of jobs)await fs.writeFile('dm-model-pilot/inputs/'+j.task+'.txt',j.prompt);
await fs.writeFile('dm-model-pilot/tasks.json',JSON.stringify({version:'V1.6-pilot',tasks:jobs.map(({prompt,...j})=>j)},null,2));
await fs.writeFile('dm-model-pilot-key.json',JSON.stringify({version:'V1.6-pilot',hostSha:capture.hostSha,threadPolicy:capture.threadPolicy,key},null,2));
await fs.writeFile('dm-model-pilot/README.md',`# Valcrest V1.6 – Modellpilot

50 Aufgaben: 25 reale Hostprompts, je zwei Varianten. Jede TXT-Datei unverändert als einzige Benutzeranfrage in einem frischen, unabhängigen Chat verwenden. Kein Projektkontext, keine alten Antworten, kein Webzugriff oder zusätzliche Anweisungen. Modell und tatsächlich eingestellte Denkintensität dokumentieren. Jede Aufgabe einmal pro Profil im ersten Pilot, keine selektiven Wiederholungen; Fehlschläge und Abbrüche mit erfassen. Antwort unverändert speichern (auch ungültiges JSON). Dieselben Aufgaben in allen Profilen verwenden. Reihenfolge der Aufgaben anhand der Task-ID; keine Zuordnungstabelle an das Testmodell weitergeben. Separate Modelle müssen manuell ausgewählt oder über echte APIs aufgerufen werden.

Ergebnisformat pro Profil: JSON mit model, configuration, runId und responses:[{task,raw,status}], status ok/error/timeout; raw ist der unveränderte Antworttext. Optional tatsächlich gemessene Zeit und vom Anbieter gemeldete Tokenzahlen separat erfassen. Keine geschätzten Werte als Messungen ausgeben.

Die getrennte Zuordnungstabelle wird erst nach Antwortabgabe zur Auswertung verwendet. Der Pilot vergleicht ausschließlich Original und sieben konservativ gekürzte Regeln, nicht die gesamte neue Architektur. Ein vollständiger kombinierter Hostprompt muss noch entwickelt und validiert werden. ChatGPT-UI-Tests sind nicht vollständig kontrollierte API-Experimente (Systemkontext, Modellrouting, Einstellungen). Denkintensität ist keine Modellidentität. Keine Übertragung von Resultaten auf Fremdmodelle ohne deren eigene Tests.
`);
console.log(JSON.stringify({tasks:jobs.length,scenarios:capture.rows.length,hostSha:capture.hostSha,paired:true,apiCalls:0}));
