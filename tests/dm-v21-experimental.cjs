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
 ["romance","npcs: \"romanze\": true nur, wenn eine Romanze mit einer erwachsenen Figur wirklich beginnt (Beziehung mindestens 40), false, wenn sie endet.","npcs.romanze: true nur bei tatsächlichem Romanzenbeginn mit erwachsener Figur, Beziehung ≥40; false bei Ende."]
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
