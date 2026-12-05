'use strict';
// Research only. No omission of existing prompt context. Links are supplied by
// trusted game state, not inferred from arbitrary prose.
const {terms}=require('./dm-v21-local-retrieval.cjs');
function retrieve(records,{query='',context=[],ids=[],maxRecords=4,maxBytes=640}={}){
 if(!Array.isArray(records)||!Array.isArray(ids)||!Array.isArray(context)||!Number.isInteger(maxRecords)||maxRecords<1||maxRecords>4||!Number.isInteger(maxBytes)||maxBytes<1||maxBytes>1024)return {records:[],unresolved:[],overflow:false,valid:false};
 const byId=new Map(),docs=[];
 for(const r of records){
  if(!r||typeof r.id!=='string'||!r.id||byId.has(r.id)||typeof r.text!=='string'||(r.links!==undefined&&(!Array.isArray(r.links)||r.links.some(x=>typeof x!=='string'))))return {records:[],unresolved:[],overflow:false,valid:false};
  const tokens=(r.text.normalize('NFC').match(/[\p{L}\p{N}]+/gu)||[]).flatMap(w=>[...terms(w)]),freq=new Map();
  for(const w of tokens)freq.set(w,(freq.get(w)||0)+1);
  const doc={r,tokens,freq,wordSet:new Set(tokens)};
  byId.set(r.id,doc);docs.push(doc);
 }
 const requested=[...new Set(ids)],unresolved=requested.filter(x=>!byId.has(x)),must=new Set(requested.filter(x=>byId.has(x)));
 const q=terms(query),c=terms(context.filter(x=>typeof x==='string').join(' '));
 const df=new Map();for(const d of docs)for(const w of d.wordSet)df.set(w,(df.get(w)||0)+1);
 const avg=docs.reduce((s,d)=>s+d.tokens.length,0)/Math.max(1,docs.length)||1;
 const score=(d,words)=>[...words].reduce((s,w)=>{if(!d.wordSet.has(w))return s;const idf=Math.log(1+(docs.length-df.get(w)+.5)/(df.get(w)+.5));const tf=d.freq.get(w);return s+idf*tf*2.2/(tf+1.2*(.25+.75*d.tokens.length/avg));},0);
 const linked=new Set();for(const id of must)for(const link of byId.get(id).r.links||[])if(byId.has(link))linked.add(link);
 const ranked=docs.map((d,i)=>({d,i,must:must.has(d.r.id),score:4*score(d,q)+score(d,c)+(linked.has(d.r.id)?3:0)})).filter(x=>x.must||x.score>0).sort((a,b)=>Number(b.must)-Number(a.must)||b.score-a.score||b.i-a.i);
 const picked=[];let overflow=false;
 for(const x of ranked){
  const item={id:x.d.r.id,text:x.d.r.text};
  if(picked.length>=maxRecords||Buffer.byteLength(JSON.stringify([...picked,item]),'utf8')>maxBytes){if(x.must)overflow=true;continue;}
  picked.push(item);
 }
 return {records:picked,unresolved,overflow,valid:true};
}
module.exports={retrieve};
