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
