import test from 'node:test';
import A from 'node:assert/strict';
import * as T from './tugendspiele.mjs';
const zeig=(...a)=>process.env.ZEIG&&console.log(...a);
const rnd=s=>{let n=s*7919>>>0;return()=>{n=Math.imul(n^n>>>15,2246822519)+1>>>0;return n/4294967296}};
// A helper with two hands: looks for the most urgent guest, asks (or guesses), then gives.
function helfer(st,seed,{fragt=true,hand=.7,holt=true}={}){
 const g=T.hand(st,seed),r=rnd(seed);let bereit=0;for(let k=0;k<60*400&&g.status==='active';k++){T.handStep(g);if(g.t<bereit||g.tun)continue;
  const o=g.platz.map((q,p)=>({q,p})).filter(o=>o.q&&!o.q.geht).sort((a,b)=>a.q.geduld-b.q.geduld);if(holt&&!g.bote){const k=g.s.waren.filter(k=>g.vorrat[k]<=1).sort((a,b)=>g.vorrat[a]-g.vorrat[b])[0];if(k){T.holen(g,k);bereit=g.t+.4;continue}}
  if(!o.length)continue;const d=o.find(o=>o.q.gefragt&&(o.q.not==='ohr'||g.vorrat[o.q.not]>0))??o.find(o=>!o.q.gefragt);if(!d)continue;bereit=g.t+hand;
  if(!d.q.gefragt&&fragt)T.fragen(g,d.p);else T.geben(g,d.p,d.q.gefragt?d.q.not:d.q.zeichen.not[Math.floor(r()*2)])}return g}
test('open hand: asking wins, guessing and idling do not',()=>{for(let st=1;st<=3;st++){let a=0,b=0,c=0;for(let s=1;s<=80;s++){a+=helfer(st,s).status==='passed';b+=helfer(st,s,{fragt:false,holt:false}).status==='passed';c+=helfer(st,s,{hand:2}).status==='passed'}zeig('hand',st,a,b,c);A.ok(a>=68,st+' asks '+a);if(st>1)A.ok(b<=40,st+' guesses '+b)}
 const g=T.hand(1,1);while(g.status==='active')T.handStep(g);A.equal(g.status,'failed');
 for(let s=1;s<50;s++)for(const q of T.hand(3,s).gaeste)A.ok(q.zeichen.not.includes(q.not));});
test('witnesses: exactly one world fits, every sentence reads well',()=>{for(let st=1;st<=3;st++)for(let s=1;s<=120;s++){const g=T.zeugen(st,s);for(const f of g.faelle){const w=T.welten(f.aussagen,g.s.luegen);A.equal(w.length,1);A.equal(w[0].c,f.taeter);A.deepEqual([...w[0].l].sort(),[...f.luegner].sort());for(const a of f.aussagen){const t=T.satz(f,a);A.match(t,/^[A-ZÄÖÜ].*\.$/);A.doesNotMatch(t,/undefined/)}A.equal(new Set(f.leute).size,g.s.n)}}
 const g=T.zeugen(1,3);A.equal(T.urteil(g,T.jetzt(g).taeter),true);A.equal(T.urteil(g,0),null);T.weiter(g);const falsch=(T.jetzt(g).taeter+1)%3;A.equal(T.urteil(g,falsch),false);T.weiter(g);A.equal(g.status,'active');A.equal(T.pruefen(g,0),T.jetzt(g).luegner.has(0));A.equal(T.pruefen(g,1),null);T.urteil(g,T.jetzt(g).taeter);T.weiter(g);A.equal(g.status,'passed');
 const v=T.zeugen(2,5);for(let i=0;i<2;i++){T.urteil(v,(T.jetzt(v).taeter+1)%4);T.weiter(v)}A.equal(v.status,'failed')});
// The knight reacts late and steps between wolf and pilgrim; the reckless one chases wolves.
function ritter(st,seed,{late=.35,jagt=false,horn=true}={}){const g=T.eskorte(st,seed);let seen=null,t0=0;for(let k=0;k<60*200&&g.status==='active';k++){const m=g.pilger[Math.floor(g.pilger.length/2)],w=g.woelfe.find(w=>w.phase==='springt')??g.woelfe.find(w=>w.phase==='lauert');if(w!==seen){seen=w;t0=g.t}let z=[m.x,m.y+.4];
  if(jagt){const q=g.woelfe[0];z=[q.x,q.y]}else if(w&&g.t-t0>late){const p=g.pilger[w.ziel],l=Math.hypot(w.x-p.x,w.y-p.y)||1;z=[p.x+(w.x-p.x)/l*.8,p.y+(w.y-p.y)/l*.8]}if(horn&&g.leben===1&&w)T.hornruf(g);T.eskorteStep(g,z)}return g}
test('escort: standing between protects, chasing leaves them alone',()=>{for(let st=1;st<=3;st++){let a=0,b=0,c=0;for(let s=1;s<=80;s++){a+=ritter(st,s).status==='passed';b+=ritter(st,s,{jagt:true,horn:false}).status==='passed';c+=ritter(st,s,{late:.6}).status==='passed'}zeig('eskorte',st,a,b,c);A.ok(a>=60,st+' guards '+a);if(st>1)A.ok(b<=30,st+' chases '+b)}
 const g=T.eskorte(1,1);for(let i=0;i<60;i++)T.eskorteStep(g,[4,14]);for(let i=0;i<120;i++)T.eskorteStep(g,[4,14]);const y=g.pilger[0].y;for(let i=0;i<30;i++)T.eskorteStep(g,[4,14]);A.equal(g.pilger[0].y,y,'without him they wait')});
function steuermann(st,seed,{late=.4,schoepft=true}={}){const g=T.anker(st,seed);let q0=null,t0=0,merk=null;for(let k=0;k<60*120&&g.status==='active';k++){const q=T.naechsteWelle(g);if(q&&T.sichtbar(g,q)&&q!==q0){q0=q;t0=g.t}if(q0&&g.t-t0>late)merk=q0;const d=merk&&merk.fertig===null?T.winkel(g.h,merk.von):0,ruhe=Math.abs(d)<.15&&Math.abs(g.w)<.25;T.ankerStep(g,Math.max(-1,Math.min(1,d*1.8)),schoepft&&ruhe)}return g}
test('anchor: bow into the wave, bailing in the calm; letting go sinks',()=>{for(let st=1;st<=3;st++){let a=0,b=0,c=0;for(let s=1;s<=80;s++){a+=steuermann(st,s).status==='passed';c+=steuermann(st,s,{late:.8}).status==='passed';const g=T.anker(st,s);while(g.status==='active')T.ankerStep(g,0,false);b+=g.status==='passed'}zeig('anker',st,a,b,c);A.ok(a>=66,st+' steers '+a);A.ok(b<=8,st+' drifts '+b)}});
test('every reading named here exists once',async()=>{const {readFileSync}=await import('node:fs'),ids=JSON.parse(readFileSync(new URL('philosophy-curriculum.json',import.meta.url),'utf8')).lessons.map(l=>l.id),all=Object.values(T.LEHREN).flat();A.equal(new Set(all).size,all.length);for(const k of all)A.ok(ids.includes(k),k)});
