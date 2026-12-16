// Browser-only native modal. All content is assigned as text, never HTML.
export function mountAdminPanel(root,{list,read,apply,close}){
 if(!root||![list,read,apply,close].every(f=>typeof f==='function'))throw Error('ADMIN_UI_PORTS');
 const d=root.ownerDocument;let closed=false,busy=false,rows=[],current=null,seq=0;
 const add=(parent,tag,text)=>{const n=d.createElement(tag);if(text!=null)n.textContent=String(text);parent.append(n);return n;};
 const message=add(root,'p','');message.setAttribute('role','status');
 const button=(p,label,fn)=>{const b=add(p,'button',label);b.type='button';b.disabled=busy;b.addEventListener('click',fn);return b;};
 const draw=()=>{
  if(closed)return;root.replaceChildren();
  const exit=button(root,'Schließen',()=>{closed=true;close();});exit.setAttribute('data-a','close');
  button(root,'Aktualisieren',()=>refresh());
  const selection=add(root,'select');selection.setAttribute('aria-label','Autorisierte Entdeckung');
  const placeholder=add(selection,'option','Entdeckung auswählen');placeholder.value='';
  rows.forEach((r,i)=>{const o=add(selection,'option',r.label);o.value=String(i);});
  if(current){const i=rows.findIndex(r=>r.ownerId===current.ownerId&&r.runId===current.runId&&r.discoveryId===current.discoveryId);if(i>=0)selection.value=String(i);}
  selection.disabled=busy;selection.addEventListener('change',()=>{if(selection.value===''){current=null;draw();return;}const r=rows[Number(selection.value)];if(r)load(r);});
  if(current){
   add(root,'h3',current.stage+' · '+(current.category??'Noch kein Vorschlag'));
   if(current.proposal){add(root,'h4',current.proposal.title);const pre=add(root,'pre',current.proposal.body);pre.style.whiteSpace='pre-wrap';pre.style.overflowWrap='anywhere';}
   const decision=current.preparedDecision;
   if(decision){
    add(root,'p','Serverseitig geprüfte Entscheidung: '+({'accept-development':'Entwicklung annehmen',approve:'Offizielle Integration genehmigen',reject:'Ablehnen'}[decision.action]??decision.action));
    const label=add(root,'label');const confirm=add(label,'input');confirm.type='checkbox';label.append(d.createTextNode(' Entscheidung bestätigen (keine unmittelbare Zauberfreigabe)'));
    const b=button(root,'Entscheidung anwenden',async()=>{
     if(!confirm.checked||busy||closed)return;
     busy=true;draw();try{await apply({ownerId:current.ownerId,runId:current.runId,discoveryId:current.discoveryId,expectedSaveRevision:current.saveRevision,decisionId:decision.decisionId,confirmed:true});message.textContent='Entscheidung gespeichert. Bitte neu laden.';current=null;}catch{message.textContent='Nicht bestätigt; aktuellen Stand neu laden.';current=null;}finally{busy=false;draw();}
    });b.disabled=true;confirm.addEventListener('change',()=>{b.disabled=busy||!confirm.checked;});
   }else add(root,'p','Keine bestätigte Entwicklerentscheidung verfügbar.');
  }
  root.append(message);
 };
 async function refresh(){if(closed||busy)return;const s=++seq;busy=true;current=null;draw();try{const next=await list();if(!closed&&s===seq){if(!Array.isArray(next))throw Error('ADMIN_LIST');rows=next;message.textContent='Autorisierte Entdeckungen geladen.';}}catch{if(s===seq){rows=[];message.textContent='Admin-Prüfung nicht verfügbar.';}}finally{if(s===seq){busy=false;draw();}}}
 async function load(r){if(closed||busy)return;const s=++seq;busy=true;current=null;draw();try{const x=await read({ownerId:r.ownerId,runId:r.runId,discoveryId:r.discoveryId});if(!closed&&s===seq&&x?.ownerId===r.ownerId&&x.runId===r.runId&&x.discoveryId===r.discoveryId)current=x;else throw Error('ADMIN_TARGET');}catch{message.textContent='Entdeckung nicht verfügbar.';}finally{if(s===seq){busy=false;draw();}}}
 draw();const ready=refresh();return Object.freeze({ready,close(){closed=true;seq++;root.replaceChildren();}});
}
export function openAdminHostModal({document,openModal,closeModal,list,read,apply}){
 openModal('<h2>Discovery · Entwicklerprüfung</h2><div id="vc-discovery-admin"></div>');
 const root=document.getElementById('vc-discovery-admin'),shell=document.getElementById('modal');
 if(!root||!shell?.classList.contains('on')){closeModal();throw Error('ADMIN_MODAL');}
 let observer,closed=false,panel;
 const dispose=(host=false)=>{if(closed)return;closed=true;observer?.disconnect();panel?.close();if(host)closeModal();};
 panel=mountAdminPanel(root,{list,read,apply,close:()=>dispose(true)});
 const Observer=document.defaultView?.MutationObserver;
 if(Observer){observer=new Observer(()=>{if(!shell.classList.contains('on')||!shell.contains(root))dispose();});observer.observe(shell,{attributes:true,attributeFilter:['class'],childList:true,subtree:true});}
 return panel;
}
