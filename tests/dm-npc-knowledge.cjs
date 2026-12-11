'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../data/app/01-basis.js'), 'utf8');
const start = source.indexOf('function npcKnowledgeUpdate(');
const end = source.indexOf('function npc2Apply(', start);
const update = vm.runInNewContext(source.slice(start, end) + '\nnpcKnowledgeUpdate');

assert.deepEqual(Array.from(update(['Alt'], ['Neu'], false)), ['Alt']);
assert.deepEqual(Array.from(update(['Alt'], [' Alt ', 'Neu', 23, ''], true)), ['Alt', 'Neu']);
assert.deepEqual(Array.from(update(undefined, ['Erster Fakt'], true)), ['Erster Fakt']);
assert.equal(update([], Array.from({ length: 11 }, (_, i) => String(i)), true).length, 10);
