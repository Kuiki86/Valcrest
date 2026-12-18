/* Shared native teaching presentation. Course adapters supply access from
 * native state; neither DOM fields nor player text grant a lesson. */
(function(root){
'use strict';
let active=null,serial=0;
const el=(tag,txt)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n};
const current=p=>{try{return active===p&&p.root.isConnected&&p.readAccess()!=null}catch{return false}};
function dispose(){if(active){const p=active;active=null;p.session?.close();p.root.remove()}}
function mount(target,{readAccess,readCatalog}){
 dispose();
 if(!target||typeof readAccess!=='function'||typeof readCatalog!=='function')return false;
 try{if(!readAccess())return false}catch{return false}
 const box=el('section');box.dataset.vcTeacher='active';box.className='card';box.append(el('h3','Den Lehrmeister fragen'));
 const intro=el('p','Freie Rückfrage oder Vertiefung. Nur freigegebene Lehrtexte und geprüfte externe Belege; keine Spielaktion, EP oder Spielzeitkosten. Fragen und ausgewählte Belege werden an deinen eingerichteten KI-Dienst gesendet.');intro.className='small mute';box.append(intro);
 const label=el('label','Deine Frage');const input=el('textarea');input.rows=3;input.maxLength=2000;input.dataset.vcTeacherInput='';input.placeholder='Was möchtest du über diese Lehre wissen?';label.append(input);box.append(label);
 const button=el('button','Lehrmeister fragen');button.type='button';button.dataset.vcTeacherSend='';box.append(button);
 const status=el('p');status.setAttribute('aria-live','polite');status.dataset.vcTeacherStatus='';box.append(status);
 const log=el('div');log.dataset.vcTeacherLog='';box.append(log);
 const p={root:box,readAccess,readCatalog,input,button,status,log,busy:false,session:null,id:'teaching-'+(++serial)};active=p;target.append(box);
 button.addEventListener('click',()=>{void ask(p,input.value)});
 input.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();void ask(p,input.value)}});
 return ()=>{if(active===p)dispose()};
}
async function request(prompt){
 const sample=await getSample();if(!sample)throw Error('TEACH_NO_PROVIDER');
 const r=await sample(prompt,{modelTier:'default',cache:false,max:4096,requestBudget:{remaining:3},usageTurn:typeof dmUsage!=='undefined'&&dmUsage?dmUsage.beginTurn():null});
 return r?.text;
}
function showAnswer(p,question,answer){
 const turn=el('article');turn.append(el('h4','Deine Frage'),el('p',question),el('h4',p.readAccess()?.mentorName||'Lehrmeister'));
 if(answer.status==='partial')turn.append(el('p','Nur ein Teil der Frage ist durch die vorliegenden Quellen belegt.'));
 const domains={real:'Reales Fachwissen',canon:'Valcrest-Kanon',historical:'Historische Praxis'};
 for(const para of answer.paragraphs){
  turn.append(el('p',para.text));
  if(para.evidence.length){const list=el('ul');list.className='small';
   for(const e of para.evidence){const li=el('li',domains[e.domain]+' · '+e.source.title+' · '+e.section+(e.source.publication?' · '+e.source.publication+' · '+e.source.revision:' · geprüft '+e.source.reviewedOn));
    if(e.source.url){const a=el('a','Quelle öffnen');a.href=e.source.url;a.target='_blank';a.rel='noopener noreferrer';li.append(document.createTextNode(' · '),a)}list.append(li)}turn.append(list)}
 }
 p.log.append(turn);while(p.log.children.length>8)p.log.firstElementChild.remove();
}
async function ask(p,value){
 const question=String(value||'').trim();
 if(!current(p)||p.busy||!question||question.length>2000)return false;
 p.busy=true;p.button.disabled=true;p.status.textContent='Der Lehrmeister prüft seine Unterlagen …';
 try{
  if(!p.session){
   const mod=await import(new URL('data/teaching/teacher-context.mjs',document.baseURI).href);
   if(!current(p))return false;
   p.session=mod.createTeachingSession({readAccess:p.readAccess,readCatalog:p.readCatalog,request});
  }
  const access=p.readAccess();
  const result=await p.session.ask(question);
  if(!current(p)||JSON.stringify(p.readAccess())!==JSON.stringify(access))return false;
  showAnswer(p,question,result);p.input.value='';p.status.textContent=result.status==='insufficient'?'Noch keine ausreichenden geprüften Belege.':'Antwort abgeschlossen.';
  return true;
 }catch(e){if(current(p))p.status.textContent=e?.message==='TEACH_NO_PROVIDER'?'Kein KI-Dungeonmaster eingerichtet.':e?.message==='TEACH_STALE'?'Die Unterrichtssitzung hat sich geändert.':'Die Antwort konnte nicht zuverlässig geladen werden. Versuche es erneut.';return false}
 finally{p.busy=false;if(active===p)p.button.disabled=false}
}
function routeFree(value){
 const p=active;if(!p)return false;
 if(!current(p)){dispose();return 'stale'}
 if(p.busy){p.status.textContent='Eine Rückfrage wird bereits beantwortet.';return 'busy'}
 p.input.value=value;void ask(p,value);return 'handled';
}
function syncModal(target){
 dispose();
 // Native Squire adapter: only the already authorized lesson screen.
 // Other courses use the same mount API with their own native access ports.
 if(typeof squirePracticeSession==='undefined'||typeof squirePracticeAllowed!=='function')return;
 const q=squirePracticeSession,section=target.querySelector('[data-squire-practice="active"]');
 if(!q?.lesson||!q.lessons||!section||section.hasAttribute('data-squire-oculus'))return;
 const lessonId=q.lesson,run=S,runId=S?.persist?.run_id,slot=U.slot,rev=S?.persist?.revision,sessionId='teaching-'+(++serial);
 const readAccess=()=>{
  if(!section.isConnected||!$('#modal').classList.contains('on')||q!==squirePracticeSession||q.owner!==S||S!==run||S?.persist?.run_id!==runId||U.slot!==slot||q.slot!==slot||q.run!==runId||q.revision!==rev||S?.persist?.revision!==rev||q.lesson!==lessonId||!squirePracticeAllowed()||!persistValid(S)||![1,2,3].includes(slot))return null;
  if(!q.lessons.some(l=>l.id===lessonId&&l.section===q.section))return null;
  return {runId:S.persist.run_id,slot,revision:rev,sessionId,courseId:'liber-disciplinae',lessonId,allowedLessonIds:q.lessons.map(l=>l.id)};
 };
 mount(section,{readAccess,readCatalog:async course=>{
  if(course!=='liber-disciplinae')throw Error('TEACH_COURSE');
  const r=await fetch(new URL('data/teaching/catalogs/liber-disciplinae.json',document.baseURI));
  if(!r.ok)throw Error('TEACH_CATALOG');
  return r.json();
 }});
}
function mountResearch(target,readAccess){
 return mount(target,{readAccess,readCatalog:async course=>{
  if(course!=='arcane-research')throw Error('TEACH_COURSE');
  const r=await fetch(new URL('data/teaching/catalogs/arcane-research.json',document.baseURI));
  if(!r.ok)throw Error('TEACH_CATALOG');
  return r.json();
 }});
}
root.ValcrestNativeTeaching=Object.freeze({mount,dispose,syncModal,routeFree,mountResearch});
})(globalThis);

