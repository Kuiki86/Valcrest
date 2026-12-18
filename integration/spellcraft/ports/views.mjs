// Call after the host has rendered spellView or heroView. No raw saves or credentials here.
export function attachInventorum(root,view,{mountDiscoveryPanel,readScreen,execute,newId,openResearch}){
 if(!['spellView','heroView'].includes(view)||typeof mountDiscoveryPanel!=='function')throw Error('INVALID_VIEW');
 const existing=root.querySelector('[data-spellcraft-inventorum]');
 if(existing)return existing;
 const doc=root.ownerDocument,section=doc.createElement('section'),button=doc.createElement('button');
 section.dataset.spellcraftInventorum=view;
 button.type='button';button.textContent='Meine Entdeckungen';
 button.setAttribute('aria-expanded','false');
 const panel=doc.createElement('div');panel.hidden=true;
 section.append(button,panel);root.append(section);
 let instance;
 function close(){
  instance?.close();instance=null;panel.hidden=true;
  button.setAttribute('aria-expanded','false');button.focus();
 }
 button.addEventListener('click',()=>{
  if(instance)return close();
  panel.hidden=false;
  instance=mountDiscoveryPanel(panel,{readScreen,execute,newId,openResearch,onClose:close});
  button.setAttribute('aria-expanded','true');
  instance.ready.then(()=>{if(!panel.hidden&&section.isConnected)panel.querySelector('h2')?.focus();});
 });
 // Discovery redraws the list when selecting a record. Restore focus if it removed the active button.
 panel.addEventListener('click',()=>{
  if(instance&&doc.activeElement===doc.body)panel.querySelector('h2')?.focus();
 });
 section.addEventListener('keydown',e=>{if(instance&&e.key==='Escape'){e.preventDefault();close();}});
 return section;
}

