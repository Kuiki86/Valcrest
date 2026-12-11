'use strict';

const assert = require('node:assert/strict');
const { replay, compareReplays } = require('./dm-game-replay.cjs');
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
