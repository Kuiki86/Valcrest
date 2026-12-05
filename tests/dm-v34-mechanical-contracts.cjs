'use strict';
// Research only. No deletion of numerical or narrative constraints.
const rules=[
 ['loot','loot: max. 2 echte Funde {"type":"waffe|ruestung|munition|trank|werkzeug|juwel|foliant|material|beliebig","tier":"normal|elite|boss"}.','loot: max. 2 echte Funde; type=waffe|ruestung|munition|trank|werkzeug|juwel|foliant|material|beliebig; tier=normal|elite|boss (Objekte).'],
 ['quest','quest: {"add":{"id":"kurz-id","title":"","goal":"","giver":"","reward":""}} | {"update":{"id":"","note":""}} | {"done":"id"}.','quest: add:{id,title,goal,giver,reward} (kurze ID, Strings) | update:{id,note} (Strings) | done:"id".'],
 ['romance','npcs.romanze: true nur bei tatsächlichem Romanzenbeginn mit erwachsener Figur, Beziehung ≥40; false bei Ende.','npcs.romanze: true nur bei tatsächlichem Beginn (erwachsen, Beziehung ≥40); false bei Ende.'],
 ['bonus','boni: versprochene Vor-/Nachteile [{"ziel":"Überzeugen","wert":2,"dauer":"probe|tag"}], −3..3; wirken nur mit Eintrag.','boni: versprochene Vor-/Nachteile [{ "ziel":"Überzeugen","wert":2,"dauer":"probe|tag"}], −3..3; nur mit Eintrag wirksam.']
];
function compose(prompt,enabled=false){
 const fallback={prompt,applied:[]};
 if(!enabled||typeof prompt!=='string'||prompt.split('ANTWORTFORMAT (JSON):').length!==2)return fallback;
 const i=prompt.indexOf('ANTWORTFORMAT (JSON):'),head=prompt.slice(0,i),lines=prompt.slice(i).split('\n'),applied=[];
 for(const [id,old,next] of rules){
  const at=lines.indexOf(old);
  if(at<0||lines.lastIndexOf(old)!==at||next.length>=old.length)continue;
  lines[at]=next;applied.push(id);
 }
 return {prompt:head+lines.join('\n'),applied};
}
module.exports={compose,rules};
