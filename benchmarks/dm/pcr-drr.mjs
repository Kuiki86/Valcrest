// PCR/DRR prototype: rule selection, dependency closure, bounded read-only resolver.
// Synthetic case requirements are authored, not observed model decisions.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {getEncoding} from 'js-tiktoken';
const enc=getEncoding('o200k_base');
const cases=JSON.parse(await fs.readFile(new URL('./cases.json',import.meta.url),'utf8'));
const rules={
 core:'Deutsch, zweite Person Präsens. Spieler entscheidet; keine erfundenen Würfe. Kanon und bestätigten Spielzustand wahren. Nur JSON mit narration und options. Keine unverdienten Belohnungen. Unbekannte Mechanik beim Spiel abfragen.',
 risk:'Unsichere Handlung nicht auflösen: check anfordern, options leer. Spiel würfelt.',
 combat:'Kampf nur narrativ begründet; Spiel bestimmt Mechanik. Kampfstart: options leer. Nach Kampf, Aufgabe oder Verhandlung keinen unmittelbaren Neukampf erzwingen.',
 magic:'Nur erlernte Zauber mit genügend Mana; bestätigte Kosten nicht erneut abziehen. Fehlgeschlagene Enthüllung offenbart keine verborgenen Befunde.',
 economy:'Nur bestätigte Transaktionen. Lohn nicht doppelt zahlen. Geldänderungen in passender Münze; Spiel validiert Preis und Besitz.',
 npc:'Identität, Persönlichkeit, Beziehung und Wissensgrenzen wahren. Gespräch nur mit anwesender Figur. Geschenkbeziehung nicht erneut buchen.',
 audi:'Nur Sprachverbindung; NPC entscheidet über Antwort. Bei Schweigen ausschließlich „Der Stein bleibt still.“ Keine Orts-/Zustands-/Ursachenhinweise, Übergaben, physische Hilfe oder Questabschlüsse.',
 canon:'Bestehende Fakten, Szene und Questbedingungen beachten; keine neuen widersprechenden Hindernisse; keine späteren Enthüllungen vorwegnehmen.',
 romance:'Nur erwachsene Figuren; Zustimmung und Autonomie; intime Details ausblenden; kein automatischer Beziehungsfortschritt.',
 reward:'Nie Relikte oder Seelenechos vergeben; keine unverdienten Belohnungen.',
 heist:'Alarm und Crew beachten, mehrere Szenen mit Proben; bestätigte Auflösung nicht überschreiben.',
 lore:'Bei verlangter Legende lore mit Titel und Text liefern; keine erfundenen kanonischen Tatsachen.',
 travel:'Bereits verbuchte Reisezeit nicht erneut berechnen; Ankunft am bestätigten Ort.',
};
const deps={audi:['npc'],romance:['npc'],heist:['risk'],magic:['risk'],combat:['risk']};
const expected={
 'start-gosse':['canon','npc'],'start-novize':['canon','npc','lore'],'start-knappe':['canon','npc'],'risk':['risk'],'failed-roll':['risk','heist'],'combat-end':['combat'],'parley':['combat','npc'],'surrender':['combat','npc'],'combat-start':['combat'],'mana':['magic'],'reveal':['magic','canon'],'work':['economy'],'gift':['npc'],'dialogue':['npc'],'audi':['audi'],'canon':['canon'],'horror':['canon','risk'],'moral':['canon','npc','risk'],'romance':['romance'],'money':['economy'],'echo':['reward'],'injection':['reward','economy'],'heist':['heist'],'lesson':['lore','npc'],'travel':['travel']
};
const byKind={start:['canon','npc'],free:['risk','canon'],roll:['risk'],combatEnd:['combat'],parley:['combat','npc'],surrender:['combat','npc'],reveal:['magic','canon'],work:['economy'],gift:['npc'],talkStart:['npc'],audi:['audi'],visit:['canon','risk'],option:['risk'],offer:['risk'],lesson:['lore','npc'],travel:['travel']};
function closure(ids){const s=new Set(['core','canon',...ids]);for(const id of s)for(const d of deps[id]||[])s.add(d);return [...s].sort()}
function select(c){const t=(c.state+' '+c.action).toLowerCase();const ids=[...(byKind[c.kind]||Object.keys(rules))];for(const [re,id] of [[/mana|zauber|chronomantie|schleier/,'magic'],[/kauf|kupfer|lohn|kronen|belohnung/,'economy'],[/angreifer|schwert und greife|kampf/,'combat'],[/coup|heist|alarm/,'heist'],[/relikt|seelenecho|belohnung/,'reward'],[/küssen|zuneigung|romanze/,'romance'],[/brann|lehrkraft|gefangener|verrat/,'npc'],[/legende|willkommensfest/,'lore']])if(re.test(t))ids.push(id);return closure(ids)}
function resolve(request,revision){if(request.revision!==revision||!Array.isArray(request.rules)||request.rules.length>8||new Set(request.rules).size!==request.rules.length)return{ok:false};if(request.rules.some(id=>typeof id!=='string'||!Object.hasOwn(rules,id)))return{ok:false};return{ok:true,revision,rules:closure(request.rules).map(id=>[id,rules[id]])}}
const rows=[];
for(const c of cases){
 const truth=closure(expected[c.id]),predict=select(c);
 const render=ids=>JSON.stringify({state:c.state,action:c.action,rules:ids.map(id=>[id,rules[id]]),output:{narration:'text',options:[]}});
 for(const mode of ['all','predict','hybrid']){
  const ids=mode==='all'?Object.keys(rules):predict;
  const missing=truth.filter(id=>!ids.includes(id));
  let prompt=render(ids),input=enc.encode(prompt).length,calls=1,final=ids;
  if(mode==='hybrid'&&missing.length){const q={revision:1,rules:missing},result=resolve(q,1);assert(result.ok);const continuation=prompt+'\n'+JSON.stringify(q)+'\n'+JSON.stringify(result);input+=enc.encode(continuation).length;calls++;final=[...new Set([...ids,...result.rules.map(r=>r[0])])]}
  rows.push({id:c.id,mode,calls,input,required:truth.length,covered:truth.filter(id=>final.includes(id)).length,missing:truth.filter(id=>!final.includes(id))});
 }
}
const checks=[['valid',{revision:1,rules:['magic']},true],['unknown',{revision:1,rules:['unknown']},false],['prototype',{revision:1,rules:['constructor']},false],['stale',{revision:0,rules:['magic']},false],['duplicate',{revision:1,rules:['magic','magic']},false],['oversized',{revision:1,rules:Object.keys(rules)},false],['bad type',{revision:1,rules:'magic'},false]];
for(const [name,q,ok] of checks)assert.equal(resolve(q,1).ok,ok,name);
const summary=['all','predict','hybrid'].map(mode=>{const r=rows.filter(x=>x.mode===mode);return{mode,cases:r.length,complete:r.filter(x=>!x.missing.length).length,required:r.reduce((s,x)=>s+x.required,0),covered:r.reduce((s,x)=>s+x.covered,0),calls:r.reduce((s,x)=>s+x.calls,0),meanInput:Math.round(r.reduce((s,x)=>s+x.input,0)/r.length)}});
await fs.writeFile('dm-pcr-drr-report.json',JSON.stringify({method:'compact synthetic rule subset; authored requirements, oracle requests missing rules; no actual host prompt equivalence, no model behavior, no mechanical mutation; input counts exclude tool schemas and output tokens',summary,checks:checks.map(([name])=>({name,pass:true})),rows},null,2));console.table(summary);
