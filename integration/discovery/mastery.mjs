// D05 A: rank preservation and reserve planning. No live progress or save mutations.
function createMasteryModule(){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
 const n=x=>Number.isSafeInteger(x)&&x>=0;
 const rank=x=>n(x)&&x<=1000;
 const copy=x=>JSON.parse(JSON.stringify(x));
 const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
 function targetValid(t){return t&&[t.id,t.digest,t.catalogRevision].every(id)&&t.status==="implemented"&&rank(t.maxRank)&&t.maxRank>0;}
 function sourceValid(s){return s&&[s.ownerId,s.discoveryId,s.profileId,s.lineageId].every(id)&&n(s.discoveryRevision)&&rank(s.rank)&&s.rank>0&&(s.progress===undefined||s.progress===null||(s.progress&&id(s.progress.scaleId)&&n(s.progress.xp)&&Object.keys(s.progress).every(k=>["scaleId","xp"].includes(k))));}
 function mappingValid(m,s,t){
  return m&&m.confirmed===true&&[m.decisionId,m.ownerId,m.discoveryId,m.profileId,m.lineageId].every(id)&&m.ownerId===s.ownerId&&m.discoveryId===s.discoveryId&&m.profileId===s.profileId&&m.lineageId===s.lineageId&&m.discoveryRevision===s.discoveryRevision&&m.effectId===t.id&&m.officialDigest===t.digest&&m.catalogRevision===t.catalogRevision&&["same-scale","reviewed-change"].includes(m.kind)&&rank(m.compatibleRank)&&m.compatibleRank<=Math.min(s.rank,t.maxRank)&&(m.kind!=="same-scale"||m.compatibleRank===Math.min(s.rank,t.maxRank));
 }
 function planMasteryMigration({source,official,mapping,currentRank,context}){
  if(!sourceValid(source)||!targetValid(official)||!rank(currentRank)||currentRank>official.maxRank||!context||!id(context.requestId)||!n(context.saveRevision)||!n(context.epoch))throw Error("invalid mastery input");
  if(context.actorId!==source.ownerId||!mappingValid(mapping,source,official))return {status:"blocked",reason:"mapping"};
  if(context.inCombat!==false||context.activeEffects!==false)return {status:"blocked",reason:"active-effects"};
  if(mapping.compatibleRank===0)return {status:"review-required",reason:"no-compatible-rank"};
  const resultRank=Math.max(currentRank,mapping.compatibleRank);
  const creditedRank=Math.min(source.rank,resultRank);
  const reserve={version:1,ownerId:source.ownerId,discoveryId:source.discoveryId,profileId:source.profileId,discoveryRevision:source.discoveryRevision,lineageId:source.lineageId,sourceRank:source.rank,sourceProgress:source.progress==null?null:copy(source.progress),creditedRank,remainingRanks:source.rank-creditedRank,officialEffectId:official.id,officialDigest:official.digest,catalogRevision:official.catalogRevision,lastDecisionId:mapping.decisionId,revision:0};
  return {status:"ready",kind:"mastery-migration",requestId:context.requestId,expectedRevision:context.saveRevision,epoch:context.epoch,previousRank:currentRank,targetRank:resultRank,reserve};
 }
 function planMasteryRelease({reserve,official,mapping,currentRank,context}){
  if(!reserve||reserve.version!==1||!rank(reserve.sourceRank)||!rank(reserve.creditedRank)||reserve.creditedRank>reserve.sourceRank||reserve.remainingRanks!==reserve.sourceRank-reserve.creditedRank||!n(reserve.revision)||reserve.revision===Number.MAX_SAFE_INTEGER||!id(reserve.officialEffectId)||!id(reserve.officialDigest)||!id(reserve.catalogRevision)||!id(reserve.lastDecisionId))throw Error("invalid reserve");
  const source={ownerId:reserve.ownerId,discoveryId:reserve.discoveryId,profileId:reserve.profileId,discoveryRevision:reserve.discoveryRevision,lineageId:reserve.lineageId,rank:reserve.sourceRank,progress:reserve.sourceProgress};
  if(!sourceValid(source)||!targetValid(official)||!rank(currentRank)||currentRank>official.maxRank||!context||!id(context.requestId)||!n(context.saveRevision)||!n(context.epoch))throw Error("invalid release input");
  if(context.actorId!==reserve.ownerId||official.id!==reserve.officialEffectId||!mappingValid(mapping,source,official))return {status:"blocked",reason:"mapping"};
  if(context.inCombat!==false||context.activeEffects!==false)return {status:"blocked",reason:"active-effects"};
  if(reserve.remainingRanks===0)return {status:"no-change",reason:"fully-credited"};
  if(currentRank<reserve.creditedRank)return {status:"review-required",reason:"rank-regression"};
  if(official.catalogRevision===reserve.catalogRevision||mapping.decisionId===reserve.lastDecisionId)return {status:"no-change",reason:"no-new-approved-release"};
  const resultRank=Math.max(currentRank,mapping.compatibleRank);
  const creditedRank=Math.min(reserve.sourceRank,resultRank);
  if(creditedRank<=reserve.creditedRank)return {status:"no-change",reason:"no-compatible-extension"};
  const next={...copy(reserve),creditedRank,remainingRanks:reserve.sourceRank-creditedRank,officialDigest:official.digest,catalogRevision:official.catalogRevision,lastDecisionId:mapping.decisionId,revision:reserve.revision+1};
  return {status:"ready",kind:"mastery-release",requestId:context.requestId,expectedRevision:context.saveRevision,epoch:context.epoch,previousRank:currentRank,targetRank:resultRank,expectedReserveRevision:reserve.revision,reserve:next};
 }
 function same(a,b){
  if(a===b)return true;if(!a||!b||typeof a!=="object"||typeof b!=="object"||Array.isArray(a)!==Array.isArray(b))return false;
  const keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(k=>own(b,k)&&same(a[k],b[k]));
 }
 function verifyMasteryReceipt(plan,receipt){
  if(plan?.status!=="ready"||!["mastery-migration","mastery-release"].includes(plan.kind)||!plan.reserve)throw Error("no mastery plan");
  return !!receipt&&receipt.committed===true&&receipt.kind===plan.kind&&receipt.requestId===plan.requestId&&receipt.epoch===plan.epoch&&receipt.expectedRevision===plan.expectedRevision&&receipt.revision===plan.expectedRevision+1&&receipt.ownerId===plan.reserve.ownerId&&receipt.effectId===plan.reserve.officialEffectId&&receipt.rank===plan.targetRank&&receipt.rewardsGranted===false&&receipt.extraXpGranted===false&&same(receipt.reserve,plan.reserve);
 }
 return {planMasteryMigration,planMasteryRelease,verifyMasteryReceipt};
}
export const {planMasteryMigration,planMasteryRelease,verifyMasteryReceipt}=createMasteryModule();
