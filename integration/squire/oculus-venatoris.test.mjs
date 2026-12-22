import test from 'node:test';
import A from 'node:assert/strict';
import fs from 'node:fs';
import {STAGES,MOTIFS,decode,centre,createRound,described,pick,tick,remaining} from './oculus-venatoris.mjs';
const dir=new URL('../../assets/wimmelbild/',import.meta.url),data=JSON.parse(fs.readFileSync(new URL('szenen.json',dir)));
const letter=(r,k)=>String.fromCharCode(97+r.scene.motifs.indexOf(k));
const at=(r,k)=>{const L=letter(r,k);let best=null;r.rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]===L){let n=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)n+=r.rows[j+a]?.[i+b]===L;if(!best||n>best.n)best={n,x:i+.5,y:j+.5}}});return [r.mirror?160-best.x:best.x,best.y]};
test('nine pictures with their maps: every motif is visible enough and large enough to be tapped',()=>{
 A.equal(data.scenes.length,9);const lo={1:.55,2:.42,3:.34};
 for(const s of data.scenes){A.ok(fs.statSync(new URL('szene_'+s.id+'.webp',dir)).size>1e5);const rows=decode(s,data.cols);A.equal(rows.length,Math.floor(data.height/data.cell));
  A.deepEqual([...s.motifs].sort(),Object.keys(MOTIFS).sort());
  s.motifs.forEach((k,i)=>{A.ok(s.visible[k]>=lo[s.stage],s.id+k);const L=String.fromCharCode(97+i),n=rows.join('').split(L).length-1;A.ok(n>=4,s.id+' '+k+' '+n);A.ok(centre(rows,L).r<40)})}
});
test('every seed gives a solvable round with distinct targets of both kinds',()=>{
 for(const st of STAGES)for(let seed=0;seed<400;seed++){const r=createRound(data,st.id,'exam',seed,0);A.equal(r.targets.length,st.find);A.equal(new Set(r.targets).size,st.find);A.ok(r.targets.some(k=>MOTIFS[k].kind==='animal')&&r.targets.some(k=>MOTIFS[k].kind==='plant'));
  for(const k of r.targets)A.deepEqual(pick(r,...at(r,k),1),{kind:'found',motif:k},st.id+' '+seed+' '+k);A.equal(r.status,'passed');A.equal(r.misses,0)}
});
test('exam ends after the allowed misses and after the time; practice does neither',()=>{
 const st=STAGES[2],e=createRound(data,3,'exam',5,1000);for(let i=0;i<st.misses;i++){A.equal(pick(e,1,1,1001).kind,'miss');A.equal(e.status,'active')}pick(e,1,1,1001);A.equal(e.status,'failed');A.equal(pick(e,...at(e,e.targets[0]),1002),null);
 const t=createRound(data,1,'exam',5,1000);A.equal(remaining(t,1000),90);A.equal(tick(t,90999),'active');A.equal(tick(t,91000),'failed');A.equal(pick(t,...at(t,t.targets[0]),91000),null);
 const p=createRound(data,1,'practice',5,0);for(let i=0;i<30;i++)pick(p,1,1,1e9);A.equal(p.status,'active');A.equal(remaining(p,5),null);
});
test('a repeated tap costs nothing, a wrong motif is named, descriptions grow with the stage',()=>{
 const r=createRound(data,1,'exam',9,0),k=r.targets[0];pick(r,...at(r,k),1);A.equal(pick(r,...at(r,k),1,.6).kind,'again');A.equal(r.misses,0);A.equal(r.found.length,1);
 const other=r.scene.motifs.find(x=>!r.targets.includes(x)),m=pick(r,...at(r,other),1,.4);A.deepEqual(m,{kind:'miss',motif:other});A.match(r.message,new RegExp(MOTIFS[other].name));
 const one=createRound(data,1,'exam',1,0),two=createRound(data,2,'exam',1,0),three=createRound(data,3,'exam',1,0);
 A.ok(one.targets.every(k=>!described(one,k)));A.ok(two.targets.every(k=>described(two,k)===(MOTIFS[k].kind==='plant')));A.ok(three.targets.every(k=>described(three,k)));
 for(const m of Object.values(MOTIFS))A.ok(!m.clue.toLowerCase().includes(m.name.toLowerCase()),m.name);
});
test('a mirrored picture maps to the mirrored motif',()=>{
 let seen=new Set();for(let seed=0;seed<60;seed++){const r=createRound(data,1,'exam',seed,0);seen.add(r.mirror);const [x,y]=at(r,r.targets[0]);A.equal(pick(r,x,y,1).kind,'found')}A.equal(seen.size,2);
});
