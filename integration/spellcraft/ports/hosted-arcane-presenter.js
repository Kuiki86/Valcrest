/* Adapter for the original pinned #163 presenter, loaded AFTER its scripts.
 * Review-only: preserves its controls, visualisations, measurements, and deep
 * laboratory interactions. Host callback owns completion and help. No save,
 * grant, inventory, physical execution, or self-installation in this script.
 */
(function(root){
 'use strict';
 let current=null;
 const id=x=>typeof x==='string'&&/^[A-Za-z0-9_.-]{1,60}$/.test(x);
 const integer=x=>Number.isSafeInteger(x)&&x>=0;
 const must=(v,c)=>{if(!v)throw Error(c);};
 const hide=n=>{if(n)n.style.display='none';};
 // Original approved art; only static backgrounds and static UI parts are
 // reused here. Reserve instrument sets are not substitutes for live models.
 function installArt(taskId){
  const prefix=taskId.slice(0,3),base='visuals/lab-art/';
  const names={ARC:'Arcana',MEC:'Mechanica',ELE:'Electrica',OPT:'Optica',ALC:'Alchemica',THE:'Thermica',MAT:'Materia',VIT:'Vitalis'};
  must(Object.hasOwn(names,prefix),'HOSTED_ART_DISCIPLINE');
  const main=$('experiment').closest('main'),banner=document.createElement('figure');
  banner.className='vc-lab-banner';banner.dataset.labDiscipline=prefix;
  const room=document.createElement('img');room.src=base+'n2-background-'+prefix+'.webp';room.alt='Labor der '+names[prefix];room.width=1440;room.height=810;
  const caption=document.createElement('figcaption');caption.textContent='Arkanum · '+names[prefix];
  banner.append(room,caption);main.prepend(banner);
  const style=document.createElement('style');style.textContent=`
   .vc-lab-banner{position:relative;overflow:hidden;border:1px solid #a68a58;border-radius:8px;margin:4px 0 10px;background:#1f201e}
   .vc-lab-banner img{display:block;width:100%;height:auto;max-height:160px;object-fit:cover;object-position:center}
   .vc-lab-banner figcaption{position:absolute;bottom:0;left:0;right:0;padding:7px 10px;color:#f6e1b5;background:linear-gradient(transparent,#17120fec);font:600 1rem Georgia,serif}
   body.vc-lab-art{--gold:#e7c68a;--panel:#28231d;--bg:#181613;color:#f4efe5;background:#181613}
   .vc-lab-art #controls label{color:#ead7b3}
   .vc-lab-art #controls select{background:#30271e;border-color:#967950;color:#fff4da}
   .vc-lab-art .vc-rune-controls{display:flex;align-items:center;justify-content:space-between;gap:4px;margin:4px 0}
   .vc-lab-art .vc-rune-controls button{width:44px;min-height:44px;padding:4px;background:#32291f;border-color:#a88b58}
   .vc-lab-art .vc-rune-controls img{display:block;width:30px;height:30px;object-fit:contain;pointer-events:none}
   .vc-lab-art .vc-rune-controls output{font-variant-numeric:tabular-nums;color:#f4d69a;font-weight:600;overflow-wrap:anywhere}
   .vc-lab-art #visual .chart{border:1px solid #806c48;background:#101820}
   .vc-lab-art #submit{color:#fff1cf;background:#574124;border-color:#c3a36a}
   .vc-lab-art .vc-result-seal{width:38px;height:38px;object-fit:contain;vertical-align:middle;margin-right:6px}
   .vc-lab-art .vc-bench-art{display:block;max-height:96px;width:100%;object-fit:contain;pointer-events:none}
   @media(max-width:480px){.vc-lab-banner img{max-height:118px}}
  `;document.head.append(style);document.body.classList.add('vc-lab-art');
  const image=(name)=>{const img=document.createElement('img');img.src=base+name+'.webp';img.alt='';img.setAttribute('aria-hidden','true');img.draggable=false;return img;};
  const visual=$('visual'),notice=$('notice');
  const bench=['ARC','MEC','ELE','OPT'].includes(prefix)?image('shared-'+prefix.toLowerCase()+'-bench'):null;
  if(bench){bench.className='vc-bench-art';visual.before(bench);}
  function enhance(){
   for(const select of $('controls').querySelectorAll('select')){
    if(select.multiple||select.parentElement.querySelector('.vc-rune-controls'))continue;
    const field=select.parentElement,bar=document.createElement('div'),out=document.createElement('output');
    bar.className='vc-rune-controls';
    const name=field.firstChild?.textContent?.trim()||'Stellrune';
    function move(delta){if(select.disabled||$('submit').disabled)return;const next=select.selectedIndex+delta;if(next<0||next>=select.options.length)return;select.selectedIndex=next;select.dispatchEvent(new Event('change',{bubbles:true}));}
    const make=(delta,asset,word)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',name+' '+word);b.append(image(asset));b.onclick=()=>move(delta);return b;};
    const left=make(-1,'ui-arrow-left','verringern'),right=make(1,'ui-arrow-right','erhöhen');
    function sync(){out.textContent=select.selectedOptions[0]?.textContent??'—';left.disabled=select.disabled||$('submit').disabled||select.selectedIndex<=0;right.disabled=select.disabled||$('submit').disabled||select.selectedIndex>=select.options.length-1;}
    select.addEventListener('change',sync);bar.append(left,out,right);field.append(bar);sync();
   }
  }
  const obs=new MutationObserver(()=>{enhance();const text=notice.textContent;if(text.startsWith('Forschungsprüfung bestätigt.')||text.startsWith('Prüfung nicht bestanden.')){if(!notice.previousElementSibling?.classList.contains('vc-result-seal')){const seal=image(text.startsWith('Forschungsprüfung bestätigt.')?'ui-success-seal':'ui-error-seal');seal.className='vc-result-seal';notice.before(seal);}}else if(notice.previousElementSibling?.classList.contains('vc-result-seal'))notice.previousElementSibling.remove();});
  obs.observe($('controls'),{childList:true,subtree:true});obs.observe(notice,{childList:true});
  // Observe only replacement of control rows, not generated outputs: no
  // recursive redraws or additional model writes.
  enhance();
  return ()=>{obs.disconnect();banner.remove();style.remove();bench?.remove();document.body.classList.remove('vc-lab-art');for(const n of main.querySelectorAll('.vc-rune-controls,.vc-result-seal'))n.remove();};
 }
 function mount({launch,submitAnswer,requestHelp,newId,onClose=()=>{}}){
  const scalarKey={weigh:'slot',mirror:'slot',nodeRead:'other'}[launch?.scalar];
  const scalarTask={weigh:'MEC-001',mirror:'OPT-001',nodeRead:'ELE-006'}[launch?.scalar];
  must(!current&&launch&&id(launch.attemptId)&&M.ids.includes(launch.taskId)&&
   (scalarKey?scalarTask===launch.taskId&&[0,1,2].includes(launch.stage)&&launch.prompt:!['MEC-001','OPT-001','ELE-006'].includes(launch.taskId)&&typeof launch.modelRevision==='string')&&
   integer(launch.seed)&&launch.seed<=0xffffffff&&integer(launch.helpLevel)&&launch.helpLevel<=3&&
   [submitAnswer,requestHelp,newId,onClose].every(f=>typeof f==='function'),'HOSTED_ARCANE_BINDING');
  // The actual original generator/presenter owns the view. Seed is a
  // renderer input only; it is not shown or sent back on submit or help.
  // Reference trials persist stage independently of the original model RNG.
  // Choose a renderer seed for the exact saved stage, then verify every
  // public measurement against the authoritative launch prompt.
  let renderSeed=launch.seed;
  if(scalarKey){
   let found=false;
   for(let i=0;i<256;i++){const candidate=(launch.seed+i)>>>0;if(M.generate(launch.taskId,candidate,false).stage===launch.stage){renderSeed=candidate;found=true;break;}}
   must(found,'HOSTED_SCALAR_STAGE');
  }
  $('lesson').value=launch.taskId;$('seed').value=String(renderSeed);start(false);
  must(p.taskId===launch.taskId&&p.seed===renderSeed&&p.practice===false&&(scalarKey?p.stage===launch.stage:p.revision===launch.modelRevision),'HOSTED_ARCANE_MODEL');
  if(scalarKey){
   const q=launch.prompt;
   must(launch.scalar==='weigh'?p.left===q.left&&p.arm===q.arm&&p.right===q.right:
    launch.scalar==='mirror'?Math.hypot(Math.cos(p.target*Math.PI/180)-q.target.x,Math.sin(p.target*Math.PI/180)-q.target.y)<1e-8:
    p.all===q.all&&p.lamp===q.lamp,'HOSTED_SCALAR_PROMPT');
   document.body.dataset.hostedScalar=launch.scalar;
  }
  const spec=p,attemptId=launch.attemptId,token={};current=token;
  let pending=false,finished=false,closed=false,level=launch.helpLevel;
  for(const key of ['academy','lesson','practice','trial','next','next-lesson','construction','nexus','nexus2','lecture-section','liber','exercise','design-details'])hide($(key));
  hide(document.querySelector('label[for="lesson"]'));hide(document.querySelector('nav[aria-label="Lernpfad"]'));hide($('seed').closest('.row'));
  // Keep the original reading and free workbench intact on its own page;
  // this hosted instance is assessment only, with one immutable attempt.
  for(const key of ['lesson','discipline','practice','trial','next','next-lesson','seed']){const el=$(key);el.disabled=true;el.onchange=null;el.onclick=null;}
  $('mode').textContent='Forschungsprüfung · gebundener Versuch (Lehrmodell)';
  const action=$('submit'),hint=$('hint'),notice=$('notice');
  const baseNotice='Die Werkstatt prüft nur deine eingereichte Stellung. Keine praktische Material- oder Zauberfreigabe.';
  notice.textContent=baseNotice;action.textContent='Verbindlich prüfen';
  const hints=$('hints');hints.replaceChildren();
  if(level){const n=document.createElement('p');n.textContent='Bisher genutzte Hilfestufe: '+level;hints.append(n);}
  const helpButtons=[];
  const helpBar=document.createElement('div');helpBar.className='toolbar';
  for(let n=1;n<=3;n++){
   const b=document.createElement('button');b.type='button';b.textContent=['I · Denkanstoß','II · Erkenntnis','III · Lösungsweg'][n-1];helpBar.append(b);helpButtons.push(b);
   b.onclick=()=>ask(n);
  }
  hide(hint);hint.onclick=null;hints.before(helpBar);
  const close=document.createElement('button');close.type='button';close.textContent='Versuch schließen';action.parentElement.append(close);
  function live(){return !closed&&current===token&&p===spec&&p.taskId===launch.taskId&&p.seed===renderSeed&&p.practice===false;}
  function update(){const busy=closed||pending||finished;action.disabled=busy;$('reset').disabled=busy;for(const [i,b] of helpButtons.entries())b.disabled=busy||i+1>level+1;}
  function dispose(){if(closed)return;closed=true;current=null;action.onclick=null;update();close.remove();helpBar.remove();draw=originalDraw;removeArt();style.remove();title.remove();extra.before(hints);extra.remove();footer.before(actions,notice);footer.remove();actions.classList.remove('vc-workbench-actions');document.body.classList.remove('vc-hosted-workbench');delete document.body.dataset.hostedScalar;onClose();}
  async function ask(n){
   if(!live()||pending||finished||n>level+1)return;
   pending=true;update();
   try{
    const requestId=newId();must(id(requestId),'HOSTED_ARCANE_REQUEST');
    const r=await requestHelp({requestId,attemptId,level:n});
    if(!live())return;
    must(r?.attemptId===attemptId&&integer(r.helpLevel)&&r.helpLevel>=Math.max(n,level)&&r.helpLevel<=3&&
     r.dialogue?.level===n&&typeof r.dialogue.text==='string'&&typeof r.dialogue.mentorName==='string','HOSTED_ARCANE_HELP');
    level=r.helpLevel;
    const line=document.createElement('p');line.textContent=r.dialogue.mentorName+' – '+r.dialogue.text;hints.append(line);
   }catch{if(live()){finished=true;notice.textContent='Hilfestatus unklar. Bitte Versuch neu öffnen.';}}
   finally{pending=false;if(live())update();}
  }
  action.onclick=async()=>{
   if(!live()||pending||finished)return;
   pending=true;update();notice.textContent='Die Werkstatt prüft deine Stellung …';
   try{
    const requestId=newId();must(id(requestId),'HOSTED_ARCANE_REQUEST');
    // No local M.check result, seed, success flag, cost, or help level
    // leaves this view. The host independently verifies the saved attempt.
    const r=await submitAnswer({requestId,attemptId,answer:scalarKey?a[scalarKey]:structuredClone(a)});
    if(!live())return;
    must(r?.attemptId===attemptId&&['completed','incorrect'].includes(r.status)&&typeof r.retryAllowed==='boolean'&&
     !(r.status==='completed'&&r.retryAllowed),'HOSTED_ARCANE_RECEIPT');
    finished=r.status==='completed'||!r.retryAllowed;
    notice.textContent=r.status==='completed'?'Forschungsprüfung bestätigt.':finished?'Prüfung nicht bestanden.':'Noch nicht richtig. Du kannst es erneut versuchen.';
   }catch{if(live()){finished=true;notice.textContent='Prüfstatus unklar. Bitte Versuch neu öffnen.';}}
   finally{pending=false;if(live())update();}
  };
  // Hosted-only presentation: preserve the pinned lab and all native callbacks.
  // The standalone research preview is never modified.
  const bank=$('experiment').closest('section'),main=bank.closest('main'),visual=$('visual'),controls=$('controls');
  document.body.classList.add('vc-hosted-workbench');
  for(const node of [...main.children])if(node!==bank)hide(node);
  for(const node of [...bank.children])if(node.tagName==='P'&&!node.id)hide(node);
  hide($('experiment'));hide($('reset').parentElement);
  const title=document.createElement('h2');title.className='vc-workbench-title';title.textContent=L[launch.taskId].name;
  bank.prepend(title);
  const extra=document.createElement('details');extra.className='vc-workbench-help';
  const summary=document.createElement('summary');summary.textContent='Rat des Lehrmeisters';extra.append(summary,helpBar,hints);hide($('hint-heading'));
  const actions=action.parentElement;actions.classList.add('vc-workbench-actions');
  const footer=document.createElement('div');footer.className='vc-workbench-footer';footer.append(notice,actions);
  bank.append(extra,footer);
  const style=document.createElement('style');style.textContent=`
   body.vc-hosted-workbench{background:transparent;font: .94rem/1.4 system-ui,sans-serif}
   .vc-hosted-workbench main{padding:0;max-width:none}
   .vc-hosted-workbench section[aria-labelledby=experiment]{border:0;background:transparent;padding:4px;margin:0}
   .vc-hosted-workbench .vc-workbench-title{font-size:1.35rem;margin:4px 0 8px}
   .vc-hosted-workbench #mode{font-size:.76rem;margin:4px 0;color:#c6d6de}
   .vc-hosted-workbench #goal{margin:8px 0;font-size:1rem}
   .vc-hosted-workbench #controls{margin:8px 0}
   .vc-hosted-workbench #controls .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,135px),1fr));gap:6px}
   .vc-hosted-workbench #controls label{font-size:.85rem;margin:0;min-width:0}
   .vc-hosted-workbench #controls select{min-height:44px}
   .vc-hosted-workbench #visual{min-width:0}
   .vc-hosted-workbench .chart{max-height:250px}
   .vc-hosted-workbench .deep-lab{padding:6px;margin:6px 0}
   .vc-hosted-workbench .deep-controls{grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr));gap:6px;margin:6px 0}
   .vc-hosted-workbench .deep-control{padding:6px}
   .vc-hosted-workbench #readout{margin:8px 0;padding:8px;font-size:.88rem}
   .vc-hosted-workbench .vc-workbench-help{padding:4px 8px;margin:8px 0;background:transparent}
   .vc-hosted-workbench .vc-workbench-footer{position:sticky;bottom:0;background:#101820;padding:6px 0;border-top:1px solid #536674;z-index:5}
   .vc-hosted-workbench #notice{min-height:0;margin:0 0 6px;font-size:.85rem}
   .vc-hosted-workbench .vc-workbench-actions{display:flex;flex-wrap:wrap;gap:6px}
   .vc-hosted-workbench .vc-workbench-actions button{flex:1;min-height:44px;font-size:.9rem}
   .vc-hosted-workbench #submit{background:#69502e;border-color:#e7c68a}
  `;document.head.append(style);
  const originalDraw=draw;
  function compactVisual(){
   // ARC-001: the two original physical diagrams are the main instrument.
   // Preserve the detailed workbench as an optional experiment, not a third
   // mandatory graph and duplicate set of inputs. Other disciplines retain
   // their original interactive constructions.
   for(const lab of visual.querySelectorAll('.deep-lab')){
    const intro=lab.querySelector(':scope > p.small');if(intro)hide(intro);
    if(launch.taskId==='ARC-001'){
     const details=document.createElement('details');details.className='vc-advanced-experiment';
     const label=document.createElement('summary');label.textContent='Weitere Experimente und Messreihen';details.append(label);
     lab.before(details);details.append(lab);
    }
   }
  }
  let advancedOpen=false;
  draw=function(){advancedOpen=visual.querySelector('.vc-advanced-experiment')?.open??advancedOpen;originalDraw();compactVisual();const d=visual.querySelector('.vc-advanced-experiment');if(d)d.open=advancedOpen;};
  compactVisual();
  const removeArt=installArt(launch.taskId);
  notice.textContent='Deine Antwort wird im Spiel geprüft und gespeichert.';
  close.onclick=dispose;update();
  return Object.freeze({dispose});
 }
 // Instruction is entirely local and deliberately has no submit/help/save
 // host callbacks. The original fixed guided example and prediction remain.
 function mountLesson({taskId,mentorName,onClose,onExam}){
  must(!current&&M.ids.includes(taskId)&&typeof onClose==='function'&&typeof onExam==='function','HOSTED_LESSON');
  $('lesson').value=taskId;$('seed').value='17';start(true);
  const lecture=$('lecture-section'),bank=$('experiment').closest('section'),main=bank.closest('main');
  for(const node of [...main.children])if(node!==lecture&&node!==bank)hide(node);
  for(const key of ['practice','trial','next','next-lesson','design-details','method','level-profile','hint-heading','hint'])hide($(key));
  hide($('seed').closest('.row'));hide($('reset').parentElement);
  for(const node of [...bank.children])if(node.tagName==='P'&&!node.id)hide(node);
  $('mentor').textContent=mentorName;
  $('mode').textContent='Angeleitete Übung · keine Prüfungskosten oder Forschungs-EP';
  $('submit').textContent='Übung überprüfen';
  $('submit').onclick=()=>{const result=M.check(p,a);put('notice',(result.ok?'Gut gemacht. ':'Noch nicht ganz. ')+result.feedback);};
  const nav=document.createElement('div');nav.className='lesson-nav';
  const make=(name,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=fn;return b;};
  const back=make('Zur Vorlesung',()=>show(false)),practiceBtn=make('Zur Übung',()=>show(true)),exam=make('Forschungsprüfung beginnen',onExam),exit=make('Zurück zur Werkstatt',onClose);
  nav.append(back,practiceBtn,exam,exit);main.prepend(nav);
  function show(practiceMode){lecture.style.display=practiceMode?'none':'';bank.style.display=practiceMode?'':'none';back.hidden=!practiceMode;practiceBtn.hidden=practiceMode;window.scrollTo(0,0);}
  const next=make('Jetzt selbst ausprobieren',()=>show(true));lecture.append(next);
  const style=document.createElement('style');style.textContent='body{background:#101820;font:.95rem/1.5 system-ui,sans-serif}main{padding:6px;max-width:none}section{padding:10px;margin:6px 0}h2{font-size:1.35rem}.lesson-nav{position:sticky;top:0;background:#101820;z-index:5;display:flex;flex-wrap:wrap;gap:6px;padding:4px 0}.lesson-nav button{flex:1 1 42%;font-size:.85rem;min-height:44px}.lecture-line{margin:10px 0}#visual .deep-lab>p.small{display:none}';document.head.append(style);
  if(taskId==='ARC-001'){const orig=draw;draw=function(){orig();for(const n of $('visual').querySelectorAll('.deep-lab'))hide(n);};draw();}
  installArt(taskId);show(false);document.body.dataset.hostedLesson=taskId;
 }
 // Admin-only caller supplies a current-save guard. No native game API,
 // resource, reward, persistence or unlock callback is passed to this view.
 function mountAdminPicker({active}){
  must(!current&&typeof active==='function'&&active(),'ADMIN_LAB_GATE');
  const main=$('experiment').closest('main'),bank=$('experiment').closest('section'),nexus=$('nexus2'),lecture=$('lecture-section');
  for(const node of [...main.children])hide(node);
  const panel=document.createElement('section');panel.className='vc-admin-picker';panel.dataset.adminLabPicker='true';
  const heading=document.createElement('h2');heading.textContent='Minispiel-Abnahme';panel.append(heading);
  const note=document.createElement('p');note.textContent='Einfaches Lehrbeispiel · ohne Kosten, Forschungs-EP oder Spielstandänderungen.';panel.append(note);
  const select=document.createElement('select');select.id='vc-admin-task';select.setAttribute('aria-label','Lehreinheit auswählen');
  const groupNames={ARC:'Arcana',MEC:'Mechanica',ELE:'Electrica',OPT:'Optica',ALC:'Alchemica',THE:'Thermica',MAT:'Materia',VIT:'Vitalis'};
  for(const [prefix,name] of Object.entries(groupNames)){
   const group=document.createElement('optgroup');group.label=name;
   for(const row of ResearchCurriculum.filter(r=>r.id.startsWith(prefix+'-'))){const o=document.createElement('option');o.value=row.id;o.textContent=row.id+' · '+row.name;group.append(o);}
   select.append(group);
  }
  const opt=document.createElement('option');opt.value='NEXUS';opt.textContent='Arcane Nexus · Grundlagen';select.append(opt);
  panel.append(select);const controls=document.createElement('div');controls.className='toolbar';
  const btn=(name,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{if(active())fn();};controls.append(b);return b;};
  btn('Einfaches Minispiel öffnen',()=>load(false));btn('Professorentext',()=>load(true));panel.append(controls);main.prepend(panel);
  const style=document.createElement('style');style.textContent=`
   body{background:#181613;font:.94rem/1.45 system-ui,sans-serif}
   main{max-width:none;padding:4px;min-width:0}
   section{padding:8px;margin:6px 0;min-width:0;border-color:#806c48;background:#28231d}
   .vc-admin-picker{position:sticky;top:0;z-index:7}
   .vc-admin-picker h2{margin:0 0 6px;font-size:1.2rem}
   .vc-admin-picker p{font-size:.8rem;margin:4px 0}
   .vc-admin-picker select{width:100%;min-height:44px;background:#30271e;border-color:#967950}
   .vc-admin-picker .toolbar{margin-top:5px;gap:4px}
   .vc-admin-picker button{flex:1;min-height:44px;font-size:.84rem}
   #controls .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:5px}
   #controls label{font-size:.85rem;min-width:0;margin:3px 0}
   #controls select{min-height:44px}
   .deep-controls{grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr));gap:5px}
   #visual{min-width:0}
   .chart{max-height:250px}
   #n2-board{max-height:none}
   @media(max-width:480px){.vc-admin-picker{position:static}.deep-lab{padding:6px}.row>*{min-width:0}button{overflow-wrap:anywhere}}
  `;document.head.append(style);
  for(const key of ['practice','trial','next','next-lesson','design-details','method','level-profile','hint-heading','hint'])hide($(key));
  hide($('seed').closest('.row'));hide($('reset').parentElement);
  for(const node of [...bank.children])if(node.tagName==='P'&&!node.id)hide(node);
  let removeArt=null;
  function load(read){
   if(!active())return;
   removeArt?.();removeArt=null;hide(bank);hide(lecture);hide(nexus);
   const task=select.value;
   if(task==='NEXUS'){
    $('n2-type').value='0';$('n2-tier').value='1';$('n2-seed').value='17';$('n2-load').click();
    for(const node of nexus.querySelectorAll(':scope > p.small'))if(node.textContent.startsWith('Isolierte Entwicklungsfassung'))hide(node);
    nexus.style.display='';return;
   }
   $('lesson').value=task;$('seed').value='17';start(true);
   $('mode').textContent='Einfaches Lehrbeispiel · Admin-Abnahme';
   $('submit').textContent='Übung überprüfen';
   $('submit').onclick=()=>{if(!active())return;const result=M.check(p,a);put('notice',(result.ok?'Gut gemacht. ':'Noch nicht ganz. ')+result.feedback);};
   removeArt=installArt(task);
   (read?lecture:bank).style.display='';document.body.dataset.adminLabTask=task;
  }
  select.onchange=()=>{if(active())load(false);};
  load(false);
 }
 root.ValcrestHostedArcanePresenter=Object.freeze({mount,mountLesson,mountAdminPicker});
})(globalThis);
