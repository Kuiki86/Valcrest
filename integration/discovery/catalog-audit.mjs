// Server-side diagnostics derived solely from the shared Spellcraft catalog.
// No gameplay rules, costs, profiles or effect implementations are synthesized.
import {validateDraft,fingerprint} from './discovery.mjs';
import {createRegistry} from './registry.mjs';
import {isDeepStrictEqual as same} from 'node:util';
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const check=(x,c)=>{if(!x)throw Error(c);};
const copy=x=>structuredClone(x);
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const ids=x=>Array.isArray(x)&&x.every(id);
const sorted=x=>[...x].sort();
function validDraft(d){
 try{
  if(!d||!d.profile||!Object.keys(d).every(k=>['profile','coreRoles'].includes(k)))return false;
  validateDraft({kind:'core',title:'Catalog profile',intent:'Catalog validation',...d});
  return !!fingerprint(d);
 }catch{return false;}
}
const count=(rows,key)=>Object.fromEntries([...new Set(rows.map(r=>r[key]))].sort().map(k=>[k,rows.filter(r=>r[key]===k).length]));
export function inspectSharedCatalog(shared){
 check(typeof shared?.snapshot==='function'&&typeof shared.spellSnapshot==='function','RUNTIME_PORTS');
 const raw=copy(shared.snapshot()),spells=copy(shared.spellSnapshot()),registry=createRegistry(raw);
 check(spells?.revision===raw.sourceRevision&&spells.sourceRevision===raw.sourceRevision&&typeof spells.complete==='boolean'&&Array.isArray(spells.entries),'CATALOG_REVISION');
 for(const k of ['version','engineRevision','hostRevision','engineDigest','adapterDigest','revision'])if(Object.hasOwn(raw,k)&&Object.hasOwn(spells,k))check(raw[k]===spells[k],'CATALOG_PROVENANCE:'+k);
 const caps=new Map(raw.capabilities.map(x=>[x.id,x])),schools=new Set(raw.schools.map(x=>x.id)),seen=new Set(),typed=[],untyped=[],unmapped=[],rows=[],contradictions=[];
 for(const p of spells.entries){
  check(id(p?.id)&&!seen.has(p.id)&&p.revision===raw.sourceRevision,'CATALOG_ENTRY');seen.add(p.id);
  const gaps=[],notes=[],mapping=[];
  const shape=validDraft(p.draft);
  if(!shape){untyped.push(p.id);gaps.push(p.draft==null?'PROFILE_MISSING':'PROFILE_INVALID');}
  else{
   typed.push(p.id);
   // Ordered cost roles must survive the projection even though novelty
   // groups unordered pairs. Do not repair a mismatch by sorting the roles.
   if(Object.hasOwn(p,'coreRoles')&&(!ids(p.coreRoles)||!same(p.coreRoles,p.draft.coreRoles??[])))gaps.push('COST_ROLE_MISMATCH');
   for(const o of p.draft.profile.operations){
    const c=caps.get(o.capabilityId);
    const reasons=[];
    if(!c)reasons.push('CAPABILITY_MISSING');
    else{
     if(!ids(c.operations)||!c.operations.includes(o.operationId))reasons.push('OPERATION_UNREGISTERED');
     if(!id(o.parameterProfileId)||!ids(c.parameterProfileIds)||!c.parameterProfileIds.includes(o.parameterProfileId))reasons.push('PARAMETER_PROFILE_UNREGISTERED');
     if(!ids(c.modes)||!p.draft.profile.contexts.every(m=>c.modes.includes(m)))reasons.push('CONTEXT_UNREGISTERED');
    }
    if(reasons.length){unmapped.push({effectId:p.id,capabilityId:o.capabilityId,operationId:o.operationId,parameterProfileId:o.parameterProfileId??null,reasons});gaps.push(...reasons);}
    mapping.push({capabilityId:o.capabilityId,operationId:o.operationId,parameterProfileId:o.parameterProfileId??null,status:c?.status??'unknown',contexts:[...p.draft.profile.contexts],reasons});
   }
  }
  if(p.live===true&&(!shape||gaps.length||mapping.some(m=>m.status!=='implemented')||p.status!=='implemented')){
   gaps.push('LIVE_WITHOUT_IMPLEMENTED_PROFILE');contradictions.push(p.id);
  }
  if(Object.hasOwn(p,'schoolId')&&(!id(p.schoolId)||!schools.has(p.schoolId)))notes.push('SCHOOL_ASSIGNMENT_UNVERIFIED');
  if(p.visual?.renderStatus==='not_integrated')notes.push('VISUAL_NOT_INTEGRATED');
  if(p.live!==true)notes.push('NOT_LIVE');
  rows.push({id:p.id,name:typeof p.name==='string'?p.name:p.id,kind:id(p.kind)?p.kind:'unknown',route:id(p.route)?p.route:'unknown',
   status:id(p.status)?p.status:'unknown',schoolId:id(p.schoolId)?p.schoolId:null,coreRoles:ids(p.coreRoles)?[...p.coreRoles]:[],
   elementRoles:ids(p.elementRoles)?[...p.elementRoles]:[],modules:ids(p.modules)?[...p.modules]:[],
   maxRank:Number.isSafeInteger(p.maxRank)?p.maxRank:null,costs:p.costs?copy(p.costs):null,typed:shape,live:p.live===true,
   gaps:sorted(new Set(gaps)),notes:sorted(new Set(notes)),mapping});
 }
 const ready=raw.complete===true&&spells.complete===true&&rows.length>0&&rows.every(r=>!r.gaps.length);
 const authoritativeRegistry=ready?registry:createRegistry({...raw,complete:false});
 // Invalid profile material must not leak into structural comparison.
 const invalid=new Set(untyped);
 const spellCatalog=freeze({...spells,complete:ready,entries:spells.entries.map(p=>invalid.has(p.id)?{...p,draft:null}:p)});
 const audit=freeze({sourceRevision:raw.sourceRevision,version:raw.version,complete:ready,
  providerComplete:raw.complete&&spells.complete,total:seen.size,typed:typed.length,untyped:untyped.length,live:rows.filter(r=>r.live).length,
  capabilityCount:caps.size,implementedCapabilities:raw.capabilities.filter(c=>c.status==='implemented').length,
  unmapped,untypedIds:untyped,contradictions,byKind:count(rows,'kind'),byRoute:count(rows,'route'),
  openByKind:count(rows.filter(r=>r.gaps.length),'kind'),schoolUnverified:rows.filter(r=>r.notes.includes('SCHOOL_ASSIGNMENT_UNVERIFIED')).length,
  rows:rows.sort((a,b)=>a.id.localeCompare(b.id,'en'))});
 return {registry:authoritativeRegistry,spellCatalog,audit};
}
// Independent source inventory is supplied by the existing fusion catalog.
// This compares identity and ordered roles, not a second gameplay model.
export function compareSourceInventory(audit,source){
 check(Array.isArray(source)&&Array.isArray(audit?.rows),'SOURCE_INVENTORY');
 const expected=new Map(),actual=new Map(audit.rows.map(x=>[x.id,x]));
 for(const p of source){check(id(p?.id)&&!expected.has(p.id)&&ids(p.coreRoles)&&ids(p.elementRoles)&&id(p.kind),'SOURCE_IDENTITY');expected.set(p.id,p);}
 const missing=[],unexpected=[],drift=[];
 for(const [key,p] of expected){
  const row=actual.get(key);if(!row){missing.push(key);continue;}
  const fields=['kind','coreRoles','elementRoles'].filter(k=>!same(p[k],row[k]));
  if(fields.length)drift.push({id:key,fields});
 }
 for(const key of actual.keys())if(!expected.has(key))unexpected.push(key);
 return freeze({total:expected.size,matched:expected.size-missing.length-drift.length,missing:sorted(missing),unexpected:sorted(unexpected),drift,complete:!missing.length&&!unexpected.length&&!drift.length});
}
