const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const categories=['implementation-proposal','innovation-proposal'];
const statuses=['queued','sending','reconcile','sent','failed','cancelled'];
const fields=['title','summary','school','mechanics','requirements','openQuestions','acceptanceCriteria','visualRequirements'];
const text=(x,max)=>typeof x==='string'&&x.trim().length>0&&x.length<=max&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(x);
const list=x=>Array.isArray(x)&&x.length<=24&&x.every(s=>text(s,1000));
function content(c){
 if(!c||Object.keys(c).length!==fields.length||!fields.every(k=>Object.hasOwn(c,k))||!text(c.title,100)||!text(c.summary,2000)||!text(c.school,120)||!fields.slice(3).every(k=>list(c[k])))return null;
 return Object.fromEntries(fields.map(k=>[k,Array.isArray(c[k])?[...c[k]]:c[k]]));
}
function summary(p){
 if(!p||p.schemaVersion!==1||!id(p.publicId)||!categories.includes(p.category)||!Array.isArray(p.missingCapabilities)||!p.missingCapabilities.every(id))return null;
 const c=content(p.content);if(!c)return null;
 if(p.category==='innovation-proposal'){
  if(p.playability!=='not-playable'||p.simulation!=='not-fully-simulatable'||p.balance!=='not-finalized'||p.score!==null)return null;
 }else if(p.playability!=='existing-engines-validated'||p.simulation!=='passed'||p.balance!=='validated'||!Number.isFinite(p.score)||p.score<85||p.score>100)return null;
 return {category:p.category,publicId:p.publicId,content:c,score:p.score,playability:p.playability,missingCapabilities:[...p.missingCapabilities]};
}
export function projectProposalView({context,state,rows=[],preview=null}){
 const stamp=x=>x?.ownerId===context.ownerId&&x.discoveryId===state.id&&x.discoveryRevision===state.revision&&x.catalogRevision===state.catalogRevision;
 const scoped=rows.filter(x=>stamp(x?.binding)&&x.binding.idempotencyKey===x.outbox?.proposal?.idempotencyKey&&x.binding.publicId===x.outbox?.proposal?.payload?.publicId&&x.binding.category===x.outbox?.proposal?.category&&x.outbox?.proposal?.repository==='Kuiki86/Valcrest'&&x.binding.category===x.outbox?.proposal?.payload?.category&&statuses.includes(x.outbox.status));
 // Active rows take precedence; if host data is ambiguous, expose no action.
 const active=scoped.filter(x=>['queued','sending','reconcile','sent'].includes(x.outbox.status));
 if(active.length>1)return {status:'unavailable'};
 const row=active[0]??scoped.at(-1);
 if(row){
  const o=row.outbox,p=summary(o.proposal.payload);
  if(!p||!id(o.proposal.payload.publicId)||o.status==='sent'&&(!Number.isSafeInteger(o.issueNumber)||o.issueNumber<1))return {status:'unavailable'};
  return {status:o.status,...p,issueNumber:o.status==='sent'?o.issueNumber:null};
 }
 if(preview?.verified===true&&stamp(preview)&&preview.epoch===context.epoch&&preview.saveRevision===context.saveRevision&&preview.privacyPassed===true&&typeof preview.publicPreviewDigest==='string'&&/^[a-f0-9]{64}$/.test(preview.publicPreviewDigest)){
  const p=summary(preview.publicPayload);
  if(p)return {status:'preview',...p,publicPreviewDigest:preview.publicPreviewDigest,issueNumber:null};
 }
 return null;
}
