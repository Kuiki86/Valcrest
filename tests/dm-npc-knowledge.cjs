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

assert.deepEqual(Array.from(witnesses()), ['Zeugin', 'Kontakt', 'Begleiter']);
S.present = null;
assert.equal(witnesses().has('Zeugin'), false);
assert.equal(witnesses().has('Begleiter'), true);
