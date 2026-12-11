'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../data/app/02-speicher-dm.js'), 'utf8');
const start = source.indexOf('function dmValidateProposals(');
const end = source.indexOf('function applyEffects(', start);
const validate = vm.runInNewContext(source.slice(start, end) + '\ndmValidateProposals');
const input = { hp: [], mana: -2, xp: '3', minuten: 'Infinity', options: [null, {}, 'Bleiben', { text: 'Weiter' }] };
const result = validate(input);
assert.deepEqual(Array.from(result.rejected), ['hp', 'minuten', 'options']);
assert.equal(result.accepted.hp, undefined);
assert.equal(result.accepted.mana, -2);
assert.equal(result.accepted.xp, '3');
assert.deepEqual(Array.from(result.accepted.options), ['Bleiben', { text: 'Weiter' }]);
assert.equal(input.options.length, 4);
assert.ok(source.includes('const proposed=dmValidateProposals(j);'));
