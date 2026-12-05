'use strict';
// Research only. Compress exact adjacent repeated phrases in older log lines,
// never the latest DM scene or current action. No semantic summarization.
function packScenes(prompt){
 const fallback={prompt,applied:false,lines:0};
 if(typeof prompt!=='string')return fallback;
 const a='LETZTE SZENEN (die letzte DM-Szene vollständig)\n',b='\n\nAKTUELL\n';
 if(prompt.split(a).length!==2||prompt.split(b).length!==2)return fallback;
 const i=prompt.indexOf(a)+a.length,j=prompt.indexOf(b,i);
 if(j<i)return fallback;
 const raw=prompt.slice(i,j),lines=raw.split('\n');
 if(lines.some(l=>! /^(DM|SPIELER|WURF): /.test(l)))return fallback;
 const lastDm=lines.findLastIndex(l=>l.startsWith('DM: '));
 let changed=0;
 const next=lines.map((l,k)=>{
  if(k===lastDm||k===lines.length-1||!l.startsWith('SPIELER: '))return l;
  const m=l.match(/^(SPIELER: .*?: )(.+)$/);
  if(!m)return l;
  const text=m[2];
  for(let n=12;n<=Math.min(160,Math.floor(text.length/3));n++){
   const unit=text.slice(0,n);
   if(!/\s$/.test(unit)||text.length%n||unit.repeat(text.length/n)!==text)continue;
   const candidate=m[1]+JSON.stringify(unit)+' × '+text.length/n+' (wörtliche Wiederholung)';
   if(candidate.length<l.length){changed++;return candidate}
  }
  return l;
 });
 if(!changed)return fallback;
 return {prompt:prompt.slice(0,i)+next.join('\n')+prompt.slice(j),applied:true,lines:changed};
}
module.exports={packScenes};
