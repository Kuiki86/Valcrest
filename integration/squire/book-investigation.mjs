// Internal BOOK-02 rule prototype. Thresholds supplied by approved future catalog; no default game values.
export function createInvestigationRules(definitions){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 const score=x=>Number.isSafeInteger(x)&&x>=0;
 if(!Array.isArray(definitions))throw new TypeError("definitions");
 const rules=new Map();
 for(const d of definitions){
  if(!id(d?.secretId)||rules.has(d.secretId)||!Array.isArray(d.methods)||!d.methods.every(id)||new Set(d.methods).size!==d.methods.length)throw new TypeError("rule");
  if(d.auto!==null&&(!score(d.auto?.readingMin)||!score(d.auto?.perceptionMin)||d.auto.readingMin<3||d.auto.readingMin>5||d.auto.perceptionMin===0))throw new TypeError("auto thresholds");
  if(d.auto===null&&!d.methods.length)throw new TypeError("no discovery route");
  rules.set(d.secretId,{auto:d.auto===null?null:{readingMin:d.auto.readingMin,perceptionMin:d.auto.perceptionMin},methods:[...d.methods]});
 }
 // Internal rule evaluator only: caller must resolve native book ownership,
 // page, secret association, reading/perception and method evidence from host.
 // It neither grants nor persists anything; do not expose to UI or DM.
 function evaluate(secretId,context){
  const r=rules.get(secretId);
  if(!r||context?.eligible!==true||context?.known!==false)return false;
  if(context.mode==="auto"){
   return !!r.auto&&score(context.reading)&&context.reading<=5&&score(context.perception)&&context.reading>=r.auto.readingMin&&context.perception>=r.auto.perceptionMin;
  }
  if(context.mode==="manual"){
   return r.methods.includes(context.method)&&context.methodConfirmed===true;
  }
  return false;
 }
 return Object.freeze({evaluate});
}
