/* Local cost estimation from user-supplied rates. Never calls a provider. */
(function(root){
'use strict';
const valid=x=>Number.isSafeInteger(x)&&x>=0;
const rate=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
function estimate(row,rates){
 if(!row||row.measured!==true||!valid(row.input)||!valid(row.output)||!rates||!rate(rates.input)||!rate(rates.output))return null;
 const read=row.cacheRead,write=row.cacheWrite;
 // Missing cache counters are not evidence of zero cache usage.
 if(rates.cacheRead!==undefined&&(!rate(rates.cacheRead)||!valid(read)))return null;
 if(rates.cacheWrite!==undefined&&(!rate(rates.cacheWrite)||!valid(write)))return null;
 const r=valid(read)?read:0,w=valid(write)?write:0;
 if(r+w>row.input)return null;
 const input=((row.input-r-w)*rates.input+r*(rates.cacheRead??rates.input)+w*(rates.cacheWrite??rates.input))/1e6;
 const output=row.output*rates.output/1e6;
 return Number.isFinite(input+output)?{input,output,total:input+output}:null;
}
function breakEven({prefix,writeMultiplier,readMultiplier}={}){
 if(!valid(prefix)||!prefix||!rate(writeMultiplier)||!rate(readMultiplier)||readMultiplier>=1)return null;
 // One initial write, then n reads versus n+1 ordinary inputs.
 return Math.max(0,Math.ceil((writeMultiplier-1)/(1-readMultiplier)));
}
const PRICE_KEY='valcrest.dmV2.prices.v1';
function parseRates(values){
 const out={};
 for(const k of ['input','output','cacheRead','cacheWrite']){
  const v=values?.[k];
  if(v===undefined||v===null||String(v).trim()===''){if(k==='input'||k==='output')return null;continue}
  if(typeof v!=='number'&&typeof v!=='string')return null;
  const raw=String(v).trim();
  if(!/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(raw))return null;
  const n=Number(raw.replace(',','.'));
  if(!rate(n))return null;
  out[k]=n;
 }
 return out;
}
function createPrices(storage){
 let rows=[];
 try{const saved=JSON.parse(storage?.getItem(PRICE_KEY)||'[]');if(Array.isArray(saved))rows=saved.filter(r=>r&&typeof r.provider==='string'&&typeof r.model==='string'&&parseRates(r.rates)).slice(0,200).map(r=>({provider:r.provider,model:r.model,rates:parseRates(r.rates)}))}catch(_){}
 function get(provider,model){const r=rows.find(x=>x.provider===provider&&x.model===model);return r?{...r.rates}:null}
 function set(provider,model,values){
  const rates=parseRates(values);
  if(!rates||typeof provider!=='string'||!provider||provider.length>120||typeof model!=='string'||!model||model.length>160)return false;
  const next=rows.filter(r=>r.provider!==provider||r.model!==model);
  if(next.length>=200)return false;
  next.push({provider,model,rates});
  try{if(!storage)return false;storage.setItem(PRICE_KEY,JSON.stringify(next));rows=next;return true}catch(_){return false}
 }
 return {get,set};
}
function summarize(rows,prices){
 let total=0,priced=0,unknown=0;
 for(const row of rows){const x=estimate(row,prices.get(row.provider,row.model));if(!x){unknown++;continue}total+=x.total;priced++}
 return {total,priced,unknown};
}
const api={estimate,breakEven,parseRates,createPrices,summarize};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ValcrestUsageCost=api;
})(globalThis);
