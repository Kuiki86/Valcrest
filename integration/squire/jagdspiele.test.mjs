import test from 'node:test';
import A from 'node:assert/strict';
import * as J from './jagdspiele.mjs';
// Hands with a limited speed: rub at a given pace, blow by looking at the flame.
function light(stage,speed,seed=1,keen=true){const g=J.fire(stage,seed);let blow=false;while(g.status==='active'){if(keen)blow=g.flame<(blow?72:56);J.fireStep(g,speed*J.STEP*(g.phase==='reiben'?1:0),blow)}return g}
test('fire: an even pace lights it in every stage, too slow or too fast does not, and haste blows out the embers',()=>{
 for(let st=1;st<=3;st++)for(let seed=1;seed<30;seed++){for(const v of [1.8,3,4.2]){const g=light(st,v,seed);A.equal(g.status,'passed',st+' '+v);A.ok(g.t<g.s.seconds-6)}A.equal(light(st,.5,seed).status,'failed');A.equal(light(st,9,seed).status,'failed')}
 const g=J.fire(1);while(g.phase==='reiben')J.fireStep(g,3*J.STEP,false);for(let i=0;i<200&&g.phase==='pusten';i++)J.fireStep(g,0,true);A.equal(g.phase,'reiben');A.match(g.message,/zerstoben/);A.ok(g.heat<100);
});
function duel(stage,seed,react,careful=1){const g=J.shooting(stage,seed);while(g.status==='active'){for(const f of J.visible(g))if(g.t-f.at>=react&&(!f.friend||!careful))J.shootAt(g,f.place);J.shootingStep(g)}return g}
test('quick shooting: enough straw men for everyone, a reaction of 0.6 s passes, waiting or hitting friends does not',()=>{
 for(let st=1;st<=3;st++)for(let seed=0;seed<200;seed++){const g=J.shooting(st,seed),foes=g.fig.filter(f=>!f.friend).length;A.ok(foes>=g.s.need+3,st+' '+foes);A.equal(g.fig.length,g.s.count);
  for(const f of g.fig)A.ok(!g.fig.some(o=>o.id!==f.id&&o.place===f.place&&o.at<f.until&&f.at<o.until),'one figure per place');
  A.equal(duel(st,seed,.6).status,'passed');A.equal(duel(st,seed,9).status,'failed');const wild=duel(st,seed,.4,0);A.equal(wild.bad,Math.min(wild.fig.filter(f=>f.friend).length,3));if(st>1)A.equal(wild.status,'failed')}
 const g=J.shooting(1,1);A.equal(J.shootAt(g,0),'miss');A.equal(g.miss,1);A.equal(g.status,'active');
});
// A runner who decides late (0.55 s before the row) and needs time for every lane.
function run(stage,seed,brain=true){const g=J.forest(stage,seed);let last=null;while(g.status==='active'){const w=g.rows.find(w=>!w.done);if(brain&&w&&w!==last&&(w.z-g.z)/g.v<.55){last=w;const cost=l=>{const b=w.row.find(b=>b.lane===l);return Math.abs(l-g.lane)*2+(!b?0:b.kind==='dicht'?99:1)},l=[-1,0,1].sort((a,b)=>cost(a)-cost(b))[0];while(g.lane!==l)J.steer(g,g.lane<l?'right':'left');g.plan=w.row.find(b=>b.lane===l)?.kind}
  if(brain&&w&&g.plan&&(w.z-g.z)/g.v<(g.plan==='tief'?.3:.25)){J.steer(g,g.plan==='tief'?'up':'down');g.plan=null}J.runStep(g)}return g}
test('forest run: every course has a way through for a late runner, standing still falls three times',()=>{
 for(let st=1;st<=3;st++)for(let seed=0;seed<200;seed++){const g=run(st,seed);A.equal(g.status,'passed',st+' '+seed+' '+g.falls);A.equal(g.falls,0,st+' '+seed);A.ok(g.t<g.s.seconds+8&&g.t>g.s.seconds-8,'time '+g.t);A.ok(g.rows.every(w=>new Set(w.row.map(b=>b.lane)).size===w.row.length&&!(w.row.length===3&&w.row.every(b=>b.kind==='dicht'))))}
 let failed=0;for(let seed=0;seed<60;seed++)failed+=run(3,seed,false).status==='failed';A.ok(failed>55);
});
