'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const {categories,classifyDailyRoll,dailyDrawStatus,noResultChoice}=require('./nexus-research-order.cjs');
const day=(day,lastDrawDay,orderOpen=false)=>dailyDrawStatus({day,lastDrawDay,orderOpen});
const choice=(category,opportunityOpen,pick,existingDiscoveryOpen=false)=>noResultChoice({category,opportunityOpen,choice:pick,existingDiscoveryOpen});
test('exactly 25/40/25/10 and boundary values over the complete hundred-value domain',()=>{
 const counts=Object.fromEntries(categories.map(k=>[k,0]));
 for(let i=0;i<100;i++)counts[classifyDailyRoll(i)]++;
 A.deepEqual(counts,{core:25,fusion:40,'core-xp':25,'no-result':10});
 A.deepEqual([0,24,25,64,65,89,90,99].map(classifyDailyRoll),['core','core','fusion','fusion','core-xp','core-xp','no-result','no-result']);
 for(const v of [-1,100,0.5,NaN,Infinity,'99',null,undefined])A.throws(()=>classifyDailyRoll(v),/NEXUS_ROLL/);
});
test('day gate rejects same day, rollback and active orders even on the next day',()=>{
 A.equal(day(0,null),'available');A.equal(day(5,4),'available');
 A.equal(day(4,4),'not-a-later-day');A.equal(day(3,4),'not-a-later-day');
 A.equal(day(5,4,true),'previous-order-open');A.equal(day(5,null,true),'previous-order-open');
 for(const args of [[-1,null],[1,undefined],[1,1.2],[1,0,'true'],[NaN,0]])A.throws(()=>day(...args),/NEXUS_DAY_CONTEXT/);
});
test('only stored no-result offers voluntary discovery, decline is unrewarded, existing work is not duplicated',()=>{
 A.equal(choice('no-result',true,'decline'),'close-without-reward');
 A.equal(choice('no-result',true,'research'),'open-liber-inventorum');
 for(const k of categories.filter(x=>x!=='no-result'))for(const pick of ['research','decline'])A.throws(()=>choice(k,true,pick),/NEXUS_CHOICE_UNAVAILABLE/);
 for(const pick of ['research','decline'])A.throws(()=>choice('no-result',false,pick),/NEXUS_CHOICE_UNAVAILABLE/);
 A.equal(choice('no-result',true,'research',true),'resume-existing-discovery');
 A.equal(choice('no-result',true,'decline',true),'resume-existing-discovery');
 A.throws(()=>choice('no-result',true,'grant'),/NEXUS_CHOICE_CONTEXT/);
 A.throws(()=>choice('no-result',1,'research'),/NEXUS_CHOICE_CONTEXT/);
});
test('voluntary intent uses the existing Discovery candidate type rather than a second research record format',async()=>{
 const {createDiscovery,questions}=await import('../../../discovery/discovery.mjs');
 A.equal(choice('no-result',true,'research'),'open-liber-inventorum');
 // Fixture only; actual source ownership and admissible choices belong to the native host.
 const record=createDiscovery({discoveryId:'test-variant',ownerId:'hero',catalogRevision:'example',draft:{kind:'variant',title:'Versuchsvariante',intent:'Eine bereits bekannte Wirkung anders ausrichten.'}});
 A.equal(record.stage,'candidate');A.equal(record.draft.kind,'variant');
 A.deepEqual(record.researchEvidence,[]);A.equal(record.assessment,null);A.equal(record.simulation,null);
 A.equal(Object.hasOwn(record,'experimental'),false);A.equal(typeof questions,'function');
});
