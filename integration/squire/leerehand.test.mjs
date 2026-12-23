import test from 'node:test';
import A from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import * as L from './leerehand.mjs';
const zeig=(...a)=>process.env.ZEIG&&console.log(...a),rnd=s=>{let n=s*7919>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},PI=Math.PI;
// klug: leads into something soft, with an unsteady finger; gerade: only follows; gegen: pushes back; wild: strikes at once anywhere; still: never moves; alle: also moves those who should be left alone
export function spiel(st,s,art,fehler=.14,warte=.12){const g=L.leerehand(st,s),r=rnd(s+st*100);let an=0,seit=0;for(let k=0;k<60*400&&g.status==='active';k++){L.handStep(g);if(art==='still')continue;if(art==='wild'){if(k%45===0)L.wische(g,r()*PI*2);continue}
  const q=L.imRing(g);if(!q){an=0;continue}if(q.id!==an){an=q.id;seit=0}if((seit+=L.STEP)<warte*2||g.wankt>0||g.faellt>0)continue;if(art!=='alle'&&(q.art==='bote'||q.wie==='droht'))continue;
  const kurs=q.w+PI,z=(r()+r()+r()-1.5)*1.2*fehler*1.6;if(art==='gegen')L.wische(g,q.w);else if(art==='gerade')L.wische(g,kurs+z);else{const w=L.wege(g.s.orte,kurs,L.LEUTE[q.art].dreh).sort((a,b)=>L.abstand(a,kurs)-L.abstand(b,kurs))[0]??kurs;L.wische(g,w+z)}}return g}
test('a hand that leads wins; pushing back, flailing and standing still do not',()=>{for(let st=1;st<=3;st++){const n={klug:0,gerade:0,gegen:0,wild:0,still:0,alle:0},N=100;for(let s=1;s<=N;s++)for(const k of Object.keys(n))n[k]+=spiel(st,s,k).status==='passed';let lahm=0;for(let s=1;s<=N;s++)lahm+=spiel(st,s,'klug',.2,.3).status==='passed';zeig('hand',st,JSON.stringify(n),'lahm',lahm);A.ok(n.klug>=[92,85,72][st-1],st+' '+n.klug);A.equal(n.gegen,0);A.ok(n.wild<=8,'wild '+n.wild);A.equal(n.still,0);if(st>1){A.ok(n.gerade<n.klug-20);A.ok(n.alle<n.klug)}}});
test('every game ends, and everyone who comes can be led into something soft',()=>{for(let st=1;st<=3;st++)for(let s=1;s<=60;s++){const g=L.leerehand(st,s);for(let k=0;k<60*400&&g.status==='active';k++){L.handStep(g);g.leben=3;for(const q of g.leute)if(q.wie==='kommt'&&q.t<.02)A.ok(L.wege(g.s.orte,q.ziel+PI,L.LEUTE[q.art].dreh).length,q.art)}A.notEqual(g.status,'active')}});
const einer=(art,w,r=.4)=>{const g=L.leerehand(2,5);g.rest=['knappe'];g.naechster=99;g.leute=[{id:1,art,wie:'kommt',w,ziel:w,r,x:Math.cos(w)*r,y:Math.sin(w)*r,t:1,bogen:0,schnell:1,ruf:''}];return g},lauf=(g,n)=>{for(let k=0;k<60*n;k++)L.handStep(g)};
test('own direction, across, against, nobody there',()=>{
 let g=einer('knappe',PI);A.equal(L.wische(g,10*PI/180),'weiter');lauf(g,1.5);A.equal(g.gut,1);A.equal(g.leben,3);
 g=einer('knappe',PI);A.equal(L.wische(g,PI/2*.9),'quer');A.equal(g.leben,3);g=einer('knappe',PI);A.equal(L.wische(g,PI),'gegen');A.equal(g.leben,2);
 g=einer('knappe',PI,1);A.equal(L.wische(g,0),'leer');A.equal(L.wische(g,0),null);g=einer('bulle',PI);A.equal(L.wische(g,48*PI/180),'quer','much weight can be led only a little');
 g=einer('knappe',PI);L.wische(g,48*PI/180);lauf(g,1.5);A.equal(g.leben,2,'the basket of eggs')});
test('let the messenger come, let the loudmouth talk',()=>{
 let g=einer('bote',0);g.leben=2;lauf(g,2.5);A.equal(g.gut,1);A.equal(g.leben,3);g=einer('bote',PI);L.wische(g,0);A.equal(g.leben,2);
 g=einer('zaudert',0,.7);lauf(g,8);A.equal(g.gut,1);A.equal(g.leben,3);g=einer('zaudert',0,.6);lauf(g,1);g.leute[0].r=.42;A.equal(L.wische(g,PI),'gereizt');A.equal(g.leute[0].wuetend,true)});
test('pictures and the reading exist',()=>{const da=n=>A.ok(existsSync(new URL('../../assets/leerehand/'+n+'.webp',import.meta.url)),n);for(const k of Object.keys(L.LEUTE))for(const p of ['a','b','flug'])da(k+'_'+p);for(const n of ['zaudert_droht','held_ruhig','held_weicht','held_flug','heu','heu_beine','traenke','traenke_voll','brunnen','eier','hof'])da(n);
 const ids=JSON.parse(readFileSync(new URL('philosophy-curriculum.json',import.meta.url),'utf8')).lessons.map(l=>l.id);for(const k of Object.values(L.LEHREN).flat())A.ok(ids.includes(k),k)});
