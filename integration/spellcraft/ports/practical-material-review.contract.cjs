'use strict';
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),arc=path.join(root,'integration/arcane-research/core'),sourceCommit=process.env.ARCANE_RESEARCH_SHA;
const {execFileSync}=require('node:child_process');execFileSync('git',['diff','--exit-code',sourceCommit,'--','integration/arcane-research/core'],{cwd:root,stdio:'pipe'});
const models=[require(path.join(arc,'arcana/model')),require(path.join(arc,'mechanica/model')),require(path.join(arc,'labs/core'))],labs=models[2];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(path.join(arc,'labs',n));


const review=require('./practical-material-review'),rules=require('./research-rules');
test('ALC-013 native corrosion uses canonical rounds and loss, not synthetic teaching thickness rates',()=>{
 let compared=0;
 for(let seed=0;seed<12;seed++){
  const p=labs.generate('ALC-013',seed,false),lo=review.corrosion(p,{a:0,b:1,c:2}),hi=review.corrosion(p,{a:2,b:1,c:0});
  A.equal(lo.authorizing,false);A.ok(lo.durability[0]<=lo.durability[1]&&lo.durability[1]<=lo.durability[2]);
  A.deepEqual(hi.durability,[...lo.durability].reverse());A.ok(lo.events.length>0);
  A.deepEqual(lo.initialAC,[9,9,9]);
  for(const a of labs.solve(p)){A.ok(labs.check(p,a).ok);const x=review.corrosion(p,a);A.equal(x.authorizing,false);compared++;}
 }
 A.ok(compared>0);A.equal(rules.quote('ALC-013').status,'planned-unimplemented');
});
test('MAT-009 actual native repair preserves identity; missing matter and protected specimen fail without cost',()=>{
 for(let seed=0;seed<16;seed++){
  const p=labs.generate('MAT-009',seed,false),a=labs.solve(p)[0];A.ok(labs.check(p,a).ok);
  const x=review.reconstruction(p,a),intact=review.reconstruction(p,a,{missingMatter:false}),protectedObject=review.reconstruction(p,a,{missingMatter:false,protectedObject:true});
  A.equal(x.code,'REPLACEMENT_MATERIAL_ADAPTER_REQUIRED');A.equal(x.nativeSuccess,false);A.equal(x.points,20);A.equal(x.mana,50);
  A.equal(intact.nativeSuccess,true);A.equal(intact.points,30);A.equal(intact.objectId,x.objectId);A.equal(intact.mana,48);A.ok(intact.events.includes('structure.repaired'));
  A.equal(protectedObject.code,'STRUCTURE_PROTECTED');A.equal(protectedObject.points,20);A.equal(protectedObject.mana,50);
 }
 A.equal(rules.quote('MAT-009').status,'planned-unimplemented');
});
