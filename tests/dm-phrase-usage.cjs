'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../data/app/02-speicher-dm.js'), 'utf8');
const start = source.indexOf('const DMF_KEY=');
const end = source.indexOf('function dmFaultsCheck(', start);
const store = new Map([['valcrest.dmFaults', '{"counts":{"quote":1},"recent":[]}']]);
const api = vm.runInNewContext(source.slice(start, end) + '\n({dmFaultsNarration,dmFaultsRead,dmFaultsPhraseHtml})', {
  localStorage: { getItem: key => store.get(key), setItem: (key,value) => store.set(key,value) },
  esc: String,
});
const date = new Date(2026, 11, 11, 20);
api.dmFaultsNarration('Die Luft knistert. Die Luft knistert.', date);
api.dmFaultsNarration('Ein Hund läuft an der Tür vorbei.', date);
api.dmFaultsNarration('', date);
const data = api.dmFaultsRead();
assert.equal(data.counts.quote, 1);
assert.deepEqual(JSON.parse(JSON.stringify(data.days[0])), {
  day: '2026-12-11', turns: 2, turnsWithPhrase: 1, phrases: { 'Luft knistert': 1 },
});
assert.match(api.dmFaultsPhraseHtml(data.days), /1\/2 Antworten/);
assert.ok(!store.get('valcrest.dmFaults').includes('Hund'));
for(let i=1;i<=16;i++)api.dmFaultsNarration('Der Hund geht weiter.',new Date(2027,0,i,20));
assert.equal(api.dmFaultsRead().days.length, 14);
