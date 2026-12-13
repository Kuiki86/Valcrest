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

assert.equal(reveal('courtTraitor','Haus',{arc:{done:'k3a'}}),'');
assert.equal(reveal('courtTraitor','Haus',{arc:{done:{}}}),'');

const places = fs.readFileSync(path.join(__dirname, '../data/app/05-orte-darstellung.js'), 'utf8');
const state = {memory:[],log:[]};
let xp = 0;
const clues = vm.runInNewContext(
  places.slice(places.indexOf('const CLUES='), places.indexOf('const VALUES=',places.indexOf('const CLUES='))) +
  '\n({ids:storyClueIds,reveals:storyClueReveals,record:storyRecordClue,table:CLUES})',
  {S:state, gainXP:amount=>{xp+=amount}},
);
const story = {clues:['m1','m1','constructor',null,'unknown']};
const chips = [];
assert.deepEqual(Array.from(clues.ids(story)), ['m1']);
assert.equal(clues.reveals(clues.ids(story)).length,0);
for (const id of ['m2','constructor',['m1'],null]) clues.record(story,id,'gosse',chips);
assert.equal(chips.length,0);
for (const [id,[district]] of Object.entries(clues.table)) {
  clues.record(story,id,district,chips);
  clues.record(story,id,district,chips);
  const known = clues.ids(story);
  const thresholds = [3,6,8].filter(n=>n<=known.length);
  assert.deepEqual(Array.from(clues.reveals(known),row=>row[0]),thresholds);
  assert.equal(xp,thresholds.length*40);
}
assert.equal(chips.length,7);
assert.equal(state.memory.length,7);
assert.equal(state.log.length,3);