// W16: host mounts this in the existing research modal via openResearch.
// The puzzle is never solved or scored in the browser. The callback invokes
// the authenticated existing-save submission service.
export function mountWorkshopTrial(root,launch,{submitAnswer,requestHelp,newId,onClose=()=>{}}){
 const id=x=>typeof x==='string'&&/^[A-Za-z0-9_.-]{1,60}$/.test(x);
 const integer=x=>Number.isSafeInteger(x)&&x>=0;
 if(!id(launch?.attemptId)||typeof submitAnswer!=='function'||typeof newId!=='function'||!launch.prompt)throw Error('WORKSHOP_VIEW');
 const p=launch.prompt,t=launch.trial;
 let title,description,max;
 if(t==='weigh'&&[p.left,p.arm,p.right].every(x=>integer(x)&&x>0)){
  title='Runenwaage';description=`Links: Gewicht ${p.left}, Hebelarm ${p.arm}. Rechts: Gewicht ${p.right}. Wähle den rechten Haken (1–4).`;max=4;
 }else if(t==='mirror'&&Number.isFinite(p.target?.x)&&Number.isFinite(p.target?.y)&&Math.abs(Math.hypot(p.target.x,p.target.y)-1)<1e-6){
  title='Lichtlenkung';description=`Zielrichtung: x ${p.target.x.toFixed(2)}, y ${p.target.y.toFixed(2)}. Wähle die Spiegelstellung (1–5).`;max=5;
 }else if(t==='nodeRead'&&integer(p.all)&&integer(p.lamp)&&p.all>=p.lamp){
  title='Hextech-Knoten';description=`Gesamtstrom: ${p.all} Skalenstriche, Lampenstrom: ${p.lamp}. Wie viele Skalenstriche fließen im anderen Zweig?`;max=100;
 }else throw Error('WORKSHOP_PROMPT');
 if(root.querySelector('[data-spellcraft-trial]'))throw Error('WORKSHOP_ALREADY_OPEN');
 const doc=root.ownerDocument,previous=doc.activeElement,section=doc.createElement('section'),heading=doc.createElement('h2'),text=doc.createElement('p'),form=doc.createElement('form'),label=doc.createElement('label'),input=doc.createElement('input'),send=doc.createElement('button'),close=doc.createElement('button'),status=doc.createElement('p');
 section.dataset.spellcraftTrial=t;heading.textContent=title;heading.tabIndex=-1;text.textContent=description;
 input.type='number';input.inputMode='numeric';input.min='1';input.max=String(max);input.step='1';input.required=true;label.textContent='Antwort ';label.append(input);
 send.type='submit';send.textContent='Prüfen';close.type='button';close.textContent='Schließen';status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.tabIndex=-1;
 form.append(label,send);section.append(heading,text,form,status,close);root.append(section);heading.focus();
 let pending=false,finished=false,closed=false,helpLevel=launch.helpLevel??0;
 if(!integer(helpLevel)||helpLevel>3)throw Error('WORKSHOP_HELP_LEVEL');
 const helpButtons=[];
 const dialogue=doc.createElement('p');dialogue.setAttribute('aria-live','polite');
 function updateControls(){send.disabled=input.disabled=pending||finished;for(const [i,b] of helpButtons.entries())b.disabled=pending||finished||i+1>helpLevel+1;}
 if(typeof requestHelp==='function'){
  const box=doc.createElement('fieldset'),legend=doc.createElement('legend');legend.textContent='Rat des Lehrmeisters';box.append(legend);
  for(const [i,title] of ['I · Denkanstoß','II · Erkenntnis','III · Lösungsweg'].entries()){
   const b=doc.createElement('button');b.type='button';b.textContent=title;box.append(b);helpButtons.push(b);
   b.addEventListener('click',async()=>{
    const level=i+1;if(pending||finished||level>helpLevel+1)return;
    pending=true;updateControls();
    try{
     const requestId=newId();if(!id(requestId))throw Error('WORKSHOP_REQUEST');
     const r=await requestHelp({requestId,attemptId:launch.attemptId,level});
     if(closed)return;
     const h=r?.dialogue;
     if(r?.attemptId!==launch.attemptId||!integer(r.helpLevel)||r.helpLevel<Math.max(helpLevel,level)||r.helpLevel>3||h?.level!==level||typeof h.mentorName!=='string'||typeof h.text!=='string'||typeof h.title!=='string')throw Error('WORKSHOP_HELP_RECEIPT');
     helpLevel=r.helpLevel;dialogue.textContent=h.mentorName+' – '+h.title+': '+h.text;
    }catch{if(!closed){finished=true;status.textContent='Hilfestatus unklar. Bitte Werkstatt neu laden.';}}
    finally{pending=false;if(!closed)updateControls();}
   });
  }
  box.append(dialogue);section.insertBefore(box,form);updateControls();
 }
 function dismiss(){if(closed)return;closed=true;section.remove();if(previous?.isConnected)previous.focus();onClose();}
 close.addEventListener('click',dismiss);section.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dismiss();}});
 form.addEventListener('submit',async e=>{
  e.preventDefault();const answer=input.valueAsNumber;
  if(pending||finished||!integer(answer)||answer<1||answer>max)return;
  pending=true;updateControls();status.textContent='Antwort wird geprüft.';status.focus();
  try{
   const requestId=newId();if(!id(requestId))throw Error('WORKSHOP_REQUEST');
   const receipt=await submitAnswer({requestId,attemptId:launch.attemptId,answer});
   if(closed)return;
   if(receipt?.attemptId!==launch.attemptId||!['completed','incorrect'].includes(receipt.status)||typeof receipt.retryAllowed!=='boolean'||receipt.status==='completed'&&receipt.retryAllowed)throw Error('WORKSHOP_RECEIPT');
   finished=receipt.status==='completed'||!receipt.retryAllowed;
   status.textContent=receipt.status==='completed'?'Aufgabe abgeschlossen.':finished?'Antwort nicht richtig. Kein weiterer Versuch verfügbar.':'Antwort nicht richtig. Du kannst es erneut versuchen.';
   if(!finished){send.disabled=input.disabled=false;input.focus();}else close.focus();
  }catch{if(!closed){finished=true;status.textContent='Prüfstatus unklar. Bitte Werkstatt neu laden.';close.focus();}}
  finally{pending=false;if(!closed)updateControls();}
 });
 return {close:dismiss};
}

