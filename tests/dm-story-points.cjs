'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../data/app/01-basis.js'), 'utf8');
const start = source.indexOf('function srtNeedEv(');
const end = source.indexOf('function srtSysOk(', start);
assert.ok(start >= 0 && end > start);

const st = { cur: 'pilot', ev: [] };
const state = { srt: st };
const ui = { srtTxt: { pilot: 'zwei unterschiedliche Belegtypen' } };
let pending = false;
const { points, canFinish } = vm.runInNewContext(
  source.slice(start, end) + '\n({points:srtStoryPoints,canFinish:srtCanFinish})',
  { S: state, U: ui, expPend19: () => pending },
);
const statuses = () => Array.from(points(st), p => p.status);
assert.deepEqual(statuses(), ['offen', 'offen']);
st.turns = 1;
st.ev.push({ typ: 'spur' }, { typ: 'spur' });
assert.deepEqual(statuses(), ['läuft', 'läuft']);
assert.equal(canFinish(st, 'pilot'), false);
st.turns = 2;
st.ev.push({ typ: 'zeuge' });
assert.deepEqual(statuses(), ['erledigt', 'erledigt']);
assert.equal(canFinish(st, 'other'), false);
assert.equal(canFinish(st, 'pilot'), true);
state.combat = {};
assert.equal(canFinish(st, 'pilot'), false);
delete state.combat;
pending = true;
assert.equal(canFinish(st, 'pilot'), false);
st.cur = 'legacy-without-evidence';
assert.deepEqual(statuses(), ['erledigt']);
