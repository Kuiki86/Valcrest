'use strict';
// The novice's first act follows the floors of the academy plan (decision 161); the author's scene texts stay untouched.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const levels=require('../data/locations/ebenen.js'),scenes=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/story/scenes.json'),'utf8')),all=JSON.stringify(scenes);
const api=require('./helpers/host.cjs').load(['newGame','srtDM','srtOrtDM','srtStockwerk','SRT_AKADEMIE']);globalThis.ValcrestLevels=levels;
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
console.log('Akademie: '+Object.keys(api.SRT_AKADEMIE).length+' Szenen des ersten Novizen-Akts folgen dem Lageplan');
