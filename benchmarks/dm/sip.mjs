// SIP V1.4B: compare wire formats incl. dictionary, exact roundtrip and tokenization.
import fs from 'node:fs/promises';
import {getEncoding} from 'js-tiktoken';
const encodings=['cl100k_base','o200k_base'].map(n=>[n,getEncoding(n)]);
const catalog=[
 ['ite001','Kleiner Heiltrank','Heilt 20 Lebenspunkte'],
 ['ite002','Eisernes Kurzschwert','Waffe, physischer Schaden'],
 ['ite003','Verzauberter silberner Siegelring','Beweisstück, nicht verkäuflich'],
 ['eff001','Schwere Vergiftung','Verursacht Schaden pro Runde'],
 ['spe001','Arkaner Enthüllungszauber','Enthüllt Illusionen bis Rang 2'],
 ['npc001','Meister Brann','Schmied, Gossenviertel'],
 ['npc002','Irene von Valcrest','Adlige, Kronhügel'],
 ['qst001','Das Geheimnis der kupfernen Schatulle','Schlüssel fehlt'],
 ['loc001','Gossenviertel unter der Kupferbrücke','Stadtbezirk'],
 ['con001','Branns unerfülltes Gefallenversprechen','Gefallen steht aus']
];
const rows=[];
for(const refs of [1,2,4,8,16,32])for(const count of [2,5,10]){
 const entries=catalog.slice(0,count);
 const state=Array.from({length:refs*count},(_,i)=>({id:entries[i%count][0],value:i%7+1,role:['prüfen','verwenden','erwähnen'][i%3]}));
 const map=new Map(entries.map(([id,n,d])=>[id,{n,d}]));
 const variants={
 names:{dictionary:[],records:state.map(x=>[map.get(x.id).n,map.get(x.id).d,x.role,x.value])},
 ids:{dictionary:entries,records:state.map(x=>[x.id,x.role,x.value])},
 compact:{dictionary:entries.map(([id,n,d])=>[id.slice(0,3)+Number(id.slice(3)),n,d]),records:state.map(x=>[x.id.slice(0,3)+Number(x.id.slice(3)),x.role,x.value])},
 local:{dictionary:entries.map(([id,n,d],i)=>[i+1,id,n,d]),records:state.map(x=>[entries.findIndex(e=>e[0]===x.id)+1,x.role,x.value])}
 };
 for(const [format,v] of Object.entries(variants)){
  const wire=JSON.stringify(v);
  const decoded=v.records.map(r=>format==='names'?{id:entries.find(e=>e[1]===r[0]&&e[2]===r[1])?.[0],role:r[2],value:r[3]}:{id:format==='ids'?v.dictionary.find(e=>e[0]===r[0])?.[0]:format==='compact'?entries.find(e=>e[0].slice(0,3)+Number(e[0].slice(3))===r[0])?.[0]:v.dictionary.find(e=>e[0]===r[0])?.[1],role:r[1],value:r[2]});
  if(JSON.stringify(decoded)!==JSON.stringify(state.map(x=>({id:x.id,role:x.role,value:x.value}))))throw Error('roundtrip failed');
  rows.push({refs,count,format,chars:wire.length,dictChars:JSON.stringify(v.dictionary).length,...Object.fromEntries(encodings.map(([n,e])=>[n,e.encode(wire).length])),roundtrip:true});
 }
}
await fs.writeFile('dm-sip-report.json',JSON.stringify({method:'synthetic structured state; identical names/descriptions in dictionary; two OpenAI-family offline tokenizers, not provider usage; no model comprehension test',rows},null,2));
console.table(rows.filter(x=>x.count===10));
