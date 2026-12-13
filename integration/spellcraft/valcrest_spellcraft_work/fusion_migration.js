'use strict';
const catalog=require('./fusion_catalog');
const {int,ok}=require('./modular_transaction');
const curve=[[0,1],[10,5],[30,10],[75,15],[150,20]];
function level(x){
 ok(int(x),'INVALID_XP');
 const i=curve.findLastIndex(([min])=>x>=min);
 const [base,l]=curve[i];
 if(l===20)return l;
 const [next,n]=curve[i+1];
 return l+Math.floor((x-base)*(n-l)/(next-base));
}
// Pure import. Existing spells, modifications, core XP and in-flight research remain authoritative.
function migrate(save){
 const out=structuredClone(save),h=out.hero;
 ok(Array.isArray(h?.cores)&&Array.isArray(out.spells),'INVALID_SAVE');
 const a=out.spellcraft??={revision:0,learnedFusions:[],progress:{}};
 ok((a.version??1)===1&&Array.isArray(a.learnedFusions)&&int(a.revision),'UNSUPPORTED_SAVE');
 const p=a.progress,cores=p.coreMastery??={},mastery=p.fusionMastery??={},owned=p.legacyUnlocks??=[];
 ok(Array.isArray(owned),'INVALID_UNLOCKS');
 for(const k of new Set(h.cores)){
  const recipe=catalog.get(k);
  if(!recipe?.elements&&!catalog.data.cores.some(c=>c.id===k))continue;
  let xp=h.coreXp?.[k]??0;
  ok(int(xp),'INVALID_XP');
  for(const sp of out.spells)if(sp.core===k){ok(int(sp.uses??0),'INVALID_USES');xp+=sp.uses??0;}
  const rank=require('./spellcraft').legacyMastery(level(xp),{preview:true});
  if(!recipe){cores[k]=Math.max(cores[k]??0,rank);continue;}
  if(!owned.includes(k))owned.push(k);
  if(!a.learnedFusions.includes(k))a.learnedFusions.push(k);
  mastery[k]=Math.max(mastery[k]??0,Math.min(4,rank));
 }
 a.version=1;
 return out;
}
module.exports={migrate,level};
