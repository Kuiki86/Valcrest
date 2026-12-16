import {createRegistry} from './registry.mjs';
import {createDiscovery,reviseDiscovery,kinds,questions} from './discovery.mjs';
import {weights,gates} from './quality.mjs';
import {advanceDiscovery,inspectDiscovery} from './workflow.mjs';
import {buildInventorum} from './inventorum.mjs';
import {recordApproval,recordInnovationDecision} from './integration.mjs';

const $=id=>document.getElementById(id);
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n;};
const add=(parent,tag,txt,cls)=>{const n=el(tag,txt,cls);parent.append(n);return n;};
const button=(parent,label,fn)=>{const b=add(parent,'button',label);b.type='button';b.addEventListener('click',()=>{try{fn();}catch(e){announce(String(e.message??e));}});return b;};
const announce=msg=>{$('status').textContent=msg;};
const owner='demo-hero',rev='fixture-v1';
const schools=[{id:'water',name:'Wassermagie',kind:'magic',assetId:'fixture-water',mentorIds:['fixture-water-mentor']},{id:'air',name:'Luftmagie',kind:'magic',assetId:'fixture-air',mentorIds:['fixture-air-mentor']},{id:'arcane',name:'Arkane Magie',kind:'magic',assetId:'fixture-arcane',mentorIds:['fixture-arcane-mentor']},{id:'sword',name:'Schwertkampf',kind:'combat',assetId:'fixture-sword',mentorIds:['fixture-sword-mentor']},{id:'craft',name:'Handwerk',kind:'craft',assetId:'fixture-craft',mentorIds:[]}];
const registry=createRegistry({version:'1',sourceRevision:rev,complete:true,schools,capabilities:[{id:'force',status:'implemented'},{id:'new-engine',status:'planned'}]});
const typeNames={fusion:'Fusion',core:'Zauberkern',variant:'Variante',tactic:'Kampftaktik','special-attack':'Spezialattacke','item-synergy':'Itemsynergie',alchemy:'Alchemie',environment:'Umwelt',craft:'Handwerk',summon:'Beschwörung'};
const criterionNames={engineCompatibility:'Engine-Kompatibilität',lore:'Weltkonsistenz',plausibility:'Plausibilität',balance:'Balancing',gameplay:'Spielmehrwert',originality:'Originalität',feasibility:'Machbarkeit',synergies:'Synergien',counterplay:'Gegenmaßnahmen'};
const schoolName=id=>schools.find(s=>s.id===id)?.name??'Nicht zugeordnet';
const sampleDraft={kind:'fusion',title:'Hydroklinge (Beispiel)',intent:'Ein synthetischer Demonstrationsfall für den Entdeckungsablauf.',schoolKind:'magic',primarySchoolId:'water',secondarySchoolIds:['air'],coreRoles:['fixture-core-1','fixture-core-2'],profile:{trigger:'cast',target:'enemy',operations:[{capabilityId:'force',operationId:'push'}],contexts:['combat'],counterIds:['block'],limits:{range:4},resourceCosts:{mana:3},scalingId:'rank'}};
const make=(id,draft)=>createDiscovery({discoveryId:id,ownerId:owner,draft,catalogRevision:rev});
const data=[make('fixture-1',sampleDraft),{...make('fixture-2',{...sampleDraft,title:'Resonanzfeld (Beispiel)',primarySchoolId:'arcane',profile:{...sampleDraft.profile,operations:[{capabilityId:'new-engine',operationId:'resonate'}]}}),stage:'researching'}];
let selected='fixture-1',counter=0;
const fixtureIds=new Set(['fixture-1','fixture-2']);
const get=()=>data.find(d=>d.id===selected);
const replace=d=>{const i=data.findIndex(x=>x.id===d.id);if(i<0)data.push(d);else data[i]=d;};
const fixtureContext=s=>{
 const stamp={discoveryId:s.id,ownerId:owner,discoveryRevision:s.revision,catalogRevision:rev};
 const ctx={actorId:owner,registry};
 // Never evaluate editable player ideas using synthetic passing evidence.
 if(!fixtureIds.has(s.id)||s.revision!==0)return ctx;
 const evidence={...stamp,evidenceId:'fixture-proof',source:'review',reason:'Synthetischer Demonstrationsnachweis, nicht produktiv.'};
 const all=Object.fromEntries(gates.map(k=>[k,{...evidence,status:'pass'}]));
 if(s.id==='fixture-2'){
  return {...ctx,proof:{...stamp,researchComplete:true,duplicateReviewPassed:true},conceptChecks:{...stamp,gates:Object.fromEntries(['identity','catalog','school','research','lore','plausibility','gameplay','technicalDesign','novelty','privacy'].map(k=>[k,'pass']))}};
 }
 return {...ctx,proof:{...stamp,researchComplete:true,duplicateReviewPassed:true,hostExecutionValidated:true,simulationPassed:true,safetyPassed:true},researchEvidence:[{...stamp,completionId:'fixture-research',success:true}],balance:{...stamp,status:'within-configured-bounds'},simulation:{...stamp,status:'passed'},evidence:Object.fromEntries(Object.keys(weights).map(k=>[k,{...evidence,rating:4}])),gateEvidence:all};
};
const view=s=>inspectDiscovery(s,fixtureContext(s));
function drawList(){
 const root=$('entries');root.replaceChildren();
 const rows=buildInventorum({actorId:owner,discoveries:data,registry});
 for(const row of rows){
  const b=button(root,'',()=>{selected=row.id;render();});b.className='entry';b.setAttribute('aria-pressed',String(row.id===selected));
  add(b,'strong',row.title);add(b,'span',schoolName(row.primarySchoolId)+' · '+row.stageLabel,'muted');
 }
}
function drawQuality(s){
 const root=$('quality');root.replaceChildren();add(root,'h3','Qualitätsraster');
 const assessment=view(s).assessment;
 if(!assessment||!['simulated','review_ready','submitted','approved','rejected'].includes(s.stage)){add(root,'p','Noch keine belastbare Bewertung verfügbar.','muted');return;}
 add(root,'p','Beispielbewertung: '+(assessment.score??'offen')+'/100 · ausschließlich Testnachweise','warn');
 for(const c of assessment.criteria){
  const row=add(root,'div',null,'metric');add(row,'span',criterionNames[c.key]??c.key);
  const p=add(row,'progress');p.max=c.weight;p.value=c.points??0;p.setAttribute('aria-label',criterionNames[c.key]??c.key);
  add(row,'span',String(c.points??'–')+'/'+c.weight);
 }
 add(root,'h3','Pflichtprüfungen');
 const list=add(root,'ul',null,'list');
 for(const c of assessment.checks)add(list,'li',c.key+': '+c.status,c.status==='pass'?'good':'warn');
}
function drawDetail(){
 const s=get();if(!s)return;
 $('detail-title').textContent=s.draft.title;
 const root=$('detail');root.replaceChildren();
 const v=view(s);
 add(root,'p',schoolName(s.draft.primarySchoolId)+' · '+typeNames[s.draft.kind]+' · '+s.stage,'tag');
 add(root,'p',s.draft.intent);
 add(root,'p','Grafikreferenz: '+(v.school.assetId??'offen')+' · '+(v.school.mentorIds?.length??0)+' Lehrmeister (Demo)','muted');
 $('name').value=s.draft.title;$('kind').value=s.draft.kind;$('school').value=s.draft.primarySchoolId??'';$('idea').value=s.draft.intent;
 const p=s.draft.profile??{};
 $('core-a').value=s.draft.coreRoles?.[0]??'';$('core-b').value=s.draft.coreRoles?.[1]??'';$('source-ability').value=s.draft.sourceAbilityId??'';$('trigger').value=p.trigger??'';$('target').value=p.target??'';$('operation').value=p.operations?.length===1?p.operations[0].capabilityId+':'+p.operations[0].operationId:'';$('context').value=p.contexts?.length===2?'both':p.contexts?.[0]??'';$('counter').value=p.counterIds?.[0]??'';
 $('fusion-fields').hidden=s.draft.kind!=='fusion';
 const editable=['candidate','classified','researching','balancing','simulated','review_ready'].includes(s.stage);
 $('draft-form').hidden=!editable;
 const q=$('questions');q.replaceChildren();add(q,'h3','Offene Fragen');
 const unanswered=questions(s.draft,registry);if(!unanswered.length)add(q,'p','Alle strukturellen Pflichtfelder vorhanden.','good');
 else{const ul=add(q,'ul',null,'list');for(const item of unanswered)add(ul,'li',item.reason+' · '+({player:'Spieler',engine:'Engine',host:'Host'}[item.owner]??item.owner));}
 const actions=$('actions');actions.replaceChildren();
 const next={candidate:['classify','Einordnen'],classified:['startResearch','Forschung beginnen'],researching:['researchComplete','Forschungsnachweis (Demo)'],balancing:['simulationComplete','Balance und Simulation (Demo)'],simulated:['review','Qualitätsprüfung (Demo)']}[s.stage];
 if(next&&(s.stage==='candidate'||s.stage==='classified'||(s.id==='fixture-1'&&s.revision===0)))button(actions,next[1],()=>{replace(advanceDiscovery(s,{type:next[0],expectedRevision:s.revision},fixtureContext(s)));announce('Lokaler Status aktualisiert.');render();});
 if(v.route.status==='eligible'&&fixtureIds.has(s.id)&&s.revision===0)button(actions,'Beispielvorschlag zur Demo-Warteschlange',()=>{replace({...s,stage:'submitted',submission:{category:v.route.category,publicId:'DEMO-'+s.id}});announce('Nur lokale Demo-Warteschlange, kein GitHub-Issue.');render();});
 drawQuality(s);
}
function drawAdmin(){
 const root=$('review-list');root.replaceChildren();
 const entries=data.filter(s=>fixtureIds.has(s.id)&&['submitted','approved','rejected'].includes(s.stage));
 if(!entries.length)add(root,'p','Keine Demo-Vorschläge. Durchlaufe zuerst einen der Beispielentwürfe.','muted');
 for(const s of entries){
  const box=add(root,'article',null,'record');add(box,'h3',s.draft.title);add(box,'p',s.submission?.category+' · '+s.stage,'tag');
  add(box,'p',s.draft.intent);add(box,'p',s.submission?.category==='innovation-proposal'?'Konzept: fehlende Engine-Funktion; nicht spielbar.':'Testprofil: keine produktive Freigabe.','warn');
  if(s.innovationDecision?.action==='accept-development')add(box,'p','Zur Entwicklung angenommen · weiterhin nicht spielbar.','good');
  if(s.stage==='submitted'&&!s.innovationDecision){
   const decide=action=>{const decision={confirmed:true,action,decisionId:'fixture-decision-'+s.id,discoveryId:s.id,ownerId:owner,discoveryRevision:s.revision,profileId:'fixture-profile',experimentalRevision:s.revision};
    const updated=s.submission?.category==='innovation-proposal'?recordInnovationDecision(s,{expectedRevision:s.revision,developerDecision:decision}):recordApproval(s,{expectedRevision:s.revision,developerDecision:decision,official:{id:'fixture-official',digest:'fixture-digest',catalogRevision:rev}});
    replace(updated);announce('Nur lokale Beispielentscheidung.');render();};
   if(s.submission?.category==='implementation-proposal')button(box,'Beispiel genehmigen',()=>decide('approve'));
   else button(box,'Konzept zur Entwicklung annehmen',()=>decide('accept-development'));
   button(box,'Beispiel ablehnen',()=>decide('reject'));
  }
 }
}
function render(){drawList();drawDetail();drawAdmin();}
function tab(admin){$('player').hidden=admin;$('admin').hidden=!admin;$('player-tab').setAttribute('aria-pressed',String(!admin));$('admin-tab').setAttribute('aria-pressed',String(admin));}
for(const k of kinds){const o=el('option',typeNames[k]);o.value=k;$('kind').append(o);}
const blank=el('option','Bitte zuordnen');blank.value='';$('school').append(blank);
for(const s of schools){const o=el('option',s.name);o.value=s.id;$('school').append(o);}
$('player-tab').addEventListener('click',()=>tab(false));$('admin-tab').addEventListener('click',()=>tab(true));
$('kind').addEventListener('change',()=>{$('fusion-fields').hidden=$('kind').value!=='fusion';});
$('new').addEventListener('click',()=>{const id='draft-'+(++counter);replace(make(id,{kind:'fusion',title:'Neue Entdeckung',intent:'Wirkung beschreiben'}));selected=id;render();$('name').focus();});
$('draft-form').addEventListener('submit',e=>{e.preventDefault();try{const s=get(),school=schools.find(x=>x.id===$('school').value);if(!school)throw Error('Bitte eine Schule wählen.');
 const draft={...s.draft,kind:$('kind').value,title:$('name').value.trim(),intent:$('idea').value.trim(),primarySchoolId:school.id,schoolKind:school.kind};
 if(s.draft.kind!==draft.kind||s.draft.primarySchoolId!==draft.primarySchoolId)delete draft.secondarySchoolIds;
 // Any edited draft must be rebalanced; never retain earlier numeric evidence.
 delete draft.coreRoles;delete draft.sourceAbilityId;
 if(draft.kind==='fusion'){const roles=[$('core-a').value,$('core-b').value].filter(Boolean);if(roles.length)draft.coreRoles=roles;}
 if(draft.kind==='variant'&&$('source-ability').value.trim())draft.sourceAbilityId=$('source-ability').value.trim();
 const profile={};if($('trigger').value)profile.trigger=$('trigger').value;if($('target').value)profile.target=$('target').value;
 const op=$('operation').value;if(op){const [capabilityId,operationId]=op.split(':');profile.operations=[{capabilityId,operationId}];}
 const mode=$('context').value;if(mode)profile.contexts=mode==='both'?['combat','world']:[mode];
 if($('counter').value)profile.counterIds=[$('counter').value];
 draft.profile=profile;
 replace(reviseDiscovery(s,{actorId:owner,expectedRevision:s.revision,draft,catalogRevision:rev}));announce('Entwurf gespeichert. Alte Testnachweise sind ungültig.');render();}catch(err){announce(String(err.message??err));}});
render();
