// Discovery W1/3/4/5: pure, isolated data and research functions. Host must authenticate and CAS.
function createDiscoveryModule(){
 const kinds=Object.freeze(["fusion","core","variant","tactic","special-attack","item-synergy","alchemy","environment","craft","summon"]);
 const stages=Object.freeze(["candidate","classified","researching","balancing","simulated","review_ready","submitted","approved","rejected","integrated"]);
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
 const plain=x=>x!==null&&typeof x==="object"&&!Array.isArray(x)&&[Object.prototype,null].includes(Object.getPrototypeOf(x));
 const str=(x,max)=>typeof x==="string"&&x.trim().length>0&&x.length<=max;
 const uniqueIds=(x,max=32)=>Array.isArray(x)&&x.length<=max&&x.every(id)&&new Set(x).size===x.length;
 const copy=x=>JSON.parse(JSON.stringify(x));
 const allowed=(x,keys)=>plain(x)&&Object.keys(x).every(k=>keys.includes(k));
 function validateProfile(p){
  if(!allowed(p,["trigger","target","operations","contexts","counterIds","limits","resourceCosts","scalingId"]))throw Error("profile fields");
  if(p.trigger!==undefined&&!id(p.trigger))throw Error("trigger");
  if(p.target!==undefined&&!id(p.target))throw Error("target");
  if(p.contexts!==undefined&&!uniqueIds(p.contexts,8))throw Error("contexts");
  if(p.counterIds!==undefined&&!uniqueIds(p.counterIds))throw Error("counters");
  if(p.scalingId!==undefined&&!id(p.scalingId))throw Error("scaling");
  if(p.operations!==undefined&&(!Array.isArray(p.operations)||p.operations.length>16||p.operations.some(o=>!allowed(o,["capabilityId","operationId","targetId","elementId","statusId","parameterProfileId"])||!id(o.capabilityId)||!id(o.operationId)||Object.entries(o).some(([k,v])=>!id(v)))))throw Error("operations");
  for(const key of ["limits","resourceCosts"]){
   if(p[key]!==undefined&&(!plain(p[key])||Object.keys(p[key]).length>16||Object.entries(p[key]).some(([k,v])=>!id(k)||!Number.isFinite(v)||v<0||v>1000000||["__proto__","constructor","prototype"].includes(k))))throw Error(key);
  }
  return copy(p);
 }
 function validateDraft(d){
  if(!allowed(d,["kind","title","intent","primarySchoolId","secondarySchoolIds","schoolKind","coreRoles","profile","researchAspectIds","sourceAbilityId"]))throw Error("draft fields");
  if(!kinds.includes(d.kind)||!str(d.title,120)||!str(d.intent,2000))throw Error("draft basics");
  for(const key of ["primarySchoolId","sourceAbilityId"])if(d[key]!==undefined&&!id(d[key]))throw Error(key);
  if(d.schoolKind!==undefined&&!["magic","combat","craft"].includes(d.schoolKind))throw Error("schoolKind");
  for(const key of ["secondarySchoolIds","coreRoles","researchAspectIds"])if(d[key]!==undefined&&!uniqueIds(d[key]))throw Error(key);
  if(d.coreRoles&&d.coreRoles.length>2)throw Error("coreRoles");
  if(d.primarySchoolId&&d.secondarySchoolIds?.includes(d.primarySchoolId))throw Error("duplicate primary");
  if(d.profile!==undefined)validateProfile(d.profile);
  return copy(d);
 }
 function createDiscovery({discoveryId,ownerId,draft,catalogRevision}){
  if(![discoveryId,ownerId,catalogRevision].every(id))throw Error("invalid identity");
  return {schemaVersion:1,id:discoveryId,ownerId,revision:0,catalogRevision,stage:"candidate",draft:validateDraft(draft),researchEvidence:[],assessment:null,simulation:null};
 }
 function reviseDiscovery(state,{actorId,expectedRevision,draft,catalogRevision}){
  if(state.schemaVersion!==1||actorId!==state.ownerId||expectedRevision!==state.revision)throw Error("revision or owner");
  if(!["candidate","classified","researching","balancing","simulated","review_ready"].includes(state.stage)||!id(catalogRevision)||!Number.isSafeInteger(state.revision)||state.revision>=Number.MAX_SAFE_INTEGER)throw Error("not editable");
  const next=copy(state);
  next.draft=validateDraft(draft);next.revision++;next.catalogRevision=catalogRevision;next.stage="candidate";
  next.researchEvidence=[];next.assessment=null;next.simulation=null;delete next.researchAssignment;
  return next;
 }
 function resolveSchool(draft,registry){
  if(!draft.primarySchoolId||!draft.schoolKind)return {status:"unassigned",assetId:null,mentorIds:[],secondary:[]};
  const main=registry.resolveSchool(draft.primarySchoolId,draft.schoolKind);
  const secondary=(draft.secondarySchoolIds??[]).map(schoolId=>({schoolId,...registry.resolveSchool(schoolId,draft.schoolKind)}));
  return {...main,secondary,mentorIds:[...new Set([...main.mentorIds,...secondary.flatMap(s=>s.mentorIds)])]};
 }
 function questions(draft,registry){
  const q=[],add=(field,reason,owner="player")=>q.push({field,reason,owner,required:true});
  const p=draft.profile??{},school=resolveSchool(draft,registry);
  if(!draft.primarySchoolId||!draft.schoolKind)add("primarySchoolId","Welche Schule oder Kampfdisziplin passt zur Entdeckung?");
  else if(!["resolved","missing-asset"].includes(school.status))add("primarySchoolId","Schulzuordnung nicht bestätigt","host");
  if(school.secondary.some(s=>!["resolved","missing-asset"].includes(s.status)))add("secondarySchoolIds","Nebenschulen nicht bestätigt","host");
  if(draft.kind==="fusion"&&draft.coreRoles?.length!==2)add("coreRoles","Welche zwei Zauberkerne und Kostenrollen?");
  if(draft.kind==="variant"&&!draft.sourceAbilityId)add("sourceAbilityId","Welche bestehende Fähigkeit wird variiert?");
  if(!p.trigger)add("trigger","Wann wird die Wirkung ausgelöst?");
  if(!p.target)add("target","Was ist das Ziel?");
  if(!p.operations?.length)add("operations","Welche konkrete Wirkung tritt ein?");
  if(!p.contexts?.length)add("contexts","In welchen Spielmodi funktioniert sie?");
  if(!p.counterIds?.length)add("counterIds","Welche Gegenmaßnahmen bestehen?");
  if(!p.limits||!Object.keys(p.limits).length)add("limits","Reichweite, Dauer und Obergrenzen definieren","engine");
  if(!p.resourceCosts||!Object.keys(p.resourceCosts).length)add("resourceCosts","Kosten aus Vergleichsfähigkeiten bestimmen","engine");
  if(["core","fusion","variant","summon"].includes(draft.kind)&&!p.scalingId)add("scalingId","Wie skaliert die Fähigkeit?","engine");
  if(!registry.complete)add("catalogRevision","Register unvollständig","host");
  if(p.operations?.length){for(const c of registry.checkCapabilities(p.operations.map(o=>o.capabilityId)).results)if(c.status!=="implemented")add("capability:"+c.id,"Capability "+c.status+"; Entwicklungsbedarf prüfen","engine");}
  return q;
 }
 function canonical(x){if(Array.isArray(x))return "["+x.map(canonical).join(",")+"]";if(plain(x))return "{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canonical(x[k])).join(",")+"}";return JSON.stringify(x);}
 function fingerprint(draft){
  const p=draft?.profile;
  // Treat invalid imported catalog profiles as unmapped, not as novelty.
  if(!p?.trigger||!p.target||!Array.isArray(p.operations)||!p.operations.length||!Array.isArray(p.contexts)||!p.contexts.length)return null;
  try{validateProfile(p);if(draft.coreRoles!==undefined&&!uniqueIds(draft.coreRoles,2))return null;}catch{return null;}
  // Cost-role order is deliberately retained in draft but not in novelty grouping.
  return canonical({trigger:p.trigger,target:p.target,contexts:[...p.contexts].sort(),operations:p.operations.map(({parameterProfileId,...o})=>o),corePair:[...(draft.coreRoles??[])].sort()});
 }
 function compareNovelty(draft,catalog){
  if(!catalog||!id(catalog.revision)||typeof catalog.complete!=="boolean"||!Array.isArray(catalog.entries))throw Error("catalog");
  const fp=fingerprint(draft);if(!fp)return {status:"unknown",matches:[],revision:catalog.revision};
  const matches=[],related=[],untypedRelated=[],pair=canonical([...(draft.coreRoles??[])].sort());let unmapped=false;
  const seen=new Set();
  for(const e of catalog.entries){
   if(!e||!id(e.id)||seen.has(e.id))throw Error("catalog entry");
   seen.add(e.id);
   const other=e.draft&&fingerprint(e.draft);
   // An explicit identity-only pair from the shared registry is useful to
   // the reviewer even without an executable profile. Never guess its effect.
   const roles=other?e.draft.coreRoles:e.coreRoles;
   const samePair=draft.coreRoles?.length===2&&uniqueIds(roles,2)&&roles.length===2&&canonical([...roles].sort())===pair;
   if(!other){unmapped=true;if(samePair)untypedRelated.push(e.id);continue;}
   if(other===fp)matches.push(e.id);
   else if(samePair)related.push(e.id);
  }
  return {status:matches.length?"same-mechanism-review":!catalog.complete||unmapped?"unknown":related.length?"same-pair-distinct-effect":"no-structural-match",matches,related,untypedRelated,revision:catalog.revision};
 }
 return {kinds,stages,validateDraft,createDiscovery,reviseDiscovery,resolveSchool,questions,fingerprint,compareNovelty};
}
export const {kinds,stages,validateDraft,createDiscovery,reviseDiscovery,resolveSchool,questions,fingerprint,compareNovelty}=createDiscoveryModule();
