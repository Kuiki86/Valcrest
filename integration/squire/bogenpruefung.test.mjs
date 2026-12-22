import test from 'node:test';
import A from 'node:assert/strict';
import * as B from './bogenpruefung.mjs';
import * as P from './wurfphysik.mjs';
// Solution search as in the design tool: coarse aim, a few best states per arrow.
export function solve(task,beam=5){
 let level=[{g:B.createGame(task),s:[]}];
 for(let n=0;n<task.arrows.length;n++){const next=[];for(const {g,s} of level)for(let a=-.1;a<=1.3;a+=.04)for(const power of [1,.85,.7])for(const split of g.left[0]==='dreifach'?[.25,.5,.7,.9]:[undefined]){const z={angle:+a.toFixed(3),power,split},c=structuredClone(g);if(B.play(c,z)==='passed')return [...s,z];next.push({g:c,s:[...s,z],v:B.standing(c)+c.world.bodies.filter(b=>!b.dead).length*.02})}
  next.sort((a,b)=>a.v-b.v);level=next.slice(0,beam)}return null;
}
test('a tower of eight crates stands, a push moves only the upper ones, bodies fall asleep',()=>{
 const g=P.body({id:'g',x:800,y:750,shape:P.box(3000,100),fixed:true}),s=Array.from({length:8},(_,i)=>P.body({id:'k'+i,x:600+i%2,y:670-i*60,shape:P.box(60,60)})),w=P.world([g,...s]);s.forEach(P.wake);
 for(let i=0;i<720;i++)P.step(w);s.forEach((b,i)=>{A.ok(Math.abs(b.y-(670-i*60))<1.5&&Math.abs(b.a)<.02);A.equal(b.awake,false)});
 P.impulse(s[7],{x:3000,y:0},s[7]);for(let i=0;i<720;i++)P.step(w);A.ok(s[7].x>900);A.ok(Math.abs(s[0].x-600)<4);A.equal(P.moving(w),false);
});
test('nine tasks: three per stage, stand by themselves, need an arrow and are solvable with the given arrows',()=>{
 A.deepEqual(B.TASKS.map(t=>t.stage),[1,1,1,2,2,2,3,3,3]);
 for(const t of B.TASKS){const g=B.createGame(t),n=B.standing(g);A.ok(n>=2);
  for(const b of g.world.bodies)if(b.im)b.awake=true;for(let i=0;i<600;i++)B.advance(g);A.equal(B.standing(g),n,t.id+' stands');A.equal(g.status,'active');
  const s=solve(t);A.ok(s&&s.length<=t.arrows.length,t.id);const a=B.createGame(t),b=B.createGame(t);for(const z of s){B.play(a,z);B.play(b,z)}A.equal(a.status,'passed',t.id);
  A.deepEqual(a.world.bodies.map(x=>[x.x,x.y,x.a]),b.world.bodies.map(x=>[x.x,x.y,x.a]),'same shots, same result')}
});
test('no arrow left and a target standing means failed; a shot into the air changes nothing else',()=>{
 const g=B.createGame(B.TASKS[0]);while(g.left.length)B.play(g,{angle:1.4,power:.25});A.equal(g.status,'failed');A.equal(B.standing(g),3);A.equal(B.shoot(g,.2,1),false);
});
test('arrow kinds: rope is cut, powder explodes from fire, triple arrow splits once, wind bends the flight',()=>{
 let cut=0,fall=0;for(let a=.3;a<1.3;a+=.01){const g=B.createGame(B.TASKS.find(t=>t.id==='2a'));B.play(g,{angle:a,power:1});if(g.world.ropes.some(q=>q.cut)){cut++;fall+=B.standing(g)<2}}A.ok(cut>0,'a rope can be hit');A.ok(fall>0,'and the log then falls on a target');
 const d=B.createGame(B.TASKS.find(t=>t.id==='3b'));A.equal(B.split(d),false);B.shoot(d,.4,1);for(let i=0;i<20;i++)B.advance(d);A.equal(B.split(d),true);A.equal(d.flying.length,3);A.equal(B.split(d),false);
 const end=t=>B.preview(B.createGame(t),.6,1,3).at(-1).x;const calm=end(B.TASKS[0]),windy=end(B.TASKS.find(t=>t.id==='3a'));A.ok(windy<calm-150,windy+' '+calm);
 let boom=0;for(let a=-.1;a<1.3;a+=.03){const g=B.createGame(B.TASKS.find(t=>t.id==='2b'));B.play(g,{angle:a,power:1});boom+=g.world.bodies.some(b=>b.kind==='pulver'&&b.dead)}A.ok(boom>0);
});
test('every single shot comes to an end, also when one blast swallows another fire',()=>{
 for(const t of B.TASKS)for(let a=-.1;a<1.35;a+=.05)for(const power of [1,.75]){const g=B.createGame(t);while(g.left.length&&g.status==='active'){A.equal(B.shoot(g,a,power),true,t.id+' '+a);let i=0;for(;i<120*15&&g.status==='active'&&B.busy(g);i++)B.advance(g);A.ok(i<120*15,t.id+' '+a+' ends')}}
});
