'use strict';
// Disabled-by-default integration seam. Pure model dispatch; no save, XP or authorization.
const curriculum=require('../curriculum');
const A=require('../arcana/model'), M=require('../mechanica/model'), L=require('../labs/core');
for(const d of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis']) require('../labs/'+d);
const models=new Map();
for(const model of [A,M,L]) for(const id of model.ids){if(models.has(id))throw Error('DUPLICATE_TASK');models.set(id,model);}
if(models.size!==123||curriculum.some(r=>!models.has(r.id)))throw Error('CATALOG_MISMATCH');
const referenceIds=new Set(['MEC-001','OPT-001','ELE-006']);
function createResearchModelPort({enabled=false}={}){
 function modelFor(id){if(!enabled)throw Error('RESEARCH_DISABLED');const m=models.get(id);if(!m)throw Error('UNKNOWN_TASK');return m;}
 function specFor({taskId,seed,revision,practice=false}){
  const m=modelFor(taskId);
  if(revision!==m.revision||!Number.isInteger(seed)||seed<0||seed>0xffffffff||typeof practice!=='boolean')throw Error('INVALID_SPEC');
  return {m,p:m.generate(taskId,seed,practice)};
 }
 return Object.freeze({
  catalog:()=>curriculum.map(r=>({...r,revision:models.get(r.id).revision,legacyScalar:referenceIds.has(r.id),authorization:false})),
  generate(spec){const {p}=specFor(spec);return structuredClone(p);},
  check(spec,answer){const {m,p}=specFor(spec);const r=m.check(p,answer);return {valid:r.valid===true,ok:r.ok===true};}
 });
}
module.exports={createResearchModelPort};
