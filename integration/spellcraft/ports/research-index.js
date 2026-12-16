'use strict';
// W15: reviewable, read-only catalogue; no Discovery assignments, grants or XP.
const raw=require('../Valcrest_Research_1.5/catalog.json');
const {ok,int}=require('../valcrest_spellcraft_work/modular_transaction');
const discipline={ARC:'Arcana',MEC:'Mechanica',ELE:'Electrica',OPT:'Optica',ALC:'Alchemica',THE:'Thermica',MAT:'Materia',VIT:'Vitalis'};
// Proposed discipline mentors are existing school mentors, not new NPCs.
const disciplineSchools={Arcana:['bann','runen','verw','erk'],Mechanica:['kraft','hex'],Electrica:['hex'],Optica:['illu','licht'],Alchemica:['verw','druide'],Thermica:['hervor','hex'],Materia:['verw','runen'],Vitalis:['druide','licht','blut']};
// Reviewed exceptions to the original ordered role suggestion. Neither this
// review nor the original schoolProposal changes schoolId or grants access.
const preferred={'V-027':'nekro','pair:ERK-02:G-034':'erk','pair:009:heiligeslicht':'licht'};
const trialHints={'MEC-001':'weigh','OPT-001':'mirror','ELE-006':'nodeRead'};
function reviewSnapshot(){
 const c=require('./catalog'),snapshot=c.snapshot(),schools=new Map(snapshot.schools.filter(s=>s.kind==='magic').map(s=>[s.id,s]));
 const entries=c.spellSnapshot().entries.map(e=>{
  const proposed=e.schoolProposal,choices=e.schoolId?[e.schoolId]:[proposed?.primarySchoolId,...proposed?.secondarySchoolIds??[]].filter(Boolean);
  const primary=e.schoolId??preferred[e.id]??choices[0];
  ok(choices.includes(primary)&&choices.every(k=>schools.has(k)),'RESEARCH_SCHOOL_DRIFT');
  const school=schools.get(primary);
  return {effectId:e.id,schoolId:e.schoolId,reviewStatus:e.schoolId?'source-bound':'proposed',primarySchoolId:primary,secondarySchoolIds:choices.filter(k=>k!==primary),assetId:school.assetId,mentorCandidates:school.mentorIds,mentorAssignmentVerified:false};
 });
 const disciplines=snapshot.disciplines.map(id=>({id,schoolCandidates:disciplineSchools[id],mentorCandidates:[...new Set(disciplineSchools[id].flatMap(k=>schools.get(k).mentorIds))],assignmentVerified:false}));
 const ids=new Set(),tasks=raw.map(t=>{
  const disciplineId=discipline[t.id.split('-')[0]];
  ok(disciplineId&&!ids.has(t.id)&&int(t.level,1,5)&&t.status==='catalogued','RESEARCH_TASK_DRIFT');ids.add(t.id);
  return {id:t.id,name:t.name,disciplineId,level:t.level,status:t.status,trialHint:trialHints[t.id]??null,learningGoals:[],effectIds:[],accessVerified:false};
 });
 return c.freeze({catalogRevision:c.revision,revision:c.hash([c.revision,entries,disciplines,tasks]),complete:false,verified:false,directorId:null,entries,disciplines,tasks});
}
// W15 review candidates: explicit task IDs from KATALOG.md and effect IDs from
// the canonical spell catalog. These are thematic suggestions, NOT learning goals,
// entitlement, prerequisites, completion evidence or approved mentor assignments.
const topicCandidates={
 'ARC-009':{effectIds:['trugbild','001','007'],reason:'Stabiles Trugbild und Illusionsformen'},
 'ARC-010':{effectIds:['011'],reason:'Wanderndes Bewusstsein und Sphärenwanderung'},
 'ARC-011':{effectIds:['002','009','runenwall'],reason:'Runen und Siegel'},
 'ARC-015':{effectIds:['004'],reason:'Nullzone'},
 'MEC-009':{effectIds:['kraftstoss','005'],reason:'Stoß und Impuls'},
 'MEC-012':{effectIds:['006'],reason:'Ätherische Hand'},
 'MEC-013':{effectIds:['pair:schwerefeld:umlenkfeld'],reason:'Gravitationsfeld'},
 'ELE-012':{effectIds:['pair:hexblitz:kraftzug'],reason:'Polaritätsfeld'},
 'OPT-001':{effectIds:['pair:heiligeslicht:umlenkfeld'],reason:'Reflexion und Lichtlenkung'},
 'OPT-004':{effectIds:['pair:heiligeslicht:umlenkfeld'],reason:'Brechung und Lichtlenkung'},
 'OPT-011':{effectIds:['pair:heiligeslicht:umlenkfeld'],reason:'Totalreflexion und Lichtlenkung'},
 'OPT-013':{effectIds:['001','007'],reason:'Illusionsschleier'},
 'ALC-011':{effectIds:['pair:016:hexblitz:ALT-043'],reason:'Galvanische Rekonstruktion'},
 'MAT-008':{effectIds:['pair:015:ERK-01:ALT-066'],reason:'Innere Risse und Bruchpunktanalyse'},
 'MAT-009':{effectIds:['016'],reason:'Arkane Rekonstruktion'},
 'MAT-010':{effectIds:['015'],reason:'Arkane Desintegration'},
 'MAT-013':{effectIds:['pair:016:steinhaut'],reason:'Kristallrekonstruktion'},
 'VIT-002':{effectIds:['heiligeslicht','019'],reason:'Licht und Vitalität'},
 'VIT-016':{effectIds:['019'],reason:'Ätherische Vitalität'}
};
function reviewBacklog(){
 const c=require('./catalog'),r=reviewSnapshot(),entries=new Map(r.entries.map(e=>[e.effectId,e]));
 const schools=c.snapshot().schools.filter(s=>s.kind==='magic').map(s=>({
  schoolId:s.id,assetId:s.assetId,existingMentorIds:[...s.mentorIds],
  sourceBoundEffects:r.entries.filter(e=>e.schoolId===s.id).map(e=>e.effectId),
  proposedEffects:r.entries.filter(e=>e.reviewStatus==='proposed'&&e.primarySchoolId===s.id).map(e=>e.effectId),
  mentorReview:s.mentorIds.length?'existing-candidates':'missing-candidate'
 }));
 const ids=new Set(r.tasks.map(t=>t.id));
 ok(Object.keys(topicCandidates).every(id=>ids.has(id)),'UNKNOWN_RESEARCH_TASK_CANDIDATE');
 const tasks=r.tasks.map(t=>{
  const p=topicCandidates[t.id];
  ok(!p||p.effectIds.length&&new Set(p.effectIds).size===p.effectIds.length&&p.effectIds.every(id=>entries.has(id)),'UNKNOWN_RESEARCH_EFFECT_CANDIDATE');
  return {taskId:t.id,disciplineId:t.disciplineId,level:t.level,name:t.name,trialHint:t.trialHint,
   candidateEffectIds:p?[...p.effectIds]:[],reason:p?.reason??null,
   reviewStatus:p?'thematic-proposal':'unassigned',assignmentVerified:false,accessVerified:false};
 });
 const summary={schools:schools.length,schoolsWithoutMentor:schools.filter(s=>!s.existingMentorIds.length).length,
  sourceBoundEffects:r.entries.filter(e=>e.reviewStatus==='source-bound').length,
  proposedEffects:r.entries.filter(e=>e.reviewStatus==='proposed').length,
  taskCount:tasks.length,taskProposals:tasks.filter(t=>t.candidateEffectIds.length).length,
  taskUnassigned:tasks.filter(t=>!t.candidateEffectIds.length).length,verifiedAssignments:0};
 return c.freeze({catalogRevision:c.revision,reviewRevision:r.revision,revision:c.hash([r.revision,schools,tasks,summary]),complete:false,verified:false,schools,tasks,summary});
}
// Final design register under the delegated decision 46. Source facts and
// runtime authorization remain separate; this is never a Discovery grant.
function designSnapshot(){
 const c=require('./catalog'),r=reviewSnapshot(),b=reviewBacklog(),d=require('./research-decisions');
 const existing=new Set(c.snapshot().schools.flatMap(s=>s.mentorIds));
 const schools=b.schools.map(s=>{
  const lead=d.mentors[s.schoolId];
  ok(existing.has(lead)&&(!s.existingMentorIds.length||s.existingMentorIds.includes(lead)),'DESIGN_MENTOR_INVALID');
  return {...s,leadMentorId:lead,assignmentSource:s.existingMentorIds.includes(lead)?'existing-school-mentor':'decision-46-extension',designFinal:true,accessVerified:false};
 });
 const schoolById=new Map(schools.map(s=>[s.schoolId,s]));
 ok(Object.keys(d.mentors).length===schools.length&&existing.has(d.directorId),'DESIGN_SCHOOL_COVERAGE');
 const disciplines=r.disciplines.map(s=>{
  const ids=d.disciplines[s.id];ok(ids?.length===2&&new Set(ids).size===2&&ids.every(id=>existing.has(id)),'DESIGN_DISCIPLINE_MENTOR');
  return {...s,leadMentorId:ids[0],deputyMentorId:ids[1],designFinal:true,assignmentVerified:false};
 });
 ok(Object.keys(d.disciplines).length===disciplines.length,'DESIGN_DISCIPLINE_COVERAGE');
 const byDiscipline=new Map(disciplines.map(s=>[s.id,s])),effectSet=new Set(r.entries.map(e=>e.effectId));
 ok(Object.keys(d.functionalLead).every(id=>effectSet.has(id)),'UNKNOWN_DESIGN_EFFECT');
 const effects=r.entries.map(e=>{
  const choices=[e.primarySchoolId,...e.secondarySchoolIds],override=d.functionalLead[e.effectId];
  // Every source choice is preserved; a delegated design selection does not
  // rewrite a source-bound school or an immutable recipe.
  const selected=e.schoolId??override??choices[0];
  ok(choices.includes(selected)&&schoolById.has(selected),'DESIGN_SCHOOL_CHOICE:'+e.effectId);
  const school=schoolById.get(selected);
  return {...e,primarySchoolId:selected,secondarySchoolIds:choices.filter(id=>id!==selected),assetId:school.assetId,
   leadMentorId:school.leadMentorId,designFinal:true,designSource:e.schoolId?'source-bound':override?'decision-46-functional-lead':'decision-46-first-recipe-school',accessVerified:false};
 });
 const rows=new Map();
 for(const [prefix,list] of Object.entries(d.blocks))for(const [i,[focus,refs]] of list.entries()){
  const id=prefix+'-'+String(i+1).padStart(3,'0'),ids=refs?refs.split(','):[];
  ok(!rows.has(id)&&typeof focus==='string'&&focus.length>0&&new Set(ids).size===ids.length&&ids.every(id=>effectSet.has(id)),'DESIGN_TASK_INVALID:'+id);
  rows.set(id,{focus,ids});
 }
 ok(rows.size===r.tasks.length&&r.tasks.every(t=>rows.has(t.id)),'DESIGN_TASK_COVERAGE');
 const tasks=r.tasks.map(t=>{
  const row=rows.get(t.id),mentor=byDiscipline.get(t.disciplineId);
  return {...t,designLearningGoal:row.focus,relatedEffectIds:row.ids,
   assignmentKind:row.ids.length?'spell-application':'foundations-or-project',
   leadMentorId:mentor.leadMentorId,deputyMentorId:mentor.deputyMentorId,
   designFinal:true,assignmentVerified:false,accessVerified:false};
 });
 const summary={schools:schools.length,schoolAssignments:schools.filter(s=>s.designFinal).length,
  newMentorResponsibilities:schools.filter(s=>s.assignmentSource==='decision-46-extension').length,
  disciplines:disciplines.length,effects:effects.length,sourceBoundEffects:effects.filter(e=>e.designSource==='source-bound').length,
  delegatedEffectAssignments:effects.filter(e=>e.designSource!=='source-bound').length,
  tasks:tasks.length,spellApplications:tasks.filter(t=>t.assignmentKind==='spell-application').length,
  foundationsOrProjects:tasks.filter(t=>t.assignmentKind==='foundations-or-project').length,unassigned:0,verifiedRuntimeAssignments:0};
 return c.freeze({decision:46,designComplete:true,complete:false,verified:false,catalogRevision:c.revision,
  revision:c.hash([c.revision,schools,disciplines,effects,tasks,d.directorId]),directorId:d.directorId,schools,disciplines,effects,tasks,summary});
}
module.exports={reviewSnapshot,reviewBacklog,designSnapshot};
