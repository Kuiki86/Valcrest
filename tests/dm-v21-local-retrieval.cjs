// Research-only local retrieval. No API calls, no save mutation.
// Explicit token overlap, deterministic ordering, bounded records.
'use strict';
const STOP=new Set('der die das den dem des ein eine einer eines einem einen und oder aber ich du er sie es wir ihr mir mich sich ist sind war waren hat haben hatte mit von zu zur zum im in am an auf aus bei für nach vor über unter wie was wer wo wann warum bitte frage frage ich möchte will kann soll noch schon nicht auch dann dort hier mein meine meiner'.split(' '));
// Explicit, conservative German inflection groups; no fuzzy name matching.
const FORMS=new Map([['boten','bote'],['botinnen','botin'],['schulden','schuld'],['versprechen','versprechen'],['kisten','kiste'],['händlern','händler'],['händlers','händler'],['werkstätten','werkstatt'],['zister­nen','zisterne'],['zisternen','zisterne']]);
function terms(text){
 return new Set((String(text||'').normalize('NFC').toLocaleLowerCase('de-DE').match(/[\p{L}\p{N}]+/gu)||[]).filter(w=>w.length>=3&&!STOP.has(w)).map(w=>FORMS.get(w)||w));
}
function selectOlder(records,query,{maxRecords=4,maxBytes=640,context=[]}={}){
 if(!Array.isArray(records)||!Number.isInteger(maxRecords)||maxRecords<1||maxRecords>4||!Number.isInteger(maxBytes)||maxBytes<1||maxBytes>640)return [];
 const q=terms(query),ctx=terms(Array.isArray(context)?context.filter(x=>typeof x==='string').join(' '):''),seen=new Set(),ranked=[];
 if(!q.size&&!ctx.size)return [];
 for(let i=0;i<records.length;i++){
  const r=records[i];
  if(!r||typeof r.id!=='string'||!/^mem[0-9]{1,3}$/.test(r.id)||typeof r.text!=='string'||seen.has(r.id))return [];
  seen.add(r.id);
  const words=[...terms(r.text)],direct=words.filter(w=>q.has(w)).length,contextHits=words.filter(w=>ctx.has(w)&&!q.has(w)).length;
  const hits=direct*4+contextHits;
  if(hits)ranked.push({i,hits,id:r.id,text:r.text});
 }
 ranked.sort((a,b)=>b.hits-a.hits||b.i-a.i);
 const picked=[];
 for(const r of ranked){
  if(picked.length>=maxRecords)break;
  const trial=[...picked,r].sort((a,b)=>a.i-b.i).map(({id,text})=>({id,text}));
  if(new TextEncoder().encode(JSON.stringify(trial)).length<=maxBytes)picked.push(r);
 }
 return picked.sort((a,b)=>a.i-b.i).map(({id,text})=>({id,text}));
}
module.exports={selectOlder,terms};
