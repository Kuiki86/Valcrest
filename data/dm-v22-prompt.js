/* Valcrest DM V2.2 conservative engine. Opt-in only. Derived from offline reference modules. */
(function(root){
'use strict';
const rules=(()=>{const module={exports:{}};
// Experimental research only: exact line substitutions, never applied in the game.
'use strict';
const rules=[
 ['json-heading','ANTWORTFORMAT (JSON) – lass jedes Feld weg, das null, leer, 0 oder false wäre (spart Zeit); narration und options sind Pflicht.','ANTWORTFORMAT (JSON): narration, options Pflicht; null/leere Felder, 0, false weglassen.'],
 ['quest','quest: null oder {"add":{"id":"kurz-id","title":"","goal":"","giver":"","reward":""}} oder {"update":{"id":"","note":""}} oder {"done":"id"}.','quest: {"add":{"id":"kurz-id","title":"","goal":"","giver":"","reward":""}} | {"update":{"id":"","note":""}} | {"done":"id"}.'],
 ['loot','loot: höchstens 2 {"type":"waffe|ruestung|munition|trank|werkzeug|juwel|foliant|material|beliebig","tier":"normal|elite|boss"}, nur bei echtem Fund.','loot: max. 2 echte Funde {"type":"waffe|ruestung|munition|trank|werkzeug|juwel|foliant|material|beliebig","tier":"normal|elite|boss"}.'],
 ['currency','1 Silber = 50 Kupfer, 1 Gold = 10 Silber = 500 Kupfer, 1 Krone (Platinmünze mit königlichem Wappen) = 125 Gold.','1 Silber=50 Kupfer; 1 Gold=10 Silber=500 Kupfer; 1 Krone (Platin, Königswappen)=125 Gold.'],
 ['lore','lore: null oder {"title":"kurzer Titel","text":"2–4 Sätze Legende oder Weltwissen"}.','lore: {"title":"kurzer Titel","text":"2–4 Sätze Legende/Weltwissen"}.'],
 ["relationships","- Beziehungen wachsen langsam (Fremd, Bekannt, Freund, Vertraut, Romanze, Bund); Ruf hat Folgen (Zugang oder Ablehnung).","- Beziehungen langsam: Fremd → Bekannt → Freund → Vertraut → Romanze → Bund. Ruf bestimmt Zugang/Ablehnung."],
 ["opportunity","- Fast jede Szene bietet eine konkrete Gelegenheit (Auftrag, Einladung, Training, Mutprobe, Gerücht), passend zu Herkunft und Ort.","- Fast jede Szene: konkrete Gelegenheit passend zu Herkunft/Ort (Auftrag, Einladung, Training, Mutprobe, Gerücht)."],
 ["narration","- Schreibe in der zweiten Person Präsens (\"du\"), bildhaft und konkret, 120–220 Wörter in 2–4 Absätzen. Wörtliche Rede mit eigener Stimme, nur in „…“ oder ‚…‘ (nie gerade Anführungszeichen, sonst bricht das JSON).","- Bildhaft, konkret, du/Präsens, 120–220 Wörter, 2–4 Absätze. Figurenrede mit eigener Stimme, nur „…“ oder ‚…‘; keine geraden Anführungszeichen in der Rede (JSON)."],
 ["options","- 3–4 Optionen, mindestens eine ohne Probe, passend zu Klasse, Pfad und starken Attributen; SG 10/15/20. Selten zusätzlich eine gesperrte: {\"text\":\"…\",\"gesperrt\":\"Grund\"}.","- 3–4 Optionen (≥1 ohne Probe), passend zu Klasse/Pfad/starken Attributen; SG 10/15/20. Selten zusätzlich {\"text\":\"…\",\"gesperrt\":\"Grund\"}."],
 ["combat-trigger","- Kampf nur, wenn die Geschichte ihn verlangt; Stufe nahe Heldenstufe, Elite selten, Boss nur als Höhepunkt. Bei Kampfstart endet die Erzählung, \"options\" leer.","- Kampf nur storybedingt; Stufe nahe Held, Elite selten, Boss nur Höhepunkt. Bei Start Erzählung beenden, options:[] ."],
 ["red-check","- Selten eine rote Probe für folgenschwere Entscheidungen: \"check\":{…,\"rot\":true}; endgültig, nie wiederholbar.","- Seltene rote Probe bei folgenschweren Entscheidungen: check:{…,\"rot\":true}; endgültig, nie wiederholen."],
 ["rewards","- Belohnungen sparsam und passend. Relikte und Seelenechos vergibst du nie.","- Sparsame, passende Belohnungen; nie Relikte/Seelenechos vergeben."],
 ["veil-rule","- Gelegentlich Verschleierungen (Illusion, Fluch, Geist, Leere; Stufe 1–5) als \"veil\"; sie lösen sich nur durch passende Enthüllung oder klugen Weg.","- Gelegentlich veil (Illusion/Fluch/Geist/Leere, Stufe 1–5); nur passende Enthüllung oder kluger Weg löst sie."],
 ["bonus","boni: versprochene Vor-/Nachteile [{\"ziel\":\"Überzeugen\",\"wert\":2,\"dauer\":\"probe|tag\"}] (−3..3); ohne Eintrag wirken sie nicht.","boni: versprochene Vor-/Nachteile [{\"ziel\":\"Überzeugen\",\"wert\":2,\"dauer\":\"probe|tag\"}], −3..3; wirken nur mit Eintrag."],
 ["romance","npcs: \"romanze\": true nur, wenn eine Romanze mit einer erwachsenen Figur wirklich beginnt (Beziehung mindestens 40), false, wenn sie endet.","npcs.romanze: true nur bei tatsächlichem Romanzenbeginn mit erwachsener Figur, Beziehung ≥40; false bei Ende."],
 ["church-secret","GEHEIMES WELTWISSEN (nur schrittweise enthüllen, nie auf einmal): Die Grauen Kapuzen (Graumäntel) sind ein verborgener Orden innerhalb der Kirche der Zwölf. Nur sie wissen, dass es einst einen dreizehnten Gott gab, der in die Leere verbannt wurde; sein Name ist aus allen Schriften getilgt. Der „Schläfer“, von dem der Kult der Tiefe flüstert, ist dieser Dreizehnte. Das Portal unter der Stadt führt in die Leere – zu ihm. Großmeister der Grauen Kapuzen ist Kardinal-Vikar Malachai Thorne; das weiß fast niemand.","GEHEIM (nur schrittweise enthüllen, nie gesammelt): Graue Kapuzen/Graumäntel = geheimer Orden der Kirche der Zwölf. Nur sie kennen den einstigen Dreizehnten Gott, in die Leere verbannt, Name aus allen Schriften getilgt. Er ist der „Schläfer“ des Kults der Tiefe. Stadtportal führt in die Leere zu ihm. Großmeister: Kardinal-Vikar Malachai Thorne (fast niemand weiß es)."],
 ["church-patron","MALACHAI THORNE UND DER HELD: Malachai unterstützt den Helden in jeder Hinsicht – Informationen, sichere Unterkünfte, Geld, Fürsprache, Rettung in letzter Minute – und wirkt wie ein wahrer Gönner. Gleichzeitig lenkt er jeden Verdacht geschickt auf den Pontifex selbst oder auf Kardinäle, die tatsächlich etwas zu verbergen haben, sodass seine Hinweise stimmen und trotzdem in die Irre führen. Seine wahren Absichten sind ein festes Geheimnis: Erfinde kein Motiv und enthülle nie, was er wirklich will – auch nicht auf direkte Nachfrage. Zeige nur Widersprüche, die ein aufmerksamer Held bemerken kann.","MALACHAI THORNE: scheinbar wahrer Gönner; hilft umfassend (Information, sichere Unterkunft, Geld, Fürsprache, Rettung in letzter Minute). Lenkt jeden Verdacht geschickt auf Pontifex oder tatsächlich belastete Kardinäle; wahre Hinweise führen dennoch irre. Wahre Absichten fest geheim: nie Motiv erfinden oder enthüllen, auch auf direkte Nachfrage. Nur bemerkbare Widersprüche zeigen."],
 ["church-portal","Im geheimen Akt darf die Wahrheit über den Dreizehnten und die Grauen Kapuzen ans Licht kommen, auch dass Malachai ihr Großmeister ist. Seine wahren Absichten bleiben aber auch hier geheim und zweideutig: Erfinde kein endgültiges Motiv, zeige nur Taten, die sich so oder so deuten lassen.","Geheimer Akt: Wahrheit über Dreizehnten, Graue Kapuzen und Großmeister Malachai darf ans Licht. Seine Absichten bleiben geheim/zweideutig; nie endgültiges Motiv erfinden, nur doppeldeutig interpretierbare Taten zeigen."],
 ["academy-daily","INTERNATSLEBEN IM ARKANUM: Die Akademie ist ein Internat. Tagesablauf: Weckglocke, Frühstück im Großen Saal an den Haustischen, Unterricht, Mittagessen, Lernstunden in der Bibliothek, Abendessen, Gemeinschaftsraum, Sperrstunde um 22 Uhr (wer erwischt wird, kostet sein Haus Punkte). Schlafsäle nach Häusern, Hauslehrer, Vertrauensschüler, Briefe von daheim, Streiche, Freundschaften, erste Verliebtheiten, Prüfungsangst. Lass Mitschüler in fast jeder Akademieszene vorkommen.","ARKANUM-INTERNAT: Weckglocke → Frühstück (Großer Saal, Haustische) → Unterricht → Mittagessen → Bibliothekslernen → Abendessen → Gemeinschaftsraum → Sperrstunde 22 Uhr (erwischte Verstöße kosten Hauspunkte). Hausschlafsäle, Hauslehrer, Vertrauensschüler, Heimatbriefe, Streiche, Freundschaft, erste Verliebtheit, Prüfungsangst. Mitschüler in fast jeder Akademieszene."],
 ["lanze-daily","KASERNE DER SILBERNEN LANZE: Tagesablauf mit Weckhorn, Morgenappell, Exerzieren, Stalldienst, Waffenpflege, Wachdienst, Abendmesse und Zapfenstreich; Stuben mit Kameraden, Spott und Zusammenhalt, Sold, Strafdienste, Briefe von daheim. Lass Kameraden in fast jeder Kasernenszene vorkommen.","KASERNE SILBERNE LANZE: Weckhorn, Morgenappell, Exerzieren, Stalldienst, Waffenpflege, Wache, Abendmesse, Zapfenstreich; Kameradenstuben, Spott/Zusammenhalt, Sold, Strafdienste, Heimatbriefe. Kameraden in fast jeder Kasernenszene."],
 ["gasse-daily","GOSSEN-ALLTAG: Überleben zwischen Hunger, Kälte, Gelegenheitsjobs, Hehlern und Stadtwache; Suppenküche, Spelunken, Lumpenmarkt, Dächer und Kanäle. Bandenmitglieder kommen in fast jeder Gossenszene vor.","GOSSEN-ALLTAG: Überleben trotz Hunger/Kälte; Gelegenheitsjobs, Hehler, Stadtwache, Suppenküche, Spelunken, Lumpenmarkt, Dächer, Kanäle. Bandenmitglieder in fast jeder Gossenszene."]
];
function compact(prompt){
 let result=prompt;const applied=[];
 for(const [id,old,next] of rules){
  if(result.split(old).length!==2)continue;
  result=result.replace(old,()=>next);applied.push(id);
 }
 return {prompt:result,applied};
}
module.exports={compact,rules};

return module.exports;})();
const memory=(()=>{const module={exports:{}};
// Research-only: exact duplicate memory entries, no semantic summarization.
'use strict';
function dedupeMemory(prompt){
 const fallback={prompt,removed:0,applied:false};
 const lines=prompt.split('\n'),start=lines.indexOf('BISHERIGE EREIGNISSE');
 if(start<0||lines.lastIndexOf('BISHERIGE EREIGNISSE')!==start)return fallback;
 let end=start+1;
 while(end<lines.length&&lines[end].startsWith('- '))end++;
 if(end===start+1||lines[end]!=='')return fallback;
 const source=lines.slice(start+1,end);
 // Keep the most recent occurrence. No trimming, fuzzy matching or date removal.
 const seen=new Set(),kept=[];
 for(let i=source.length-1;i>=0;i--){
  if(seen.has(source[i]))continue;
  seen.add(source[i]);kept.unshift(source[i]);
 }
 const removed=source.length-kept.length;
 if(!removed)return fallback;
 return {prompt:[...lines.slice(0,start+1),...kept,...lines.slice(end)].join('\n'),removed,applied:true};
}
// Encode adjacent repeated entries as JSON pairs [count, text], retaining order.
function encodeRuns(entries){
 const runs=[];
 for(const text of entries){
  if(typeof text!=='string')throw new TypeError('Expected memory string');
  const last=runs[runs.length-1];
  if(last&&last[1]===text)last[0]++;
  else runs.push([1,text]);
 }
 return runs;
}
function decodeRuns(runs){
 return runs.flatMap(([n,text])=>{
  if(!Number.isSafeInteger(n)||n<1||n>10||typeof text!=='string')throw new TypeError('Invalid memory run');
  return Array(n).fill(text);
 });
}
function packMemory(prompt){
 const fallback={prompt,removed:0,applied:false};
 const lines=prompt.split('\n'),start=lines.indexOf('BISHERIGE EREIGNISSE');
 if(start<0||lines.lastIndexOf('BISHERIGE EREIGNISSE')!==start)return fallback;
 let end=start+1;
 while(end<lines.length&&lines[end].startsWith('- '))end++;
 if(end===start+1||end-start>11||lines[end]!=='')return fallback;
 const entries=lines.slice(start+1,end).map(l=>l.slice(2)),runs=encodeRuns(entries);
 const removed=entries.length-runs.length;
 if(!removed)return fallback;
 return {prompt:[...lines.slice(0,start+1),'Chronologisch: [Anzahl aufeinanderfolgender Einträge, Erinnerung]. Wiederholungen sind separate Ereignisse.',JSON.stringify(runs),...lines.slice(end)].join('\n'),removed,applied:true};
}
module.exports={dedupeMemory,packMemory,encodeRuns,decodeRuns};

return module.exports;})();
const consequences=(()=>{const module={exports:{}};
// Research only: refer to already transmitted consequence text without deleting memory occurrences.
'use strict';
function referenceConsequences(prompt,due){
 const fallback={prompt,references:0};
 if(!Array.isArray(due)||!due.length)return fallback;
 const lines=prompt.split('\n'),h=lines.indexOf('BISHERIGE EREIGNISSE');
 if(h<0||lines.lastIndexOf('BISHERIGE EREIGNISSE')!==h)return fallback;
 const dueLines=lines.slice(0,h).filter(l=>l.startsWith('FÄLLIGE FOLGEN (lass sie jetzt eintreten): '));
 if(dueLines.length!==1)return fallback;
 const valid=due.every(x=>x&&/^c[1-9][0-9]*$/.test(x.id)&&typeof x.t==='string'&&!/[\n\r]/.test(x.t)&&!x.t.includes('; '));
 if(!valid||new Set(due.map(x=>x.id)).size!==due.length)return fallback;
 if(dueLines[0]!=='FÄLLIGE FOLGEN (lass sie jetzt eintreten): '+due.map(x=>'['+x.id+'] '+x.t).join('; '))return fallback;
 let end=h+1;while(lines[end]?.startsWith('- '))end++;
 if(end===h+1||lines[end]!=='')return fallback;
 const refs=new Map();
 for(const x of due){
  if(refs.has(x.t))refs.set(x.t,null);
  else refs.set(x.t,x.id);
 }
 let references=0;
 for(let i=h+1;i<end;i++){
  const t=lines[i].slice(2),id=refs.get(t);
  if(!id||t.length<80)continue;
  lines[i]='- Erinnerung: Text wie Folge ['+id+'] (eigener chronologischer Eintrag).';references++;
 }
 if(!references)return fallback;
 return {prompt:lines.join('\n'),references};
}
module.exports={referenceConsequences};

return module.exports;})();
const canon=(()=>{const module={exports:{}};
'use strict';
// Research only: refer to an identical canonical fact already in this prompt.
// Keep memory occurrences and canonical text; no state mutation.
function referenceCanon(prompt,canon){
 const fallback={prompt,references:0};
 if(typeof prompt!=='string'||!Array.isArray(canon)||!canon.length||canon.some(t=>typeof t!=='string'||!t||/[\r\n]/.test(t)))return fallback;
 const lines=prompt.split('\n'),m='BISHERIGE EREIGNISSE',k='KANON (feststehende Fakten – nie umdeuten oder neu erfinden):';
 const a=lines.indexOf(m),b=lines.indexOf(k);
 if(a<0||b<=a||lines.lastIndexOf(m)!==a||lines.lastIndexOf(k)!==b)return fallback;
 if(canon.some((t,i)=>lines[b+1+i]!=='- '+t)||lines[b+1+canon.length]!=='')return fallback;
 const map=new Map();
 canon.forEach((t,i)=>map.set(t,map.has(t)?null:i+1));
 let end=a+1;while(lines[end]?.startsWith('- '))end++;
 if(lines[end]!=='')return fallback;
 let references=0;
 for(let i=a+1;i<end;i++){
  const t=lines[i].slice(2),n=map.get(t);
  if(!n||t.length<100)continue;
  const replacement='- Erinnerung: wortgleich mit Kanon-Fakt Nr. '+n+' (eigener chronologischer Eintrag).';
  if(replacement.length>=lines[i].length)continue;
  lines[i]=replacement;references++;
 }
 return references?{prompt:lines.join('\n'),references}:fallback;
}
module.exports={referenceCanon};

return module.exports;})();
const scenes=(()=>{const module={exports:{}};
'use strict';
// Research only. Compress exact adjacent repeated phrases in older log lines,
// never the latest DM scene or current action. No semantic summarization.
function packScenes(prompt){
 const fallback={prompt,applied:false,lines:0};
 if(typeof prompt!=='string')return fallback;
 const a='LETZTE SZENEN (die letzte DM-Szene vollständig)\n',b='\n\nAKTUELL\n';
 if(prompt.split(a).length!==2||prompt.split(b).length!==2)return fallback;
 const i=prompt.indexOf(a)+a.length,j=prompt.indexOf(b,i);
 if(j<i)return fallback;
 const raw=prompt.slice(i,j),lines=raw.split('\n');
 if(lines.some(l=>! /^(DM|SPIELER|WURF): /.test(l)))return fallback;
 const lastDm=lines.findLastIndex(l=>l.startsWith('DM: '));
 let changed=0;
 const next=lines.map((l,k)=>{
  if(k===lastDm||k===lines.length-1||!l.startsWith('SPIELER: '))return l;
  const m=l.match(/^(SPIELER: .*?: )(.+)$/);
  if(!m)return l;
  const text=m[2];
  for(let n=12;n<=Math.min(160,Math.floor(text.length/3));n++){
   const unit=text.slice(0,n);
   if(!/\s$/.test(unit)||text.length%n||unit.repeat(text.length/n)!==text)continue;
   const candidate=m[1]+JSON.stringify(unit)+' × '+text.length/n+' (wörtliche Wiederholung)';
   if(candidate.length<l.length){changed++;return candidate}
  }
  return l;
 });
 if(!changed)return fallback;
 return {prompt:prompt.slice(0,i)+next.join('\n')+prompt.slice(j),applied:true,lines:changed};
}
module.exports={packScenes};

return module.exports;})();
const hero=(()=>{const module={exports:{}};
'use strict';
// Research only. Compact explicitly empty capability groups, never active values.
const START='\n\nHELD\n',END='\n\nORT UND ZEIT\n';
const empty=new Map([
 ['Enthüllungszauber: keine','Enthüllungszauber'],
 ['Waffenmeisterschaft: keine','Waffenmeisterschaft'],
 ['Talente (innere Stimmen): keine','Talente'],
 ['Berufe: keine','Berufe'],
 ['Ruf: neutral','Ruf neutral']
]);
function compactHero(prompt){
 const fallback={prompt,groups:0};
 if(typeof prompt!=='string'||prompt.split(START).length!==2||prompt.split(END).length!==2)return fallback;
 const a=prompt.indexOf(START)+START.length,b=prompt.indexOf(END,a);
 if(b<a)return fallback;
 const lines=prompt.slice(a,b).split('\n');
 if(lines.length!==13||!lines[0].startsWith('Name: ')||!lines[1].startsWith('Attribute: ')||!lines[3].startsWith('LP '))return fallback;
 const absent=[],out=[];
 for(const line of lines){
  if(line==='Ruf: neutral'){out.push(line);continue}
  if(empty.has(line)){absent.push(empty.get(line));continue}
  let l=line;
  if(l==='Seelenechos: keine; Meisterklassen: keine; Relikte: keine'){absent.push('Seelenechos','Meisterklassen','Relikte');continue}
  if(l==='Waffen: keine; Zauber: keine'){absent.push('Waffen','Zauber');continue}
  out.push(l);
 }
 if(absent.length<2)return fallback;
 out.push('Nicht vorhanden: '+absent.join(', ')+'.');
 const next=out.join('\n');
 if(next.length>=b-a)return fallback;
 return {prompt:prompt.slice(0,a)+next+prompt.slice(b),groups:absent.length};
}
module.exports={compactHero};

return module.exports;})();
const contracts=(()=>{const module={exports:{}};
'use strict';
// Research only. Compact exact known output contracts, preserving legal actions.
function compactContracts(prompt){
 const fallback={prompt,applied:[]};
 if(typeof prompt!=='string')return fallback;
 const heading='ANTWORTFORMAT (JSON):';
 if(prompt.split(heading).length!==2)return fallback;
 const i=prompt.indexOf(heading),head=prompt.slice(0,i),lines=prompt.slice(i).split('\n'),applied=[];
 const rules=[
 ['combat',/^combat: null oder (\{"enemies":\[\{"name":"","fernkampf":false,"tier":"normal\|elite\|boss","element":"phys\|feuer\|frost\|blitz\|erde\|wind\|natur\|licht\|schatten\|blut\|leere\|arkan","level":\d+,"desc":"kurz","veil":null,"rolle":null,"schild":0,"untot":false\}\],"umgebung":\[\]\}) mit 1–4 Gegnern; "rolle" optional heiler\|beschwoerer\|flieher\|waechter, wenn es passt; "umgebung" bis zu 3 kurze Dinge am Ort, die man im Kampf nutzen kann \(z\. B\. "Kronleuchter", "Ölfass"\); "veil" bei Gegnern optional \{"type":"illusion\|geist\|leere","level":1-5\}; "schild" optional \(magischer\/mechanischer Schild in LP, getrennt von Rüstung, sparsam\); "untot" true nur bei tatsächlich untoten Wesen\.$/,m=>'combat: '+m[1]+'; 1–4 Gegner; rolle optional passend: heiler|beschwoerer|flieher|waechter; umgebung max. 3 kurze nutzbare Ortsobjekte; veil optional {"type":"illusion|geist|leere","level":1-5}; schild optional magisch/mechanisch in LP, separat von Rüstung, sparsam; untot:true nur tatsächlich Untote.'],
 ['crime',/^verbrechen: \{"schwere":1-5,"gesehen":true\|false\} \(1 Taschendiebstahl, 3 Einbruch\/Schlägerei, 5 Mord\)\.$/,()=> 'verbrechen: {"schwere":1-5,"gesehen":true|false}; 1=Taschendiebstahl, 3=Einbruch/Schlägerei, 5=Mord.'],
 ['main',/^haupt: true, wenn diese Szene die Haupthandlung berührt \(Figuren, Spuren oder Ereignisse des aktuellen Akts\); sonst weglassen\.$/,()=> 'haupt:true nur bei Haupthandlung (Figuren/Spuren/Ereignisse des aktuellen Akts), sonst weglassen.'],
 ['garment',/^unter: \{"stil":"leinen\|seide\|spitze\|leder\|samt","farbe":"ein Wort","tragen":true\} NUR wenn der Held in dieser Szene ein Untergewand kauft oder geschenkt bekommt \(Preis über gold abziehen\); das Spiel legt es in den Kleiderbeutel\.$/,()=> 'unter: {"stil":"leinen|seide|spitze|leder|samt","farbe":"ein Wort","tragen":true} NUR bei Kauf/Geschenk eines Untergewands in dieser Szene; Preis über gold abziehen, Spiel legt es in Kleiderbeutel.']
 ];
 for(const [id,re,format] of rules){
  const hits=lines.map((l,n)=>re.test(l)?n:-1).filter(n=>n>=0);
  if(hits.length!==1)continue;
  const n=hits[0],next=format(lines[n].match(re));
  if(next.length>=lines[n].length)continue;
  lines[n]=next;applied.push(id);
 }
 return applied.length?{prompt:head+lines.join('\n'),applied}:fallback;
}
module.exports={compactContracts};

return module.exports;})();
function compose(prompt,ctx={},enabled=false){
 const fallback={prompt,optimized:false};
 if(!enabled||typeof prompt!=='string')return fallback;
 try{
  const a=rules.compact(prompt);
  const b=consequences.referenceConsequences(a.prompt,ctx.due||[]);
  const c=memory.packMemory(b.prompt);
  const d=canon.referenceCanon(c.prompt,ctx.canon||[]);
  const e=scenes.packScenes(d.prompt);
  const f=hero.compactHero(e.prompt);
  const g=contracts.compactContracts(f.prompt);
  return g.prompt.length<prompt.length?{prompt:g.prompt,optimized:true}:fallback;
 }catch(_){return fallback}
}
const api={compose};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ValcrestPromptV22=api;
})(globalThis);
