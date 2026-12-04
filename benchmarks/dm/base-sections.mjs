// PER V1.4C2: actual final prompt section audit and conservative exact substitutions.
// No host edits or provider calls. Compaction is a candidate, not a semantic proof.
import fs from 'node:fs/promises';
import {getEncoding} from 'js-tiktoken';
const encs=['cl100k_base','o200k_base'].map(n=>[n,getEncoding(n)]);
const files=(await fs.readdir('.')).filter(x=>/^dm-runtime-capture-.*\.json$/.test(x)).sort();
let capture;for(const f of files){const c=JSON.parse(await fs.readFile(f,'utf8'));if(c.rows.length===25&&c.rows.every(r=>r.profile))capture=c}
if(!capture)throw Error('Missing profiled capture');
const headings=['HERKUNFT DES HELDEN','WÄHRUNG','REGELN FÜR DICH','HELD','ORT UND ZEIT','MISSIONEN','FIGUREN','BISHERIGE EREIGNISSE','LETZTE SZENEN (die letzte DM-Szene vollständig)','AKTUELL','ANTWORTFORMAT (JSON)'];
const rules=[
 ['relationships','- Beziehungen wachsen langsam (Fremd, Bekannt, Freund, Vertraut, Romanze, Bund); Ruf hat Folgen (Zugang oder Ablehnung).','- Beziehungen langsam: Fremd → Bekannt → Freund → Vertraut → Romanze → Bund; Ruf steuert Zugang/Ablehnung.'],
 ['lore','- Neues Weltwissen als "lore". Figuren nutzen Namen und richtige Pronomen des Helden.','- Neues Weltwissen: "lore". Heldenname und korrekte Pronomen.'],
 ['combat','- Kampf nur, wenn die Geschichte ihn verlangt; Stufe nahe Heldenstufe, Elite selten, Boss nur als Höhepunkt. Bei Kampfstart endet die Erzählung, "options" leer.','- Kampf nur narrativ begründet; Stufe nahe Held, Elite selten, Boss als Höhepunkt. Kampfstart: Erzählung endet, "options":[].'],
 ['magic','- Nur Zauber aus dem Zauberbuch und mit genug Mana gelingen; vom Spiel bestätigte sind bezahlt. Zauberbau nur in Werkstätten mit Materialien.','- Zauber nur gelernt (Zauberbuch) + genug Mana; vom Spiel bestätigte bereits bezahlt. Zauberbau: Werkstatt + Materialien.'],
 ['reward','- Belohnungen sparsam und passend. Relikte und Seelenechos vergibst du nie.','- Belohnungen sparsam/passend; nie Relikte oder Seelenechos vergeben.'],
 ['json','- Antworte NUR mit einem JSON-Objekt ohne Text davor oder danach. Das Feld "narration" kommt zuerst.','- Nur JSON-Objekt, kein Begleittext; "narration" zuerst.'],
 ['crime','verbrechen: {"schwere":1-5,"gesehen":true|false} (1 Taschendiebstahl, 3 Einbruch/Schlägerei, 5 Mord).','verbrechen: {"schwere":1-5,"gesehen":true|false} (1 Taschendiebstahl; 3 Einbruch/Schlägerei; 5 Mord).']
];
const rows=[];
for(const r of capture.rows){
 const p=r.profile;const final=p.slim+p.post.map(x=>x[1]).join('');
 if(final!==r.prompt)throw Error('Reconstruction failed');
 const lines=p.slim.split('\n'),starts=[{name:'WORLD_INTRO',i:0}];
 for(const h of headings){const matches=lines.map((l,i)=>({l,i})).filter(x=>x.l===h||(h==='ANTWORTFORMAT (JSON)'&&x.l.startsWith(h+' – ')));if(matches.length!==1)throw Error(r.id+' heading '+h+' count '+matches.length);starts.push({name:h,i:matches[0].i})}
 starts.sort((a,b)=>a.i-b.i);const sections=starts.map((h,i)=>({name:h.name,text:lines.slice(h.i,starts[i+1]?.i??lines.length).join('\n')}));
 if(sections.map(x=>x.text).join('\n')!==p.slim)throw Error('Section roundtrip');
 const measured=sections.map(({name,text})=>({name,chars:text.length,...Object.fromEntries(encs.map(([n,e])=>[n,e.encode(text).length]))}));
 let short=p.slim;const changes=[];
 for(const [id,before,after] of rules){const n=short.split(before).length-1;if(n>1)throw Error('Ambiguous rule '+id);if(n){short=short.replace(before,after);changes.push(id)}}
 const candidate=short+p.post.map(x=>x[1]).join('');
 rows.push({id:r.id,sections:measured,changes,originalChars:final.length,candidateChars:candidate.length,...Object.fromEntries(encs.flatMap(([n,e])=>[[n+'_original',e.encode(final).length],[n+'_candidate',e.encode(candidate).length]])),candidate});
}
const avg=(xs,k)=>Math.round(xs.reduce((a,x)=>a+x[k],0)/xs.length);
const summary=rows[0].sections.map(({name})=>{const x=rows.map(r=>r.sections.find(s=>s.name===name));return{name,meanChars:avg(x,'chars'),meanCl100k:avg(x,'cl100k_base'),meanO200k:avg(x,'o200k_base')}});
const totals=encs.map(([n])=>{const original=rows.reduce((s,r)=>s+r[n+'_original'],0),candidate=rows.reduce((s,r)=>s+r[n+'_candidate'],0);return{encoding:n,original,candidate,savingsPct:100*(original-candidate)/original}});
await fs.writeFile('dm-base-sections-report.json',JSON.stringify({hostSha:capture.hostSha,method:'exact split and reconstruction of final slim portion; sections include embedded modules and are not isolated rule domains; manual short rule candidates, no semantic equivalence or model test',summary,totals,rules,rows},null,2));
console.table(summary);console.table(totals);console.log(JSON.stringify({cases:rows.length,ruleMatches:Object.fromEntries(rules.map(([id])=>[id,rows.filter(r=>r.changes.includes(id)).length]))}));
