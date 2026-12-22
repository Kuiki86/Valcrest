import test from 'node:test';
import A from 'node:assert/strict';
import {MASTERS,STEP,WINDOW,createDuel,answer,strike,duelStep} from './waffengang.mjs';
// A fighter who sees the weapon, needs some time to react and then answers and strikes.
function fight(stage,seed,{react=.32,aim=.45,wait=.3,err=0}={}){
 const g=createDuel(stage,seed);let seen=null,since=0,open=0,n=0;
 while(g.status==='active'&&n++<60*240){if(g.phase==='wind'){const k=g.blows+g.show;if(k!==seen){seen=k;since=0}else since+=STEP;if(!g.answer&&g.lock<=0&&since>=react&&g.left<=wait)answer(g,(n*7919%100)<err*100?'left':g.show);open=0}else if(g.phase==='open'){open+=STEP;if(open>=aim){strike(g,g.spots[0]);open=.12}}duelStep(g)}
 return g}
test('every master can be beaten with an ordinary reaction, also his feints; the duel stays short',()=>{
 for(const m of MASTERS)for(let seed=0;seed<200;seed++){const g=fight(m.id,seed);A.equal(g.status,'passed',m.key+' '+seed);A.equal(g.lives,3,m.key+' '+seed);A.ok(g.t<75,m.key+' '+g.t)}
});
test('standing still, spamming one side, answering blindly early or only striking loses',()=>{
 for(const m of MASTERS)for(let seed=0;seed<60;seed++){
  for(const act of [()=>{},(g,n)=>n%6===0&&answer(g,'left'),(g,n)=>strike(g,n%5),(g)=>answer(g,'up')]){const g=createDuel(m.id,seed);let n=0;while(g.status==='active'&&n<60*200){act(g,n++);duelStep(g)}A.equal(g.status,'failed',m.key)}}
});
test('an answer counts only in the window; a perfect parry opens two spots; a wrong side hurts once',()=>{
 const upto=(g,t)=>{while(!(g.phase==='wind'&&g.left<=t))duelStep(g)};
 let g=createDuel(1,3);upto(g,.7);A.equal(answer(g,g.dir),'early');A.ok(g.lock>0);A.equal(g.answer,null);
 g=createDuel(1,3);upto(g,WINDOW-.02);A.equal(answer(g,g.dir),'ok');A.equal(answer(g,g.dir),null);while(g.phase==='wind')duelStep(g);A.equal(g.phase,'open');A.equal(g.spots.length,1);const f=g.foe;A.equal(strike(g,g.spots[0]===0?1:0),'guard');A.equal(strike(g,g.spots[0]),'hit');A.equal(g.foe,f-1);A.equal(strike(g,0),'guard');
 g=createDuel(1,3);upto(g,.1);A.equal(answer(g,g.dir),'perfect');while(g.phase==='wind')duelStep(g);A.equal(g.spots.length,2);A.equal(new Set(g.spots).size,2);
 g=createDuel(1,3);upto(g,.3);A.equal(answer(g,['left','right','up'].find(d=>d!==g.dir)),'wrong');while(g.phase==='wind')duelStep(g);A.equal(g.lives,2);
});
test('only Theron feints, and the change leaves time to react',()=>{
 for(const m of MASTERS){let feints=0,combos=0;for(let seed=0;seed<80;seed++){const g=createDuel(m.id,seed);let b=0;for(let i=0;i<60*30&&g.status==='active';i++){if(g.phase==='wind'&&g.blows!==b){b=g.blows;combos+=g.count>1;if(g.switchAt!==null){feints++;A.notEqual(g.show,g.dir);A.ok(g.switchAt>=.36)}}if(g.phase==='wind'&&g.left<.3&&!g.answer)answer(g,g.dir);if(g.phase==='open')strike(g,g.spots[0]);duelStep(g)}}
  A.equal(feints>0,m.feint>0);A.equal(combos>0,m.combo>0)}
});
