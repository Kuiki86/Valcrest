'use strict';
// Decision 99: techniques of the bow examination in the real combat engine.
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const h=require(path.resolve(__dirname,'../../tests/helpers/host.cjs'));
const names=['C','H','newGame','startCombat','wmList','wmRun','WMP','target','alive','lanzeFx','M','IT','LZ','makeItem','wclass','shapeOf','wmPts'];
function fight(stages,n=3){
 const g=h.load(names),c=h.combat(g,Array.from({length:n},(_,i)=>({name:'Wache '+i,level:1,tier:'normal'}))),s=g.S();g.H().origin='knappe';g.LZ().bogen=Object.fromEntries(stages.map(k=>[k,1]));
 const bow=g.makeItem('kurzbogen'),am=g.makeItem('pfeile');Object.assign(bow,{placed:true,x:0,y:0,rot:0});Object.assign(am,{placed:true,x:1+Math.max(...g.shapeOf(bow).cells.map(c=>c[0]??c.x)),y:0,rot:0});s.inv.items=[bow,am];
 for(const e of c.en){e.hp=e.max=e.maxHp=200;e.ac=1}return {g,c,s,bow};
}
const ids=(g,bow)=>g.wmList(bow,g.target()).filter(o=>o.k==='P').map(o=>o.x.id);
test('techniques appear only after the matching stage and only for bows and crossbows',()=>{
 for(const [st,want] of [[[],[]],[[1],[]],[[1,2],['zweiziel']],[[1,2,3],['zweiziel','pfeilregen']]]){const {g,bow}=fight(st);A.deepEqual(ids(g,bow),want)}
 A.deepEqual(Object.keys(fight([]).g.WMP).sort(),['fern','klinge','stange','wucht']);
});
test('arrow rain hits at most four enemies, once per combat',()=>{
 const {g,c,bow}=fight([1,2,3],6);A.equal(g.wmRun(bow.uid,'pfeilregen'),true);const hit=c.en.filter(e=>e.hp<200);A.equal(hit.length,4);A.ok(hit.every(e=>200-e.hp>=1&&200-e.hp<=12));
 A.equal(g.wmList(bow,g.target()).find(o=>o.x.id==='pfeilregen').why,'in diesem Kampf verbraucht');c.round++;A.equal(g.wmRun(bow.uid,'pfeilregen'),false);
});
test('double shot needs a second enemy',()=>{const {g,bow}=fight([1,2],1);A.equal(g.wmList(bow,g.target()).find(o=>o.x.id==='zweiziel').why,'Voraussetzung fehlt')});
test('double shot attacks two different enemies, counts once for mastery and keeps the target',()=>{
 const {g,c,bow}=fight([1,2],2),a=g.target().id,p=g.wmPts('fern');g.H().st.GES=30;let both=false;for(let i=0;i<12&&!both;i++){for(const e of c.en)e.hp=200;c.wmU={};c.round+=3;const q=g.wmPts('fern');A.equal(g.wmRun(bow.uid,'zweiziel'),true);A.equal(g.wmPts('fern')-q,1,'one main attack');A.equal(c.target,a);both=c.en.every(e=>e.hp<200)}
 A.ok(both);A.ok(g.wmPts('fern')>p);
});
test('Waffengang: melee techniques follow the duel stages, not the bow, for every melee class',()=>{
 for(const def of ['langschwert','streitaxt','speer'])for(const [bow,duel,want] of [[[1,2,3],[],[]],[[],[1],[]],[[],[1,2],['bindestoss']],[[],[1,2,3],['bindestoss','meisterhieb']]]){
  const {g,s}=fight(bow,2),w=g.makeItem(def);Object.assign(w,{placed:true,x:0,y:0,rot:0});s.inv.items=[w];g.LZ().duell=Object.fromEntries(duel.map(k=>[k,1]));A.deepEqual(ids(g,w),want,def)}
 const {g,c,s}=fight([],1),w=g.makeItem('langschwert');Object.assign(w,{placed:true,x:0,y:0,rot:0});s.inv.items=[w];g.LZ().duell={1:1,2:1,3:1};g.H().st.STR=30
 const o=g.wmList(w,g.target()).find(o=>o.x.id==='meisterhieb');A.equal(o.why,'');c.wmU={meisterhieb:1};A.equal(g.wmList(w,g.target()).find(o=>o.x.id==='meisterhieb').why,'in diesem Kampf verbraucht');
});
