'use strict';
const catalog=require('./fusion_catalog'),source=structuredClone(catalog.data);
const assert=(ok,code)=>{if(!ok)throw new Error(code)};
const own=(o,k)=>Object.hasOwn(o,k);
const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
const pairKey=(a,b)=>{assert(typeof a==='string'&&typeof b==='string'&&a!==b&&!a.includes(':')&&!b.includes(':'),'INVALID_PAIR');return 'pair:'+ [a,b].sort().join(':')};
function unique(rows){const m=new Map();for(const x of rows){assert(typeof x.id==='string'&&!m.has(x.id),'DUPLICATE_ID');m.set(x.id,x)}return m}
function validateRegistry(data){
 const c=unique(data.cores), l=unique(data.legacyElementFusions), p=unique(data.pairs);
 for(const x of c.values()){assert(int(x.mana,1,1000)&&!l.has(x.id)&&!p.has(x.id)&&!data.rejected.includes(x.id),'INVALID_CORE');for(const [id,m] of x.requirements||[])assert(c.has(id)&&int(m,1,5)&&id!==x.id,'INVALID_REQUIREMENT')}
 for(const x of p.values()){assert(x.cores.length===2&&(x.id===pairKey(...x.cores)||x.group==='wave15'&&/^ALT-[0-9]{3}$/.test(x.origin)&&x.id===pairKey(...x.cores)+':'+x.origin)&&x.cores.every(id=>c.has(id)),'INVALID_PAIR_REFERENCE');for(const id of x.requiredFusions||[])assert(p.has(id)&&id!==x.id,'INVALID_FUSION_REQUIREMENT')}
 const seen=new Set(),stack=new Set();function visit(id,map,edges){if(seen.has(id))return;assert(!stack.has(id),'CYCLIC_REQUIREMENT');stack.add(id);for(const n of edges(map.get(id)))visit(n,map,edges);stack.delete(id);seen.add(id)}
 for(const id of c.keys())visit(id,c,x=>(x.requirements||[]).map(r=>r[0]));seen.clear();for(const id of p.keys())visit(id,p,x=>x.requiredFusions||[]);
 for(const x of data.pendingProfiles){assert(x.status==='proposal_pending_approval','UNAPPROVED_PROFILE_STATUS');assert((x.suggested_cores||[]).every(id=>c.has(id)),'INVALID_PENDING_REFERENCE')}
 return {cores:c,legacy:l,pairs:p};
}
const {cores,legacy,pairs}=validateRegistry(source);
const origins=new Map([...source.pairs,...source.areaForms].filter(p=>p.group==='wave15'||p.group==='wave6').map(p=>[p.origin,p]));
function legacyMastery(level,{preview=false}={}){assert(preview,'MASTERY_MAPPING_PENDING');assert(int(level,1,20),'INVALID_LEGACY_LEVEL');return level===20?5:level>=15?4:level>=10?3:level>=5?2:1}
function fusionMana(a,b,h,t,{master=false}={}){assert(int(a,1,1000)&&int(b,1,1000)&&Number.isFinite(h)&&h>=0&&h<=100&&int(t,1,4)&&typeof master==='boolean','INVALID_FUSION_COST');const f=h>=90?.4:h>=75?.5:h>=50?.75:h>=25?1:1.5;const cost=a+Math.max(1,Math.ceil(b*f*(1-(t-1)*.05)));return master?Math.max(1,Math.ceil(cost*.75)):cost}
function quoteFusion(id,h,t,options){const p=catalog.get(id);assert(p&&!p.form,'PAIR_NOT_REGISTERED');if(p.elements){assert(int(t,1,4),'INVALID_FUSION');return p.mana};return fusionMana(...p.cores.map(k=>cores.get(k).mana),h,t,options)}
function rankOf(ranks,id,max){const n=ranks&&own(ranks,id)?ranks[id]:0;assert(int(n,0,max),'INVALID_MASTERY');return n}
function fusionEligibility(id,t,progress){const p=catalog.get(id);assert(p&&!p.form&&int(t,1,4),'INVALID_FUSION');const blockers=[];if(p.elements){if(!(progress.legacyUnlocks??[]).includes(id))blockers.push({code:"LEGACY_RESEARCH_REQUIRED",id});return {eligible:!blockers.length,blockers,executionReady:false}}const required=Math.max(t+1,p.minimumCoreRank??1);for(const k of p.cores)if(rankOf(progress.coreMastery,k,5)<required)blockers.push({code:'CORE_MASTERY',id:k,required});for(const k of p.requiredFusions||[])if(rankOf(progress.fusionMastery,k,4)<1)blockers.push({code:'FUSION_PREREQUISITE',id:k});return {eligible:blockers.length===0,blockers,executionReady:false}}
function coreEligibility(id,progress){const c=cores.get(id);assert(c,'CORE_NOT_REGISTERED');const blockers=[];for(const [k,n] of c.requirements||[])if(rankOf(progress.coreMastery,k,5)<n)blockers.push({code:'CORE_MASTERY',id:k,required:n});if(c.minCharacterLevel!=null){assert(int(progress.characterLevel,1,10000),'INVALID_CHARACTER_LEVEL');if(progress.characterLevel<c.minCharacterLevel)blockers.push({code:'CHARACTER_LEVEL',required:c.minCharacterLevel})}return {eligible:blockers.length===0,blockers,executionReady:false,scope:c.status==='legacy'?'host_requirements_not_reimplemented':'documented_requirements_only'}}
function checkModifiers(id,{form,runes=[],traits=[],runeSlots,masterRunes=[]}={}){const x=cores.get(id)||legacy.get(id)||pairs.get(id)||source.areaForms.find(p=>p.id===id);assert(x,'UNKNOWN_SPELL');const errors=[];const goodList=(arr,allowed,code)=>{if(!Array.isArray(arr)||new Set(arr).size!==arr.length||arr.some(a=>!allowed.includes(a)))errors.push(code)};goodList(runes,source.runes,'INVALID_RUNES');goodList(traits,Object.keys(source.traits),'INVALID_TRAITS');goodList(masterRunes,source.masterRunes,'INVALID_MASTER_RUNES');if(!source.forms.includes(form))errors.push('UNKNOWN_FORM');if(!int(runeSlots,0,100)||!Array.isArray(runes)||!Array.isArray(masterRunes)||runes.length+masterRunes.length>runeSlots)errors.push('RUNE_SLOTS');if(Array.isArray(masterRunes)&&masterRunes.length>1)errors.push('MASTER_RUNE_LIMIT');
 if(x.status==='legacy'){const forms=['heal','shield','haste','levit','deflect'].includes(x.kind)?['selbst']:x.kind==='coat'?['waffe']:source.forms.filter(k=>k!=='selbst');if(!forms.includes(form))errors.push('LEGACY_FORM_NOT_ALLOWED');if(Array.isArray(traits))for(const t of traits){const p=own(source.traits,t)?source.traits[t]:[];if(!(x.kind==='dmg'&&p.includes(x.element))&&!p.includes(x.kind))errors.push('LEGACY_TRAIT_NOT_ALLOWED:'+t)}if(Array.isArray(masterRunes)&&masterRunes.length)errors.push('MASTER_RUNE_HOST_INTEGRATION_PENDING');}
 else if(x.form){if(x.form!==form)errors.push('FIXED_FORM');if(runes?.length||traits?.length||masterRunes?.length)errors.push('NEW_MODIFIER_POLICY_PENDING')}
 else {if(x.fixedForm&&form!==x.fixedForm)errors.push('FIXED_FORM');errors.push('NEW_MODIFIER_POLICY_PENDING')}
 return {valid:errors.length===0,errors,executionReady:false,scope:'structural_preview_only; host ownership, rune unlocks and spell execution not validated'};
}
function inspect(id){const x=cores.get(id)||legacy.get(id)||pairs.get(id)||source.areaForms.find(x=>x.id===id)||origins.get(id)||source.pendingProfiles.find(x=>x.audit_id===id)||source.variants.find(x=>x.id===id);return x?structuredClone(x):null}
function inventory(){return {cores:cores.size,legacyElementFusions:legacy.size,concretePairs:pairs.size,pendingProfiles:source.pendingProfiles.length,variants:source.variants.length,rejected:source.rejected.length}}
function choices(a,b,actor){
 const key=pairKey(a,b);
 return catalog.match(a,b).filter(p=>actor.learnedFusions.includes(p.id))
  .map(p=>({id:p.id,name:p.name,rank:rankOf(actor.progress.fusionMastery,p.id,4)}))
  .filter(p=>p.rank>0&&fusionEligibility(p.id,1,actor.progress).eligible);
}
module.exports={recipes:catalog.match,fusions:catalog.list,choices,pairKey,validateRegistry,legacyMastery,fusionMana,quoteFusion,fusionEligibility,coreEligibility,checkModifiers,inspect,inventory};
