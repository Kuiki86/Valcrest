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
  { S: state, U: ui, expPend19: () => pending, srtQ19: id => /^H[KGN]19-S01$/.test(id) },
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
pending = false;
st.cur = 'legacy-without-evidence';
assert.deepEqual(statuses(), ['erledigt']);

// H27-S06 has an authored two-evidence requirement and a host-tracked WIIS event.
const authored = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/story/scenes.json'), 'utf8'));
assert.match(authored['H27-S06'], /zwei unterschiedliche Belegtypen/i);
assert.match(authored['H27-S06'], /WIIS\/N6/i);
st.cur = 'H27-S06';
pending = false;
st.turns = 0;
st.ev = [];
assert.deepEqual(statuses(), ['offen', 'offen', 'offen']);
st.turns = 2;
st.ev = [{ typ: 'spur' }, { typ: 'zeuge' }];
assert.deepEqual(statuses(), ['erledigt', 'erledigt', 'läuft']);
assert.equal(canFinish(st, st.cur), true);
st.sys = { WIIS: { sc: st.cur, d: 1 } };
assert.deepEqual(statuses(), ['erledigt', 'erledigt', 'erledigt']);

st.cur = 'HG19-S01';
st.acc19 = 0;
pending = true;
assert.equal(points(st).at(-1).id, 'h19-departure');
assert.equal(points(st).at(-1).status, 'offen');
assert.equal(canFinish(st, st.cur), false);
st.acc19 = 1;
pending = false;
assert.equal(points(st).at(-1).status, 'erledigt');
assert.equal(canFinish(st, st.cur), true);
st.cur = 'HG19-S02';
assert.equal(points(st).some(p => p.id === 'h19-departure'), false);

// Das Konzil nutzt die einmalige, vom Host gespeicherte DBS-Aktivierung.
assert.match(authored['H35-S01'], /DBS einmalig aktivieren/);
const applyStart = source.indexOf('function srtSysOk(');
const applyEnd = source.indexOf('function srtBoardHtml(', applyStart);
assert.ok(applyStart >= 0 && applyEnd > applyStart);
const chapterStart = source.indexOf('const srtQn=');
assert.ok(chapterStart >= 0 && chapterStart < start);
const apply = vm.runInNewContext(source.slice(chapterStart, start) +
  source.slice(applyStart, applyEnd) + '\nsrtApply', { S: state });
st.on = true;
st.cur = 'H34-S06';
delete st.sys;
const chips = [];
apply({ system_aktiv: 'DBS' }, chips);
assert.equal(st.sys.DBS, undefined);
assert.equal(points(st).some(p => p.id === 'dbs'), false);
st.cur = 'H35-S01';
assert.equal(points(st).find(p => p.id === 'dbs').status, 'offen');
assert.equal(canFinish(st, st.cur), true);
state.day = 8;
apply({ system_aktiv: 'dbs' }, chips);
assert.equal(points(st).find(p => p.id === 'dbs').status, 'erledigt');
state.day = 9;
apply({ system_aktiv: 'DBS' }, chips);
assert.equal(chips.length, 1);
assert.deepEqual({ ...st.sys.DBS }, { sc: 'H35-S01', d: 8 });
st.cur = 'H35-S02';
assert.equal(points(st).some(p => p.id === 'dbs'), false);

// Vorschau, ältere Schreibweisen und beschädigte Einträge.
const preview = {cur:'H27-S06',turns:2,ev:[null,{}, {typ:' SPUR '}, {typ:'spur'}, {typ:[]}]};
assert.equal(canFinish(preview, preview.cur), false);
assert.equal(points(preview)[1].status, 'läuft');
preview.ev.push({typ:'Dokument'});
assert.equal(canFinish(preview, preview.cur), true);
st.cur='H27-S06';
st.ev={};
assert.equal(canFinish(st, st.cur), false);
apply({beleg:{typ:[],text:'Fund'}}, chips);
assert.equal(Array.isArray(st.ev), false);
apply({beleg:{typ:'Spur',text:'Fund'}}, chips);
st.ev.push(null);
apply({beleg:{typ:'Zeuge',text:'Fund'}}, chips);
assert.equal(canFinish(st, st.cur), false);
apply({beleg:{typ:'Zeuge',text:'Aussage'}}, chips);
assert.equal(canFinish(st, st.cur), true);
