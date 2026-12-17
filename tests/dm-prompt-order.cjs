'use strict';
// Neue Prompt-Reihenfolge: keine Zeile geht verloren, der gleichbleibende Anfang wird lang, unsichere Prompts bleiben unverändert.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {compose,schema,STATE,END}=require('../data/dm-prompt-order.js');
const file=process.argv[2];
if(file){
 const fx=JSON.parse(fs.readFileSync(file,'utf8'));assert.equal(fx.length,39);
 const norm=p=>p.split('\n').map(l=>l.replace(/ Der Held hat [^.]*\./,'')).filter(Boolean).sort();
 const ohne=p=>p.replace(/\nERINNERUNG: Was der Held tut[^\n]*$/,'');for(const f of fx)f.heute=ohne(f.heute);
 for(const f of fx){
  const r=compose(f.heute);assert.equal(r.applied,true,f.id);
  const added=[STATE,END,(f.heute.match(/ (Der Held hat [^.]*\.)/)||[])[1]].filter(Boolean);
  assert.deepEqual(norm(r.prompt).filter(l=>!added.includes(l)),norm(f.heute),'Zeilen verloren: '+f.id);
  for(const l of added)assert.ok(r.prompt.includes(l));
  assert.equal(compose(r.prompt).applied,false,'nur einmal anwendbar');
  const pos=t=>r.prompt.indexOf('\n'+t);
  assert.ok(pos('REGELN FÜR DICH')<pos('ANTWORTFORMAT (JSON)')&&pos('ANTWORTFORMAT (JSON)')<pos('HERKUNFT DES HELDEN')&&pos('HELD\n')<pos('ORT UND ZEIT')&&pos('ORT UND ZEIT')<pos('AKTUELL\n'),f.id);
  // Spielertext mit eigener Überschrift: lieber unverändert lassen.
  assert.equal(compose(f.heute+'\nHELD').applied,false);
 }
 // Gleiche Herkunft, andere Uhrzeit: Der gemeinsame Anfang umfasst Regeln und Format.
 const a=compose(fx[0].heute).prompt,b=compose(fx[0].heute.replace(/\d\d:\d\d Uhr/,'23:59 Uhr')).prompt;let i=0;while(a[i]===b[i])i++;
 let o=0;const x=fx[0].heute,y=x.replace(/\d\d:\d\d Uhr/,'23:59 Uhr');while(x[o]===y[o])o++;
 assert.ok(i>2*o&&i>15000,'gemeinsamer Anfang '+o+' -> '+i);
 console.log('Reihenfolge: 39 Prompts ohne Zeilenverlust; gemeinsamer Anfang bei neuer Uhrzeit '+o+' -> '+i+' Zeichen');
}
assert.equal(compose('TEST JSON').applied,false);assert.equal(compose(null).prompt,null);
assert.deepEqual(schema.required,['absicht','narration','options']);assert.equal(Object.keys(schema.properties)[1],'narration');
assert.equal(schema.additionalProperties,true,'seltene Felder bleiben erlaubt');
const walk=s=>{if(Array.isArray(s))return s.forEach(walk);if(s&&typeof s==='object'){for(const k of['maxLength','minLength','uniqueItems'])assert.ok(!(k in s));Object.values(s).forEach(walk)}};walk(schema);
console.log('Antwortschema: Pflichtfelder, Reihenfolge und offene Zusatzfelder geprüft');
