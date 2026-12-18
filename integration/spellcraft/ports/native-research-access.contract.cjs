'use strict';
const assert=require('node:assert/strict'),{load}=require(process.argv[2]+'/tests/helpers/host.cjs');
const c=require('./catalog'),d=require('./research-index').designSnapshot(),{projectCatalog}=require('./research-source'),{projectAccess}=require('./native-research-access');
const g=load(['newGame','persistInit','SUBJ','KRAFTSCHULE','vcWorkshopHere','chronoOpen','kraftOpen','canKraft','WORKSHOP','WSN','spellcraftWorkshopName','spellcraftResearchEntryAvailable','spellcraftWorkshopVisitAvailable','spellcraftRequestWorkshopVisit','setDm:fn=>{dm=fn}']);
g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
g.persistInit();const s=g.S();s.combat=null;s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.present=[g.SUBJ.elementar[1]];
const context={verified:true,ownerId:'hero',runId:s.persist.run_id,saveRevision:s.persist.revision,epoch:1,catalogRevision:c.revision};
const installation={verified:true,ownerId:'hero',runId:context.runId,epoch:1,catalogRevision:c.revision,designRevision:d.revision,installationRevision:'test',trials:[{verified:true,taskId:'ELE-006',trial:'nodeRead'}]};
const catalogue=projectCatalog(installation),assignment={verified:true,ownerId:'hero',discoveryId:'trial',discoveryRevision:0,catalogRevision:c.revision,researchCatalogRevision:catalogue.revision,tasks:[{taskId:'ELE-006',mentorId:'npc_magistra-ilvane-sorrel',learningGoal:'ELE-006-goal',effectId:'hexblitz'}]};
assert.equal(d.schools.length,19);assert.equal(d.disciplines.length,8);assert.equal(d.tasks.length,123);
const before=structuredClone(s),access=projectAccess(g,context,assignment,installation);
assert.deepEqual(access.availableTaskIds,['ELE-006']);assert.deepEqual(s,before);
s.scene.ort='geschlossene Zauberwerkstatt';assert.deepEqual(projectAccess(g,context,assignment,installation).availableTaskIds,[]);
// Explicit exterior scenes must not unlock an otherwise reachable mentor.
for(const ort of ['Vorplatz der Zauberwerkstatt','In der Nähe der Zauberwerkstatt','Auf der Straße zur Zauberwerkstatt','Hof vor der Magierwerkstatt','Platz vor dem Hextech-Labor']){
 s.scene.ort=ort;const snapshot=structuredClone(s);
 assert.equal(g.vcWorkshopHere(),false,ort);
 assert.deepEqual(projectAccess(g,context,assignment,installation).availableTaskIds,[],ort);
 assert.deepEqual(s,snapshot);
}
s.scene.ort='Arkanes Labor';assert.equal(g.vcWorkshopHere(),true);
assert.deepEqual(projectAccess(g,context,assignment,installation).availableTaskIds,['ELE-006']);
s.scene.ort='Zauberwerkstatt';s.scene.loc='gosse';assert.deepEqual(projectAccess(g,context,assignment,installation).reachableMentorIds,[]);
s.scene.loc=s.loc;s.present=[];assert.deepEqual(projectAccess(g,context,assignment,installation).availableTaskIds,[]);
assert.throws(()=>projectAccess(g,context,{...assignment,tasks:[{...assignment.tasks[0],mentorId:'npc_mutter-wispel'}]},installation),/NATIVE_RESEARCH_TASK/);
// The normal district registry is authoritative, not a second list of names.
const u=g.U();Object.assign(u,{screen:'game',view:'story',slot:1,busy:false,play:false,saveConflict:false,hausWahl:false});
s.flags.hauswahl=0;s.pending=null;s.talk=null;s.present=[g.SUBJ.elementar[1]];
assert.equal(Object.keys(g.WORKSHOP).length,7);
for(const loc of Object.keys(g.WORKSHOP)){
 s.loc=loc;
 for(const ort of [g.WSN[loc],g.spellcraftWorkshopName(loc)]){
  s.scene={loc,ort};const snapshot=structuredClone(s);
  assert.equal(g.vcWorkshopHere(),true,loc+': '+ort);
  assert.deepEqual(projectAccess(g,context,assignment,installation).availableTaskIds,['ELE-006']);
  assert.deepEqual(s,snapshot);
  for(const prefix of ['vor ','außerhalb ','neben ','gegenüber ','auf dem Weg zur ','geschlossene ']){
   s.scene.ort=prefix+ort;assert.equal(g.vcWorkshopHere(),false,s.scene.ort);
  }
  s.scene.ort=ort;s.scene.loc='gildenring';assert.equal(g.vcWorkshopHere(),false);
  s.scene.loc=loc;s.loc=loc==='arkanum'?'tempel':'arkanum';s.scene.loc=s.loc;
  assert.equal(g.vcWorkshopHere(),false,'foreign facility '+ort);s.loc=loc;
 }
}
// Visit sends one ordinary DM action and cannot create an arrived scene,
// mentor, progress, entitlement or changed save on its own.
s.loc='arkanum';s.scene={loc:s.loc,ort:'Akademiehof'};s.present=[];
const calls=[];g.setDm(q=>calls.push(q));
const outside=structuredClone(s);assert.equal(g.spellcraftWorkshopVisitAvailable(),true);
assert.equal(g.spellcraftRequestWorkshopVisit(),true);
assert.deepEqual(calls,[{kind:'free',text:'Ich suche Werkstätten der Magierakademie auf und frage nach einem verfügbaren Lehrmeister.',say:'Ich suche Werkstätten der Magierakademie auf und frage nach einem verfügbaren Lehrmeister.'}]);
assert.deepEqual(s,outside);assert.equal(g.spellcraftResearchEntryAvailable(),false);
s.scene.ort=g.spellcraftWorkshopName(s.loc);
const inside=structuredClone(s);assert.equal(g.spellcraftRequestWorkshopVisit(),true);
assert.match(calls[1].say,/Ich frage hier nach einem verfügbaren Lehrmeister/);assert.deepEqual(s,inside);
s.present=[g.SUBJ.elementar[1]];
assert.equal(g.spellcraftResearchEntryAvailable(),true);assert.equal(g.spellcraftWorkshopVisitAvailable(),false);
assert.equal(g.spellcraftRequestWorkshopVisit(),false);assert.equal(calls.length,2);
s.present=[];u.busy=true;assert.equal(g.spellcraftRequestWorkshopVisit(),false);u.busy=false;
s.suspendedCombat={};assert.equal(g.spellcraftRequestWorkshopVisit(),false);s.suspendedCombat=null;
s.loc='gildenring';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};assert.equal(g.vcWorkshopHere(),false);assert.equal(g.spellcraftRequestWorkshopVisit(),false);
console.log('PASS T4 native research access, 19 schools, 8 disciplines, 123 tasks; no grants');
