// Research-only: exact duplicate memory entries, no semantic summarization.
'use strict';
function dedupeMemory(prompt){
 const fallback={prompt,removed:0,applied:false};
 const lines=prompt.split('\n'),start=lines.indexOf('BISHERIGE EREIGNISSE');
 if(start<0||lines.lastIndexOf('BISHERIGE EREIGNISSE')!==start)return fallback;
 let end=start+1;
 while(end<lines.length&&lines[end].startsWith('- '))end++;
 if(end===start+1||lines[end]!=='')return fallback;
 const source=lines.slice(start+1,end);
 // Keep the most recent occurrence. No trimming, fuzzy matching or date removal.
 const seen=new Set(),kept=[];
 for(let i=source.length-1;i>=0;i--){
  if(seen.has(source[i]))continue;
  seen.add(source[i]);kept.unshift(source[i]);
 }
 const removed=source.length-kept.length;
 if(!removed)return fallback;
 return {prompt:[...lines.slice(0,start+1),...kept,...lines.slice(end)].join('\n'),removed,applied:true};
}
// Encode adjacent repeated entries as JSON pairs [count, text], retaining order.
function encodeRuns(entries){
 const runs=[];
 for(const text of entries){
  if(typeof text!=='string')throw new TypeError('Expected memory string');
  const last=runs[runs.length-1];
  if(last&&last[1]===text)last[0]++;
  else runs.push([1,text]);
 }
 return runs;
}
function decodeRuns(runs){
 return runs.flatMap(([n,text])=>{
  if(!Number.isSafeInteger(n)||n<1||n>10||typeof text!=='string')throw new TypeError('Invalid memory run');
  return Array(n).fill(text);
 });
}
function packMemory(prompt){
 const fallback={prompt,removed:0,applied:false};
 const lines=prompt.split('\n'),start=lines.indexOf('BISHERIGE EREIGNISSE');
 if(start<0||lines.lastIndexOf('BISHERIGE EREIGNISSE')!==start)return fallback;
 let end=start+1;
 while(end<lines.length&&lines[end].startsWith('- '))end++;
 if(end===start+1||end-start>11||lines[end]!=='')return fallback;
 const entries=lines.slice(start+1,end).map(l=>l.slice(2)),runs=encodeRuns(entries);
 const removed=entries.length-runs.length;
 if(!removed)return fallback;
 return {prompt:[...lines.slice(0,start+1),'Chronologisch: [Anzahl aufeinanderfolgender Einträge, Erinnerung]. Wiederholungen sind separate Ereignisse.',JSON.stringify(runs),...lines.slice(end)].join('\n'),removed,applied:true};
}
module.exports={dedupeMemory,packMemory,encodeRuns,decodeRuns};
