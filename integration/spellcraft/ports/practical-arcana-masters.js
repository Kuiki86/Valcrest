'use strict';
// Decision 55: magical application benches for ARC-015, ARC-017 and ARC-018.
// The original #163 lesson model remains the complete teaching assessment.
// Each bench additionally runs the matching canonical engine on an isolated
// instrument. No player rank, permanent rune, inscription, grant or live
// combat mutation is derived from a lesson value.
const review=require('./master-rune-review');
const zone=require('./practical-nullzone-review');
const {ok,int}=require('../valcrest_spellcraft_work/modular_transaction');
const stamps=require('./practical-research-policy').engineStamps;

// ARC-015. The lesson field is a fixed 3x3 teaching chamber. The native
// zone has the same 3x3 geometry for ranks I-III (5x5 from rank IV), so the
// chamber is driven by a fixed rank III instrument (lowest stationary rank).
// The lesson tier and the seal/trap suppression rule stay with the original
// model; the lesson tier is NOT translated into a native spell rank.
const INSTRUMENT_RANK=3;
function nullzone(spec,answer){
 ok(spec?.taskId==='ARC-015'&&spec.practice===false&&spec.centers.includes(answer?.center)&&spec.tiers.includes(answer.tier),'PRACTICAL_NULLZONE_INPUT');
 const v=zone.measure(spec,{center:answer.center,tier:INSTRUMENT_RANK});
 ok(v.rank===INSTRUMENT_RANK&&v.cells.length>0&&v.cells.every(c=>Math.abs(c.x-answer.center)<=1&&Math.abs(c.y-2)<=1),'PRACTICAL_NULLZONE_GEOMETRY');
 return {passed:v.geometryPass,revision:stamps['ARC-015'],seal:v.seal,trap:v.trap,lamp:v.lamp,instrumentRank:INSTRUMENT_RANK,authorizing:false,engine:v.engine};
}

// ARC-017. Protection share is measured, not assumed: every d100 roll on
// the actual reaction engine, plus the hard mastery gate and the rule that a
// failed counter never consumes Brillanz. Measured once per process.
let brilliance=null;
function measuredBrilliance(){
 if(brilliance)return brilliance;
 let protectedCount=0;
 for(let roll=1;roll<=100;roll++){
  const v=review.brillianceRoll(roll);
  ok(v.accepted===true&&v.used===true&&v.protected===(roll<=25)&&(!v.protected||v.secondInterrupts===true),'PRACTICAL_BRILLIANCE_ROLL');
  if(v.protected)protectedCount++;
 }
 const denied=review.brillianceRoll(1,{mastery:3,rank:1}),failed=review.brillianceRoll(1,{counterRoll:1});
 ok(denied.accepted===false&&failed.accepted===true&&failed.used===false,'PRACTICAL_BRILLIANCE_GATES');
 brilliance=Object.freeze({protectedCount,masteryGate:true,failedCounterKeepsBrilliance:true});
 return brilliance;
}
function brillianz(spec,answer){
 const m=measuredBrilliance(),v=review.brilliance(spec,answer,m.protectedCount);
 return {passed:v.passed,revision:stamps['ARC-017'],residual:v.residual,protectedCount:m.protectedCount,authorizing:false,engine:v.engine};
}

// ARC-018. Primary overkill from the actual damage receipt; recipients
// are filtered (no ally, no target beyond 2 fields) and measured one by one
// on isolated copies. The original lesson total remains the assessment;
// native rounding differences are recorded, never used to change a lesson.
function cataclym(spec,answer){
 const v=review.cataclym(spec,answer);
 ok(Array.isArray(v.rows)&&v.rows.length===spec.targets.length&&v.rows.every(r=>int(r.overkill,0)&&r.native.every(h=>int(h.damage,0))),'PRACTICAL_CATACLYM_RECEIPTS');
 return {passed:v.passed,revision:stamps['ARC-018'],overkill:v.rows[answer.target].overkill,teachingTotal:v.rows[answer.target].teachingTotal,nativeTotal:v.rows[answer.target].nativeTotal,authorizing:false,engine:v.engine};
}
module.exports=Object.freeze([
 Object.freeze({taskId:'ARC-015',revision:stamps['ARC-015'],execute:nullzone}),
 Object.freeze({taskId:'ARC-017',revision:stamps['ARC-017'],execute:brillianz}),
 Object.freeze({taskId:'ARC-018',revision:stamps['ARC-018'],execute:cataclym})
]);
