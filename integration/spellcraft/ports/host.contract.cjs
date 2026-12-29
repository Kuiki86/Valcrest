'use strict';
// Run only with the repository's existing game-source harness.
const {resolve}=require('node:path'),A=require('node:assert/strict');
const h=require(resolve(process.argv[2]||'../../..','tests/helpers/host.cjs'));
const c=require('./catalog'),fusion=require('../valcrest_spellcraft_work/fusion_engine');
const hostIndex=require('./host.json');
for(const [i,origin] of ['gosse','novize','knappe'].entries()){
 const game=h.load(['newGame','startCombat','C','H','CORES','MENTORS','SCHOOLS','FUSION','ST','WX','SEAS'],{seed:7+i});
 for(const [name,table] of [['WX',game.WX],['SEAS',game.SEAS]]){
  A.deepEqual([...new Set(Object.values(table).flatMap(row=>Object.keys(row.at(-1))))].sort(),hostIndex.environment[name]);
 }
 game.newGame({name:'Test',gender:'m',origin,st:Object.fromEntries(game.ST.map(k=>[k,14])),skills:[],mature:false,look:1});
 function roundTrip(){
  const before=JSON.stringify(game.S()),saved=JSON.parse(before);
  const updated=fusion.migrate(saved),restored=JSON.parse(JSON.stringify(updated));
  A.deepEqual(fusion.migrate(restored),restored);
  delete restored.spellcraft;A.deepEqual(restored,saved);A.equal(JSON.stringify(game.S()),before);
 }
 roundTrip();
 game.startCombat([{name:'Wache',tier:'normal',level:1}]);A.ok(game.C());roundTrip();
 // The two cores of the pact (decision 143) are deliberately outside the research catalogue.
 const kerne=Object.entries(game.CORES).filter(([,p])=>!p.pakt&&!p.nachtrag),nachtrag=Object.keys(game.CORES).filter(id=>game.CORES[id].nachtrag),pakt=Object.keys(game.CORES).filter(id=>game.CORES[id].pakt);
 A.equal(kerne.length,45);A.deepEqual(pakt,['abgrundruf','namenlos']);A.deepEqual(nachtrag,['kochendes_blut']);for(const id of [...pakt,...nachtrag])A.equal(Object.hasOwn(hostIndex.cores,id),false);
 for(const [id,p] of kerne){
  A.deepEqual(hostIndex.cores[id],{school:p.sc,mana:p.m,element:p.el,native:{kind:p.k,element:p.el,dice:p.dc??null,condition:p.cond??null}});
  if(p.fus)A.deepEqual(fusion.list().find(x=>x.id===id).elements,game.FUSION[id]);
 }
 for(const [id,label,el] of game.SCHOOLS){
  const school=c.snapshot().schools.find(x=>x.id===id);A.equal(school.name,label);A.equal(school.assetId,'fx_'+el);
 }
 for(const [key,[,,discipline]] of Object.entries(game.MENTORS)){
  A.ok(c.snapshot().schools.find(x=>x.kind==='combat'&&x.id===discipline)?.mentorIds.includes(key));
 }
 console.log('PASS',origin,'host save, combat save and catalog parity');
}
