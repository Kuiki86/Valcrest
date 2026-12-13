'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../data/app/05-orte-darstellung.js'), 'utf8');
const item = { uid: 'i1', def: 'dolch' };
const state = { inv: { items: [item] }, loc: 'gosse' };
const context = { S: state, homeLoc: () => 'gosse', IT: { dolch: {} }, itemName: () => 'Dolch' };
context.HOME = () => context.S.home;
context.autoPlace = item => { item.placed = true; };
const { record, retire, chest, take } = vm.runInNewContext(
  source.slice(source.indexOf('function dmItemRecord('), source.indexOf('function salvCommit(')) +
  '\n({record:dmItemRecord,retire:dmItemRetire,chest:dmHomeChestContext,take:homeChestTake})',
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

context.S.home = { chest: [item] };
assert.equal(record('i1').place, 'heimtruhe');
assert.match(chest({ say: 'Ich öffne meine Truhe.' }), /HEIMTRUHE: Dolch/);
assert.equal(chest({ say: 'Ich öffne eine Truhe.' }), '');
context.S.loc = 'tempel';
assert.equal(chest({ say: 'Ich öffne meine Truhe.' }), '');
context.S.loc = 'gosse';
context.S.home.chest = [];
assert.match(chest({ say: 'Ich öffne die Heimtruhe.' }), /HEIMTRUHE: leer/);

const other = { uid: 'i2', def: 'dolch' };
context.S.home.chest = [other, item];
assert.equal(take('i1'), item);
assert.equal(take('i1'), null);
assert.equal(take(undefined), null);
assert.deepEqual(context.S.home.chest, [other]);
assert.equal(record('i1').place, 'inventar');
assert.equal(item.placed, true);
