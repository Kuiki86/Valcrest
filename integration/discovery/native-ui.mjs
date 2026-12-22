import {makePlayerCommand} from './ui-bridge.mjs';
import {kinds} from './discovery.mjs';
import {describeResearchPrompt} from './research-prompt.mjs';
const names={fusion:'Fusion',core:'Zauberkern',variant:'Variante',tactic:'Kampftaktik','special-attack':'Spezialattacke','item-synergy':'Itemsynergie',alchemy:'Alchemie',environment:'Umwelt',craft:'Handwerk',summon:'Beschwörung'};
const actions={classify:'Einordnen',startResearch:'Forschung beginnen',researchComplete:'Forschungsabschlüsse prüfen',balanceComplete:'Balancing prüfen',simulationComplete:'Simulation prüfen',review:'Qualitätsprüfung',confirmSubmission:'Versand im Spielstand bestätigen',grantExperiment:'Persönliche Freigabe prüfen',rediscover:'Zauber wiederentdecken',reopenInnovation:'Erneut erforschen',finalizeMigration:'Offizielle Integration abgleichen'};
// Mount in a native modal/view with a host-backed read service and command API.
// No direct network, localStorage, fake proofs, credentials or HTML rendering.
export function mountDiscoveryPanel(root,{readScreen,execute,newId,newDiscoveryId=newId,openResearch,completeResearch,nativeResearch=false,openNativeWorkshop,onClose,showHeading=true,nativeCloseAction=false}){
 if(!root||typeof root.replaceChildren!=='function'||![readScreen,execute,newId].every(f=>typeof f==='function'))throw Error('NATIVE_UI_PORTS');
 const document=root.ownerDocument;let screen=null,selected=null,busy=false,closed=false,readSequence=0,activeResearch=null;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=String(text);return n;};
 const add=(parent,tag,text)=>{const n=el(tag,text);parent.append(n);return n;};
 const message=el('p');message.setAttribute('role','status');
 const button=(parent,label,fn,disabled=false)=>{const b=add(parent,'button',label);b.type='button';b.disabled=busy||disabled;b.addEventListener('click',fn);return b;};
 const options=(parent,label,items)=>{const wrap=add(parent,'label',label+' '),s=add(wrap,'select');s.setAttribute('aria-label',label);for(const x of items){const o=add(s,'option',x.label);o.value=x.value;}return s;};
 // Core pairs are chosen core by core; one list of all pairs is unusable on a phone.
 const pairSelect=(parent,choices)=>{
  const firsts=[...new Set(choices.map(c=>c.parts[0]))],first=options(parent,'Erster Kern',firsts.map(n=>({value:n,label:n}))),second=options(parent,'Zweiter Kern',[]);
  const fill=()=>{second.replaceChildren();for(const c of choices.filter(c=>c.parts[0]===(first.value||firsts[0]))){const o=add(second,'option',c.parts[1]);o.value=c.id;}};
  first.addEventListener('change',fill);fill();return second;
 };
 const field=(parent,label,tag='input')=>{const wrap=add(parent,'label',label+' '),control=add(wrap,tag);control.setAttribute('aria-label',label);return control;};
 const announce=text=>{message.textContent=text;};
 async function refresh(){
  if(closed)return;
  const sequence=++readSequence;
  try{
   const next=await readScreen();
   if(closed||sequence!==readSequence)return;
   if(!next||!Array.isArray(next.records)||!Array.isArray(next.schools))throw Error('SCREEN_UNAVAILABLE');
   if(screen?.runId!==next.runId||selected&&!next.records.some(r=>r.id===selected))selected=null;
   screen=next;if(activeResearch&&(!next.hostReady||activeResearch.runId!==next.runId||!next.records.some(r=>r.id===activeResearch.discoveryId&&r.revision===activeResearch.discoveryRevision&&r.stage==='researching')))activeResearch=null;draw();
  }catch(error){if(!closed&&sequence===readSequence){screen=null;selected=null;activeResearch=null;draw();announce('Entdeckungsansicht derzeit nicht verfügbar.');}throw error;}
 }
 async function run(fn){
  if(busy||closed)return;busy=true;draw();
  try{const note=await fn();if(!closed){await refresh();announce(typeof note==='string'?note:'Aktueller Spielstand geladen.');}}
  catch{if(!closed){try{await refresh();}catch{}announce('Aktion nicht bestätigt. Bitte aktuellen Stand prüfen. Kein automatischer Wiederholungsversuch.');}}
  finally{busy=false;if(!closed)draw();}
 }
 async function submit(type,discoveryId,extra={}){
  const command=makePlayerCommand(screen,{type,requestId:newId(),discoveryId,...extra});
  await execute(command);
 }
 function draw(){
  if(closed)return;root.replaceChildren();if(showHeading){const h=add(root,'h2','Liber Inventorum');h.setAttribute('tabindex','-1');}
  if(onClose){const close=button(root,'Schließen',()=>{closed=true;root.replaceChildren();onClose();});if(nativeCloseAction)close.setAttribute('data-a','close');}
  if(!screen){add(root,'p','Entdeckungen werden geladen.');root.append(message);return;}
  if(!screen.hostReady)add(root,'p','Nur Leseansicht: Die autoritative Discovery-Anbindung ist noch nicht verfügbar.');
  button(root,'Aktualisieren',()=>run(async()=>{}));
  const list=add(root,'section');add(list,'h3','Meine Entdeckungen');
  for(const r of screen.records)button(list,r.title+' · '+r.stageLabel,()=>{if(activeResearch?.discoveryId!==r.id)activeResearch=null;selected=r.id;draw();});
  if(screen.hostReady===true&&screen.canCreate){
   const details=add(root,'details');add(details,'summary','Neue Entdeckung');
   const title=field(details,'Name'),intent=field(details,'Wirkungsidee','textarea'),kind=options(details,'Art',kinds.map(k=>({value:k,label:names[k]??k})));
   const school=options(details,'Hauptschule',[{value:'',label:'Noch offen'},...screen.schools.map(s=>({value:s.id,label:s.name}))]);
   title.maxLength=120;intent.maxLength=2000;
   button(details,'Entwurf anlegen',()=>{const row=screen.schools.find(s=>s.id===school.value),draft={kind:kind.value,title:title.value.trim(),intent:intent.value.trim(),...(row?{primarySchoolId:row.id,schoolKind:row.kind}:{})};const id=newDiscoveryId();return run(async()=>{await submit('create',id,{draft});selected=id;});});
  }
  const r=screen.records.find(x=>x.id===selected);
  if(r){
   const panel=add(root,'article');add(panel,'h3',r.title);add(panel,'p',r.intent);
   add(panel,'p',(r.schoolName??'Schule offen')+' · '+r.stageLabel);
   if(screen.issueTransport==='pending-server'&&['balancing','simulated','review_ready'].includes(r.stage)&&r.proposal?.status!=='sent'&&r.rediscovery?.status==='none')add(panel,'p',r.circle==='sent'?'Dem Magischen Zirkel zur Prüfung vorgelegt.':'Forschung abgeschlossen und gespeichert. Dein Lehrmeister kann diese Entdeckung dem Magischen Zirkel zur Prüfung vorlegen: Sprich in der Forschungswerkstatt mit ihm.');
   if(r.stale)add(panel,'p','Katalog geändert: erneute Prüfung erforderlich.');
   // The existing host owns revision, evidence reset and experimental
   // revocation. Submit only the editable basics, never old proof/profile.
   if(screen.hostReady===true&&r.actions.includes('revise')){
    const edit=add(panel,'details');add(edit,'summary','Entdeckung überarbeiten');
    add(edit,'p','Die Entdeckung beginnt erneut als Entwurf. Zugeordnete Forschungsaufgaben und bestätigte Antworten müssen neu geprüft werden. Ein experimenteller Zauber aus dieser Entdeckung wird entzogen; bereits verbrauchte Ressourcen werden nicht durch diese Aktion zurückerstattet.');
    const title=field(edit,'Neuer Name'),intent=field(edit,'Neue Wirkungsidee','textarea');
    title.value=r.title;title.maxLength=120;intent.value=r.intent;intent.maxLength=2000;
    const kind=options(edit,'Neue Art',kinds.map(k=>({value:k,label:names[k]??k})));kind.value=r.kind;
    const school=options(edit,'Neue Hauptschule',[{value:'',label:'Noch offen'},...screen.schools.map(s=>({value:s.id,label:s.name}))]);
    school.value=screen.schools.some(s=>s.id===r.schoolId)?r.schoolId:'';
    button(edit,'Überarbeitung verbindlich speichern',()=>{
     const row=screen.schools.find(s=>s.id===school.value),draft={kind:kind.value,title:title.value.trim(),intent:intent.value.trim(),...(row?{primarySchoolId:row.id,schoolKind:row.kind}:{})};
     if(!draft.title||!draft.intent){announce('Bitte Name und Wirkungsidee angeben.');return;}
     return run(()=>submit('revise',r.id,{draft}));
    });
   }
   if(screen.hostReady===true&&r.experimental)add(panel,'p','Persönlich experimentell freigegeben.');
   if(r.mentorNames.length)add(panel,'p','Lehrmeister: '+r.mentorNames.join(', '));
   if(r.masteryReserve)add(panel,'p','Meisterschaftsreserve: '+r.masteryReserve.remainingRanks);
   if(r.quality){add(panel,'h4','Qualität: '+r.quality.score+'/100');for(const c of r.quality.criteria)add(panel,'p',c.key+': '+(c.points??'–')+'/'+c.weight);for(const g of r.quality.checks)add(panel,'p',g.key+': '+g.status);}
   if(r.questions.length){add(panel,'h4','Offene Forschungsfragen');for(const q of r.questions){add(panel,'p',q.reason);if(screen.hostReady===true&&r.actions.includes('answer')&&q.choices.length){const select=q.choices.every(c=>c.parts)?pairSelect(panel,q.choices):options(panel,'Antwort',q.choices.map(c=>({value:c.id,label:c.label})));button(panel,'Antwort bestätigen',()=>{const answer={field:q.field,choiceId:select.value};return run(()=>submit('answer',r.id,{answer}));});}}}
   if(r.research){add(panel,'h4','Forschungswerkstatt');for(const t of r.research.tasks){add(panel,'p',[t.disciplineId,t.taskId,t.mentorName,t.status].filter(Boolean).join(' · '));if(!nativeResearch&&openResearch&&screen.hostReady===true&&r.stage==='researching'&&t.status==='available')button(panel,'Aufgabe öffnen',()=>run(async()=>{
      const q={requestId:newId(),discoveryId:r.id,planId:r.research.planId,assignmentId:t.assignmentId,expectedSaveRevision:screen.saveRevision,expectedRunId:screen.runId};
      const response=await openResearch(q);
      if(completeResearch){const view=describeResearchPrompt(response);activeResearch={...view,discoveryId:r.id,discoveryRevision:r.revision,runId:q.expectedRunId};}
     }),!!activeResearch);}
    if(nativeResearch&&screen.hostReady===true&&r.stage==='researching'){
     if(typeof openNativeWorkshop==='function')button(panel,'Forschungswerkstatt öffnen',()=>{if(!busy&&!closed)return openNativeWorkshop();});
     else add(panel,'p','Die originale Forschungswerkstatt ist am aktuellen Ort oder im Spielzustand nicht verfügbar.');
    }
   }
   if(!nativeResearch&&activeResearch?.discoveryId===r.id&&screen.hostReady===true&&typeof completeResearch==='function'){
    const puzzle=activeResearch;add(panel,'h4',puzzle.title);add(panel,'p',puzzle.description);
    const answer=puzzle.choices?options(panel,'Antwort',puzzle.choices):field(panel,'Antwort');
    if(!puzzle.choices){answer.type='number';answer.min=String(puzzle.min);answer.max=String(puzzle.max);answer.step='1';}
    button(panel,'Antwort einreichen',()=>{const n=Number(answer.value);if(!Number.isInteger(n)||(puzzle.choices?!puzzle.choices.some(c=>Number(c.value)===n):n<puzzle.min||n>puzzle.max)){announce('Bitte gültige Antwort wählen.');return;}
     const q={requestId:newId(),attemptId:puzzle.attemptId,expectedRunId:screen.runId,expectedSaveRevision:screen.saveRevision,answer:n};
     return run(async()=>{try{const result=await completeResearch(q);if(result?.attemptId!==puzzle.attemptId||typeof result.success!=='boolean'||result.saveRevision!==q.expectedSaveRevision+1)throw Error('WORKSHOP_RESULT');return result.success?'Forschungsantwort bestätigt.':'Antwort geprüft: Versuch nicht erfolgreich.';}finally{activeResearch=null;}});
    });
   }
   if(r.proposal){
    const p=r.proposal;add(panel,'h4','Entwicklungsvorschlag');add(panel,'p',({preview:'Redigierter Vorschauentwurf',queued:'Versand vorgemerkt',sending:'Versand läuft',reconcile:'Versand ungeklärt – kein erneuter Versand',sent:'Versendet',failed:'Versand fehlgeschlagen',cancelled:'Versand abgebrochen',unavailable:'Versandstatus nicht eindeutig'})[p.status]??'Unbekannt');
    if(p.publicId)add(panel,'p','Öffentliche Referenz: '+p.publicId);
    if(p.missingCapabilities?.length)add(panel,'p','Fehlende Fähigkeiten: '+p.missingCapabilities.join(', '));
    if(typeof p.score==='number')add(panel,'p','Qualitätswert: '+p.score+'/100');
    if(p.category)add(panel,'p',p.category==='innovation-proposal'?'Innovation · nicht spielbar':'Implementierung · keine automatische globale Freigabe');
    if(p.content){
     const details=add(panel,'details');if(p.status==='preview')details.open=true;add(details,'summary','Öffentliche Vorschlagsdaten anzeigen');
     add(details,'h4',p.content.title);add(details,'p',p.content.summary);add(details,'p',p.content.school);
     for(const [key,label] of [['mechanics','Wirkung'],['requirements','Technische Anforderungen'],['openQuestions','Offene Fragen'],['acceptanceCriteria','Akzeptanz'],['visualRequirements','Grafik']])if(p.content[key]?.length){add(details,'h5',label);const ul=add(details,'ul');for(const line of p.content[key])add(ul,'li',line);}
    }
    if(p.issueNumber)add(panel,'p','GitHub-Issue #'+p.issueNumber);
    if(p.status==='preview'&&screen.hostReady===true&&r.actions.includes('queueProposal')){
     const label=add(panel,'label'),consent=add(label,'input');consent.type='checkbox';add(label,'span',' Ich bestätige die angezeigte redigierte öffentliche Nutzlast.');
     const send=button(panel,'Vorschlag zum Versand vormerken',()=>{if(consent.checked)return run(()=>submit('queueProposal',r.id));},true);consent.addEventListener('change',()=>{send.disabled=busy||!consent.checked;});
    }
   }
   if(r.rediscovery){const x=r.rediscovery;add(panel,'p',x.status==='granted'?'Wiederentdeckt: '+x.name+' (experimentell, im Zauberbuch)':x.status==='available'?'Die Forschung führt zu einem bekannten Zauber, den du noch nicht beherrschst: '+x.name:x.noBond?'Diese Verbindung trägt nicht: Die beiden Kerne finden nicht zusammen. Die Entdeckung bleibt als Notiz und kann überarbeitet werden.'+(x.reward?' Aus den Versuchen bleiben dir '+x.reward+' Arkanstaub.':''):'Erforscht. Diese Kombination ergibt keinen bestehenden Zauber, den du noch nicht kennst.');}
   for(const a of screen.hostReady===true?r.actions:[])if(actions[a])button(panel,actions[a],()=>run(()=>submit(a,r.id)));
  }
  root.append(message);
 }
 draw();const ready=refresh().catch(()=>{announce('Entdeckungsansicht derzeit nicht verfügbar.');});
 return Object.freeze({ready,refresh,close(){closed=true;root.replaceChildren();}});
}

