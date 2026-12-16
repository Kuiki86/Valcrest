// W9: private read-only Liber Inventorum projection; no authorization, XP, or database.
function createRegisterModule(){
 const clone=x=>JSON.parse(JSON.stringify(x));
 const labels=Object.freeze({candidate:"Entdeckung",classified:"Eingeordnet",researching:"In Forschung",balancing:"Balancing",simulated:"Simuliert",review_ready:"Prüfbereit",submitted:"Entwicklerprüfung",approved:"Genehmigt",rejected:"Abgelehnt",integrated:"Integriert"});
 // All rows and entitlement decisions are loaded by the host for the authenticated character.
 function buildInventorum({actorId,discoveries,registry,personalPermissions=[],officialAssets=[],masteryReserves=[]}){
  if(typeof actorId!=="string"||!actorId||!Array.isArray(discoveries)||!Array.isArray(personalPermissions)||!Array.isArray(officialAssets)||!Array.isArray(masteryReserves)||!registry)throw Error("register inputs");
  const permissions=new Map(),seen=new Set(),entries=[],assets=new Map(),reserves=new Map();
  for(const m of masteryReserves){if(m?.ownerId!==actorId)continue;if(typeof m.discoveryId!=="string"||reserves.has(m.discoveryId))throw Error("invalid reserve row");reserves.set(m.discoveryId,m);}
  for(const a of officialAssets){if(!a||typeof a.effectId!=="string"||assets.has(a.effectId))throw Error("invalid official asset");assets.set(a.effectId,a);}
  for(const p of personalPermissions){
   if(p?.ownerId!==actorId)continue;
   if(permissions.has(p.discoveryId))throw Error("duplicate personal permission");
   permissions.set(p.discoveryId,p);
  }
  for(const d of discoveries){
   if(d?.ownerId!==actorId)continue;
   if(seen.has(d.id)||!Object.hasOwn(labels,d.stage)||!d.draft)throw Error("invalid discovery row");
   seen.add(d.id);
   const p=permissions.get(d.id), school=d.draft.primarySchoolId?registry.resolveSchool(d.draft.primarySchoolId,d.draft.schoolKind):null;
   const experimental=["simulated","review_ready","submitted","approved"].includes(d.stage)&&p?.allowed===true&&p.discoveryRevision===d.revision&&p.catalogRevision===d.catalogRevision&&registry.sourceRevision===d.catalogRevision;
   const score=d.assessment?.discoveryRevision===d.revision&&d.assessment?.catalogRevision===d.catalogRevision&&registry.sourceRevision===d.catalogRevision&&Number.isFinite(d.assessment?.score)&&d.assessment.score>=0&&d.assessment.score<=100?d.assessment.score:null;
   const official=d.stage==="integrated",effectId=official?d.integrationReceipt?.effectId??null:null,art=assets.get(effectId);
   const officialArt=art?.catalogRevision===registry.sourceRevision?art.assetId:null;
   const m=reserves.get(d.id),validReserve=official&&effectId&&m?.officialEffectId===effectId&&m.discoveryRevision===d.integrationApproval?.experimentalRevision&&m.profileId===d.integrationApproval?.profileId&&[m.sourceRank,m.creditedRank,m.remainingRanks,m.revision].every(x=>Number.isSafeInteger(x)&&x>=0)&&m.sourceRank>=m.creditedRank&&m.remainingRanks===m.sourceRank-m.creditedRank;
   const masteryReserve=validReserve?{sourceRank:m.sourceRank,creditedRank:m.creditedRank,remainingRanks:m.remainingRanks,revision:m.revision,hasRecordedProgress:m.sourceProgress!=null}:null;
   entries.push({masteryReserve,id:d.id,title:d.draft.title,kind:d.draft.kind,stage:d.stage,stageLabel:labels[d.stage],primarySchoolId:d.draft.primarySchoolId??null,assetId:officialArt??school?.assetId??null,officialEffectId:effectId,score,experimental,official,revision:d.revision,stale:registry.sourceRevision!==(official?d.integrationReceipt?.catalogRevision??d.catalogRevision:d.catalogRevision)});
  }
  return clone(entries.sort((a,b)=>a.title.localeCompare(b.title,"de")||a.id.localeCompare(b.id)));
 }
 return {buildInventorum};
}
export const {buildInventorum}=createRegisterModule();
