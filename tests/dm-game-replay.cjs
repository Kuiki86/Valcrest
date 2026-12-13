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
      || !Array.isArray(expected) || expected.some(code => typeof code !== 'string' || !/^(field|quote|straight|narr|opts|sprung|floskel|parse)$/.test(code))) {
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

function compareReplays(baseline, candidate) {
  if (!baseline.length) throw new Error('Keine Replay-Fälle');
  const before = replay(baseline);
  const after = new Map(replay(candidate).map(row => [row.id, row]));
  const cases = new Map(candidate.map(row => [row.id, row]));
  if (before.length !== after.size) throw new Error('Unvollständige Replay-Paare');
  const results = before.map((row, i) => {
    const next = after.get(row.id);
    const input = baseline[i];
    const other = cases.get(row.id);
    if (!next || ['action', 'previous', 'scene'].some(key => (input[key] ?? '') !== (other[key] ?? ''))
      || JSON.stringify([...new Set(input.expected)].sort()) !== JSON.stringify([...new Set(other.expected)].sort())) {
      throw new Error('Abweichender Spielkontext für Fall ' + row.id);
    }
    const change = row.pass === next.pass ? 'unverändert' : next.pass ? 'verbessert' : 'verschlechtert';
    const added = next.codes.filter(code => !row.codes.includes(code));
    const removed = row.codes.filter(code => !next.codes.includes(code));
    return { id: row.id, before: row.codes, after: next.codes, added, removed, change, pass: next.pass };
  });
  // Beobachtete Fehler getrennt von der Übereinstimmung mit den Sollwerten zählen.
  const counts = {};
  for (const row of results) {
    for (const code of new Set([...row.before, ...row.after])) {
      const count = counts[code] ??= {before:0, after:0, added:0, removed:0};
      for (const field of Object.keys(count)) {
        if (row[field].includes(code)) count[field]++;
      }
    }
  }
  return { results, counts, improved: results.filter(row => row.change === 'verbessert').length,
    regressed: results.filter(row => row.change === 'verschlechtert').length };
}

function compareBenchmark(cases, exports){
  const responses=new Map();
  for(const row of exports){
    if(!row||typeof row.id!=='string'||responses.has(row.id)||typeof row.response!=='string'
      ||typeof row.provider!=='string'||!row.provider||typeof row.model!=='string'||!row.model
      ||!Number.isInteger(row.max)||row.max<1)throw new Error('Ungültiger Benchmark-Export');
    responses.set(row.id,row);
  }
  const baseline=[],candidate=[];
  const measured=new Map();
  for(const {id,baselinePrompt,candidatePrompt,action,previous,scene,expected} of cases){
    if(typeof id!=='string'||!/^[a-f0-9]{16}$/.test(id))throw new Error('Ungültige Benchmark-Fall-ID');
    const before=responses.get(id+'-1'),after=responses.get(id+'-2');
    if(!before||!after)throw new Error('Benchmark-Paar fehlt: '+id);
    if(before.provider!==after.provider||before.model!==after.model||before.max!==after.max){
      throw new Error('Benchmark-Konfiguration weicht ab: '+id);
    }
    const meta={id,action,previous,scene,expected};
    baseline.push({...meta,prompt:baselinePrompt,response:before.response});
    candidate.push({...meta,prompt:candidatePrompt,response:after.response});
    const numbers=row=>{
      const {input,output}=row.usage||{};
      return [input,output].every(value=>Number.isSafeInteger(value)&&value>=0)?{input,output}:null
    };
    measured.set(id,{before:numbers(before),after:numbers(after)});
  }
  if(!cases.length||responses.size!==cases.length*2)throw new Error('Unvollständige Benchmark-Zuordnung');
  const report=compareReplays(baseline,candidate);
  const totals={pairs:0, missing:0, inputDelta:0, outputDelta:0};
  for(const row of report.results){
    row.tokens=measured.get(row.id);
    const {before,after}=row.tokens;
    if(!before||!after){
      totals.missing++;
      continue;
    }
    totals.pairs++;
    totals.inputDelta+=after.input-before.input;
    totals.outputDelta+=after.output-before.output;
  }
  report.tokens=totals;
  return report;
}

module.exports = { replay, compareReplays, compareBenchmark };

if (require.main === module) {
  const args=process.argv.slice(2);
  const benchmark=args[0]==='--benchmark';
  if(benchmark)args.shift();
  const [filename, comparison] = args;
  if (!filename||benchmark&&!comparison) throw new Error('Aufruf: node tests/dm-game-replay.cjs basis.jsonl [vergleich.jsonl] oder --benchmark faelle.jsonl export.jsonl');
  const read = file => {
    const raw = fs.readFileSync(file, 'utf8').trim();
    if (!raw) throw new Error('Keine Replay-Fälle');
    return raw.split(/\r?\n/).map(line => JSON.parse(line));
  };
  const rows = read(filename);
  const report = benchmark ? compareBenchmark(rows,read(comparison))
    : comparison ? compareReplays(rows,read(comparison)) : replay(rows);
  console.log(JSON.stringify(report, null, 2));
  if ((comparison ? report.results : report).some(row => !row.pass)) process.exitCode = 1;
}
