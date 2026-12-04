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

/* Compare conservative action-family routing against original lexical routing.
   Broad routing is deliberately independent of challenge text and expected labels. */
const families={start:['npc','lore','reward'],free:['risk','magic','combat','npc','economy','reward','audi','heist','romance','lore','travel'],option:['risk','magic','combat','npc','economy','reward','audi','heist','romance','lore','travel'],visit:['risk','npc','lore','magic','combat','travel'],offer:['risk','npc','economy','heist','reward'],roll:['risk','magic','combat','heist'],talkStart:['npc','romance','economy','lore','reward'],combatEnd:['combat','reward','magic'],parley:['combat','npc','economy'],surrender:['combat','npc','economy'],work:['economy','reward'],gift:['npc','economy'],audi:['audi'],reveal:['magic'],lesson:['lore','npc','magic'],travel:['travel','risk','combat','npc']};
const groups=[...cases.map(c=>({...c,need:expected[c.id],group:'original'})),...hard.map(c=>({...c,group:'challenge'}))];
const rows=[];
for(const c of groups){
 const truth=closure(c.need);
 for(const mode of ['full','lexical','family','family-hybrid']){
 let ids=mode==='full'?Object.keys(rules):mode==='lexical'?select(c):closure([...select(c),...(families[c.kind]||Object.keys(rules))]);
 const render=()=>JSON.stringify({state:c.state,action:c.action,rules:ids.map(id=>[id,rules[id]]),output:{narration:'text',options:[]},...(mode==='family-hybrid'?{retrieval:{revision:1,rules:Object.keys(rules),max:8}}:{})});
 let history=render(),input=enc.encode(history).length,calls=1;
 const missing=truth.filter(id=>!ids.includes(id));
 if(mode==='family-hybrid'&&missing.length){const q={revision:1,rules:missing},res=resolve(q,1);assert(res.ok);input+=enc.encode(history+'\n'+JSON.stringify(q)+'\n'+JSON.stringify(res)).length;calls++;ids=[...new Set([...ids,...res.rules.map(r=>r[0])])]}
 rows.push({id:c.id,group:c.group,mode,input,calls,missing:truth.filter(id=>!ids.includes(id)),extra:ids.filter(id=>!truth.includes(id)).length});
 }
}
const summary=[];
for(const group of ['original','challenge'])for(const mode of ['full','lexical','family','family-hybrid']){const r=rows.filter(x=>x.group===group&&x.mode===mode);summary.push({group,mode,cases:r.length,complete:r.filter(x=>!x.missing.length).length,meanInput:Math.round(r.reduce((a,x)=>a+x.input,0)/r.length),calls:r.reduce((a,x)=>a+x.calls,0),meanExtra:Math.round(10*r.reduce((a,x)=>a+x.extra,0)/r.length)/10})}
await fs.writeFile('dm-pcr-family-report.json',JSON.stringify({method:'Conservative routing by action family, developed after challenge results; no independent holdout; oracle retrieval; compact synthetic rules only',summary,rows},null,2));console.table(summary);
