// Research only: refer to already transmitted consequence text without deleting memory occurrences.
'use strict';
function referenceConsequences(prompt,due){
 const fallback={prompt,references:0};
 if(!Array.isArray(due)||!due.length)return fallback;
 const lines=prompt.split('\n'),h=lines.indexOf('BISHERIGE EREIGNISSE');
 if(h<0||lines.lastIndexOf('BISHERIGE EREIGNISSE')!==h)return fallback;
 const dueLines=lines.slice(0,h).filter(l=>l.startsWith('FÄLLIGE FOLGEN (lass sie jetzt eintreten): '));
 if(dueLines.length!==1)return fallback;
 const valid=due.every(x=>x&&/^c[1-9][0-9]*$/.test(x.id)&&typeof x.t==='string'&&!/[\n\r]/.test(x.t)&&!x.t.includes('; '));
 if(!valid||new Set(due.map(x=>x.id)).size!==due.length)return fallback;
 if(dueLines[0]!=='FÄLLIGE FOLGEN (lass sie jetzt eintreten): '+due.map(x=>'['+x.id+'] '+x.t).join('; '))return fallback;
 let end=h+1;while(lines[end]?.startsWith('- '))end++;
 if(end===h+1||lines[end]!=='')return fallback;
 const refs=new Map();
 for(const x of due){
  if(refs.has(x.t))refs.set(x.t,null);
  else refs.set(x.t,x.id);
 }
 let references=0;
 for(let i=h+1;i<end;i++){
  const t=lines[i].slice(2),id=refs.get(t);
  if(!id||t.length<80)continue;
  lines[i]='- Erinnerung: Text wie Folge ['+id+'] (eigener chronologischer Eintrag).';references++;
 }
 if(!references)return fallback;
 return {prompt:lines.join('\n'),references};
}
module.exports={referenceConsequences};
