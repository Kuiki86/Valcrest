import test from 'node:test';
import A from 'node:assert/strict';
import * as T from './tjost.mjs';
// A rider with a hand that is late, unsure in the beat and early or late with the strike.
function ride(stage,seed,{beat=.06,lag=.1,miss=.015,moment=.12,zone='schild',spur=true}={}){
 const g=T.tilt(stage,seed);let n=seed*7919>>>0;const r=()=>{n=Math.imul(n^n>>>15,2246822519)+1>>>0;return n/4294967296*2-1};let plan=[],seen=[],off=[0,0];
 for(let k=0;k<60*80&&g.status==='active';k++){
  if(g.phase==='takt'){if(g.t<T.STEP*1.5||!plan.length&&!g.taps.length&&g.t<.2)plan=Array.from({length:T.SCHLAEGE},(_,i)=>T.beatTime(i)+r()*beat);if(spur&&plan.length&&g.t>=plan[0]){plan.shift();T.spur(g)}T.tiltStep(g,null);continue}
  if(g.phase==='ritt'){const q=T.rider(g),z=T.ZONEN.find(z=>z.id===zone);if(k%20===0)off=[r()*miss,r()*miss];seen.push([q.x+z.dx*q.k+off[0],q.y+z.dy*q.k+off[1]]);const late=Math.round(lag/T.STEP),a=seen[Math.max(0,seen.length-1-late)];T.tiltStep(g,g.s.ride-g.t>moment?a:null);continue}
  seen=[];plan=[];T.tiltStep(g,null)}
 A.notEqual(g.status,'active');return g;
}
test('a practised hand wins against everyone, an idle one against nobody',()=>{
 for(let st=1;st<=3;st++){let ok=0,helm=0;for(let seed=1;seed<=200;seed++){ok+=ride(st,seed).status==='passed';helm+=ride(st,seed,{zone:'helm'}).runs.filter(q=>q.zone==='helm').length;
   A.equal(ride(st,seed,{zone:'ross'}).points,0);if(st>1)A.equal(ride(st,seed,{spur:false,moment:-1}).status,'failed')}
  A.ok(ok>=(st<3?150:120),st+' won '+ok);if(st<3)A.ok(helm>=150,st+' helmets '+helm)}
 const g=T.tilt(1,1);while(g.status==='active')T.tiltStep(g,null);A.equal(g.points,0);
});
test('rhythm gives speed, haste takes it, a beat counts once',()=>{const g=T.tilt(1,5);while(g.t<T.beatTime(0))T.tiltStep(g,null);A.equal(T.spur(g),true);A.equal(T.spur(g),false);const v=g.speed;A.ok(v<.4);while(g.t<T.beatTime(1)-.25)T.tiltStep(g,null);T.spur(g);A.ok(g.speed<v)});
test('a lance only breaks with speed and a strike in time; the horse is never a target',()=>{
 for(let seed=1;seed<60;seed++){for(const q of ride(2,seed,{spur:false}).runs)A.equal(q.broke,false);for(const q of ride(2,seed,{moment:.6}).runs)A.equal(q.broke,false);for(const q of ride(2,seed).runs)A.ok(q.points<=4&&q.points>=-1)}
 A.equal(T.ZONEN.find(z=>z.id==='ross').points,-1);
});
