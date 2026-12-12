'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../data/app/02-speicher-dm.js'), 'utf8');
const start = source.indexOf('function dmValidateProposals(');
const end = source.indexOf('function applyEffects(', start);
const validate = vm.runInNewContext(source.slice(start, end) + '\ndmValidateProposals', { FACTIONS: ['Krone'], POOLS: { waffe: [] } });
const input = { hp: [], mana: -2, xp: '3', minuten: 'Infinity', options: [null, {}, 'Bleiben', { text: 'Weiter' }] };
const result = validate(input);
assert.deepEqual(Array.from(result.rejected), ['hp', 'minuten', 'options']);
assert.equal(result.accepted.hp, undefined);
assert.equal(result.accepted.mana, -2);
assert.equal(result.accepted.xp, '3');
assert.deepEqual(Array.from(result.accepted.options), ['Bleiben', { text: 'Weiter' }]);
assert.equal(input.options.length, 4);
assert.ok(source.includes('const proposed=dmValidateProposals(j);'));

const mixed = validate({ geld: { gold: '2', kupfer: [100], xxx: 1 }, rep: { Krone: 2, Fantasy: 4 } });
assert.deepEqual({ ...mixed.accepted.geld }, { gold: '2' });
assert.deepEqual({ ...mixed.accepted.rep }, { Krone: 2 });
assert.deepEqual(Array.from(mixed.rejected), ['geld.kupfer', 'geld.unbekannt', 'rep.unbekannt']);
assert.equal(validate({ geld: false }).accepted.geld, undefined);

const loot = validate({ hp: -2, loot: [null, {}, { type: 'constructor' },
  { type: 'waffe', tier: 'unbekannt' }, { type: 'waffe' }, { type: 'material', tier: 'elite' }] });
assert.deepEqual(Array.from(loot.accepted.loot), [{ type: 'waffe' }, { type: 'material', tier: 'elite' }]);
assert.equal(loot.accepted.hp, -2);
assert.deepEqual(Array.from(loot.rejected), ['loot']);
assert.equal(validate({ loot: { type: 'waffe' } }).accepted.loot, undefined);

const scene={ort:'Lager',anwesend:[null,{},'Mira',{wer:'Lev'},{name:'Ada'}]};
const npc={name:'Mira',role:'Bote',rel:[],note:{},erinnerung:['x']};
const partial=validate({mana:3,szene:scene,npcs:[null,{name:' '},{name:'constructor'},npc]});
assert.deepEqual(Array.from(partial.accepted.szene.anwesend),['Mira',{wer:'Lev'},{name:'Ada'}]);
assert.deepEqual({...partial.accepted.npcs[0]},{name:'Mira',role:'Bote'});
assert.equal(partial.accepted.npcs.length,1);
assert.equal(partial.accepted.mana,3);
assert.equal(scene.anwesend.length,5);
assert.deepEqual(npc.rel,[]);
assert.equal(validate({szene:{ort:[]}}).accepted.szene,undefined);
assert.equal(validate({npcs:[{name:'Ada',rel:'4'}]}).accepted.npcs[0].rel,'4');
