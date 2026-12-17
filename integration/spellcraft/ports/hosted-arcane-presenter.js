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
  function dispose(){if(closed)return;closed=true;current=null;action.onclick=null;update();close.remove();helpBar.remove();onClose();}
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
  close.onclick=dispose;update();
  return Object.freeze({dispose});
 }
 root.ValcrestHostedArcanePresenter=Object.freeze({mount});
})(globalThis);