// Native workshop selector. Reuses the existing scalar trial UI and the
// authoritative API; no raw saved assignment, costs, solutions, or solver.
// mountStructured (optional): host-supplied view for 'arcane-structured-v1'
// attempts, e.g. the original #163 laboratory bound to the saved attempt.
export function mountWorkshopSelection(root,{api,initial,active,newId,onClose,revision,mountStructured,mountLesson,mountTeaching}){
 if(!root||![active,newId,onClose,revision].every(f=>typeof f==='function')||!['listResearch','openResearch','completeResearch','helpResearch'].every(k=>typeof api?.[k]==='function'))throw Error('WORKSHOP_SELECTION_PORTS');
 const doc=root.ownerDocument;let closed=false,pending=false,trial=null,view=initial,expected=initial?.saveRevision,closeTeacher=null;
 const ok=()=>!closed&&active()&&revision()===expected;
 const el=(parent,tag,text)=>{const n=doc.createElement(tag);if(text!=null)n.textContent=text;parent.append(n);return n;};
 const button=(parent,text,fn)=>{const b=el(parent,'button',text);b.type='button';b.addEventListener('click',fn);return b;};
 const status=doc.createElement('p');status.setAttribute('role','status');
 function clearTeacher(){if(typeof closeTeacher==='function')closeTeacher();closeTeacher=null;}
 function dispose(){if(closed)return;closed=true;clearTeacher();root.replaceChildren();}
 function refresh(){if(closed||!active())return;const next=api.listResearch();if(next.runId!==initial.runId||next.saveRevision!==revision())throw Error('WORKSHOP_CONTEXT');view=next;expected=next.saveRevision;draw();}
 function draw(){
  if(closed)return;clearTeacher();root.replaceChildren();
  if(!Array.isArray(view?.rows)||view.runId!==initial.runId||!Number.isSafeInteger(view.saveRevision)||view.saveRevision!==expected)throw Error('WORKSHOP_SELECTION');
  el(root,'p','Verfügbare Forschungsaufträge');
  if(!view.rows.length)el(root,'p','Hier ist aktuell keine offene Forschungsaufgabe verfügbar.');
  for(const row of view.rows){
   const box=el(root,'section');box.className='card';box.dataset.researchTask=row.taskId;box.dataset.researchMode=row.study===true?'study':'assignment';el(box,'h3',row.name);el(box,'p',row.study===true?row.mentorName+' · Freies Studium':row.mentorName);
   el(box,'p',row.resume?'Begonnen · ohne erneute Kosten':row.minutes+' Minuten Spielzeit');
   const cost=row.costs,integer=n=>Number.isSafeInteger(n)&&n>=0;
   if(!cost||!integer(cost.mana)||!integer(cost.baseResearchXP)||!Array.isArray(cost.materials)||
    !cost.materials.every(m=>typeof m.name==='string'&&integer(m.amount)&&m.amount>0)||
    ![cost.failurePercent,cost.abortPercent].every(n=>integer(n)&&n<=100))throw Error('WORKSHOP_COST_QUOTE');
   const materials=cost.materials.map(m=>m.amount+' × '+m.name).join(', ');
   el(box,'p',row.resume?'Für diesen Versuch fallen keine neuen Startkosten an.':'Ressourcen beim Start: '+cost.mana+' Mana · '+(materials||'keine Materialien'));
   el(box,'p','Verlust bei Fehlschlag: '+cost.failurePercent+' % · bei Abbruch: '+cost.abortPercent+' %');
   el(box,'p','Basis-Forschungs-XP beim ersten Erfolg: '+cost.baseResearchXP+' (zuzüglich möglichem Hilfebonus)');
   // Only a native, available study or Discovery assignment row may start a read-only
   // teacher session. Never send live trial seeds, answers or solver data.
   if(typeof mountTeaching==='function'&&!row.resume){
    const q=button(box,'Lehrmeister fragen',()=>{
     if(pending||!ok())return;
     clearTeacher();
     const readRow=()=>{
      if(pending||!ok())return null;
      const fresh=api.listResearch();
      if(fresh.runId!==initial.runId||fresh.saveRevision!==expected)return null;
      const allowed=fresh.rows.filter(x=>!x.resume);
      const match=allowed.find(x=>x.study===row.study&&x.taskId===row.taskId&&x.planId===row.planId&&x.assignmentId===row.assignmentId&&x.discoveryId===row.discoveryId);
      return match?{runId:fresh.runId,revision:fresh.saveRevision,lessonId:match.taskId,mentorName:match.mentorName,allowedLessonIds:[...new Set(allowed.map(x=>x.taskId))]}:null;
     };
     closeTeacher=mountTeaching(box,readRow);
    });q.dataset.vcResearchTeacher=row.taskId;
   }
   const b=button(box,row.resume?'Versuch fortsetzen':'Aufgabe öffnen',async()=>{
    if(pending||closed)return;
    try{
     if(!ok())throw Error('WORKSHOP_CONTEXT');
     clearTeacher();pending=true;for(const x of root.querySelectorAll('button'))x.disabled=true;
     const response=await api.openResearch({requestId:newId(),discoveryId:row.discoveryId,assignmentId:row.assignmentId,planId:row.planId,expectedRunId:view.runId,expectedSaveRevision:expected});
     if(closed||!active())return;
     const next=revision();
     if(next!==expected+(row.resume?0:1))throw Error('WORKSHOP_LAUNCH_REVISION');expected=next;
     root.replaceChildren();
     async function call(method,q){
      if(!ok())throw Error('WORKSHOP_CONTEXT');
      const r=await api[method]({...q,expectedRunId:view.runId,expectedSaveRevision:expected});
      if(!active()||closed||r?.attemptId!==response.attemptId||!Number.isSafeInteger(r.saveRevision)||r.saveRevision>expected+1||r.saveRevision!==revision())throw Error('WORKSHOP_RECEIPT');
      expected=r.saveRevision;return r;
     }
     const ports={newId,requestHelp:q=>call('helpResearch',q),submitAnswer:async q=>{const r=await call('completeResearch',q);return {attemptId:r.attemptId,status:r.success?'completed':'incorrect',retryAllowed:r.retryAllowed??!r.success};},onClose:()=>{trial=null;if(!closed){try{refresh();}catch{dispose();onClose();}}}};
     if(response.trial==='arcane-structured-v1'||(['weigh','mirror','nodeRead'].includes(response.trial)&&typeof mountStructured==='function')){if(typeof mountStructured!=='function')throw Error('WORKSHOP_STRUCTURED_VIEW');trial=mountStructured(root,response,ports);}
     else trial=mountWorkshopTrial(root,response,ports);
    }catch{if(!closed&&active()){root.replaceChildren();el(root,'p','Aktion nicht bestätigt. Bitte Werkstatt neu öffnen.');button(root,'Schließen',onClose);}}
    finally{pending=false;}
   });
   b.disabled=pending;
   if(typeof mountLesson==='function'&&!row.resume){const lesson=button(box,'Unterricht & Übung',()=>{if(pending||closed||!ok())return;clearTeacher();root.replaceChildren();trial=mountLesson(root,row,{onClose:()=>{trial=null;if(!closed&&active())refresh();},onExam:()=>{trial=null;if(closed||!active())return;refresh();const next=[...root.querySelectorAll('[data-research-task]')].find(x=>x.dataset.researchTask===row.taskId&&x.dataset.researchMode===(row.study?'study':'assignment'));const start=[...next?.querySelectorAll('button')??[]].find(x=>x.textContent==='Aufgabe öffnen');start?.click();}});});box.insertBefore(lesson,b);}
  }
  for(const row of view.staleReservations??[]){
   const section=el(root,'section');section.className='card';el(section,'h3','Veralteter Versuch · '+row.taskId);
   const p=row.settlement,show=items=>Object.entries(items).map(([k,n])=>n+' × '+k).join(', ')||'keine';
   if(!p||p.outcome!=='abort'||typeof api.abortStaleReservation!=='function')throw Error('STALE_RESEARCH_QUOTE');
   el(section,'p','Verbrauch: '+p.consumed.mana+' Mana · '+show(p.consumed.materials)+'. Rückgabe: '+show(p.released.materials)+'. Kein neuer Forschungsfortschritt.');
   button(section,'Veralteten Versuch verbindlich abbrechen',async()=>{
    if(pending||closed)return;
    try{
     if(!ok())throw Error('WORKSHOP_CONTEXT');
     clearTeacher();pending=true;for(const b of root.querySelectorAll('button'))b.disabled=true;
     const r=await api.abortStaleReservation({requestId:newId(),attemptId:row.attemptId,expectedRunId:view.runId,expectedSaveRevision:expected});
     if(!closed&&active()){
      if(r.attemptId!==row.attemptId||r.status!=='aborted'||r.saveRevision!==expected+1||r.saveRevision!==revision())throw Error('WORKSHOP_RECEIPT');
      pending=false;refresh();
     }
    }catch{if(!closed&&active()){root.replaceChildren();el(root,'p','Abrechnung nicht bestätigt. Bitte Werkstatt neu öffnen.');button(root,'Schließen',onClose);}}
    finally{pending=false;}
   });
  }
  button(root,'Schließen',onClose);root.append(status);
 }
 draw();return Object.freeze({dispose});
}
