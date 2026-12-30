// BOOK-03: declarative special-edition registry and one-time award planner.
// This module validates content and emits native host intents. It does not
// resolve world access, mutate a save, or grant rewards on its own.
const ID=/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/;
const REWARD_KINDS=Object.freeze(["echo","talent","skill","spell","recipe","research","hint","material"]);
// Only materials carry a count: loot that lies between the pages, small by design.
const MAX_COUNT=5;
const AWARD_TRIGGER="first-completed-read";
const id=x=>typeof x==="string"&&ID.test(x);
const text=x=>typeof x==="string"&&x.trim().length>0;
const fail=()=>{throw new TypeError("Invalid special-edition manifest");};

export function createBookSpecialEditions(baseCatalog,manifest,ports={}){
 if(!Array.isArray(baseCatalog?.titles)||!Array.isArray(baseCatalog?.editions)||manifest?.version!==1||!Array.isArray(manifest.locations)||!Array.isArray(manifest.editions))fail();
 const titleIds=new Set(baseCatalog.titles.map(t=>t?.id));
 const editionIds=new Set(baseCatalog.editions.map(e=>e?.id));
 const locations=new Map(),editions=new Map(),titleLocations=new Map();
 for(const l of manifest.locations){
  if(!id(l?.id)||locations.has(l.id)||!id(l.worldLocationId)||!id(l.sublocationId)||!id(l.accessRuleId))fail();
  locations.set(l.id,Object.freeze({id:l.id,displayName:text(l.displayName)?l.displayName:l.id,worldLocationId:l.worldLocationId,sublocationId:l.sublocationId,accessRuleId:l.accessRuleId,visibility:l.visibility||"restricted"}));
 }
 for(const binding of manifest.titlePlacements||[]){
  if(!titleIds.has(binding?.titleId)||!locations.has(binding?.locationId)||titleLocations.has(binding.titleId))fail();
  titleLocations.set(binding.titleId,binding.locationId);
 }
 const catalogEditions=[];
 for(const e of manifest.editions){
  if(!id(e?.id)||editionIds.has(e.id)||!titleIds.has(e.titleId)||!text(e.name)||!locations.has(e.locationId)||e.awardTrigger!==AWARD_TRIGGER||!Array.isArray(e.rewards)||e.rewards.length<1)fail();
  const seen=new Set();
  const rewards=e.rewards.map(r=>{
   if(!REWARD_KINDS.includes(r?.kind)||!id(r.id)||seen.has(r.kind+":"+r.id))fail();
   seen.add(r.kind+":"+r.id);
   if(r.kind==="material"?!Number.isInteger(r.count)||r.count<1||r.count>MAX_COUNT:r.count!==undefined)fail();
   return Object.freeze(r.kind==="material"?{kind:r.kind,id:r.id,count:r.count}:{kind:r.kind,id:r.id});
  });
  editionIds.add(e.id);
  const entry=Object.freeze({id:e.id,titleId:e.titleId,name:e.name,locationId:e.locationId,awardTrigger:AWARD_TRIGGER,rewards:Object.freeze(rewards)});
  editions.set(entry.id,entry);
  // Special editions inherit their title text; a later content choice can add
  // edition pages/secrets without changing the placement or award contract.
  catalogEditions.push({id:entry.id,titleId:entry.titleId,name:entry.name,pages:[],secrets:[]});
 }
 const catalog=ports.createCatalog?.({...baseCatalog,editions:[...baseCatalog.editions,...catalogEditions]});
 if(!catalog||typeof catalog.project!=="function")fail();
 const reason=x=>({ok:false,reason:x});
 function resolve(item){
  if(!id(item?.uid)||!id(item?.def)||!id(item?.editionId))return null;
  const e=editions.get(item.editionId);
  return e&&e.titleId===item.def&&catalog.project(item,[])?e:null;
 }
 // DM-facing location projection. Never includes the award list or secret data.
 function placement(item){
  if(!id(item?.uid)||!id(item?.def))return null;
  const e=resolve(item);
  const locationId=e?.locationId||titleLocations.get(item.def);
  if(!locationId)return null;
  const l=locations.get(locationId);
  if(typeof ports.isLocationRegistered!=="function"||!ports.isLocationRegistered(l.worldLocationId,l.sublocationId,l.accessRuleId))return null;
  return {editionId:e?.id||null,titleId:item.def,locationId:l.id,displayName:l.displayName,visibility:l.visibility,worldLocationId:l.worldLocationId,sublocationId:l.sublocationId,accessRuleId:l.accessRuleId};
 }
 // A host must call this inside its existing atomic save transaction, after it
 // confirms ownership, the completed read, access, current revision and reward IDs.
 // The returned intents are not grants and carry no authority outside that host.
 function planFirstRead(item,evidence,claimedReceiptKeys=[]){
  const e=resolve(item);
  if(!e)return reason("edition");
  if(evidence?.verified!==true||evidence.eligible!==true||evidence.completed!==true||evidence.consumed!==false||evidence.itemUid!==item.uid||!id(evidence.eventId)||!id(evidence.characterId)||!id(evidence.runId)||!Number.isSafeInteger(evidence.revision)||evidence.revision<0)return reason("evidence");
  if(!Array.isArray(claimedReceiptKeys)||!claimedReceiptKeys.every(id))return reason("receipts");
  if(typeof ports.isRewardRegistered!=="function"||!e.rewards.every(r=>ports.isRewardRegistered(r.kind,r.id)))return reason("reward-not-registered");
  const claimed=new Set(claimedReceiptKeys);
  const grants=e.rewards.map(r=>({...r,receiptKey:`book:${evidence.characterId}:${e.id}:${r.kind}:${r.id}`})).filter(r=>!claimed.has(r.receiptKey));
  if(!grants.length)return reason("already-received");
  return {ok:true,editionId:e.id,eventId:evidence.eventId,characterId:evidence.characterId,runId:evidence.runId,revision:evidence.revision,grants};
 }
 function project(item,knownIds=[]){return resolve(item)?catalog.project(item,knownIds):null;}
 return Object.freeze({project,placement,planFirstRead});
}
