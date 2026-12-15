'use strict';
const fs=require('node:fs'),A=require('node:assert/strict'),sc=require('./spellcraft');
const reg=require('./registry.json'),plan=require('./knight_hunter_fusion_plan.json');
require('./fusion_plan').audit(plan);
const file='ALTPROFILE_ZUORDNUNG_1.6.1.json';
const old=JSON.parse(fs.readFileSync(fs.existsSync(file)?file:'../'+file)).profiles;
const decided=new Set([29,36,43,47,51,66,71].map(n=>'ALT-'+String(n).padStart(3,'0')));
const rows=old.filter(v=>v.audit_id!=='ALT-001').map(v=>({id:v.audit_id,name:v.name,cores:v.suggested_cores,note:v.note}));
const classes=plan.map(v=>({id:v.conceptId,name:v.name,cores:v.recipe,note:v.mechanic,refs:v.references}));
const active=new Map(reg.pairs.filter(v=>v.group==='wave15').map(p=>[p.origin,p]));
const refs={'KPJ-03':'ALT-062','KPJ-07':'ALT-061'};
const groups=[
 [[2,3,4,5,6,39,56],'Objektbindung, Auslösung und Berechtigungen prüfen'],
 [[15,16,17,18,19,30],'Konstruktbefehle und Konzentration abgrenzen'],
 [[20,21,22,23,24,57],'Astrale Sicht, Anker und erlaubte Übergänge festlegen'],
 [[25,26,27,28,58,59,60,63],'Attributgrenzen, Lebenspunkte und Schadensweitergabe prüfen'],
 [[31,32,33,35,38,40,48,50],'Materialwirkung, Schutz und Abbaugrenzen prüfen'],
 [[34],'Korrosionsstatus vorhanden, eigenständiges Kernrezept offen'],
 [[37,49],'Flächenvariante mit gemeinsamem Budget prüfen'],
 [[52,53,54,55],'Befehlsweg, Widerstand und Zugfenster prüfen'],
 [[64,65,67,68,69,70,72,73,74,75,76,77],'Zulässige Informationen, Reichweite und Sichtfilter festlegen']
];
const list=[...rows,...classes];
A.equal(rows.filter(p=>!decided.has(p.id)).length,69);A.equal(classes.length,20);
A.equal(new Set(list.map(p=>p.id)).size,96);
const output=['# Fusionsprüfung 1.7.15','','Sieben vorentschiedene Wirkungen, 69 weitere Altentwürfe und 20 Klassenideen. Die drei neu beschlossenen Nekromantieprofile stehen separat im Ausführungsregister. Die Hinweise rechts stammen aus dem ursprünglichen Entwurf. Der Status links ist aktuell.','',
 '| ID | Wirkung | Zuordnung und Entscheidung | Kerne oder Verweise | Entwurfsnotiz |','|---|---|---|---|---|'];
const overlap=new Map();
for(const p of list){
 const a=active.get(p.id);
 let result;
 if(a){
  A.equal(sc.pairKey(...a.cores),sc.pairKey(...p.cores));
  result='Lokal aktiv · '+a.id;
 }else if(refs[p.id]){
  A.ok(active.has(refs[p.id]));result='Zusammengeführt mit '+refs[p.id];
 }else if(p.id.startsWith('ALT-')){
  const group=groups.find(g=>g[0].includes(+p.id.slice(4)));A.ok(group,p.id);
  result='Offen · '+group[1];
 }else {
  const route=plan.find(v=>v.conceptId===p.id).route;
  result={reuse:'Bestand nutzen',pending:'An Altprofil anbinden',variant:'Variante prüfen',fusion:'Offen · eigenes Wirkprofil erforderlich'}[route];
 }
 if(p.cores){
  const key=sc.pairKey(...p.cores);const same=overlap.get(key)??[];same.push(p.id);overlap.set(key,same);
  A.ok(p.cores.every(k=>reg.cores.some(v=>v.id===k)));
 }
 output.push('| '+[p.id,p.name,result,(p.cores??p.refs??[]).join(' + '),p.note].map(v=>v.replaceAll('|','/')).join(' | ')+' |');
}
A.equal(active.size,27);
A.equal(list.filter(v=>active.has(v.id)&&!decided.has(v.id)).length,17);
A.equal(reg.pendingProfiles.length,54);
output.push('','## Gleiche Paare mit getrenntem Fortschritt','');
for(const [key,ids] of overlap){
 const all=reg.pairs.filter(p=>sc.pairKey(...p.cores)===key);
 if(ids.length>1||all.length>1){
  A.equal(all.length,2);output.push('- '+all.map(p=>p.name+' ('+p.id+')').join(' und '));
 }
}
if(process.argv.includes('--write'))fs.writeFileSync('FUSIONSABGLEICH_1.7.15.md',output.join('\n')+'\n');
console.log('PASS 7 decisions + 69 legacy + 20 class designs; 17 further active, 2 shared references');
