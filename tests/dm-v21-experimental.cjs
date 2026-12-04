// Experimental research only: exact line substitutions, never applied in the game.
'use strict';
const rules=[
 ['json-heading','ANTWORTFORMAT (JSON) – lass jedes Feld weg, das null, leer, 0 oder false wäre (spart Zeit); narration und options sind Pflicht.','ANTWORTFORMAT (JSON): narration, options Pflicht; null/leere Felder, 0, false weglassen.'],
 ['quest','quest: null oder {"add":{"id":"kurz-id","title":"","goal":"","giver":"","reward":""}} oder {"update":{"id":"","note":""}} oder {"done":"id"}.','quest: {"add":{"id":"kurz-id","title":"","goal":"","giver":"","reward":""}} | {"update":{"id":"","note":""}} | {"done":"id"}.'],
 ['loot','loot: höchstens 2 {"type":"waffe|ruestung|munition|trank|werkzeug|juwel|foliant|material|beliebig","tier":"normal|elite|boss"}, nur bei echtem Fund.','loot: max. 2 echte Funde {"type":"waffe|ruestung|munition|trank|werkzeug|juwel|foliant|material|beliebig","tier":"normal|elite|boss"}.'],
 ['currency','1 Silber = 50 Kupfer, 1 Gold = 10 Silber = 500 Kupfer, 1 Krone (Platinmünze mit königlichem Wappen) = 125 Gold.','1 Silber=50 Kupfer; 1 Gold=10 Silber=500 Kupfer; 1 Krone (Platin, Königswappen)=125 Gold.'],
 ['lore','lore: null oder {"title":"kurzer Titel","text":"2–4 Sätze Legende oder Weltwissen"}.','lore: {"title":"kurzer Titel","text":"2–4 Sätze Legende/Weltwissen"}.']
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
