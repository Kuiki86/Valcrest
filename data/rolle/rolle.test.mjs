import test from 'node:test';import A from 'node:assert/strict';import * as R from './rolle.mjs';import {ABLAUF,phase,BLAETTER,FIGUREN} from './bewegung.mjs';import {statSync} from 'node:fs';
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
test('pincer: two bolts at once, exactly one side is right, and it is shown before the shot',()=>{let n=0;for(let i=0;i<40;i++){const g=R.runde('z'+i,3);while(g.status==='active'){const z=g.ziele.find(z=>z.zange&&z.flug!=null&&z.gesamt-z.flug<R.STEP*1.5);if(z&&!g.rollt){n++;const frei=R.wege(g).filter(d=>!z.bahnen.includes(g.bahn+d));A.ok(frei.length>=1);if(z.bahnen.length===2&&!g.kisten.includes(z.bahnen[1])){A.equal(frei.length,1,'one side only');R.rolle(g,frei[0])}}
   const w=g.ziele.find(z=>z.zange&&z.flug==null);if(w){const b=R.nebenbahn(g,w);A.ok(b==null||Math.abs(b-g.bahn)===1)}g.treffer=0;R.schritt(g)}}A.ok(n>60,'pincers '+n)});
test('a crate breaks at the first hit, a barrel at the second, and the lane is free afterwards',()=>{
 const schuss=(g,bahn)=>{g.ziele=[{magie:true,zange:false,nr:1,flug:R.STEP/2,gesamt:.7,bahnen:[bahn]}];g.neu=[];R.schritt(g);return g.neu.map(e=>e.art).filter(a=>a==='riss'||a==='splitter')};
 const g=R.runde('k',1);g.naechster=99;g.kisten=[1,3];g.art={1:'kiste',3:'fass'};g.ganz={1:R.HALT.kiste,3:R.HALT.fass};
 A.deepEqual(R.wege(g),[]);A.deepEqual(schuss(g,1),['splitter']);A.deepEqual(R.wege(g),[-1]);A.deepEqual(schuss(g,3),['riss']);A.deepEqual(R.wege(g),[-1]);A.deepEqual(schuss(g,3),['splitter']);A.deepEqual(R.wege(g),[-1,1]);A.equal(g.zerbrochen,2)});
test('crates really get hit in the later lessons',()=>{for(const s of [2,3]){let n=0;for(let i=0;i<30;i++)n+=spiel('h'+i,s,.3).zerbrochen;A.ok(n>=15,s+': '+n)}});
test('painted movement: every sheet is there and light, the poses follow each other without a gap',()=>{
 for(const f of FIGUREN)for(const b of BLAETTER){const n=statSync(new URL(`../../assets/bewegung/${f}_${b}.webp`,import.meta.url)).size;A.ok(n>40e3&&n<220e3,f+'_'+b+' '+n)}
 for(const [was,l] of Object.entries(ABLAUF)){A.equal(l.at(-1)[0],1);const seh=[];for(let t=0;t<=1.0001;t+=.01){const p=phase(was,t);A.ok(BLAETTER.includes(p.blatt)&&p.nr>=1&&p.nr<=6&&Math.abs(p.dreh)<=.5,was+' '+t);const k=p.blatt+p.nr;if(seh.at(-1)!==k)seh.push(k)}A.deepEqual(seh,l.map(x=>x[1]+x[2]))}
 A.equal(phase('ausweichen',-1).nr,2);A.equal(phase('ausweichen',2).nr,6)});
