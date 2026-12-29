'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// Offline on Node 22 CI. Missing parser must fail the gate.
function parser() {
  try { return require('acorn'); }
  catch {
    const source = process.binding('natives')['internal/deps/acorn/acorn/dist/acorn'];
    assert.ok(source, 'Node bundled parser missing');
    const mod = {exports:{}};
    new Function('exports','module',source)(mod.exports,mod);
    return mod.exports;
  }
}
const acorn = parser();
const comparisons = new Set(['<','>','<=','>=','==','===','!=','!==']);
function children(node) {
  return Object.values(node).flatMap(v => Array.isArray(v)
    ? v.filter(x => x?.type) : v?.type ? [v] : []);
}
function containsAC(node) {
  if (node.type==='MemberExpression' && (node.computed
    ? node.property.type==='Literal' && node.property.value==='ac'
    : node.property.name==='ac')) return true;
  return children(node).some(containsAC);
}
function scan(source,file) {
  const tree = acorn.parse(source,{ecmaVersion:'latest',sourceType:'script',allowReturnOutsideFunction:true,locations:true});
  const findings = [];
  let calls = 0;
  function visit(node,fn) {
    if (node.type==='FunctionDeclaration') fn=node.id?.name;
    if (node.type==='CallExpression' && node.callee.name==='attackTargetCheck') calls++;
    if (node.type==='BinaryExpression' && comparisons.has(node.operator)
        && (containsAC(node.left)||containsAC(node.right))) {
      const snippet=source.slice(node.start,node.end);
      // The sole exception classifies heavy armor in the item registry.
      if (!(file==='01-basis.js' && snippet==='IT[i.def].ac>=4')) {
        findings.push({file,line:node.loc.start.line,fn,snippet});
      }
    }
    for (const child of children(node)) visit(child,fn);
  }
  visit(tree,'');
  return {findings,calls};
}
const folder=path.resolve(process.argv[2]||'../host','data/app');
const files=fs.readdirSync(folder).filter(f=>f.endsWith('.js'));
const offenders=[];
let count=0;
for (const file of files) {
  const src=fs.readFileSync(path.join(folder,file),'utf8');
  const {findings,calls}=scan(src,file);
  offenders.push(...findings);
  if (file==='04j-npc-profile.js') continue;
  assert.ok(!/npcProfileAttackOffset|npcProfileAttackTotal/.test(src),file+' contains deprecated offset');
  assert.ok(!/npcProfile[^\n;]*?\?\s*-11\b/.test(src),file+' inline offset');
  count+=calls;
}
const mutations=[
  'if(total >= t.ac) hit();','if(t.ac > total) miss();',
  'if(roll < Math.ceil(t.ac/2)) miss();','if(roll < actor["ac"]) miss();',
  'if(roll >= enemy?.ac) hit();','if(roll >= e.ac - charges) hit();',
  'if (attackTargetCheck(e, r, r+b).total >= e.ac) hit();',
];
for (const src of mutations) assert.equal(scan(src,'mutation.js').findings.length,1,src);
assert.equal(scan('// attackTargetCheck()\n"attackTargetCheck()";','mutation.js').calls,0);
assert.ok(count>=15,'expected real attack routing call sites');
assert.deepEqual(offenders,[],'Direct .ac comparison bypass detected; use attackTargetCheck');
console.log(JSON.stringify({files:files.length,routedCallSites:count,negativeControls:mutations.length,scope:'AST scan of direct .ac comparisons, all app files'}));
