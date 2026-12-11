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

const civilStart = world.indexOf('function cwLeader(');
const civilEnd = world.indexOf('/* ============ Bosse', civilStart);
const arc = { act: 1, done: [] };
let portal = false;
const { civil, church, patron } = vm.runInNewContext(
  world.slice(courtStart, courtEnd) + world.slice(civilStart, civilEnd) +
  '\n({civil:civilPrompt,church:churchPrompt,patron:civilPatronDM})', {
    HOUSES: { test: ['Vertrauliches Haus'] }, court: () => ({ traitor: 'test' }), STY: () => ({ arc }),
    inPrologue: () => false, arcNow: () => ({ a: { id: portal ? 'portal' : 'story' } }),
    H: () => ({ origin: 'knappe' }), S: { flags: {} },
  },
);
assert.doesNotMatch(civil(), /Vertrauliches Haus/);
assert.equal(patron(), '');
assert.doesNotMatch(church(), /Vertrauliches Haus|Großmeister der Grauen Kapuzen ist/);
arc.act = 2;
assert.doesNotMatch(civil(), /Vertrauliches Haus/);
assert.match(church(), /Erste Andeutungen über den Dreizehnten/);
arc.done.push('k3a');
assert.match(patron(), /Vertrauliches Haus/);
assert.match(civil(), /Vertrauliches Haus/);
assert.match(church(), /Vertrauliches Haus/);
portal = true;
assert.match(church(), /Großmeister der Grauen Kapuzen ist/);
