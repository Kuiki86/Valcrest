'use strict';
const A=require('node:assert/strict'),test=require('node:test');
const c=require('./catalog'),specialist=require('./specialist'),runtime=require('./runtime'),scenarios=require('./scenarios');
test('W13: all 65 preview profiles have a personal staging adapter but no runtime entitlement',()=>{
 const pending=c.spellSnapshot().entries.filter(e=>e.specialist?.previewOnly);
 A.equal(pending.length,65);
 for(const e of pending){
  A.equal(specialist.personalLifecycleAvailable(e.id),true,e.id);
  A.equal(e.live,false,e.id);
  A.throws(()=>runtime.run({}, {effectId:e.id,profile:e.draft.profile},{},()=>1),/UNSUPPORTED_OPERATION/);
  A.throws(()=>scenarios.requirements(e.id),/UNKNOWN_SCENARIO_REQUIREMENTS/);
 }
 A.equal(specialist.personalLifecycleAvailable('unknown'),false);
});
