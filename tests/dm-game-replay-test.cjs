'use strict';

const assert = require('node:assert/strict');
const { replay } = require('./dm-game-replay.cjs');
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
