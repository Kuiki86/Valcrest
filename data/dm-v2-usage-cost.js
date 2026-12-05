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
 return {input,output,total:input+output};
}
function breakEven({prefix,writeMultiplier,readMultiplier}={}){
 if(!valid(prefix)||!prefix||!rate(writeMultiplier)||!rate(readMultiplier)||readMultiplier>=1)return null;
 // One initial write, then n reads versus n+1 ordinary inputs.
 return Math.max(0,Math.ceil((writeMultiplier-1)/(1-readMultiplier)));
}
const api={estimate,breakEven};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ValcrestUsageCost=api;
})(globalThis);
