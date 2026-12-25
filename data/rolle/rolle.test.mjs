import test from 'node:test';import A from 'node:assert/strict';import * as R from './rolle.mjs';
test('chance: 15, 25, 40 less twice the armour class of the worn armour, never below zero',()=>{
 A.deepEqual([0,1,2,3].map(r=>R.chance(r)),[0,15,25,40]);A.deepEqual([1,2,3].map(r=>R.chance(r,3)),[9,19,34]);A.equal(R.chance(3,6),28);A.equal(R.chance(1,8),0);A.equal(R.chance(0,0),0)});
test('the sides stand across the shot, in all eight directions',()=>{
 for(const [dx,dy] of [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]])for(const n of [1,4]){const s=R.seiten([5,5],[5+dx*n,5+dy*n]);A.equal(s.length,2);for(const [x,y] of s){A.ok((x-5)*dx+(y-5)*dy===0,'across '+dx+','+dy);A.equal(Math.max(Math.abs(x-5),Math.abs(y-5)),1)}A.notDeepEqual(s[0],s[1])}
 A.deepEqual(R.seiten([2,2],[2,2]),[])});
test('every arrangement of crates leaves each free lane a free neighbour',()=>{A.ok(R.ANORDNUNG.length>=4);for(const k of R.ANORDNUNG)for(let b=0;b<R.BAHNEN;b++)if(!k.includes(b))A.ok([b-1,b+1].some(n=>n>=0&&n<R.BAHNEN&&!k.includes(n)))});
// a player with a reaction time: rolls out of the marked lanes as soon as he has seen the shot
function spiel(id,stufe,sicht,{dumm=false}={}){const g=R.runde(id,stufe);let n=0;while(g.status==='active'&&n++<60*120){const z=g.ziele.filter(z=>z.flug!=null&&z.gesamt-z.flug>=sicht&&z.bahnen.includes(g.bahn)).sort((a,b)=>a.flug-b.flug)[0];
  if(z){const w=R.wege(g).filter(d=>!g.ziele.some(q=>q.flug!=null&&q.bahnen.includes(g.bahn+d)&&q.flug>0));if(w.length&&!dumm)R.rolle(g,w[0])}R.schritt(g)}A.notEqual(g.status,'active');return g}
test('a player who reacts in a quarter of a second passes every lesson; standing still fails',()=>{
 for(const s of [1,2,3])for(let i=0;i<60;i++){const g=spiel('a'+i,s,.25);A.equal(g.status,'passed',s+'/'+i+' hits '+g.treffer);A.ok(R.echt(g,'a'+i,s));A.ok(!R.echt(g,'x',s));A.ok(!R.echt(g,'a'+i,s%3+1));A.equal(spiel('a'+i,s,.25,{dumm:true}).status,'failed')}});
test('slow hands pass the first lesson but not the last',()=>{const q=(s,t)=>Array.from({length:60},(_,i)=>spiel('b'+i,s,t).status==='passed').filter(Boolean).length;A.ok(q(1,.6)>55);A.ok(q(3,.6)<15)});
test('there is a way out of every single shot',()=>{for(const s of [2,3])for(let i=0;i<80;i++){const g=R.runde('w'+i,s),r=Math.sin;let n=0;while(g.status==='active'&&n++<6000){for(const z of g.ziele)if(z.flug!=null&&z.gesamt-z.flug<R.STEP*1.5&&z.bahnen.includes(g.bahn)&&!g.rollt){const w=R.wege(g).filter(d=>!z.bahnen.includes(g.bahn+d));A.ok(w.length,'way out')}if(n%47===0)R.rolle(g,r(n*i)>0?1:-1);g.treffer=0;R.schritt(g)}}});
test('blocked side: no roll, a short stumble, and rolling early does not shake off the aim',()=>{const g=R.runde('k',1);g.kisten=[3];A.equal(R.rolle(g,1),false);A.equal(g.bahn,2);A.ok(g.ruhe>0);A.ok(g.neu.some(e=>e.art==='versperrt'));g.ruhe=0;
 while(!g.ziele.length)R.schritt(g);A.equal(R.rolle(g,-1),true);while(g.ziele[0]?.flug==null)R.schritt(g);A.deepEqual(g.ziele[0].bahnen,[1],'the dummy follows until it shoots')});
