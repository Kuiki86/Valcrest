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

// Same academy fee, materials, XP curve and failure roll as the old workshop.
// Roll and workshop eligibility must come from the trusted game.
function research(save,k,h){
 try{
  const p=catalog.get(k),hero=save.hero;
  ok(p?.elements&&h?.authorized===true&&h.academy===true&&h.workshop===true&&
   h.effectId===k&&int(h.roll,0,9999)&&h.revision===(save.spellcraft?.revision??0),'ACADEMY_REQUIRED');
  ok(!hero.cores.includes(k)&&hero.level>=4&&int(hero.cu,1500),'RESEARCH_UNAVAILABLE');
  const costs={splitter:1},levels=[];
  for(const el of p.elements){
   costs['ess_'+el]=2;
   const available=catalog.data.cores.filter(c=>c.element===el&&hero.cores.includes(c.id));
   levels.push(Math.max(0,...available.map(c=>level((hero.coreXp?.[c.id]??0)+
    save.spells.filter(sp=>sp.core===c.id).reduce((a,b)=>a+(b.uses??0),0)))));
  }
  const lo=Math.min(...levels),hi=Math.max(...levels);
  ok(lo>=5,'ELEMENT_LEVEL_REQUIRED');
  const chance=Math.min(100,50+4*(lo-5)+2*(hi-5));
  const next=structuredClone(save);
  for(const [id,n] of Object.entries(costs)){
   ok(int(hero.mats?.[id],n),'MATERIAL_REQUIRED');next.hero.mats[id]-=n;
  }
  next.hero.cu-=1500;
  const success=h.roll<chance*100;
  if(success)next.hero.cores.push(k);
  const updated=migrate(next);updated.spellcraft.revision++;
  return {ok:true,success,save:updated,chance,corruption:success&&['seelenfrost','leerenblitz','blutdornen'].includes(k)?3:0};
 }catch(e){return {ok:false,save,code:e.message};}
}
module.exports.research=research;
