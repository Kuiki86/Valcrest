// V1.7D: exact semantic-intent replacement candidate for settled host actions.
// Research-only; preserves every other rule and all output fields.
// Does not assume the synthetic resolver is integrated.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {getEncoding} from 'js-tiktoken';
const enc=getEncoding('o200k_base');
const report=JSON.parse(await fs.readFile('dm-base-sections-report.json','utf8'));
let capture;for(const f of (await fs.readdir('.')).filter(x=>/^dm-runtime-capture-.*\.json$/.test(x)).sort()){const c=JSON.parse(await fs.readFile(f,'utf8'));if(c.hostSha===report.hostSha&&c.rows.length===25&&c.rows.every(r=>r.profile))capture=c}
assert(capture);
const rules={
 work:[['Erzähle eine kurze Alltagsszene bei dieser Arbeit: Kundschaft, Kollegen, Lehrmeister, Gerüchte, vielleicht ein Haken für ein Abenteuer. Vergib kein zusätzliches Geld (geld leer).','Kurze Arbeitsszene: Kunden, Kollegen, Lehrmeister, Gerüchte, evtl. Abenteuerhaken. Kein zusätzliches geld.']],
 gift:[['Erzähle sie in der Stimme der Figur; die Beziehung ist schon angepasst (rel für diese Figur 0 lassen).','Reaktion in NPC-Stimme; Beziehung bereits gebucht: rel=0 für Empfänger.']],
 combatEnd:[['Erzähle kurz das Danach und biete neue Optionen. Starte keinen neuen Kampf.','Kurze Kampffolgen, neue Optionen; kein neuer Kampf.']],
 travel:[['Beschreibe die Ankunft und was dort gerade los ist; vielleicht ein Auftrag, eine Begegnung oder Alltag.','Ankunft und aktuelle Lage schildern: ggf. Auftrag, Begegnung, Alltag.']]
};
const rows=[];
for(const r of capture.rows){
 const base=report.rows.find(x=>x.id===r.id);assert(base);
 let candidate=base.candidate;const replacements=[];
 // restrict substitutions to the current action region; fail closed if marker ambiguous.
 const a=candidate.indexOf('\nAKTUELL\n'),b=candidate.indexOf('\nANTWORTFORMAT (JSON)',a);
 assert(a>=0&&b>a);
 const before=candidate.slice(0,a),after=candidate.slice(b);
 let section=candidate.slice(a,b);
 for(const [old,next] of rules[r.action.kind]||[]){const count=section.split(old).length-1;assert.equal(count,1,r.id+' exact action match');section=section.replace(old,next);replacements.push({old,next})}
 candidate=before+section+after;
 rows.push({id:r.id,kind:r.action.kind,original:enc.encode(r.prompt).length,base:enc.encode(base.candidate).length,optimized:enc.encode(candidate).length,replacements,candidate});
}
const total=k=>rows.reduce((s,r)=>s+r[k],0);
const summary={cases:rows.length,matched:rows.filter(r=>r.replacements.length).length,original:total('original'),base:total('base'),optimized:total('optimized')};
await fs.writeFile('dm-settled-action-replacement.json',JSON.stringify({hostSha:capture.hostSha,summary,method:'exact localized textual replacement; NOT engine migration; no semantic proof or model calls; conservative seven-rule baseline plus four action rewrites; unchanged output format',rows},null,2));
console.log(JSON.stringify(summary));
