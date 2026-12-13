'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../data/app/02-speicher-dm.js'), 'utf8');
const start = source.indexOf('function dmNarrativeOnlyTurn(');
const end = source.indexOf('\n', source.indexOf('function buildPrompt(a){', start));
const names = ['buildPrompt0','e2DM','garDM','uaDM','bestDM','expDM','curseDM','ordDM','srtDM',
  'locDM','dmHomeChestContext','dmWorldChestContext','inputDM','sleepDM','vioDM','geoLocationDM','gCombat2NarrativeDM','rc11SceneArtifactDM',
  'rc11ContextDM','rc11ResonanceDM'];
const context = Object.fromEntries(names.map(name => [name, () => '<' + name + '>']));
Object.assign(context, { slimPrompt: text => text, DISDM: '', NOCDM2: '' });
const build = vm.runInNewContext(source.slice(start, end) + '\nbuildPrompt', context);

for (const turn of [{ kind: 'combatEnd' }, { kind: 'wake', combatFinale: {} }]) {
  const prompt = build(turn);
  assert.match(prompt, /<buildPrompt0>/);
  assert.match(prompt, /<srtDM>/);
  assert.match(prompt, /<gCombat2NarrativeDM>/);
  assert.doesNotMatch(prompt, /ordDM|rc11ContextDM|rc11ResonanceDM|rc11SceneArtifactDM/);
}
for (const turn of [{ kind: 'wake' }, { kind: 'free' }, {}]) {
  const prompt = build(turn);
  assert.match(prompt, /<ordDM>/);
  assert.match(prompt, /<rc11ContextDM>/);
}
