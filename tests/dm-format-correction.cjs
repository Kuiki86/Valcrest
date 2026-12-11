'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../data/app/02-speicher-dm.js'), 'utf8');
const start = source.indexOf('async function dmCorrectFormat(');
const end = source.indexOf('function dmFaultsRecord(', start);
assert.ok(start >= 0 && end > start);

const correct = vm.runInNewContext(source.slice(start, end) + '\ndmCorrectFormat', {
  DM_ROLE_END: '', parseJSON: JSON.parse,
  dmFaultsCheck: result => result.narration.includes('„') ? [] : [['quote']],
});
const input = { narration: 'Hallo, ruft sie.', options: [], xp: 2, tension: 1 };
const faults = [['quote'], ['field', 'tension']];
const options = { requestBudget: { remaining: 2 }, prompt: 'Vertrag' };

(async () => {
  let calls = 0;
  const sample = async (_, opts) => {
    calls++;
    assert.equal(opts.requestBudget.remaining, 1);
    return { text: JSON.stringify({ narration: '„Hallo“, ruft sie.', xp: 100 }) };
  };
  const result = await correct(input, faults, sample, options);
  assert.equal(calls, 1);
  assert.equal(options.requestBudget.remaining, 1);
  assert.equal(result.narration, '„Hallo“, ruft sie.');
  assert.equal(result.xp, 2);
  assert.equal(Object.hasOwn(result, 'tension'), false);
  assert.equal((await correct(input, faults, async () => ({ text: '{"narration":"„Flieh!“, ruft sie."}' }), options)).narration, input.narration);
  assert.equal((await correct(input, faults, sample, options)).narration, input.narration);
  assert.equal(calls, 1);
})().catch(error => { console.error(error); process.exitCode = 1; });

// A stalled or partial response must not bypass the stream gate.
assert.match(source, /if\(jumpHold\|\|dmJump\(dmAbsicht\(raw\),jmeta\)/);
assert.match(source, /if\(jumpTry\|\|t===2\|\|requestBudget\.remaining<1\)/);
