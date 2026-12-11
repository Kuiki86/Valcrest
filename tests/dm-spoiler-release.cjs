'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../data/app/02-speicher-dm.js'), 'utf8');
const start = source.indexOf('function dmNpcSecret(');
const end = source.indexOf('function buildPromptCore(', start);
const npcSecret = vm.runInNewContext(source.slice(start, end) + '\ndmNpcSecret');
assert.equal(npcSecret({ geheimnis: 'vertraulich', revealScene: 'scene-b' }), '; behält etwas für sich');
assert.equal(npcSecret({}), '');
assert.ok(source.includes('${dmNpcSecret(v)}'));

const world = fs.readFileSync(path.join(__dirname, '../data/app/03-fortschritt-welt.js'), 'utf8');
const courtStart = world.indexOf('function dmRevealStoryFact(');
const courtEnd = world.indexOf('function courtPrompt(', courtStart);
const { courtSecret, reveal } = vm.runInNewContext(world.slice(courtStart, courtEnd) + '\n({courtSecret:courtTraitorDM,reveal:dmRevealStoryFact})', {
  HOUSES: { test: ['Vertrauliches Haus'] },
});
assert.doesNotMatch(courtSecret({ traitor: 'test' }, { done: [] }), /Vertrauliches Haus/);
assert.match(courtSecret({ traitor: 'test' }, { done: ['k3a'] }), /Vertrauliches Haus/);
assert.match(courtSecret({ traitor: 'test', traitorRevealed: true }, { done: [] }), /Vertrauliches Haus/);

assert.equal(reveal('academyInstigator', 'Akademiegeheimnis', { arc: { act: 1 } }), '');
assert.equal(reveal('academyInstigator', 'Akademiegeheimnis', { arc: { act: 2 } }), 'Akademiegeheimnis');
assert.equal(reveal('unknown', 'Akademiegeheimnis', { arc: { act: 2 } }), '');
