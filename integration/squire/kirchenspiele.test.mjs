import test from 'node:test';
import A from 'node:assert/strict';
import fs from 'node:fs';
import * as K from './kirchenspiele.mjs';
const rnd=seed=>{let n=seed*7919+1>>>0;return()=>{n=Math.imul(n^n>>>15,2246822519)+13>>>0;n^=n>>>13;return (n>>>0)/4294967296}};
const wobble=(path,r,{size=.4,noise=.03,tilt=0,back=false}={})=>{const o=[];for(let i=1;i<path.length;i++)for(let k=0;k<12;k++){const t=k/12,x=path[i-1][0]+(path[i][0]-path[i-1][0])*t,y=path[i-1][1]+(path[i][1]-path[i-1][1])*t,c=Math.cos(tilt),s=Math.sin(tilt);o.push([.2+size*(x*c-y*s+(r()-.5)*noise*2),.3+size*(x*s+y*c+(r()-.5)*noise*2)])}return back?o.reverse():o};
test('a shaky finger is understood, in both directions, and scribbles are not',()=>{
 const r=rnd(3);let ok=0,all=0;for(const [id,s] of Object.entries(K.SIEGEL))for(let k=0;k<60;k++){all++;ok+=K.readSeal(wobble(s.path,r,{size:.12+r()*.5,noise:.05,tilt:(r()-.5)*.3,back:k%2===1}))===id}
 A.ok(ok/all>.97,ok+'/'+all);A.equal(K.readSeal([[.5,.5]]),null);A.equal(K.readSeal([[.5,.5],[.51,.5]]),null);
 let wild=0;for(let k=0;k<100;k++)wild+=K.readSeal(Array.from({length:14},()=>[r(),r()]))!==null;A.ok(wild<12,'scribble read '+wild);
});
function guard(stage,seed,pace){const g=K.crypt(stage,seed),r=rnd(seed);let busy=1;for(let k=0;k<60*400&&g.status==='active';k++){K.cryptStep(g);if((busy-=K.STEP)>0||!g.list.length)continue;busy=pace*(.7+r()*.6);if(g.power>=K.FULL&&g.list.some(o=>o.z>.7)){K.castSeal(g,'kreis');continue}const o=[...g.list].filter(o=>o.kind!=='fuerst').sort((a,b)=>b.z-a.z)[0],boss=g.list.find(o=>o.kind==='fuerst');K.castSeal(g,(boss&&(!o||o.z<.45||boss.z>.75)?boss:o??boss).signs[0])}return g}
test('the crypt: a steady hand holds, a slow or idle one does not',()=>{for(let st=1;st<=3;st++){let ok=0,slow=0;for(let s=1;s<=150;s++){ok+=guard(st,s,1.15).status==='passed';slow+=guard(st,s,4.2).status==='passed'}A.ok(ok>=120,st+' won '+ok);A.ok(slow<=30,st+' slow '+slow);const g=K.crypt(st,1);while(g.status==='active')K.cryptStep(g);A.equal(g.status,'failed')}});
test('one seal strikes everyone who shows it; the circle needs power',()=>{const g=K.crypt(1,4);g.list=[1,2,3].map(i=>({id:i,kind:'skelett',x:.2*i,z:.5,signs:i<3?['tal']:['berg','tal'],v:1}));A.equal(K.castSeal(g,'tal'),2);A.equal(g.list.length,1);A.equal(K.castSeal(g,'kreis'),0);g.power=K.FULL;A.equal(K.castSeal(g,'kreis'),1);for(let i=0;i<30;i++)K.cryptStep(g);A.ok(g.list[0].z<.5)});
test('relics: every forgery has exactly one false row, genuine pieces none',()=>{for(let st=1;st<=3;st++)for(let s=1;s<=200;s++){const g=K.relics(st,s);let fakes=0;
  for(const c of g.list){const bad=[];for(const k of g.s.rows){if(k==='jahr'){const m=K.MEISTER[c.is.zeichen];if(c.says.zeichen===c.is.zeichen&&(c.says.jahr<m[0]||c.says.jahr>m[1]))bad.push(k)}else if(c.is[k]!==c.says[k])bad.push(k)}A.deepEqual(bad,c.wrong?[c.wrong]:[]);fakes+=!!c.wrong}
  A.ok(fakes>=g.s.cases*.5&&fakes<g.s.cases);while(g.status==='active')K.judge(g,K.relicNow(g).wrong);A.equal(g.status,'passed');const h=K.relics(st,s);while(h.status==='active')K.judge(h,null);A.equal(h.status,'failed')}
 const g=K.relics(1,1);while(g.status==='active')K.relicStep(g);A.equal(g.status,'failed')});
test('judgement: balance can be kept, blind choices tip the scales',()=>{for(let st=1;st<=3;st++){let ok=0,blind=0,left=0;for(let s=1;s<=300;s++){const r=rnd(s);let g=K.court(st,s);while(g.status==='active'){const f=K.caseNow(g),cost=q=>K.weight(g,f[q]).reduce((a,v,i)=>a+((g.m[i]+v-50)/50)**4,0);K.verdict(g,cost('links')<cost('rechts')?'links':'rechts')}ok+=g.status==='passed';g=K.court(st,s);while(g.status==='active')K.verdict(g,r()<.5?'links':'rechts');blind+=g.status==='passed';g=K.court(st,s);while(g.status==='active')K.verdict(g,'links');left+=g.status==='passed'}
  console.log('court',st,ok,blind,left);A.ok(ok>=285,st+' wise '+ok);if(st>1)A.ok(blind<=165,st+' blind '+blind);A.ok(left<=150,st+' left '+left)}
 for(const f of K.FAELLE)for(const q of ['links','rechts']){A.ok(f[q].w.some(v=>v>0)&&f[q].w.some(v=>v<0),f.id+' has a price');A.ok(f[q].after);A.ok(fs.existsSync(new URL('../../img/'+f.pic+'.webp',import.meta.url)))}A.equal(new Set(K.FAELLE.map(f=>f.pic)).size,K.FAELLE.length)});
