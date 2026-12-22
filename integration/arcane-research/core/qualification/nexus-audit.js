'use strict';const assert=require('node:assert/strict'),N=require('../nexus2/model'),C=require('../nexus2/catalog');
// Separate axial neighbor traversal with set of permitted relations; enumerate full legal palettes.
const dirs=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]],edges=new Set(C.legacyRelations.map(r=>r.from+'>'+r.to)),causes=new Set(C.legacyRelations.filter(r=>r.causal).map(r=>r.from+'>'+r.to));
function oracle(p,a){if(Object.keys(a).length>p.budget||p.requireSlots.some(k=>!Object.hasOwn(a,k))||p.pairs.some(([k,v])=>a[k]!==v))return false;
const b=Object.assign({},Object.fromEntries(Object.entries(p.fixed).map(([k,v])=>[k,v.aspect])),a),seenFrom=s=>{let visited=new Set();function visit(k){if(visited.has(k)||!b[k])return;visited.add(k);let [q,r]=k.split(',').map(Number);for(const [x,y] of dirs){let next=`${q+x},${r+y}`;if((p.causal?causes:edges).has(b[k]+'>'+b[next]))visit(next);}}visit(s);return visited;};
if(p.sources.some(s=>p.targets.some(t=>!seenFrom(s).has(t))))return false;
return !p.cycle||(p.targets.every(t=>seenFrom(t).has(p.sources[0]))&&new Set([p.sources[0],...p.targets].map(k=>b[k])).size===p.targets.length+1);}
const rows=[],key=a=>JSON.stringify(Object.entries(a).sort());
for(let type=0;type<C.types.length;type++)for(let tier=N.minTiers[type];tier<=5;tier++){let seed=17,p=N.generate(type,tier,seed),keys=Object.keys(p.slots),best=Infinity,solutions=[],checked=0,accepted=0;
assert(!Object.keys(p.fixed).some(k=>keys.includes(k)));for(const k of [...Object.keys(p.fixed),...keys]){let [q,r]=k.split(',').map(Number);assert(Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))<=tier);}
function scan(i,a){if(i<keys.length){scan(i+1,a);for(const v of p.slots[keys[i]].allowed){a[keys[i]]=v;scan(i+1,a);delete a[keys[i]];}return;}checked++;const valid=oracle(p,a);assert.equal(N.evaluate(p,a).ok,valid,`${type}/${tier} ${key(a)}`);if(valid){accepted++;let count=Object.keys(a).length;if(count<best){best=count;solutions=[];}if(count===best)solutions.push(key(a));}}
scan(0,{});let s=N.solve(p);assert.equal(s.minimum,best);assert.deepEqual(s.solutions.map(key).sort(),solutions.sort());rows.push({type:C.types[type],tier,seed,slots:keys.length,advanced:!!p.advanced,checked,accepted,min:best,minimalSolutions:solutions.length});}
console.log(JSON.stringify({cases:rows.length,checked:rows.reduce((s,x)=>s+x.checked,0),rows,status:'PASS'},null,2));

