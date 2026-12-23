import test from 'node:test';
import A from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import * as X from './feldpruefung.mjs';
import {mini,plan,vorSchlaf} from '../../tests/helpers/feld-bot.mjs';
const zeig=(...a)=>process.env.ZEIG&&console.log(...a),rnd=n=>()=>{n=(n+0x6D2B79F5)>>>0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const alle=g=>Object.keys(X.ORTE).flatMap(o=>X.taten(g,o)).filter(t=>t.ok&&t.id!=='heim');
// art: plan, zufall (anything), nichts (rests all day); p: how often a short examination succeeds; ehrlich: tells the truth
function reise(st,s,art,{p=.85,ehrlich=true}={}){const g=X.feld(st,s),r=rnd(s*31+st),kurz=k=>{const q=X.kurz(g,k),m=X.matt(g)?.75:1;if(k==='korb'){for(const f of q.finds){if(r()<p*m+.07)q.right++;else if(!f.take)q.bad++}q.status=q.bad>2?'failed':'passed'}else q.status=r()<p*m?'passed':'failed';return q};
 for(let n=0;n<200&&g.status==='active';n++){if(g.phase==='tag'){const a=alle(g),id=art==='plan'?plan(g)?.[1]:art==='zufall'&&a.length?a[Math.floor(r()*a.length)].id:null;if(id){const o=X.tu(g,id);A.ok(o,id);if(o.spiel)X.ergebnis(g,kurz(o.spiel))}else if(g.tag<3)X.abend(g);else{X.tu(g,'heim');X.ergebnis(g,kurz('lauf'))}}
  else if(g.phase==='abend')X.schlafen(g,art==='plan'?vorSchlaf(g):'schlafen');else if(g.phase==='nacht')X.morgen(g);else{X.antworte(g,ehrlich?g.fragen[g.frage].wahr:'geloest');X.weiter(g)}}A.notEqual(g.status,'active');return g}
test('a plan carries through three days, chance and idleness do not, and boasting costs',()=>{for(let st=1;st<=3;st++){const n={plan:0,schwach:0,prahlt:0,zufall:0,nichts:0},N=300;for(let s=1;s<=N;s++){n.plan+=reise(st,s,'plan').status==='passed';n.schwach+=reise(st,s,'plan',{p:.6}).status==='passed';n.prahlt+=reise(st,s,'plan',{ehrlich:false}).status==='passed';n.zufall+=reise(st,s,'zufall').status==='passed';n.nichts+=reise(st,s,'nichts').status==='passed'}zeig('feld',st,JSON.stringify(n));A.ok(n.plan>=N*[.95,.95,.75][st-1],st+' '+n.plan);A.equal(n.nichts,0);A.ok(n.zufall<N*[.45,.15,.08][st-1],st+' '+n.zufall);A.ok(n.prahlt<=n.plan);if(st===3)A.ok(n.prahlt<n.plan*.6)}});
test('every short examination can be passed, rested and tired',()=>{const n={};for(let st=1;st<=3;st++)for(let s=1;s<=40;s++)for(const kraft of [100,30])for(const k of ['faehrte','korb','feuer','schuss','lauf']){const g=X.feld(st,s);g.kraft=kraft;const q=mini(X.kurz(g,k));n[k+st+(kraft<50?'m':'')]=(n[k+st+(kraft<50?'m':'')]??0)+(q.status==='passed')}zeig(JSON.stringify(n));for(const [k,v] of Object.entries(n))A.ok(v>=36,k+' '+v);
 const g=X.feld(2,3),t=X.kurz(g,'faehrte');A.equal(t.trails.length,1);A.equal(t.trails[0].kind,g.tier)});
const lager=(o={})=>Object.assign(X.feld(2,1),{lager:'stein',dach:2,wetter:['klar','sturm'],tier:'wildschwein',wasser:{roh:0,rein:4},essen:4,phase:'abend',licht:0},o);
test('what was left undone comes back at night',()=>{
 let g=lager();X.schlafen(g,'schlafen');A.equal(g.kraft,100);
 g=lager({wasser:{roh:4,rein:0}});X.schlafen(g,'schlafen');A.ok(g.kraft<80,'dead deer in the water');g=lager({wasser:{roh:4,rein:0},feuer:true});X.schlafen(g,'schlafen');A.equal(g.kraft,100);A.equal(g.wasser.rein,2);
 g=lager({gift:2});X.schlafen(g,'schlafen');A.ok(g.log.vergiftet&&g.kraft<=76);
 g=lager({tag:2,lager:'totholz'});X.schlafen(g,'haengen');A.equal(g.lager,null);g=lager({tag:2,lager:'mulde'});X.schlafen(g,'haengen');A.ok(g.log.nass);g=lager({tag:2,dach:1});X.schlafen(g,'haengen');A.ok(g.log.nass);g=lager({tag:2});X.schlafen(g,'haengen');A.ok(!g.log.nass&&g.log.abwehr&&g.essen===2);
 g=lager({tag:2});X.schlafen(g,'schlafen');A.equal(g.essen,0,'the boar takes what lies on the ground');g=lager({tag:2,tier:'wolf'});A.equal(X.schlafen(g,'hueten'),null,'no fire to keep');g=lager({tag:2,tier:'wolf',feuer:true});X.schlafen(g,'hueten');A.ok(g.log.abwehr)});
test('the light is spent, the brook is known only once, the report rewards the truth',()=>{
 const g=X.feld(2,4);A.equal(X.tu(g,'heim'),null);A.ok(X.tu(g,'schoepfen'));A.equal(g.wasser.roh,3);A.ok(X.tu(g,'bachauf'));A.equal(X.tu(g,'bachauf'),null);A.ok(X.tu(g,'schoepfen'));A.equal(g.wasser.rein,3);A.ok(X.tu(g,'himmel'));A.equal(X.tu(g,'lager:stein'),null,'no light left');
 const h=lager({phase:'tag',tag:3,licht:0});A.deepEqual(X.tu(h,'heim'),{spiel:'lauf'});X.ergebnis(h,{status:'passed'});A.equal(h.phase,'bericht');const f=h.fragen.find(x=>x.k==='tier');A.equal(f.wahr,'unbekannt');h.frage=h.fragen.indexOf(f);X.antworte(h,'geloest');A.equal(h.punkte,-1);A.equal(X.antworte(h,'unbekannt'),null)});
test('pictures and the reading exist',()=>{for(const p of ['assets/feldpruefung/karte.webp','img/npc_kira-falkenaug.webp','assets/kampfgelaende-wege/ux-cand-014.webp'])A.ok(existsSync(new URL('../../'+p,import.meta.url)),p);const ids=JSON.parse(readFileSync(new URL('wild-lessons.json',import.meta.url),'utf8')).lessons.map(l=>l.id);A.ok(ids.includes('WILD-L10'))});
