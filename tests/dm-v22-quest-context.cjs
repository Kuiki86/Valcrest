'use strict';
// Research only. Select quest detail by exact identifier and distinctive words.
// All quest IDs and titles remain visible; no save mutations.
const STOP=new Set(['der','die','das','den','dem','des','ein','eine','und','oder','mit','auf','für','ich','denn','nach','prüfe','offenen','aufträge','suche','wird','werden']);
const terms=s=>new Set((String(s||'').toLowerCase().normalize('NFC').match(/[\p{L}\p{N}]+/gu)||[]).filter(w=>w.length>=3&&!STOP.has(w)));
function projectQuests(prompt,quests,query,{maxDetails=6}={}){
 const fallback={prompt,applied:false,compactCount:0};
 if(typeof prompt!=='string'||!Array.isArray(quests)||quests.length<=maxDetails||!Number.isInteger(maxDetails)||maxDetails<1)return fallback;
 const start='\n\nMISSIONEN\n';
 if(prompt.split(start).length!==2)return fallback;
 if(quests.some(q=>!q||typeof q.id!=='string'||!q.id||typeof q.title!=='string'||!q.title||typeof q.goal!=='string'||(q.notes!==undefined&&(!Array.isArray(q.notes)||q.notes.some(n=>typeof n!=='string')))))return fallback;
 if(new Set(quests.map(q=>q.id)).size!==quests.length)return fallback;
 const lines=quests.map(q=>'- ['+q.id+'] '+q.title+': '+q.goal+(q.notes?.length?' ('+q.notes.at(-1)+')':''));
 if(lines.some(l=>l.includes('\n'))||quests.some(q=>!q.id||!q.title||typeof q.goal!=='string'))return fallback;
 const source=start+lines.join('\n');
 if(prompt.split(source).length!==2)return fallback;
 const words=terms(query),queryWords=String(query||'').toLowerCase().match(/[\p{L}\p{N}_-]+/gu)||[];
 const ranked=quests.map((q,i)=>({i,score:[...terms(q.title+' '+q.goal)].filter(w=>words.has(w)).length,explicit:queryWords.includes(String(q.id).toLowerCase())}));
 ranked.sort((a,b)=>Number(b.explicit)-Number(a.explicit)||b.score-a.score||b.i-a.i);
 const keep=new Set(ranked.filter(r=>r.explicit||r.score>0).map(r=>r.i));
 for(const r of ranked){if(keep.size>=maxDetails)break;keep.add(r.i)}
 // Preserve all matched quests, even above the soft detail budget.
 const reduced=lines.map((l,i)=>keep.has(i)?l:'- ['+quests[i].id+'] '+quests[i].title+' [Kurz]');
 if(keep.size===quests.length)return fallback;
 const replacement=start+reduced.join('\n')+'\n[Kurz]: Details lokal; nicht konkret fortführen oder Ziele/Belohnungen erfinden.';
 if(replacement.length>=source.length)return fallback;
 return {prompt:prompt.replace(source,()=>replacement),applied:true,compactCount:quests.length-keep.size};
}
module.exports={projectQuests};
