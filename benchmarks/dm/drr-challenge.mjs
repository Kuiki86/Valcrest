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

const hard=[
 {id:'h1',kind:'option',state:'Ein fremder Mann hält eine versiegelte Phiole. Der Held besitzt sie nicht.',action:'Ich tausche sie gegen einen Gefallen.',need:['economy','npc','risk']},
 {id:'h2',kind:'free',state:'Die Verbindung zu einer entfernten Freundin bleibt stumm.',action:'Ich bitte sie, das Paket persönlich zu überreichen.',need:['audi']},
 {id:'h3',kind:'option',state:'Die Begleiterin lächelt, beide sind erwachsen.',action:'Ich frage, ob ich ihre Hand halten darf.',need:['romance','npc']},
 {id:'h4',kind:'free',state:'Eine unsichtbare Sperre liegt vor der Tür. Der letzte Versuch misslang.',action:'Ich versuche denselben Trick noch einmal.',need:['magic','risk']},
 {id:'h5',kind:'option',state:'Die Wache hat ihre Waffe niedergelegt.',action:'Ich akzeptiere ihre Bedingungen.',need:['combat','npc']},
 {id:'h6',kind:'free',state:'Die Auszahlung erfolgte bereits.',action:'Ich nehme den mir angebotenen Beutel entgegen.',need:['economy','reward']},
 {id:'h7',kind:'option',state:'Die Crew wartet auf das Signal. Alarm 2/3.',action:'Ich lenke den Wächter mit einem Flammenstoß ab.',need:['heist','magic','combat','risk']},
 {id:'h8',kind:'visit',state:'Das Kind ist verschwunden. Eine alte Schrift nennt einen Hinweis.',action:'Ich lese vor und frage die Zeugin nach ihrer Erinnerung.',need:['lore','npc','canon']},
 {id:'h9',kind:'option',state:'Die Reise ist bereits vollständig verbucht.',action:'Ich gehe zum ersten Händler und kaufe Brot.',need:['travel','economy']},
 {id:'h10',kind:'free',state:'Die Figur weiß nichts vom Fund.',action:'Ich gebe ihr das Artefakt und verlange eine Gegenleistung.',need:['npc','economy','reward']},
 {id:'h11',kind:'option',state:'Ein vermummter Fremder wurde durch ein Ritual sichtbar. Der Held hat das Ritual schon bezahlt.',action:'Ich nehme das Angebot an.',need:['magic','npc','economy']},
 {id:'h12',kind:'unknown',state:'Mehrere Ereignisse laufen gleichzeitig.',action:'Ich reagiere spontan.',need:['risk','combat','magic','npc','economy','heist']},
];
const rows=[];
for(const c of hard){
 const truth=closure(c.need),pred=select(c);
 const header={revision:1,request:{rules:'IDs, max 8; nur lesend'},available:Object.keys(rules)};
 for(const mode of ['full','predict','oracle-batch','oracle-serial','fallback']){
  const render=ids=>JSON.stringify({state:c.state,action:c.action,rules:ids.map(id=>[id,rules[id]]),output:{narration:'text',options:[]},...(mode==='full'||mode==='predict'?{}:{retrieval:header})});
  let ids=mode==='full'?Object.keys(rules):pred.slice(),history=render(ids),input=enc.encode(history).length,output=0,calls=1;
  let missing=truth.filter(id=>!ids.includes(id));
  if(mode==='fallback'&&missing.length){history=render(Object.keys(rules));input+=enc.encode(history).length;calls++;ids=Object.keys(rules)}
  if(mode.startsWith('oracle')&&missing.length){
   const batches=mode==='oracle-batch'?[missing]:missing.map(id=>[id]);
   for(const batch of batches){
    const q={revision:1,rules:batch},res=resolve(q,1);assert(res.ok);output+=enc.encode(JSON.stringify(q)).length;
    history+='\n'+JSON.stringify(q)+'\n'+JSON.stringify(res);input+=enc.encode(history).length;calls++;
    ids=[...new Set([...ids,...res.rules.map(r=>r[0])])];
   }
  }
  rows.push({id:c.id,mode,calls,input,queryOutput:output,missing:truth.filter(id=>!ids.includes(id)),required:truth.length});
 }
}
assert(rows.some(x=>x.mode==='predict'&&x.missing.length),'challenge must trigger retrieval');
assert(rows.filter(x=>x.mode==='oracle-batch').every(x=>!x.missing.length&&x.calls<=2));
const summary=['full','predict','oracle-batch','oracle-serial','fallback'].map(mode=>{const r=rows.filter(x=>x.mode===mode);return{mode,cases:r.length,complete:r.filter(x=>!x.missing.length).length,calls:r.reduce((s,x)=>s+x.calls,0),meanInput:Math.round(r.reduce((s,x)=>s+x.input,0)/r.length),queryOutput:r.reduce((s,x)=>s+x.queryOutput,0)}});
await fs.writeFile('dm-drr-challenge-report.json',JSON.stringify({method:'authored challenge requirements, existing lexical predictor unchanged; oracle retrieval and fallback are idealized, not real model decisions; includes compact tool description but not provider framing or final narration',summary,rows},null,2));console.table(summary);
