'use strict';
// Deliberately narrow gate: the optional DM V2 shadow hook and stale DM response protection.
// The full original dm-v2-shadow.cjs also checks SIP/KOG/SBR/NCL/DRR contracts;
// those remain blocked until the other host modules are wired.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {inspect,create}=require('../data/dm-v2-shadow.js');
const html=require('./helpers/game-source.cjs').html();
assert.deepEqual(inspect({narration:'OK',options:[],safe:false},{}),[]);
assert(inspect({narration:'OK',options:[],safe:false,gold:1},{}).includes('legacy_gold'));
const d=create();d.observe({narration:'OK',options:[],safe:false,loot:[]},{});assert.equal(d.summary().count,1);
for(const s of [
 "localStorage.getItem('valcrest.dmV2.shadow')!=='1'",
 'let j=res.j;dmV2ShadowObserve(j,a);',
 "if(S!==dmRun||persistInit().revision!==dmRev)",
 '{response:j,action:a.kind||null},()=>{applyEffects(j,e,a)'
])assert(html.includes(s),'missing shadow/stale-response marker: '+s);
assert(/\{response:j,action:a\.kind\|\|null\},\(\)=>\{applyEffects\(j,e,a\)[^}]{0,200}\}\},\{rev:dmRev\}/.test(html),'applyEffects inside the revision-guarded transaction');
assert.equal((html.match(/<script\b[^>]*\bsrc="data\/dm-v2-shadow\.js"[^>]*><\/script>/g)||[]).length,1);
assert.equal(html.split('let j=res.j;dmV2ShadowObserve(j,a);').length,2);
console.log('PASS DM V2 opt-in shadow audit and stale-response transaction wiring (static + module contract)');
