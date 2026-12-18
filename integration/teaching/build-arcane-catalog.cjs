'use strict';
// Build-time read-only projection of the exact published curriculum. The
// native lesson's theory + model limit are the sole exported text fields.
// Published canon is not a scientific literature review, and no demo,
// exercise, hints, worked solutions, seeds or hidden game state are imported.
const fs=require('node:fs'),path=require('node:path');
function buildCatalog({sourceCommit,lessons,groups,reviewed}){
 if(!/^[a-f0-9]{40}$/.test(sourceCommit)||Object.keys(lessons).length!==123||reviewed.courseId!=='arcane-research')throw Error('TEACH_ARCANE_SOURCE');
 const out=structuredClone(reviewed),byId=new Map(out.lessons.map(l=>[l.id,l])),rows=new Map();
 for(const group of groups)for(const [id,value] of Object.entries(group)){
  if(rows.has(id))throw Error('TEACH_ARCANE_DUPLICATE:'+id);
  rows.set(id,value.lesson??value);
 }
 if(rows.size!==123)throw Error('TEACH_ARCANE_COVERAGE');
 for(const [id,lesson] of Object.entries(lessons)){
  const l=rows.get(id),sourceId='VALCREST-'+id;
  if(!l||l.taskId!==id||l.name!==lesson.name||l.revision!==lesson.lessonRevision||typeof l.theory!=='string'||!l.theory.trim()||typeof l.limit!=='string'||!l.limit.trim())throw Error('TEACH_ARCANE_LESSON:'+id);
  if(!byId.has(id))out.lessons.push({id,title:l.name,status:'published-canon',relatedIds:[]});
  out.sources.push({id:sourceId,title:'Arkanum · '+l.name,locator:id+' · Magische Theorie / Modellgrenze',revision:l.revision,sourceCommit,domain:'canon',status:'published-canon'});
  for(const [section,key] of [['Magische Theorie','theory'],['Geltungsgrenze','limit']]){
   const value=l[key];
   if(value.length>1800)throw Error('TEACH_ARCANE_LENGTH:'+id+':'+key);
   out.passages.push({id:sourceId+'-'+key,sourceId,lessonId:id,section,text:value,domain:'canon',status:'published-canon'});
  }
 }
 if(out.lessons.length!==123||new Set(out.sources.map(x=>x.id)).size!==out.sources.length||new Set(out.passages.map(x=>x.id)).size!==out.passages.length)throw Error('TEACH_ARCANE_COVERAGE');
 out.publicationNote='123 native Valcrest-Lehrtexte: veröffentlichte Theorie und Modellgrenze, keine externe fachliche Prüfung. Nur gesondert freigegebene reale Belege sind unabhängig geprüft.';
 return out;
}
function stageArcaneCatalog(root,site,sourceCommit){
 const content=require(path.join(root,'integration/spellcraft/ports/arcane-reference-content.cjs')).loadLessonContent(sourceCommit);
 const core=path.join(root,'integration/arcane-research/core'),load=p=>require(path.join(core,p));
 const groups=[load('arcana/lessons'),load('mechanica/lessons'),...['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'].map(x=>load('scene-data/'+x))];
 const rel='data/teaching/catalogs/arcane-research.json';
 const reviewed=JSON.parse(fs.readFileSync(path.join(root,rel),'utf8'));
 const result=buildCatalog({sourceCommit,lessons:content.lessons,groups,reviewed});
 const target=path.join(site,rel);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,JSON.stringify(result,null,2)+'\n');
 console.log('Staged DM teacher canon: '+result.lessons.length+' lessons, private attempt fields excluded, independent real sources retained');
 return result;
}
module.exports={buildCatalog,stageArcaneCatalog};
