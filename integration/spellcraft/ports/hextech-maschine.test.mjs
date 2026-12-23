import test from 'node:test';
import A from 'node:assert/strict';
import * as M from './hextech-maschine.mjs';
import {RAETSEL,STUFEN} from './hextech-raetsel.mjs';
test('eighteen puzzles: each has a checked solution with allowed parts, none solves itself',()=>{
 A.equal(RAETSEL.length,18);A.equal(new Set(RAETSEL.map(r=>r.id)).size,18);for(const [n,k] of [[1,4],[2,4],[3,4],[4,6]])A.equal(RAETSEL.filter(r=>r.stufe===n).length,k);A.equal(STUFEN.length,4);
 for(const L of RAETSEL){
  A.equal(M.run(L,[]).status,'failed',L.id+' without parts');const used={};for(const p of L.solution){used[p.type]=(used[p.type]??0)+1;A.ok(M.fits(L,L.solution,p),L.id);A.ok(p.x%M.GRID===0&&p.y%M.GRID===0&&p.dir<M.TEILE[p.type].turn)}
  for(const [k,n] of Object.entries(used))A.ok(n<=L.parts[k],L.id+' '+k);const w=M.run(L,L.solution);A.equal(w.status,'passed',L.id);A.ok(w.t<M.LIMIT);A.equal(M.run(L,L.solution).t,w.t,'same machine, same result');
  // there is room for a hand that is not exact
  let near=0,all=0;L.solution.forEach((p,i)=>{for(const [x,y] of [[10,0],[-10,0],[0,10],[0,-10]]){all++;near+=M.run(L,L.solution.map((q,j)=>j===i?{...q,x:q.x+x,y:q.y+y}:q)).status==='passed'}});A.ok(near>=all*.4,L.id+' '+near+'/'+all);
  for(const t of [L.title,L.text,L.lehre])A.ok(t.length>5&&t.length<130)}
});
const free=(balls,fixed=[],walls=[])=>M.build({balls,walls,fixed,goals:[{x:-999,y:0,w:1,kind:balls[0].kind}]},[]),steps=(w,s)=>{for(let i=0;i<s*240;i++)M.tick(w);return w};
test('physics says what the lessons say',()=>{
 // no force: straight on at the same speed
 let w=steps(free([{kind:'silber',x:200,y:200,vx:60}],[{type:'schwebe',x:200,y:200,dir:0}]),.8);A.ok(Math.abs(w.balls[0].vx-60)<1e-9&&w.balls[0].vy===0);
 // same force: acceleration goes with one over the mass, size does not matter
 const a=k=>{const q=free([{kind:k,x:200,y:200}],[{type:'kraft',x:200,y:200,dir:0}]);M.tick(q);return q.balls[0].vx};A.ok(Math.abs(a('silber')/a('blei')-4)<1e-9);A.ok(Math.abs(a('kork')/a('glas')-2)<1e-9);
 // collision: momentum stays, equal masses swap it
 w=free([{kind:'blei',x:100,y:100,vx:200},{kind:'silber',x:140,y:100}],[{type:'schwebe',x:120,y:100,dir:0}]);const p=q=>q.balls.reduce((s,b)=>s+b.m*b.vx,0),p0=p(w);steps(w,.12);A.ok(Math.abs(p(w)-p0)<1e-6);A.ok(w.balls[1].vx>200&&w.balls[0].vx<200);
 w=steps(free([{kind:'silber',x:100,y:100,vx:200},{kind:'silber',x:140,y:100}],[{type:'schwebe',x:120,y:100,dir:0}]),.12);A.ok(w.balls[0].vx<30&&w.balls[1].vx>170);
 // gates keep speed and direction
 w=free([{kind:'silber',x:100,y:100,vx:150,vy:20}],[{type:'tor',x:130,y:100,dir:0},{type:'tor',x:300,y:300,dir:0}]);while(w.balls[0].x<250)M.tick(w);A.ok(Math.abs(w.balls[0].vx-150)<1e-9);
});
test('a plate needs the weight it names',()=>{for(const [kind,want] of [['blei',true],['silber',false],['kork',false]]){const w=M.build({balls:[{kind,x:100,y:60}],walls:[[50,205,150,205]],plates:[{x:100,y:200,w:80,min:4,opens:'t'}],goals:[{x:400,y:500,w:50,kind}]},[]);for(let i=0;i<240*3;i++)M.tick(w);A.equal(w.open.has('t'),want,kind)}});
test('the new parts of the fourth chamber obey the same physics',()=>{
 // ring: same factor for every ball, direction stays, passing beside it changes nothing
 for(const kind of ['kork','blei']){const w=steps(free([{kind,x:100,y:200,vx:100}],[{type:'ring',x:120,y:200,dir:2},{type:'schwebe',x:120,y:200,dir:0}]),.3);A.ok(Math.abs(w.balls[0].vx-170)<1e-9&&w.balls[0].vy===0,kind)}
 A.ok(Math.abs(steps(free([{kind:'silber',x:100,y:200,vx:100}],[{type:'ring',x:120,y:240,dir:2},{type:'schwebe',x:120,y:200,dir:0}]),.3).balls[0].vx-100)<1e-9);
 // trampoline: the lighter, the higher; lead stays down
 const top=kind=>{const w=free([{kind,x:200,y:200}],[{type:'trampolin',x:200,y:450,dir:0}]);let hit=false,m=999;for(let i=0;i<240*3&&!w.balls[0].lost;i++){M.tick(w);if(w.events.some(e=>e.type==='feder'||e.type==='wand')){if(hit)break;hit=true}if(hit)m=Math.min(m,w.balls[0].y)}return m};A.ok(top('kork')<top('glas')&&top('glas')<top('silber')&&top('silber')<top('blei')-80);
 // seesaw: the heavy one throws the light one, not the other way round
 const fling=(a,b)=>{const w=free([{kind:a,x:175,y:400},{kind:b,x:300,y:100,after:1}],[{type:'wippe',x:240,y:450,dir:0}]);let m=999;for(let i=0;i<240*3.5;i++){M.tick(w);if(w.t>1.5)m=Math.min(m,w.balls[0].y)}return m};A.ok(fling('silber','blei')<330);A.ok(fling('blei','kork')>420);
 // notched wheel: cork waits, lead turns it, the big ball does not fit but knocks it on
 const wheel=balls=>steps(free(balls,[{type:'rad',x:188,y:300,dir:0}]),7);const c=wheel([{kind:'kork',x:200,y:200}]);A.ok(c.balls[0].ride&&c.raeder[0].a===0);A.ok(!wheel([{kind:'blei',x:200,y:200}]).balls[0].ride);
 const g=wheel([{kind:'kork',x:200,y:200},{kind:'glas',x:200,y:200,after:1.5}]);A.ok(!g.balls[0].ride&&g.raeder[0].a>1&&g.balls.every(b=>b.lost));A.ok(Math.abs(g.raeder[0].a%(Math.PI/2))<.03,'rests in its detent');
});
