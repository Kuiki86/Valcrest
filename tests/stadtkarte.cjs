'use strict';
// Ortsdatenbank (orte.js): vollständig, zweisprachig, ohne überlagerte Punkte und gleichlautend mit Register, Aufdeckung und DM-Kontext.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const db=require('../data/locations/orte.js'),reveal=require('../data/locations/map-reveal.js'),map=require('../data/locations/stadtkarte.js'),dm=require('../data/locations/dm-context.js');
const registry=require('../data/locations/registry.json');
const file=n=>fs.readFileSync(path.join(__dirname,'..',n),'utf8');
const ids=db.rows.map(r=>r.id);assert.equal(new Set(ids).size,ids.length,'Kennungen eindeutig');
for(const r of db.rows){
 for(const l of db.LANGS)assert(r.n[l]&&r.n[l].trim()===r.n[l],r.id+': Name fehlt in '+l);
 assert(db.DISTRICTS[r.d]&&db.KINDS[r.a]&&r.e>=1&&r.e<=6,r.id+': Bezirk, Art oder Anzeige ungültig');
 if(r.in)assert(db.get(r.in)&&db.get(r.in).x!==undefined,r.id+': Gebäude fehlt');
 else if(!['GIL-019','HAF-027'].includes(r.id))assert(r.x>=0&&r.x<=1000&&r.y>=0&&r.y<=1280,r.id+': Lage fehlt');
}
for(const o of [db.TEXT,...[db.DISTRICTS,db.KINDS].map(g=>Object.fromEntries(Object.entries(g).map(([k,v])=>[k,v.n])))])for(const [k,v] of Object.entries(o))for(const l of db.LANGS)assert(v[l],k+': Text fehlt in '+l);
// Punkte der Oberfläche liegen nie aufeinander.
const top=db.rows.filter(r=>r.x!==undefined&&!r.u&&r.e<5);
for(let i=0;i<top.length;i++)for(let j=i+1;j<top.length;j++)assert(Math.hypot(top[i].x-top[j].x,top[i].y-top[j].y)>=8,top[i].id+' liegt auf '+top[j].id);
// Ein Name, überall: Register und die beiden Laufzeitlisten folgen der Datenbank.
const reg=new Map(registry.locations.map(x=>[x.id,x]));
for(const r of db.rows){assert.equal(reg.get(r.id)?.name,r.n.de,r.id+': Register weicht ab');assert.equal(reg.get(r.id).district,r.d)}
for(const f of ['data/locations/map-reveal.js','data/locations/dm-context.js']){const s=file(f);for(const r of db.rows)assert(s.includes('"id":"'+r.id+'","n":'+JSON.stringify(r.n.de)+',"d":"'+r.d+'"'),f+': '+r.id)}
// Entscheidungen des Autors vom 23.12.2026.
const de=db.rows.map(r=>r.n.de);
for(const n of ['Diebesgilde','Flickermarkt','Hospital der Kirche','Geheimes Bordell des Adels'])assert(!de.includes(n)&&!registry.locations.some(x=>x.name===n),n);
assert(!registry.locations.some(x=>/Kaiserlich/.test(x.name)));
for(const n of ['Lumpenmarkt','Hospital der Zwölf','Der Samtene Schleier','Königliche Stallungen'])assert(de.includes(n),n);
for(const id of Object.keys(require('../data/combat-environment.js').overrides))assert(registry.locations.some(x=>x.id===id),id+': Kampfumgebung verweist auf gestrichenen Ort');
// Sprache: Einstellung, Rückfall auf Deutsch, Szenenorte in jeder Sprache.
assert.equal(db.lang(),'de');globalThis.localStorage={getItem:()=>'en'};assert.equal(db.lang(),'en');assert.equal(db.name('GOS-103'),'Rag Market');
globalThis.localStorage={getItem:()=>'fr'};assert.equal(db.lang(),'de');delete globalThis.localStorage;
for(const scene of ['Lumpenmarkt','Rag Market','Flickermarkt'])assert.equal(reveal.sync({}, {district:'gosse',scene})['GOS-103'],'visited',scene);
assert.equal(reveal.sync({}, {district:'hafen',scene:'Lumpenmarkt'})['GOS-103'],undefined);
// Aufdecken: Hauptorte bekannt, Kleinorte erst nach Entdeckung, Geheimes und Erwachsenes geschützt.
const s=(id,raw={},facts={},all,ev)=>map.status(id,raw,facts,all,ev);
assert.equal(s('KRH-002'),'discovered');assert.equal(s('STE-102'),'open');assert.equal(s('GOS-047'),'');assert.equal(s('GOS-047',{'GOS-047':'visited'}),'visited');
assert.equal(s('KIR-038'),'');assert.equal(s('KIR-038',{'KIR-038':'visited'}),'','Geheimort nicht durch alten Kartenstand');assert.equal(s('TIE-010'),'');
assert.equal(s('HAF-001'),'');assert.equal(s('HAF-001',{},{mature:true}),'open');assert.equal(s('KIR-002',{},{},true),'');
assert.equal(s('GIL-042'),'');assert.equal(s('GIL-042',{},{},false,['GIL-042']),'open');
assert.equal(dm.select({district:'steinbezirk',text:'Krämerei Holm'})[0].n,'Krämerei Holm');
// Auslieferung.
const html=require('./helpers/game-source.cjs').html(),sw=file('sw.js');
// Wirksame Liste des Service Workers: jede Datei muss es geben, sonst lässt er sich nicht einrichten.
const core=new Function('self','caches',sw+';return CORE')({addEventListener(){},registration:{scope:'http://x/'}},{});
for(const p of core)assert(p==='./'||fs.existsSync(path.join(__dirname,'..',p)),p+' fehlt');
for(const f of ['orte.js','stadtkarte.js'])assert(core.includes('data/locations/'+f),f+' fehlt im Service Worker');
for(const f of ['orte.js','map-reveal.js','stadtkarte.js']){assert(html.includes('src="data/locations/'+f+'"'),f);assert(sw.includes('data/locations/'+f),f)}
assert(html.indexOf('locations/orte.js')<html.indexOf('locations/map-reveal.js'));
for(const n of ['uebersicht',1,2,3,4])assert(fs.existsSync(path.join(__dirname,'../img/stadtplan_'+n+'.webp')));assert(/^<svg/.test(file('data/locations/hoehenlinien.svg')));
for(const f of ['map-ui.js','map-projection.js','campus-map.js','depth-sea-map.js','master-map.js'])assert(!html.includes(f)&&!core.some(p=>p.endsWith('/'+f)),f+' ist abgelöst');
console.log('Stadtkarte: '+db.rows.length+' Orte in '+db.LANGS.length+' Sprachen, Register und Anzeige stimmen überein');
