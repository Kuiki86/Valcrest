'use strict';
// Research only. Compare conservative text compaction and relevance projection separately.
const {packScenes}=require('./dm-v22-scene-context.cjs');
const {referenceCanon}=require('./dm-v22-canon-context.cjs');
const {compactContracts}=require('./dm-v22-contracts.cjs');
const {compactHero}=require('./dm-v22-hero-context.cjs');
const {projectQuests}=require('./dm-v22-quest-context.cjs');
function combineV22(prompt,ctx={}){
 const c=referenceCanon(prompt,ctx.canon||[]);
 const s=packScenes(c.prompt);
 const h=compactHero(s.prompt);
 const r=compactContracts(h.prompt);
 const q=projectQuests(r.prompt,ctx.quests||[],ctx.query||'');
 let extended=q.prompt,npcApplied=false;
 if(typeof ctx.npcOriginal==='string'&&ctx.npcOriginal&&typeof ctx.npcReplacement==='string'&&ctx.npcReplacement!==ctx.npcOriginal&&extended.split(ctx.npcOriginal).length===2){
  extended=extended.replace(ctx.npcOriginal,()=>ctx.npcReplacement);npcApplied=true;
 }
 return {conservative:r.prompt,extended,diagnostics:{canon:c.references,scenes:s.lines,hero:h.groups,contracts:r.applied.length,quests:q.compactCount,npcApplied}};
}
module.exports={combineV22};
