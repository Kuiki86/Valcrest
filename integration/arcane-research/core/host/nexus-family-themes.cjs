'use strict';
// Reviewed source mechanism determines which *proposal* may be generated.
// A family template is not an approval and cannot enter the runtime registry.
// All relations, geometries, required lessons, task counts and tiers originate
// in existing catalogues. Missing semantics remain explicit rather than filled
// with arbitrary discipline overlap.
const C=require('../nexus2/catalog');
const {candidates,allAspects}=require('./nexus-themed-candidate-audit.cjs');
const byAspect=new Map(C.aspects.map(a=>[a.id,a]));
const rules=[
 {id:'thermal-heat',matches:r=>r.mechanics.some(m=>m.family.startsWith('legacy:dmg:Hervorrufung:feuer:'))&&r.kind==='core',discipline:'THE',anchor:'THE1',lessons:['THE-001','THE-008'],goal:'Feuer, Wärmeübertragung, Temperatur und mögliche Zustandsänderung unterscheiden.',limit:'Thermica-Grundlagen; keine zusätzliche Brand-, Schmelz- oder Explosionswirkung.'},
 {id:'thermal-phase-cycle',matches:r=>r.kind==='classic'&&r.roles.includes('feuer')&&r.roles.includes('frost')&&r.mechanics.some(m=>m.definition?.cond==='blinded'),discipline:'THE',anchor:'THE7',lessons:['THE-009','THE-010','THE-002'],goal:'Verdampfung und Kondensation als Zustandswechsel und Stoffkreislauf verstehen.',limit:'Thermisches Grundlagenmodell; weder Druck- noch Blindheitswert aus dem Nexus ableiten.'},
 {id:'mechanics-force',matches:r=>r.kind==='core'&&r.mechanics.some(m=>m.definition?.kraft&&(m.definition.push||m.definition.pull)),discipline:'MEC',anchor:'MEC3',lessons:['MEC-002','MEC-004','MEC-009'],goal:'Kraft, Hebelarm und Arbeit als mechanische Grundlagen einer Kraftübertragung unterscheiden.',limit:'Keine Impuls-, Bewegungsdistanz- oder Stoßschadensregel; Impuls und Rückstoß benötigen eigene belegte Aspekte.'},
 {id:'mechanics-load',matches:r=>r.kind==='core'&&r.mechanics.some(m=>m.definition?.kraft&&(m.definition.heavy||m.definition.k==='levit')),discipline:'MEC',anchor:'MEC2',lessons:['MEC-005','MEC-007','MEC-013'],goal:'Masse, Schwerefeld und Kraft als begrenzte Grundlagen der Last und Tragfähigkeit untersuchen.',limit:'Keine Simulation eines Hebezaubers, keine neuen Fall- oder Gewichtsregeln.'}
];
function matched(row){return rules.find(r=>r.matches(row))??null;}
function proposals(row,task,position){
 const rule=matched(row);if(!rule)return [];
 const lessonIds=rule.lessons.filter(id=>[...row.directLessons,...row.proposedLessons].some(l=>l.id===id));if(!lessonIds.length)return [];
 const type=C.types.indexOf(task.type);
 return candidates(type,task.tier).filter(spec=>{
  const ids=allAspects(spec);return ids.includes(rule.anchor)&&ids.every(id=>byAspect.get(id)?.discipline===rule.discipline);
 }).slice(0,32).map(spec=>({position,spec,lessonIds,learningGoal:rule.goal,limitation:rule.limit,scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:'+rule.id}));
}
module.exports=Object.freeze({matched,proposals});
