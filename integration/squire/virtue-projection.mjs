// VIRTUE-01: isolated native-transaction planner, no persistent writes or default game balance.
export function createVirtueProjection(policy){
 const ids=Object.freeze(["justice","mercy","steadfastness","courage","wisdom","sacrifice"]);
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 const int=Number.isSafeInteger;
 const plain=x=>x!==null&&typeof x==="object"&&!Array.isArray(x)&&[Object.prototype,null].includes(Object.getPrototypeOf(x));
 const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
 if(!plain(policy)||!int(policy.knowledgeMax)||policy.knowledgeMax<=0||!int(policy.livingMin)||!int(policy.livingMax)||!int(policy.livingInitial)||policy.livingMin>=policy.livingMax||policy.livingInitial<policy.livingMin||policy.livingInitial>policy.livingMax||!Array.isArray(policy.rules))throw TypeError("policy");
 const {knowledgeMax,livingMin,livingMax,livingInitial}=policy;
 const rules=new Map();
 for(const r of policy.rules){
  if(!id(r?.id)||rules.has(r.id)||!["lesson","world"].includes(r.kind)||!plain(r.deltas)||!Object.keys(r.deltas).length)throw TypeError("rule");
  if(Object.entries(r.deltas).some(([k,v])=>!ids.includes(k)||!int(v)||v===0||(r.kind==="lesson"&&v<0)))throw TypeError("delta");
  rules.set(r.id,{kind:r.kind,deltas:{...r.deltas}});
 }
 const initial=()=>({knowledge:Object.fromEntries(ids.map(k=>[k,0])),living:Object.fromEntries(ids.map(k=>[k,livingInitial]))});
 function project(state){
  if(state===undefined)return initial();
  if(!plain(state)||Object.keys(state).length!==2||!plain(state.knowledge)||!plain(state.living))return null;
  if(Object.keys(state.knowledge).length!==ids.length||Object.keys(state.living).length!==ids.length||ids.some(k=>!own(state.knowledge,k)||!own(state.living,k)||!int(state.knowledge[k])||state.knowledge[k]<0||state.knowledge[k]>knowledgeMax||!int(state.living[k])||state.living[k]<livingMin||state.living[k]>livingMax))return null;
  return {knowledge:{...state.knowledge},living:{...state.living}};
 }
 // Trusted internal planner only. Host resolves canonical lesson/world receipt,
 // owner/run, eligibility and native ledger duplicate check. Commit receipt
 // and projected state together through existing native save transaction.
 // No client/DM flag is authoritative, no persistent writes here.
 function plan(state,evidence){
  const next=project(state);
  if(!next)return {ok:false,reason:"state"};
  if(evidence?.verified!==true||!id(evidence.eventId)||evidence.consumed!==false)return {ok:false,reason:"evidence"};
  const rule=rules.get(evidence.ruleId);
  if(!rule||rule.kind!==evidence.kind)return {ok:false,reason:"rule"};
  const track=rule.kind==="lesson"?"knowledge":"living";
  const min=track==="knowledge"?0:livingMin,max=track==="knowledge"?knowledgeMax:livingMax;
  for(const [k,v] of Object.entries(rule.deltas)){
   const sum=BigInt(next[track][k])+BigInt(v);
   next[track][k]=Number(sum<BigInt(min)?BigInt(min):sum>BigInt(max)?BigInt(max):sum);
  }
  return {ok:true,next,receipt:{eventId:evidence.eventId,ruleId:evidence.ruleId,kind:rule.kind}};
 }
 return Object.freeze({project,plan});
}
