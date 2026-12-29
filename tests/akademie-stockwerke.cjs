'use strict';
// The novice's first act follows the floors of the academy plan (decision 161); the author's scene texts stay untouched.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const levels=require('../data/locations/ebenen.js'),scenes=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/story/scenes.json'),'utf8')),all=JSON.stringify(scenes);
const api=require('./helpers/host.cjs').load(['newGame','srtDM','srtOrtDM','srtStockwerk','SRT_AKADEMIE','SRT_RAUM','SRT_ORT','SRT_SCHLOSS']);globalThis.ValcrestLevels=levels;
const names={'-2':'Versiegeltes Geschoss','-1':'Keller',0:'Erdgeschoss',1:'Erster Stock',2:'Zweiter Stock',3:'Dritter Stock'};
for(const [id,o] of Object.entries(api.SRT_AKADEMIE)){
 assert(all.includes('### '+id+' '),id+' exists');const f=api.srtStockwerk(id);assert(f,id+' has a floor');assert.equal(f.name,names[f.n]);
 if(typeof o==='string')assert.equal(f.n,levels.inside('ARK-010',o)[0].f,id+' follows the map');
 const t=api.srtOrtDM(id);assert(t.includes('„'+f.name+'“'),id);assert.equal(/ARK-|\bnull\b|undefined/.test(t),false)}
for(const id of ['HN06-S02','HN06-S03','HN06-S04','HN07-S03'])assert.equal(api.srtStockwerk(id).n,-1,id+' lies in the cellar');
assert.match(api.srtOrtDM('HN07-S03'),/Siegelschleuse, Versiegelte Vorhalle, inneres Tor, Siegelkammer/);assert.equal(/Weg im Keller/.test(api.srtOrtDM('HN03-S01')),false);
assert.match(api.srtOrtDM('HN08-S02'),/eigenes Gebäude/);for(const id of ['HN01-S02','HN13-S01','HK18-S02','H33-S05'])assert.equal(api.srtOrtDM(id),'',id+' is not in the academy building');
// The hint for the sealed level stays silent.
for(const id of Object.keys(api.SRT_AKADEMIE))assert.equal(/Versiegeltes G|Schacht|Kette/.test(api.srtOrtDM(id)),false);
// The five rooms of the novice's act have their own number (decision 168); the dark classroom corridor has none.
assert.deepEqual(['HN02-S02','HN02-S03','HN05-S05','HN06-S04','HN07-S04','HN05-S02'].map(id=>[api.SRT_AKADEMIE[id],api.srtStockwerk(id).n].join(' ')),['ARK-110 -1','ARK-112 1','ARK-113 1','ARK-109 -1','ARK-111 -1','1 1']);
const plan=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/locations/registry.json'),'utf8'));for(const [id,o] of Object.entries(api.SRT_AKADEMIE))if(/^ARK-1(09|1[0-3])$/.test(o))assert.deepEqual(plan.locations.find(x=>x.id===o).sceneCandidates,[id],id+' and the register agree');
for(const [id,t] of Object.entries(api.SRT_RAUM)){assert(Object.hasOwn(api.SRT_AKADEMIE,id));assert(api.srtOrtDM(id).includes(t),id);assert.equal(/ARK|\d|[Aa]bgang|darunter|Dreizehnt|Gott|Wachkonstrukt/.test(t),false,id+' keeps quiet')}
assert.match(api.srtOrtDM('HN06-S04'),/Deute und benenne die Zeichen nicht/);assert.equal(/Der Raum auf der Karte/.test(api.srtOrtDM('HN03-S01')),false);
// Four places the map draws elsewhere than the scene texts say (decision 196): own buildings, the stairs, and the castle.
const row=id=>plan.locations.find(x=>x.id===id);
for(const [id,o] of Object.entries({'HN02-S01':'ARK-028','HN07-S01':'ARK-014'})){assert(row(o).sceneCandidates.includes(id),id);assert.deepEqual(levels.inside('ARK-010',o),[],o+' is a building of its own');assert.match(api.srtOrtDM(id),/eigenes Gebäude auf dem Akademiegelände/)}
assert.match(api.srtOrtDM('HN03-S04'),/zwischen Erdgeschoss und Erstem Stock/);
const castle={'HK01-S03':'Obergeschoss','HK01-S04':'Obergeschoss','HK09-S01':'Obergeschoss','HK09-S02':'Obergeschoss','HK09-S03':'Erdgeschoss','HK09-S04':'Keller','HK09-S05':'Obergeschoss'};assert.deepEqual(Object.keys(api.SRT_SCHLOSS),Object.keys(castle));
for(const [id,f] of Object.entries(castle)){const o=api.SRT_SCHLOSS[id][0];assert(all.includes('### '+id+' '),id);if(id!=='HK09-S01')assert(row(o).sceneCandidates.includes(id),id+' and the register agree');assert(api.srtOrtDM(id).includes('Schloss Valcrest, Ebene „'+f+'“'),id)}
for(const id of [...Object.keys(api.SRT_ORT),...Object.keys(castle)])assert.equal(/ARK-|KRH-|undefined|\bnull\b|[+−-]\d/.test(api.srtOrtDM(id)),false,id);
console.log('Akademie: '+Object.keys(api.SRT_AKADEMIE).length+' Szenen des ersten Novizen-Akts folgen dem Lageplan');
