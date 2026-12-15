'use strict';
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core'),sourceCommit=process.env.ARCANE_RESEARCH_SHA;
const {execFileSync}=require('node:child_process');execFileSync('git',['diff','--exit-code',sourceCommit,'--','integration/arcane-research/core'],{cwd:root,stdio:'pipe'});
const models=[require(path.join(arc,'arcana/model')),require(path.join(arc,'mechanica/model')),require(path.join(arc,'labs/core'))],labs=models[2];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(path.join(arc,'labs',n));



const r=require('./master-rune-review'),m=models[0],rules=require('./research-rules');
test('ARC-016 Sphärische Verbindung: exact canonical fusionMana minimum for all legal settings',()=>{
 for(let seed=0;seed<64;seed++){
  const p=m.generate('ARC-016',seed,false);
  for(const harmony of p.harmonies)for(const cost of p.costs){
   const a={harmony,cost},v=r.connection(p,a);A.equal(v.authorizing,false);A.equal(v.passed,m.check(p,a).ok);
  }
 }
 A.equal(rules.quote('ARC-016').status,'planned-unimplemented');
});
test('ARC-017 Brillanz: native reaction 25/100, one protection per cast, hard mastery gate and no roll on failed counter',()=>{
 let count=0;
 for(let roll=1;roll<=100;roll++){
  const v=r.brillianceRoll(roll);A.equal(v.accepted,true);A.equal(v.protected,roll<=25);A.equal(v.used,true);
  if(v.protected){count++;A.equal(v.secondInterrupts,true);}
 }
 A.equal(count,25);
 const denied=r.brillianceRoll(1,{mastery:3,rank:1});A.equal(denied.accepted,false);
 const failed=r.brillianceRoll(1,{counterRoll:1});A.equal(failed.accepted,true);A.equal(failed.used,false);
 for(let seed=0;seed<32;seed++){
  const p=m.generate('ARC-017',seed,false),a=m.solve(p)[0];
  A.equal(r.brilliance(p,a,count).passed,true);A.equal(r.brilliance(p,{...a,immunity:'Aufheben'},count).passed,false);
 }
 A.equal(rules.quote('ARC-017').status,'planned-unimplemented');
});
test('ARC-018 Cataclym: primary overkill from actual damage receipt, safe recipients, source totals and rounding differences',()=>{
 let compared=0,different=0;
 for(let seed=0;seed<24;seed++){
  const p=m.generate('ARC-018',seed,false);
  for(const a of m.solve(p)){
   const v=r.cataclym(p,a);A.equal(v.passed,true);A.equal(v.authorizing,false);
   for(const t of v.rows){
    A.equal(t.overkill,Math.max(0,p.targets[t.index].damage-p.targets[t.index].hp));
    A.ok(t.native.every(h=>p.targets[t.index].enemies.some(e=>e.id===h.id&&!e.ally&&e.distance<=2)));
    if(t.nativeTotal!==t.teachingTotal)different++;
    compared++;
   }
  }
 }
 A.ok(compared>0&&different>0,'rounding difference must be observed before any paid install');
 A.equal(rules.quote('ARC-018').status,'planned-unimplemented');
});
