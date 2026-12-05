// Research-only comparison: abbreviate the location and skill enum contracts
// using a self-contained legend. No production prompt or response changes.
'use strict';
const {registry}=require('./dm-v21-id-registry.cjs');
function compareEnums(prompt,keys){
 const fallback={prompt,applied:[]};
 if(!keys||!Array.isArray(keys.loc)||!Array.isArray(keys.ski))return fallback;
 const pairs=[['loc',keys.loc,'|'],['ski',keys.ski,', ']];
 let result=prompt;const applied=[],legend=[];
 for(const [ns,list,sep] of pairs){
  if(!list.length||new Set(list).size!==list.length)return fallback;
  let rows;try{rows=registry.legend(ns,list)}catch(_){return fallback}
  const source=ns==='loc'?'loc: '+list.join(sep)+'.':'Fertigkeiten: '+list.join(sep)+'.';
  if(result.split(source).length!==2)continue;
  const ids=rows.map(([id])=>id);
  const target=(ns==='loc'?'loc: ':'Fertigkeiten: ')+ids.join(sep)+'.';
  result=result.replace(source,()=>target);
  legend.push(...rows);applied.push(ns);
 }
 if(!applied.length)return fallback;
 // Compare full legend overhead, not just the shortened enumeration.
 result+='\nID-LEGENDE (nur für die obigen Listen; im Antwort-JSON weiterhin Originalschlüssel verwenden): '+JSON.stringify(legend);
 return {prompt:result,applied,legend};
}
module.exports={compareEnums};
