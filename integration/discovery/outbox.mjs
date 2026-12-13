// W10 outbox state machine. Host CAS/unique index/lease and GitHub transport required.
function createOutboxModule(){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
 const copy=x=>JSON.parse(JSON.stringify(x));
 // Host persists every transition with CAS, unique idempotencyKey and exclusive worker lease.
 // No network access. Ambiguous writes require reconciliation before a retry.
 function enqueue(proposal){
  if(proposal?.repository!=="Kuiki86/Valcrest"||!id(proposal.idempotencyKey)||!id(proposal.payload?.publicId)||!["implementation-proposal","innovation-proposal"].includes(proposal.category)||proposal.category!==proposal.payload.category)throw Error("invalid proposal");
  return {version:1,revision:0,attempts:0,status:"queued",proposal:copy(proposal),leaseId:null,issueNumber:null};
 }
 function transition(row,request){
  if(row?.version!==1||!Number.isSafeInteger(row.revision)||request?.expectedRevision!==row.revision||row.revision>=Number.MAX_SAFE_INTEGER)throw Error("stale outbox");
  const next=copy(row),type=request.type;
  if(type==="claim"&&row.status==="queued"&&id(request.leaseId)){
   next.status="sending";next.leaseId=request.leaseId;next.attempts++;
  }else if(type==="result"&&row.status==="sending"&&id(request.leaseId)&&request.leaseId===row.leaseId){
   if(request.outcome==="created"&&Number.isSafeInteger(request.issueNumber)&&request.issueNumber>0){next.status="sent";next.issueNumber=request.issueNumber;}
   else if(request.outcome==="definitely-not-created"){next.status="queued";}
   else if(request.outcome==="ambiguous"){next.status="reconcile";}
   else if(request.outcome==="permanent-failure"){next.status="failed";}
   else throw Error("invalid result");
   next.leaseId=null;
  }else if(type==="lease-expired"&&row.status==="sending"&&request.leaseId===row.leaseId){
   next.status="reconcile";next.leaseId=null;
  }else if(type==="reconcile"&&row.status==="reconcile"&&request.verified===true){
   if(Number.isSafeInteger(request.issueNumber)&&request.issueNumber>0){next.status="sent";next.issueNumber=request.issueNumber;}
   else if(request.definitelyAbsent===true&&request.issueNumber==null){next.status="queued";}
   else throw Error("unresolved delivery");
  }else if(type==="cancel"&&["queued","failed"].includes(row.status)){
   next.status="cancelled";
  }else throw Error("invalid transition");
  next.revision++;
  return next;
 }
 return {enqueue,transition};
}
export const {enqueue,transition}=createOutboxModule();
