'use strict';
// Research only: refer to an identical canonical fact already in this prompt.
// Keep memory occurrences and canonical text; no state mutation.
function referenceCanon(prompt,canon){
 const fallback={prompt,references:0};
 if(typeof prompt!=='string'||!Array.isArray(canon)||!canon.length||canon.some(t=>typeof t!=='string'||!t||/[\r\n]/.test(t)))return fallback;
 const lines=prompt.split('\n'),m='BISHERIGE EREIGNISSE',k='KANON (feststehende Fakten – nie umdeuten oder neu erfinden):';
 const a=lines.indexOf(m),b=lines.indexOf(k);
 if(a<0||b<=a||lines.lastIndexOf(m)!==a||lines.lastIndexOf(k)!==b)return fallback;
 if(canon.some((t,i)=>lines[b+1+i]!=='- '+t)||lines[b+1+canon.length]!=='')return fallback;
 const map=new Map();
 canon.forEach((t,i)=>map.set(t,map.has(t)?null:i+1));
 let end=a+1;while(lines[end]?.startsWith('- '))end++;
 if(lines[end]!=='')return fallback;
 let references=0;
 for(let i=a+1;i<end;i++){
  const t=lines[i].slice(2),n=map.get(t);
  if(!n||t.length<100)continue;
  const replacement='- Erinnerung: wortgleich mit Kanon-Fakt Nr. '+n+' (eigener chronologischer Eintrag).';
  if(replacement.length>=lines[i].length)continue;
  lines[i]=replacement;references++;
 }
 return references?{prompt:lines.join('\n'),references}:fallback;
}
module.exports={referenceCanon};
