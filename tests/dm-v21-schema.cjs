// Research-only modular schema: preserve all field names and detailed contracts.
'use strict';
const heading='ANTWORTFORMAT (JSON): narration, options Pflicht; null/leere Felder, 0, false weglassen.';
const prefix='Weitere Felder NUR bei Bedarf: ';
function modular(prompt){
 const fallback={prompt,applied:false,fields:[]};
 const lines=prompt.split('\n'),h=lines.indexOf(heading);
 if(h<0||lines.lastIndexOf(heading)!==h)return fallback;
 const i=h+5;
 if(!/^\{("absicht":"[^"]*",)?"narration":/.test(lines[h+1]||'')||!lines[h+2]?.startsWith('"options":')||!lines[h+3]?.startsWith('"xp":')||!lines[h+4]?.startsWith('"rep":')||!lines[i]?.startsWith(prefix)||!lines[i+1]?.startsWith('"memory":')||!lines[i+2]?.startsWith('"szene":'))return fallback;
 const raw=lines[i].slice(prefix.length);
 if(!/^[a-zA-Z]+(?:, [a-zA-Z]+)*\.$/.test(raw))return fallback;
 const fields=raw.slice(0,-1).split(', ');
 if(new Set(fields).size!==fields.length)return fallback;
 // Remove duplicate empty/example option; the first example retains the check schema.
 const optionOld='"options":[{"text":"kurze Handlung in Ich-Form","check":{"skill":"Heimlichkeit","dc":15}},{"text":"...","check":null}],';
 if(lines[h+2]!==optionOld)return fallback;
 lines[h+2]='"options":[{"text":"kurze Handlung in Ich-Form","check":{"skill":"Heimlichkeit","dc":15}}],';
 // Keep the dynamic optional field allowlist, but move it outside the JSON example.
 lines.splice(i,1);
 lines.splice(i+2,0,'Optional nach Bedarf: '+fields.join(',')+'. Optionen ohne Probe: check:null oder weglassen.');
 // Preserve explicit false where it carries a meaningful state transition.
 lines[h]='ANTWORTFORMAT (JSON): narration, options Pflicht; leere/null/0/false Felder weglassen, außer explizite Zustandsänderung (z.B. Romanze endet).';
 return {prompt:lines.join('\n'),applied:true,fields};
}
function checkWorldChest(first,again){
 const assert=require('node:assert/strict');
 for(const prompt of [first,modular(first).prompt])assert.match(prompt,/"truheninhalt"/);
 for(const prompt of [again,modular(again).prompt]){
  assert.match(prompt,/gespeicherter Bestand: \["Testbrief"\]/);
  assert.doesNotMatch(prompt,/"truheninhalt"/);
 }
}
function checkWorldObjects(first,again,cupboard){
 const assert=require('node:assert/strict');
 for(const prompt of [first,modular(first).prompt]){
  assert.match(prompt,/"tuerzustand"/);
  assert.doesNotMatch(prompt,/"truheninhalt"/);
 }
 assert.match(again,/bisher: verschlossen/);
 assert.match(cupboard,/"truheninhalt"/);
 assert.doesNotMatch(cupboard,/"tuerzustand"/);
}
module.exports={modular,checkWorldChest,checkWorldObjects};
module.exports.checkRC39=function(prompt){
 const assert=require('node:assert/strict');
 const schema=JSON.parse(prompt.split('\nSchema ')[1].split('\nDaten ')[0]);
 assert.deepEqual(schema,{rc11_observation:{id:'H01',verb:'contract',target:'Gast',status:'observed',note:'Kurze Beobachtung'}});
 assert.match(prompt,/ZUGESTIMMT/);
 assert.match(prompt,/blocked/);
};
module.exports.checkH08=function(prompt){
 const assert=require('node:assert/strict');
 const schema=JSON.parse(prompt.split('\nSchema ')[1].split('\n')[0]);
 assert.deepEqual(schema,{replies:[{name:'Gast',agreed:false,note:''},{name:'Wache',agreed:false,note:''}]});
 assert.match(prompt,/Worte der Spielfigur "Halt!"/);
};
