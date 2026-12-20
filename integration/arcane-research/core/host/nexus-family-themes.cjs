'use strict';
// Reviewed source mechanism determines which *proposal* may be generated.
// A family template is not an approval and cannot enter the runtime registry.
// All relations, geometries, required lessons, task counts and tiers originate
// in existing catalogues. Missing semantics remain explicit rather than filled
// with arbitrary discipline overlap.
const C=require('../nexus2/catalog');
const {candidates,allAspects}=require('./nexus-themed-candidate-audit.cjs');
const byAspect=new Map(C.aspects.map(a=>[a.id,a]));
// One context-aware data template for motion/force/impulse profiles. The
// underlying direction, duration, resistance and damage remain native data.
const motionSpecs=Object.freeze({
 '0:1':{chain:['MEC3','MEC10','MEC9']},
 '0:2':{chain:['MEC3','MEC10','MEC9','MEC12']},
 '0:3':{chain:['MEC1','MEC11','MEC10','MEC9','MEC12']},
 '2:1':{chain:['MEC3','MEC10','MEC9']},
 '2:2':{chain:['MEC1','MEC11','MEC10']},
 '2:3':{chain:['MEC3','MEC10','MEC9']},
 '5:2':{chain:['MEC3','MEC10','MEC9','MEC12']},
 '5:3':{chain:['MEC1','MEC11','MEC10','MEC9','MEC12']},
 '6:3':{chain:['MEC3','MEC10','MEC9']},
 '1:3':{chain:['MEC3','MEC10','MEC9','MEC12'],branch:'MEC13'}
});
const motion={id:'mechanica-dynamics',matches:r=>r.kind==='core'&&r.mechanics.some(m=>m.family==='impulse'||m.definition?.kraft&&(m.definition.push||m.definition.pull||m.definition.k==='deflect'||m.definition.implode)),discipline:'MEC',anchor:'MEC3',lessons:['MEC-002','MEC-004','MEC-008','MEC-009'],goal:'Gerichtete Drift, resultierende Kraft, Trägheit, Impulsänderung und Wechselwirkung am Lehrmodell unterscheiden.',limit:'Idealisierte Newton-Lehrbahn; nicht Radius, Stoßdistanz, Fall-/Widerstandswürfe oder Schadenswerte des Zaubers.'};
// Wind damage uses the same idealized transfer model; no actual knockback,
// wind velocity, convection or extra damage is inferred from these lessons.
const airflow={id:'mechanica-airflow',matches:r=>r.kind==='core'&&r.mechanics.some(m=>m.definition?.k==='dmg'&&m.definition.el==='wind'&&!m.definition.kraft),discipline:'MEC',anchor:'MEC3',lessons:['MEC-008','MEC-009','MEC-013'],goal:'Gerichtete Drift, Beschleunigung und Impulsübertragung bewegter Luft im idealisierten Mechanica-Modell unterscheiden.',limit:'Keine neue Stoß-, Verschiebungs-, Druck- oder Schadensregel; Konvektion bleibt Gegenstand von THE-007.'};
const loadSpecs=Object.freeze({
 '0:2':{chain:['MEC15','MEC16','MEC10','MEC9']},
 '2:3':{chain:['MEC15','MEC16','MEC10']},
 '1:3':{chain:['MEC1','MEC14','MEC16','MEC10'],branch:'MEC11'},
 '5:3':{chain:['MEC2','MEC14','MEC16','MEC10','MEC9']}
});
const electricalSpecs=Object.freeze({
 '0:2':{chain:['ELE10','ELE11','ELE3','ELE2']},
 '0:3':{chain:['ELE4','ELE11','ELE3','ELE2','ELE1']},
 '2:1':{chain:['ELE10','ELE11','ELE3']},
 '2:2':{chain:['ELE10','ELE11','ELE3']},
 '2:3':{chain:['ELE10','ELE11','ELE3']},
 '6:2':{chain:['ELE11','ELE3','ELE2']},
 '6:3':{chain:['ELE1','ELE9','MEC3']},
 '1:3':{chain:['ELE10','ELE1','ELE9','MEC3'],branch:'ELE11'}
});
const electrical={id:'electrica-field-discharge',matches:r=>r.mechanics.some(m=>m.definition?.k==='dmg'&&m.definition.el==='blitz'&&(r.kind==='core'&&m.definition.sc==='Hextech'||r.kind==='classic'&&m.definition.sc==='Schamanismus'&&r.roles.includes('blitz')&&r.roles.includes('wind'))),discipline:'ELE',anchor:'ELE9',lessons:['ELE-001','ELE-010','ELE-011'],goal:'Quellladung, Feldkraft auf eine Prüfladung, Kapazität und RC-Abklingen im idealisierten Lehrmodell unterscheiden.',limit:'Keine Annahme eines Leiters, Kondensators oder Magnetfelds im Kampfzauber; keine zusätzlichen Kampfwerte oder Statuseffekte.'};
const rules=[motion,airflow,electrical,
 {id:'thermal-heat',matches:r=>r.mechanics.some(m=>m.family.startsWith('legacy:dmg:Hervorrufung:feuer:')&&(r.kind==='core'||r.kind==='classic'&&r.roles.includes('feuer')&&r.roles.includes('wind')&&m.definition?.cond==='burning')),discipline:'THE',anchor:'THE1',lessons:['THE-001','THE-007','THE-008'],goal:'Feuer, Wärmeübertragung, Temperatur und mögliche Zustandsänderung unterscheiden.',limit:'Thermica-Grundlagen; keine zusätzliche Brand-, Schmelz- oder Explosionswirkung.'},
 {id:'thermal-phase-cycle',matches:r=>r.kind==='classic'&&r.roles.includes('feuer')&&r.roles.includes('frost')&&r.mechanics.some(m=>m.definition?.cond==='blinded'),discipline:'THE',anchor:'THE7',lessons:['THE-009','THE-010','THE-002'],goal:'Verdampfung und Kondensation als Zustandswechsel und Stoffkreislauf verstehen.',limit:'Thermisches Grundlagenmodell; weder Druck- noch Blindheitswert aus dem Nexus ableiten.'},
 {id:'mechanics-force',matches:r=>r.kind==='core'&&r.mechanics.some(m=>m.definition?.kraft&&(m.definition.push||m.definition.pull)),discipline:'MEC',anchor:'MEC3',lessons:['MEC-002','MEC-004','MEC-009'],goal:'Kraft, Hebelarm und Arbeit als mechanische Grundlagen einer Kraftübertragung unterscheiden.',limit:'Keine Impuls-, Bewegungsdistanz- oder Stoßschadensregel; Impuls und Rückstoß benötigen eigene belegte Aspekte.'},
 {id:'mechanics-load',matches:r=>r.kind==='core'&&r.mechanics.some(m=>m.definition?.kraft&&(m.definition.heavy||m.definition.k==='levit')),discipline:'MEC',anchor:'MEC2',lessons:['MEC-005','MEC-007','MEC-013'],goal:'Gewichtskraft, Stützkraft und gerichtete Kräftebilanz desselben Körpers unterscheiden; Nullbilanz bedeutet konstante Drift, nicht automatisch Ruhe.',limit:'Idealisierte Last- und Fallmodelle: keine Simulation des Hebezaubers, keine neue Fall-, Gewichts-, Schadens- oder Verlangsamungsregel.'}
];
function matched(row){return rules.find(r=>r.matches(row))??null;}
function proposals(row,task,position){
 const rule=matched(row);if(!rule)return [];
 const lessonIds=rule.lessons.filter(id=>[...row.directLessons,...row.proposedLessons].some(l=>l.id===id));if(!lessonIds.length)return [];
 const type=C.types.indexOf(task.type);
 // Phase-change branches are the two distinct possible thermal outcomes,
 // not an invented path from vapor back to combustion.
 if(rule.id==='thermal-phase-cycle'&&type===1&&task.tier===3)return [{position,spec:{type,tier:3,chain:['THE2','THE5','THE6','THE7'],branch:'THE3'},lessonIds,learningGoal:rule.goal+' Wärmeübertragung kann je nach Randbedingungen Temperatur oder Aggregatzustand ändern.',limitation:rule.limit,scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:'+rule.id}];
 if(rule===motion||rule===airflow||rule===electrical||rule.id==='mechanics-load'){
  const shapes=rule===electrical?electricalSpecs:rule===motion||rule===airflow?motionSpecs:loadSpecs;
  let shape=shapes[type+':'+task.tier];
  // The actual heavy effect examines the local field first; the levitation
  // effect examines the external supporting force first.
  if(rule.id==='mechanics-load'&&type===0&&row.mechanics.some(m=>m.definition?.heavy))shape={chain:['MEC2','MEC14','MEC16','MEC10']};
  if(shape)return [{position,spec:{type,tier:task.tier,...structuredClone(shape)},lessonIds,learningGoal:rule.goal,limitation:rule.limit,scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:'+rule.id}];
 }
 return candidates(type,task.tier).filter(spec=>{
  const ids=allAspects(spec);return ids.includes(rule.anchor)&&ids.every(id=>byAspect.get(id)?.discipline===rule.discipline);
 }).slice(0,32).map(spec=>({position,spec,lessonIds,learningGoal:rule.goal,limitation:rule.limit,scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:'+rule.id}));
}
module.exports=Object.freeze({matched,proposals});
