'use strict';

const assert = require('node:assert/strict');
const { replay, compareReplays, compareBenchmark } = require('./dm-game-replay.cjs');
const base = {
  id: 'case-01',
  prompt: '{"narration":"","options":[]}',
  response: '{"narration":"Du betrittst die Übungsarena.","options":[]}',
  scene: 'Übungsarena',
  previous: 'Du liest ein Buch.',
  action: 'Ich suche nach Runen.',
  expected: ['sprung'],
};

assert.deepEqual(replay([base]), [{ id: 'case-01', codes: ['sprung'], pass: true }]);
assert.equal(replay([{ ...base, action: 'Ich gehe zur Übungsarena.' }])[0].pass, false);
assert.deepEqual(replay([{ ...base, response: 'defekt', expected: ['parse'] }])[0].codes, ['parse']);
assert.throws(() => replay([base, base]), /Ungültiger Replay-Fall/);
assert.throws(() => replay([{ ...base, expected: ['unbekannt'] }]), /Ungültiger Replay-Fall/);

const clean = { ...base, expected: [], response: '{"narration":"Du liest weiter.","options":[]}' };
const jumping = { ...base, expected: [] };
assert.equal(compareReplays([jumping], [clean]).improved, 1);
assert.equal(compareReplays([clean], [jumping]).regressed, 1);
assert.throws(() => compareReplays([clean], [{ ...clean, scene: 'Markt' }]), /Abweichender Spielkontext/);
assert.throws(() => compareReplays([clean], []), /Unvollständige Replay-Paare/);

const id='0000000000000042';
const fixture={id,scene:base.scene,previous:base.previous,action:base.action,expected:[],
  baselinePrompt:base.prompt,candidatePrompt:base.prompt};
const first={id:id+'-1',provider:'gemini',model:'test',max:4096,response:jumping.response,usage:{input:120,output:40}};
const second={...first,id:id+'-2',response:clean.response,usage:{input:90,output:30}};
const benchmark=compareBenchmark([fixture],[second,first]);
assert.equal(benchmark.improved,1);
assert.deepEqual(benchmark.results[0].tokens,{before:{input:120,output:40},after:{input:90,output:30}});
assert.equal(compareBenchmark([fixture],[first,{...second,usage:null}]).results[0].tokens.after,null);
assert.throws(()=>compareBenchmark([fixture],[first,{...second,model:'other'}]),/Konfiguration/);
assert.throws(()=>compareBenchmark([fixture],[first]),/Paar fehlt/);
assert.throws(()=>compareBenchmark([fixture],[first,first]),/Ungültiger Benchmark-Export/);

const switched=compareReplays([jumping],[{...clean,response:'defekt'}]);
assert.deepEqual(switched.results[0].added,['parse']);
assert.deepEqual(switched.results[0].removed,['sprung']);
assert.deepEqual(switched.counts.sprung,{before:1,after:0,added:0,removed:1});
assert.deepEqual(switched.counts.parse,{before:0,after:1,added:1,removed:0});
assert.deepEqual(benchmark.tokens,{pairs:1,missing:0,inputDelta:-30,outputDelta:-10});
const incomplete=compareBenchmark([fixture],[first,{...second,usage:null}]);
assert.deepEqual(incomplete.tokens,{pairs:0,missing:1,inputDelta:0,outputDelta:0});
assert.throws(()=>compareReplays([],[]),/Keine Replay/);
assert.throws(()=>replay([{...base,expected:[['parse']]}]),/Ungültiger/);
