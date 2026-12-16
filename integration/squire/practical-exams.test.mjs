import {createPracticalExamEngine} from './practical-exams.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
function test(create){
 const x=create();let n=0;const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(`check ${n+1}: ${JSON.stringify(a)} != ${JSON.stringify(b)}`);n++};
 eq(x.ids.length,12);eq(x.project("bad",0),null);eq(x.project("WML-01",-1),null);eq(x.project("WML-01",2.5),null);eq(x.project("WML-01",2**32),null);
 for(const id of x.ids)for(let seed=0;seed<128;seed++){
  const p=x.project(id,seed),s=x.solve(id,seed,2);
  eq(p,x.project(id,seed));eq(s.length,2);eq(new Set(s.map(a=>[...a].sort().join("|"))).size,2);
  for(const a of s){const r=x.evaluate(id,seed,a);eq(r.ok,true);eq(r.passed,true);eq(r.authorizing,false);eq(r.remaining>=0,true);for(let i=0;i<a.length;i++){const reduced=x.evaluate(id,seed,a.filter((_,j)=>j!==i));eq(reduced.ok===true&&reduced.passed===true,false);}}
  eq(x.evaluate(id,seed,[]).passed,false);eq(x.evaluate(id,seed,["unknown"]).ok,false);eq(x.evaluate(id,seed,[p.actions[0].id,p.actions[0].id]).ok,false);
  eq(p.actions.some(a=>Object.hasOwn(a,"provides")),false);
 }
 eq(x.evaluate("WML-01",0,["follow"]).ok,false);
 eq(x.evaluate("WML-01",0,["guess","inspect","withdraw"]).passed,false);
 eq(x.solve("WML-01",0,0),[]);eq(x.evaluate("WML-01",0,null).ok,false);
 return n;
}
const x=createPracticalExamEngine();const lessons=JSON.parse(readFileSync(new URL('./wild-martial-lessons.json',import.meta.url),'utf8'));assert.deepEqual([...x.ids].sort(),lessons.lessons.map(l=>l.id).sort());
console.log(test(createPracticalExamEngine)+' assertions plus real curriculum ID coverage passed');
