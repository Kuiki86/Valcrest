'use strict';
// Adopted reference values of the combat rules (decision 84). The combat code is
// game code (data/spellcraft-combat-engines.js, data/app/04*), no longer built from
// the Spellcraft working folder. These values were taken over once from the
// original engines; the combat tests compare the game against this file only.
// Re-recording (SPELLCRAFT_REF_RECORD=1) is for deliberate rule adoptions by the author.
const fs=require('node:fs'),path=require('node:path');
const FILE=path.join(__dirname,'combat-reference.json');
const RECORD=process.env.SPELLCRAFT_REF_RECORD==='1';
const data=fs.existsSync(FILE)?JSON.parse(fs.readFileSync(FILE,'utf8')):{};
const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
if(RECORD)process.on('exit',()=>{const prev=fs.existsSync(FILE)?JSON.parse(fs.readFileSync(FILE,'utf8')):{};for(const [k,v] of Object.entries(data)){prev[k]??={values:{},calls:{}};Object.assign(prev[k].values,v.values);Object.assign(prev[k].calls,v.calls)}const sorted=Object.fromEntries(Object.keys(prev).sort().map(k=>[k,{values:Object.fromEntries(Object.entries(prev[k].values).sort()),calls:Object.fromEntries(Object.entries(prev[k].calls).sort())}]));fs.writeFileSync(FILE,JSON.stringify(sorted,null,1)+'\n')});
function ref(name){
 const rec=data[name]??={values:{},calls:{}};
 if(RECORD){const real=name.startsWith('port:')?require(path.join(__dirname,name.slice(5))):require(path.join(__dirname,'..','valcrest_spellcraft_work',name));
  return new Proxy({},{get(_,p){if(typeof p!=='string')return undefined;const v=real[p];
   if(typeof v==='function'){rec.values[p+'#source']=v.toString();const w=(...a)=>{const k=p+JSON.stringify(a);try{const r=v(...a);rec.calls[k]={r:clone(r)};return clone(r)}catch(e){rec.calls[k]={err:e.message};throw e}};w.toString=()=>v.toString();return w}
   rec.values[p]=clone(v);return clone(v)}})}
 return new Proxy({},{get(_,p){if(typeof p!=='string')return undefined;
  if(Object.hasOwn(rec.values,p+'#source')){const w=(...a)=>{const x=rec.calls[p+JSON.stringify(a)];if(!x)throw Error('REFERENCE_MISSING '+name+'.'+p+JSON.stringify(a));if(x.err)throw Error(x.err);return clone(x.r)};w.toString=()=>rec.values[p+'#source'];return w}
  return Object.hasOwn(rec.values,p)?clone(rec.values[p]):undefined}})}
module.exports={ref};
