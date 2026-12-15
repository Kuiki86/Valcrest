/* Synchronous identities for existing native effect tags; not an auth boundary. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.ValcrestSpellcraftNativePrimitives=factory();})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
const rot=(x,n)=>(x>>>n)|(x<<(32-n));
function hash(value){
 const json=JSON.stringify(value);if(typeof json!=="string")throw Error("NATIVE_HASH_INPUT");
 const bytes=new TextEncoder().encode(json),len=bytes.length;
 const padded=new Uint8Array(Math.ceil((len+9)/64)*64);padded.set(bytes);padded[len]=0x80;
 const view=new DataView(padded.buffer);view.setUint32(padded.length-8,Math.floor(len/0x20000000));view.setUint32(padded.length-4,(len*8)>>>0);
 const h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],w=new Uint32Array(64);
 for(let offset=0;offset<padded.length;offset+=64){
  for(let i=0;i<16;i++)w[i]=view.getUint32(offset+i*4);
  for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(rot(a,7)^rot(a,18)^(a>>>3))+w[i-7]+(rot(b,17)^rot(b,19)^(b>>>10)))>>>0;}
  let [a,b,c,d,e,f,g,j]=h;
  for(let i=0;i<64;i++){
   const t1=(j+(rot(e,6)^rot(e,11)^rot(e,25))+((e&f)^(~e&g))+K[i]+w[i])>>>0;
   const t2=((rot(a,2)^rot(a,13)^rot(a,22))+((a&b)^(a&c)^(b&c)))>>>0;
   j=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;
  }
  [a,b,c,d,e,f,g,j].forEach((v,i)=>{h[i]=(h[i]+v)>>>0;});
 }
 return h.map(x=>x.toString(16).padStart(8,"0")).join("");
}
// Native saves are acyclic structured-clone data (plain records and arrays).
// Do not coerce undefined, missing keys, sparse arrays or signed zero to JSON.
function same(a,b){
 if(Object.is(a,b))return true;
 if(!a||!b||typeof a!=="object"||typeof b!=="object"||Array.isArray(a)!==Array.isArray(b))return false;
 const ap=Object.getPrototypeOf(a),bp=Object.getPrototypeOf(b);
 if(ap!==bp)return false;
 // Native combat temporarily uses c.hpb, a Map with enemy-record keys.
 // Match Node's deep collection semantics, not object identity or JSON.
 if(a instanceof Map){
  if(a.size!==b.size)return false;
  const rest=[...b];
  for(const [k,v] of a){const i=rest.findIndex(([q,w])=>same(k,q)&&same(v,w));if(i<0)return false;rest.splice(i,1);}
 }else if(a instanceof Set){
  if(a.size!==b.size)return false;
  const rest=[...b];for(const v of a){const i=rest.findIndex(w=>same(v,w));if(i<0)return false;rest.splice(i,1);}
 }else if(a instanceof Date){if(!Object.is(a.getTime(),b.getTime()))return false;}
 else if(!Array.isArray(a)&&ap!==Object.prototype&&ap!==null)return false;
 if(Array.isArray(a)&&a.length!==b.length)return false;
 const keys=v=>Reflect.ownKeys(v).filter(k=>Object.prototype.propertyIsEnumerable.call(v,k));
 const ak=keys(a),bk=keys(b);
 return ak.length===bk.length&&ak.every(k=>bk.includes(k)&&same(a[k],b[k]));
}
const ok=(b,c)=>{if(!b)throw Error(c);};
const id=x=>typeof x==="string"&&/^[A-Za-z0-9_.-]{1,60}$/.test(x)&&!["constructor","prototype","__proto__"].includes(x);
const int=(n,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
function localEpoch(save,ownerId){
 const byEpoch=new Map();
 for(const r of Object.values(save.spellcraft?.portReceipts??{})){
  if(r.kind!=='revoke')continue;
  const b=r.revocationBinding;
  ok(r.runId===save.persist.run_id&&int(r.requestEpoch)&&int(r.requestEpoch+1)&&
   int(r.revision)&&r.revision<=save.persist.revision&&b?.ownerId===ownerId&&id(b.discoveryId)&&
   id(b.profileId)&&id(b.decisionId)&&int(b.discoveryRevision)&&!byEpoch.has(r.requestEpoch+1),'LOCAL_EPOCH_HISTORY');
  byEpoch.set(r.requestEpoch+1,r);
 }
 const epoch=byEpoch.size;
 ok([...byEpoch.keys()].every(k=>k>=1&&k<=epoch),'LOCAL_EPOCH_HISTORY');
 for(const [discoveryId,e] of Object.entries(save.spellcraft?.experimental??{})){
  if(!e.revocation)continue;
  const m=e.revocation,r=byEpoch.get(m.epoch),b=r?.revocationBinding;
  ok(![...byEpoch.entries()].some(([k,v])=>k>m.epoch&&v.revocationBinding.discoveryId===discoveryId),'LOCAL_EPOCH_MARKER');
  ok(e.ownerId===ownerId&&b?.discoveryId===discoveryId&&b.profileId===e.profileId&&
   b.discoveryRevision===e.discoveryRevision&&b.decisionId===m.decisionId&&b.reason===m.reason&&
   r.critical===m.critical&&r.paused===m.paused,'LOCAL_EPOCH_MARKER');
 }
 return epoch;
}
return Object.freeze({hash,same,ok,id,int,localEpoch});
});
