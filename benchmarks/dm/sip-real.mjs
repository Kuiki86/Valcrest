// SIP V1.4B2: actual host prompt lexical substitution, dictionary overhead and token-aware selection.
// Research only: no prompt is sent, and no host code is modified.
import fs from 'node:fs/promises';
import {getEncoding} from 'js-tiktoken';
const encs=['cl100k_base','o200k_base'].map(n=>[n,getEncoding(n)]);
const files=(await fs.readdir('.')).filter(x=>/^dm-runtime-capture-.*\.json$/.test(x)).sort();
const capture=JSON.parse(await fs.readFile(files.at(-1),'utf8'));
if(capture.rows.length!==25)throw Error('Missing capture cases');
const terms=[
 ['loc001','Gossenviertel'],['loc002','Kronhügel'],['loc003','Arkanum'],['loc004','Steinbezirk'],['loc005','Gildenring'],['loc006','Kirchenbezirk'],['loc007','Messingstadt'],
 ['npc001','Meister Brann'],['npc002','Silas Krummfinger'],['npc003','Mutter Korallin'],['npc004','Ser Aldric'],['npc005','Dame Ysolde'],['npc006','Brakk Eisenhauer'],['npc007','Kira Falkenaug'],['npc008','Hauptmann Theron Ash'],['npc009','Mira Funkenhand'],
 ['fac001','Schattenhand'],['fac002','Stille Klinge'],['fac003','Silberne Lanze'],
 ['ite001','Audikinese-Stein'],['spe001','Enthüllungszauber'],['spe002','Kraftwirken'],['spe003','Chronomantie']
];
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const pattern=xs=>new RegExp('(?<![\\p{L}\\p{N}_])(?:'+xs.sort((a,b)=>b.length-a.length).map(esc).join('|')+')(?![\\p{L}\\p{N}_])','gu');
const rows=[];
for(const {id,prompt} of capture.rows){
 if(typeof prompt!=='string')throw Error('Missing prompt');
 const present=terms.map(([key,name])=>({key,name,count:[...prompt.matchAll(pattern([name]))].length})).filter(t=>t.count>0);
 for(const [encoding,enc] of encs){
 const base=enc.encode(prompt).length;
 function encode(selected,local){
  if(!selected.length)return{wire:prompt,valid:true};
  const dict=selected.map((t,i)=>({name:t.name,key:t.key,alias:local?'@'+(i+1)+'@':'@'+t.key+'@'}));
  const names=new Map(dict.map(t=>[t.name,t.alias]));
  const aliases=new Map(dict.map(t=>[t.alias,t.name]));
  if(dict.some(t=>prompt.includes(t.alias)))throw Error('Alias collision');
  const body=prompt.replace(pattern([...names.keys()]),m=>names.get(m));
  const restored=body.replace(new RegExp(dict.map(t=>esc(t.alias)).join('|'),'g'),m=>aliases.get(m));
  if(restored!==prompt)throw Error('Roundtrip mismatch');
  const header='REFERENZEN (Aliase stehen für Namen; in Erzähltext Namen verwenden):\n'+dict.map(t=>t.alias+'='+t.name+(local?' ['+t.key+']':'')).join('\n')+'\n\n';
  return{wire:header+body,valid:true};
 }
 for(const format of ['fixed-all','fixed-repeat','local-repeat','adaptive']){
  let selected=format==='fixed-all'?present:present.filter(t=>t.count>=2);
  if(format==='adaptive'){
   selected=[];let best=base;
   for(const t of present.slice().sort((a,b)=>b.count*b.name.length-a.count*a.name.length)){
    const candidate=[...selected,t],size=enc.encode(encode(candidate,false).wire).length;
    if(size<best){selected=candidate;best=size}
   }
  }
  const {wire}=encode(selected,format==='local-repeat');
  rows.push({id,encoding,format,base,tokens:enc.encode(wire).length,chars:wire.length,aliases:selected.length,references:selected.reduce((a,t)=>a+t.count,0),roundtrip:true});
 }
 }
}
const summary=[];
for(const [encoding] of encs)for(const format of ['fixed-all','fixed-repeat','local-repeat','adaptive']){
 const r=rows.filter(x=>x.encoding===encoding&&x.format===format);
 const base=r.reduce((a,x)=>a+x.base,0),tokens=r.reduce((a,x)=>a+x.tokens,0);
 summary.push({encoding,format,base,tokens,savingsPct:100*(base-tokens)/base,improved:r.filter(x=>x.tokens<x.base).length,worse:r.filter(x=>x.tokens>x.base).length});
}
await fs.writeFile('dm-sip-real-report.json',JSON.stringify({hostSha:capture.hostSha,method:'actual captured prompts; manually selected illustrative entity names only, exact lexical roundtrip; includes register and marker overhead; offline tokenizers; no semantic model test or full catalog migration',summary,rows},null,2));
console.table(summary);
