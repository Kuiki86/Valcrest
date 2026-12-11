'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../data/app/02-speicher-dm.js'), 'utf8');
function sourceBlock(start, end) {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from);
  if (from < 0 || to <= from) throw new Error('DM-Prüfer im Host nicht gefunden');
  return source.slice(from, to);
}
const inspect = vm.runInNewContext(
  sourceBlock('/*TOP1*/', 'function buildPrompt(a){') + '\ndmFaultsCheck',
);
const parse = vm.runInNewContext(
  sourceBlock('function repairJSON(', 'function parseJSON(') +
  source.split('\n').find(line => line.startsWith('function parseJSON(')) + '\nparseJSON',
);

function replay(rows) {
  const seen = new Set();
  return rows.map(({ id, prompt, response, action, previous, scene, expected }) => {
    if (typeof id !== 'string' || !/^[\w-]{1,60}$/.test(id) || seen.has(id)
      || typeof prompt !== 'string' || !prompt.trim() || typeof response !== 'string'
      || [action, previous, scene].some(value => value != null && typeof value !== 'string')
      || !Array.isArray(expected) || expected.some(code => !/^(field|quote|straight|narr|opts|sprung|floskel|parse)$/.test(code))) {
      throw new Error('Ungültiger Replay-Fall');
    }
    seen.add(id);
    const parsed = parse(response);
    const codes = parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? Array.from(new Set(inspect(parsed, prompt, { scene, act: action, prev: previous }).map(([code]) => code))).sort()
      : ['parse'];
    return { id, codes, pass: JSON.stringify(codes) === JSON.stringify([...new Set(expected)].sort()) };
  });
}

module.exports = { replay };

if (require.main === module) {
  const filename = process.argv[2];
  if (!filename) throw new Error('Aufruf: node tests/dm-game-replay.cjs private-faelle.jsonl');
  const raw = fs.readFileSync(filename, 'utf8').trim();
  if (!raw) throw new Error('Keine Replay-Fälle');
  const report = replay(raw.split(/\r?\n/).map(line => JSON.parse(line)));
  console.log(JSON.stringify(report, null, 2));
  if (report.some(row => !row.pass)) process.exitCode = 1;
}
