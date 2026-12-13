const reg=require('./registry.json'),plan=require('./knight_hunter_fusion_plan.json'),sc=require('./spellcraft'),A=require('node:assert/strict');
require('./fusion_plan').audit(plan);
const key=ids=>ids?.length===2&&new Set(ids).size===2?sc.pairKey(...ids):null;
const names=new Map(reg.cores.map(x=>[x.id,x.name]));
const rows=[...reg.pendingProfiles.map(p=>[p.audit_id,p.name,p.suggested_kind,p.suggested_cores,[]]),...plan.map(p=>[p.conceptId,p.name,p.route,p.recipe,p.references])];
A.equal(new Set(rows.map(r=>r[0])).size,96);
const result=rows.map(([id,name,route,ids,refs])=>{
 const k=key(ids),existing=reg.pairs.find(p=>p.id===k),same=rows.filter(r=>r[0]!==id&&k&&key(r[3])===k).map(r=>r[0]);
 return [id,name,route,ids?.join(' + ')||'—',refs.concat(existing?[existing.id]:[],same).join(', ')||'—',existing||same.length?'Doppelbelegung prüfen':refs.length?'Verweise prüfen':!k||ids.some(i=>!names.has(i))?'Kernzuordnung prüfen':'Rezeptentwurf prüfen'];
});
if(process.argv.includes('--write'))require('fs').writeFileSync('FUSIONSABGLEICH_1.7.12.md','# Entwürfe · keine Aktivierung\n\nGleichheit nach sortierten ID-Paaren. Thematische Ähnlichkeit bleibt redaktionell zu prüfen.\n\n| ID | Name | Typ | Vorschlag | Verweise oder gleiche Paare | Offen |\n|---|---|---|---|---|---|\n'+result.map(row=>'| '+row.join(' | ')+' |').join('\n')+'\n');
console.log('PASS 76 + 20 proposals',result.filter(r=>r[5]==='Doppelbelegung prüfen').length,'overlapping entries');
