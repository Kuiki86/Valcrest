'use strict';
// The generated 1.7.15 snapshot is also used for historical regression tests.
const data=structuredClone(require('./registry.json'));
for(const p of data.legacyElementFusions)Object.assign(p,require('./classic_profiles.json')[p.id]);
require('./fusion_profiles').install(data);
function compile(source){
 const all=new Map(),index=new Map();
 for(const p of [...source.pairs,...source.legacyElementFusions]){
  const keys=p.cores??p.elements;
  if(all.has(p.id)||keys?.length!==2||keys[0]===keys[1]||keys.some(x=>typeof x!=='string'||!x))
   throw Error('INVALID_RECIPE');
  all.set(p.id,p);
  const k=JSON.stringify([...keys].sort());
  if(!index.has(k))index.set(k,[]);
  index.get(k).push(p);
 }
 const element=new Map([...source.cores,...source.legacyElementFusions].map(x=>[x.id,x.element]));
 function match(a,b){
  if(a===b||!element.has(a)||!element.has(b))return [];
  const find=(x,y)=>index.get(JSON.stringify([x,y].sort()))??[];
  return structuredClone([...find(a,b).filter(p=>p.cores),
   ...find(element.get(a),element.get(b)).filter(p=>p.elements)]);
 }
 const forms=new Map(source.areaForms?.map(p=>[p.id,p]));
 return {forms:()=>structuredClone([...forms.values()]),get:id=>structuredClone(all.get(id)??forms.get(id)),list:()=>structuredClone([...all.values()]),match};
}
module.exports={data,compile,...compile(data)};
