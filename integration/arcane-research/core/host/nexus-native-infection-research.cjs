'use strict';
// Decision 75: no separate infection simulator. Each research task uses
// the four approved native concepts and the existing model/placement engine.
const shapes=Object.freeze({
 1:{type:2,tier:2,chain:['ARC12','ARC26','ARC27']},
 2:{type:8,tier:3,aspects:['ARC26','ARC27','ARC28']},
 3:{type:1,tier:3,chain:['ARC26','ARC27','ARC28','ARC29'],branch:'ARC14'},
 4:{type:0,tier:3,chain:['ARC12','ARC26','ARC28','ARC29','ARC27']}
});
const goals=Object.freeze({
 1:'Unterscheide gültige Anwendung, tatsächlich infizierten Fluchträger und verbleibende Fluchdauer.',
 2:'Sphärenbindung ersetzt die unbelegte Stabilisierung gleicher Stufe. Aktiver Träger und laufende Fluchdauer sind gemeinsam Voraussetzungen der Übertragungsprobe.',
 3:'Unterscheide periodischen Schattenschaden von der bedingten Übertragung auf zulässige Nachbarn und dem Sekundärfluch.',
 4:'Verfolge Erstinfektion, bedingte Übertragungsprobe und reduzierte Fluchdauer des Sekundärfluchs.'
});
function infectionTask(row,task,position){
 if(row.kind!=='core'||!row.mechanics.some(m=>m.family==='infection')||!shapes[position]||task.tier!==shapes[position].tier)return null;
 const lessonIds=[...row.directLessons,...row.proposedLessons].map(l=>l.id);
 if(!['ALC-006','VIT-007','VIT-009'].every(id=>lessonIds.includes(id)))return null;
 return {position,spec:structuredClone(shapes[position]),lessonIds,learningGoal:goals[position],limitation:'Fiktiver Schattenschaden nach Decision 75 (spellcraftPlagueCast/Turn/Apply/Resists). Keine medizinische Infektionslehre, keine neuen Übertragungswerte, Widerstandsproben oder Schadensregeln.',scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:native-infection'};
}
module.exports=Object.freeze({infectionTask});
