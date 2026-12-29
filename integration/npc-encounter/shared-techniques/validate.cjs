'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const cat=require('./techniques.json');
const norm=s=>s.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
const allowed=new Set(['martial-technique','equipment','spellcraft','contextual-feature','ordinary-action']);
let checks=0;function ok(x,msg){assert.ok(x,msg);checks++;}
function validate(d){
 ok(d.schemaVersion===1,'schema');ok(Array.isArray(d.rows),'rows');
 const ids=new Set(),families=new Set();
 for(const r of d.rows){
  ok(/^NPC-0(0[1-9]|1[0-8])$/.test(r.family),'family');
  ok(r.id===r.family+':'+r.key&&/^[a-z0-9_]+$/.test(r.key),'stable family alias');
  ok(!ids.has(r.id),'duplicate alias');ids.add(r.id);families.add(r.family);
  ok(r.group===(Number(r.family.slice(-3))<=12?'A':'B'),'group');ok(allowed.has(r.kind),'kind');
  ok(typeof r.source==='string'&&r.source.startsWith(r.group==='A'?'#452':'#453'),'source');
  ok(r.runtime==='blocked-until-shared-handler-and-approved-hero-rule','no implicit runtime');
  ok(r.learning.status===(r.kind==='ordinary-action'?'existing-action-no-unlock':'pending-hero-rule-review'),'no implicit unlock');
  ok(typeof r.learning.route==='string'&&r.learning.route.length>0,'learning route');
  if(r.group==='B')ok(typeof r.npcRule?.effect==='string'&&(typeof r.npcRule.cd==='number'||typeof r.npcRule.cd==='string'),'source rule retained');
  if(r.learning.candidate){const c=r.learning.candidate;ok(['anchor','id','path','difference'].every(k=>typeof c[k]==='string'&&c[k]),'candidate explicit divergence');}
 }
 ok(families.size===18,'18 families');return ids;
}
const ids=validate(cat);
if(process.argv.length===4){
 for(const [g,file] of [['A',process.argv[2]],['B',process.argv[3]]]){
  const source=JSON.parse(fs.readFileSync(file,'utf8'));
  for(const f of source.families){
   const keys=g==='A'?[...new Set(f.variants.flatMap(v=>v.priority))]:f.abilities.map(a=>norm(a.name));
   for(const k of keys)ok(ids.has(f.id+':'+k),'missing profile alias '+f.id+':'+k);
   if(g==='B')for(const a of f.abilities){const r=cat.rows.find(x=>x.id===f.id+':'+norm(a.name));ok(r.npcRule.effect===a.effect&&r.npcRule.cd===a.cd,'source effect/cd differs');}
  }
 }
}
for(const mutate of [d=>d.rows.push(d.rows[0]),d=>d.rows[0].learning.status='unlocked',d=>d.rows[0].runtime='ready',d=>d.rows[0].id='finte',d=>d.rows.find(r=>r.learning.candidate).learning.candidate.difference='']){
 const x=structuredClone(cat);mutate(x);assert.throws(()=>validate(x));checks++;
}
ok(cat.rows.filter(r=>r.key==='finte').length===3,'family aliases not collapsed');
console.log(JSON.stringify({checks,rows:cat.rows.length,candidates:cat.rows.filter(r=>r.learning.candidate).length,scope:'catalog validation against source profile snapshots if supplied; no combat or grants activated'},null,2));
