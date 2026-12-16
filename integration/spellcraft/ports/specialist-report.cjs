'use strict';
const rows=require('./catalog').spellSnapshot().entries.filter(e=>e.specialist);
const audit=require('../valcrest_spellcraft_work/EXECUTION_AUDIT_1.7.15.json').entries;
console.log('# Welle 13b · Spezialprofile\n');
console.log('Die Ränge stammen aus beobachteten Originalaufrufen. „Kampf“ umfasst zusätzlich den isolierten Prüfplan und Widerruf. „Vorschau“ sperrt den persönlichen Einsatz. Alle Profile bleiben offline.\n');
console.log('| ID | Name | Modul und Operation | Einstieg | Ziel | Zulässige Eingaben | Geprüfte Ränge | Stand |');
console.log('|---|---|---|---|---|---|---|---|');
for(const e of rows){
 const s=e.specialist;
 console.log('| '+[e.id,e.name,s.engine+'.'+s.operation,s.trigger,s.target,s.fields.join(', ')||'–',
 audit.find(a=>a.id===e.id).observedRanks.join(', '),s.previewOnly?'Vorschau':'Kampf'].join(' | ')+' |');
}
