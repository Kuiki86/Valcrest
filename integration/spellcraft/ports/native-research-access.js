'use strict';
// Read only. Bind the approved mentor IDs to original native tutor names.
// No fictional NPC placement, no grant, no auto-install.
const {ok,int,id}=require('../valcrest_spellcraft_work/modular_transaction');
const c=require('./catalog'), design=require('./research-index'),{projectCatalog}=require('./research-source');
const sources={
 'npc_magistra-ilvane-sorrel':'elementar',
 'npc_magister-corvin-hale':'bann',
 'npc_meisterin-liora-vane':'geist',
 'npc_alt-druide-hesper-moos':'natur',
 'npc_magister-varek-dunmoor':'verboten',
 'npc_hueterin-der-uhr':'chrono',
 'npc_mutter-wispel':'kraft'
};
function nativeName(game,key){
 const source=sources[key];
 if(!source)return [];
 const value=source==='kraft'?game.KRAFTSCHULE?.[1]:game.SUBJ?.[source]?.[1];
 ok(typeof value==='string'&&value.length,'NATIVE_MENTOR_SOURCE');
 // Native display strings contain article or descriptive suffix.
 return [...new Set([value,value.slice(0,40),value.replace(/^die /,'').split(',')[0]])];
}
function projectAccess(game,context,assignment,installation,structuredTrials){
 const s=game.S(),u=game.U(),d=design.designSnapshot();
 ok(context?.verified===true&&id(context.ownerId)&&id(context.runId)&&int(context.epoch)&&
  context.catalogRevision===c.revision&&context.runId===s.persist?.run_id&&context.saveRevision===s.persist?.revision,'NATIVE_RESEARCH_CONTEXT');
 ok(assignment?.verified===true&&assignment.ownerId===context.ownerId&&id(assignment.discoveryId)&&int(assignment.discoveryRevision)&&
  assignment.catalogRevision===c.revision&&Array.isArray(assignment.tasks),'NATIVE_RESEARCH_ASSIGNMENT');
 const catalogue=projectCatalog(installation,structuredTrials);
 ok(installation.ownerId===context.ownerId&&installation.runId===context.runId&&installation.epoch===context.epoch&&
  assignment.researchCatalogRevision===catalogue.revision,'NATIVE_RESEARCH_INSTALLATION');
 const seen=new Set(),reachable=new Set(),visibleTaskIds=new Set(),availableTaskIds=new Set();
 const room=!!s.scene&&s.scene.loc===s.loc;
 const present=new Set(room&&Array.isArray(s.present)?s.present:[]);
 const known=new Set(Object.keys(s.npcs??{}));
 const workshop=room&&!s.combat&&!s.suspendedCombat&&!s.persistPending&&!u.busy&&!u.play&&!u.saveConflict&&game.vcWorkshopHere();
 const keys=new Set([...d.schools.map(x=>x.leadMentorId),...d.disciplines.flatMap(x=>[x.leadMentorId,x.deputyMentorId])]);
 for(const key of keys){
  const names=nativeName(game,key);
  const gate=key==='npc_hueterin-der-uhr'?game.chronoOpen():key==='npc_mutter-wispel'?game.kraftOpen():true;
  if(gate&&names.some(n=>known.has(n)||present.has(n)))seen.add(key);
  if(gate&&workshop&&names.some(n=>present.has(n))&&(key!=='npc_mutter-wispel'||game.canKraft()))reachable.add(key);
 }
 for(const a of assignment.tasks){
  const task=d.tasks.find(t=>t.id===a.taskId),entry=catalogue.tasks.find(t=>t.id===a.taskId);
  ok(task&&entry&&[task.leadMentorId,task.deputyMentorId].includes(a.mentorId)&&
   entry.learningGoals.includes(a.learningGoal)&&(entry.researchKind==='foundation'?a.effectId===null&&entry.effectIds.length===0:entry.effectIds.includes(a.effectId)),'NATIVE_RESEARCH_TASK');
  if(seen.has(a.mentorId))visibleTaskIds.add(a.taskId);
  if(reachable.has(a.mentorId)&&entry.status==='implemented')availableTaskIds.add(a.taskId);
 }
 return c.freeze({verified:true,ownerId:context.ownerId,discoveryId:assignment.discoveryId,discoveryRevision:assignment.discoveryRevision,
  catalogRevision:c.revision,researchCatalogRevision:catalogue.revision,visibleMentorIds:[...seen],reachableMentorIds:[...reachable],
  visibleTaskIds:[...visibleTaskIds],availableTaskIds:[...availableTaskIds]});
}
module.exports={projectAccess,nativeName};
