import {transition} from './outbox.mjs';
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const safe=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])).replace(/[@]/g,'＠').replace(/[\\`*_{}\[\]()#+.!|]/g,c=>'\\'+c);
const section=(label,items)=>'## '+label+'\n'+(items.length?items.map(x=>'- '+safe(x)).join('\n'):'–');
const validList=x=>Array.isArray(x)&&x.length<=24&&x.every(s=>typeof s==='string'&&s.length<=1000);
export function formatIssue(proposal){
 const p=proposal?.payload,c=p?.content;
 if(proposal?.repository!=='Kuiki86/Valcrest'||!id(proposal.idempotencyKey)||!id(p?.publicId)||p.schemaVersion!==1||p.category!==proposal.category||!['implementation-proposal','innovation-proposal'].includes(p.category)||!c||Object.keys(c).some(k=>!['title','summary','school','mechanics','requirements','openQuestions','acceptanceCriteria','visualRequirements'].includes(k))||typeof c.title!=='string'||c.title.length>100||typeof c.summary!=='string'||c.summary.length>2000||typeof c.school!=='string'||c.school.length>120||!['mechanics','requirements','openQuestions','acceptanceCriteria','visualRequirements'].every(k=>validList(c[k]))||!Array.isArray(p.missingCapabilities)||!p.missingCapabilities.every(id))throw Error('INVALID_PUBLIC_PROPOSAL');
 const concept=p.category==='innovation-proposal';
 if(concept?(p.score!==null||p.playability!=='not-playable'||p.simulation!=='not-fully-simulatable'||p.balance!=='not-finalized'||!p.missingCapabilities.length):(!Number.isFinite(p.score)||p.score<85||p.score>100||p.playability!=='existing-engines-validated'||p.simulation!=='passed'||p.balance!=='validated'||p.missingCapabilities.length))throw Error('INVALID_PROPOSAL_STATUS');
 const title='['+(concept?'Innovation':'Implementation')+'] '+c.title.replace(/[\r\n\t]/g,' ').replace(/@/g,'＠');
 const marker='<!-- valcrest-discovery:'+proposal.idempotencyKey+' -->';
 const body=[marker,'**Entdeckung:** '+safe(p.publicId),'**Schule:** '+safe(c.school),'**Status:** '+(concept?'Konzept; nicht spielbar, keine vollständige Simulation oder finales Balancing.':'Vorhandene Engines validiert; keine automatische globale Freigabe.'),concept?'**Fehlende Fähigkeiten:** '+p.missingCapabilities.map(safe).join(', '):'**Qualitätswert:** '+p.score+'/100',safe(c.summary),section('Wirkung',c.mechanics),section('Technische Anforderungen',c.requirements),section('Offene Fragen',c.openQuestions),section('Akzeptanzkriterien',c.acceptanceCriteria),section('Grafik / Effekte',c.visualRequirements)].join('\n\n');
 if(body.length>60000)throw Error('ISSUE_TOO_LONG');
 return {title,body,marker};
}
// Server-only injected transport. Credentials come from a short-lived GitHub App
// installation token provider; no token, actor ID, or private evidence in the payload.
export function createIssueTransport({fetch,token}){
 if(typeof fetch!=='function'||typeof token!=='function')throw Error('TRANSPORT_PORTS');
 return async proposal=>{
  const issue=formatIssue(proposal);let key;
  try{key=await token();}catch{return {outcome:'definitely-not-created'};}
  if(typeof key!=='string'||!key||/[\r\n]/.test(key))return {outcome:'definitely-not-created'};
  let res;
  try{res=await fetch('https://api.github.com/repos/Kuiki86/Valcrest/issues',{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+key,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'},body:JSON.stringify({title:issue.title,body:issue.body})});}
  catch{return {outcome:'ambiguous'};}
  if(res?.status===201){try{const data=await res.json();if(Number.isSafeInteger(data.number)&&data.number>0)return {outcome:'created',issueNumber:data.number};}catch{}return {outcome:'ambiguous'};}
  // A retry after any uncertain remote response requires verified reconciliation.
  if([401,403,404,422].includes(res?.status))return {outcome:'permanent-failure'};
  return {outcome:'ambiguous'};
 };
}
// read/commit must be atomic, persisted and keyed by idempotencyKey. authorize
// verifies active lease, exact payload, consent, privacy, policy, rate limit and
// current discovery revision immediately before send. Never blindly retry sending.
export async function deliverQueued({read,commit,authorize,transport},key,leaseId){
 if(!id(key)||!id(leaseId)||![read,commit,authorize,transport].every(x=>typeof x==='function'))throw Error('WORKER_INPUT');
 const current=await read(key);
 if(current?.status!=='queued'||current.proposal?.idempotencyKey!==key)return {status:'not-queued'};
 const claimed=transition(current,{type:'claim',expectedRevision:current.revision,leaseId});
 if(await commit(key,current.revision,claimed)!==true)return {status:'claim-conflict'};
 let result;
 try{
  formatIssue(claimed.proposal);
  const review=await authorize({key,leaseId,row:claimed});
  if(review?.approved!==true||review.leaseId!==leaseId||review.publicPayload!==JSON.stringify(claimed.proposal.payload))result={outcome:'permanent-failure'};
  else{try{result=await transport(claimed.proposal);}catch{result={outcome:'ambiguous'};}}
 }catch{result={outcome:'permanent-failure'};}
 if(!['created','definitely-not-created','ambiguous','permanent-failure'].includes(result?.outcome)||result.outcome==='created'&&(!Number.isSafeInteger(result.issueNumber)||result.issueNumber<1))result={outcome:'ambiguous'};
 const next=transition(claimed,{type:'result',expectedRevision:claimed.revision,leaseId,outcome:result.outcome,issueNumber:result.issueNumber});
 try{if(await commit(key,claimed.revision,next)!==true)return {status:'reconciliation-required'};}catch{return {status:'reconciliation-required'};}
 return {status:next.status,issueNumber:next.issueNumber};
}
