'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../data/app/01-basis.js'), 'utf8');
const start = source.indexOf('function npcKnowledgeWitnesses(');
const end = source.indexOf('function npc2Apply(', start);
const S = { present: ['Zeugin'], talk: { n: 'Kontakt' }, comp: { n: 'Begleiter' } };
const { update, witnesses } = vm.runInNewContext(source.slice(start, end) + '\n({update:npcKnowledgeUpdate,witnesses:npcKnowledgeWitnesses})', { S });

assert.deepEqual(Array.from(update(['Alt'], ['Neu'], false)), ['Alt']);
assert.deepEqual(Array.from(update(['Alt'], [' Alt ', 'Neu', 23, ''], true)), ['Alt', 'Neu']);
assert.deepEqual(Array.from(update(undefined, ['Erster Fakt'], true)), ['Erster Fakt']);
assert.equal(update([], Array.from({ length: 11 }, (_, i) => String(i)), true).length, 10);

assert.deepEqual(Array.from(witnesses()), ['Kontakt', 'Begleiter', 'Zeugin']);
S.present = null;
assert.equal(witnesses().has('Zeugin'), false);
assert.equal(witnesses().has('Begleiter'), true);

const world = fs.readFileSync(path.join(__dirname, '../data/app/03-fortschritt-welt.js'), 'utf8');
const read = world.slice(world.indexOf('function npcPick('), world.indexOf('const npcExtra='));
const pick = vm.runInNewContext(read + '\nnpcPick', { S, npcKnowledgeWitnesses: witnesses, tkN: () => S.talk?.n });
S.npcs = Object.fromEntries([...Array.from({ length: 10 }, (_, i) => ['Alt' + i, { jeal: true }]),
  ['Zeugin', {}], ['Kontakt', {}], ['Begleiter', {}]]);
S.recentNpcs = ['Alt0', 'Alt1'];
S.present = ['Zeugin', 'Unbekannt'];
assert.deepEqual(Array.from(pick().slice(0, 3), row => row[0]), ['Kontakt', 'Begleiter', 'Zeugin']);
assert.equal(pick().length, 9);
S.present = [];
assert.equal(pick().some(row => row[0] === 'Zeugin'), false);

const district = vm.runInNewContext(source.slice(start, end) + '\nnpcChangeDistrict', { S });
S.loc = 'hafen';
S.present = ['Zeugin'];
district('hafen');
assert.deepEqual(Array.from(witnesses()), ['Kontakt', 'Begleiter', 'Zeugin']);
district('gosse');
assert.equal(S.loc, 'gosse');
assert.equal(S.talk, null);
assert.deepEqual(Array.from(witnesses()), ['Begleiter']);
district('hafen');
assert.equal(witnesses().has('Zeugin'), false);

const describe = vm.runInNewContext(source.slice(start,end)+'\nnpcKnowledgePrompt', { S });
const observed = update([], ['gehört: A', 'erschlossen: B', 'erlebt: C', 'früher'], true);
assert.equal(describe(observed),'erschlossen: B / erlebt: C / Quelle unbekannt: früher');
const restored = JSON.parse(JSON.stringify(observed));
assert.deepEqual(Array.from(update(restored,['erlebt: A','gehört: C','erlebt: '],true)),
  ['erlebt: A','erschlossen: B','erlebt: C','früher']);
assert.deepEqual(Array.from(update(restored,['erlebt: D'],false)), restored);
assert.equal(describe(['gehört: A', 'erlebt: B']), 'gehört: A / erlebt: B');
