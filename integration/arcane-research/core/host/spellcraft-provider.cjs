'use strict';
// Supply original research models and lesson groups to Spellcraft's canonical
// createStructuredResearch/createLessonProjection. No duplicate rules or storage.
const curriculum=require('../curriculum');
const models=[require('../arcana/model'),require('../mechanica/model'),require('../labs/core')];
const disciplines=['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'];
for(const name of disciplines)require('../labs/'+name);
const group=(l,q)=>Object.fromEntries(Object.entries(l).map(([id,lesson])=>[id,{lesson,lecture:q[id]}]));
const groups=[group(require('../arcana/lessons'),require('../arcana/lectures')),group(require('../mechanica/lessons'),require('../mechanica/lectures')),...disciplines.map(n=>require('../scene-data/'+n))];
function connectSpellcraft({enabled=false,sourceCommit,design,catalogRevision,createLessonProjection,createStructuredResearch,practical=[],teachingPractical=[]}={}){
 if(enabled!==true)throw Error('RESEARCH_DISABLED');
 if(typeof createLessonProjection!=='function'||typeof createStructuredResearch!=='function')throw Error('SPELLCRAFT_PORTS_REQUIRED');
 const projection=createLessonProjection({sourceCommit,design,curriculum,groups});
 const structuredTrials=createStructuredResearch({sourceCommit,design,catalogRevision,models,practical,teachingPractical,lessons:projection.readLesson});
 if(structuredTrials.list().length!==120||projection.summary.tasks!==123)throw Error('RESEARCH_COVERAGE');
 return Object.freeze({projection,structuredTrials});
}
module.exports={connectSpellcraft};
