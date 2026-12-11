'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../data/app/05-orte-darstellung.js'), 'utf8');
const item = { uid: 'i1', def: 'dolch' };
const state = { inv: { items: [item] }, loc: 'gosse' };
const context = { S: state };
const { record, retire } = vm.runInNewContext(
  source.slice(source.indexOf('function dmItemRecord('), source.indexOf('function salvCommit(')) +
  '\n({record:dmItemRecord,retire:dmItemRetire})',
  context,
);
assert.equal(record('i1').status, 'aktiv');
assert.equal(record('unbekannt'), null);
retire(item, 'verloren');
assert.equal(record('i1').status, 'aktiv');
state.inv.items = [];
assert.equal(record('i1').status, 'verloren');
context.S = JSON.parse(JSON.stringify(state));
retire({ uid: '__proto__', def: 'dolch' }, 'zerstört');
assert.equal(record('__proto__').status, 'zerstört');
assert.equal(record('i1').loc, 'gosse');
