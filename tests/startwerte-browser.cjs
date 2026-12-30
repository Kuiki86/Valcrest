'use strict';
// Startwerte je Herkunft, Attributpunkt alle 5 und Talentpunkt alle 2 Stufen, alte offene Punkte gelten weiter für beides (Entscheidung 218).
const A=require('node:assert/strict'),pw=require('playwright'),fs=require('node:fs');
const url=(process.env.VC_URL||'http://127.0.0.1:8765/')+'index.html',out='test-results/startwerte/';fs.mkdirSync(out,{recursive:true});
(async()=>{for(const name of (process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean)){const b=await pw[name].launch({headless:true});try{for(const w of [320,390,1024]){
 const p=await (await b.newContext({viewport:{width:w,height:844},serviceWorkers:'block',reducedMotion:'reduce'})).newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
 await p.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());await p.goto(url);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
 const klick=s=>p.evaluate(s=>{const e=document.querySelector(s);if(!e||e.disabled)throw Error('kein Knopf '+s);e.click()},s),st=()=>p.evaluate(()=>({...U.cr.st})),rec=o=>p.evaluate(o=>({...ORIG[o].rec}),o);
 await p.evaluate(()=>{tutOpen=()=>{};hausOpen=()=>{};recapOpen=()=>{};window.echt=dm;dm=()=>{};const x=document.createElement('button');x.dataset.a='create';x.dataset.n='1';document.body.append(x);x.click();x.remove()});
 // jede Empfehlung nutzt genau 16 Punkte, der Hauptwert startet bei 15
 A.deepEqual(await p.evaluate(()=>Object.values(ORIG).map(o=>[ST.reduce((a,k)=>a+COST[o.rec[k]],0),Math.max(...ST.map(k=>o.rec[k])),Math.max(...ST.map(k=>o.rec[k]+(o.bonus[k]||0)))])),[[16,13,15],[16,13,15],[16,13,15]]);
 for(const o of ['novize','knappe','gosse','novize']){await klick(`[data-a=cOrig][data-v=${o}]`);A.deepEqual(await st(),await rec(o),o)}
 A.equal(await p.evaluate(()=>document.querySelector('[data-a=cRec]').disabled),true);
 // Grenzen: voll verteilt, nichts über 13, eigene Wahl bleibt beim Wechsel, Empfehlung holt sie zurück
 A.equal(await p.evaluate(()=>[...document.querySelectorAll('[data-a=cSt][data-d="1"]')].every(b=>b.disabled)),true);
 await klick('[data-a=cSt][data-k=KON][data-d="-1"]');A.equal(await p.evaluate(()=>document.querySelector('[data-a=cSt][data-k=INT][data-d="1"]').disabled),true);
 const eigen=await st();A.equal(eigen.KON,11);await klick('[data-a=cOrig][data-v=knappe]');A.deepEqual(await st(),eigen);await klick('[data-a=cRec]');A.deepEqual(await st(),await rec('knappe'));await klick('[data-a=cOrig][data-v=novize]');A.deepEqual(await st(),await rec('novize'));
 A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await p.evaluate(()=>document.querySelector('[data-a=cRec]').scrollIntoView({block:'center'}));await p.screenshot({path:`${out}${name}-${w}-erstellen.png`});
 // Stufen 2 bis 20
 const lauf=await p.evaluate(()=>{newGame({...U.cr,name:'Tarin',gender:'m'});closeModal();const h=H(),r=[{...h.st}];for(let L=2;L<=20;L++){gainXP(xpNeed(h.level)-h.xp,null,true);if([2,4,5,10,15,20].includes(L))r.push([L,h.pend.attr,h.pend.tal,h.pend.alt])}return r});
 A.deepEqual(lauf[0],{STR:8,GES:10,KON:12,INT:15,WEI:12,CHA:10});A.deepEqual(lauf.slice(1),[[2,0,1,0],[4,0,2,0],[5,1,2,0],[10,2,5,0],[15,3,7,0],[20,4,10,0]]);
 // getrennt ausgeben: Attributpunkte zahlen kein Talent und umgekehrt
 const aus=await p.evaluate(()=>{const h=H(),k=(a,x)=>{const b=document.createElement('button');b.dataset.a=a;Object.assign(b.dataset,x);document.body.append(b);b.click();b.remove()};S.prolog={phase:'main'};h.pend={attr:1,tal:1,alt:0,core:0,path:0,sub:0};h.talents={};const i=h.st.INT;k('attr',{k:'INT'});k('attr',{k:'INT'});const a=[h.st.INT-i,h.pend.attr,h.pend.tal];k('talent',{v:'praek'});k('talent',{v:'praek'});const t=[h.talents.praek,h.pend.tal];k('attr',{k:'Quatsch'});
  // alter Spielstand: offene Punkte bleiben und gelten für beides, einmal
  h.pend={attr:3,core:1,path:0,sub:0};migrate();const m={...h.pend};migrate();const m2={...h.pend};k('attr',{k:'INT'});k('talent',{v:'praek'});const r=[h.st.INT-i,h.talents.praek,h.pend.alt];gainXP(0,null,true);
  // ohne entdecktes Talent wartet ein Talentpunkt still
  h.pend={attr:0,tal:2,alt:0,core:0,path:0,sub:0};h.origin='gosse';h.talents={};h.tDisc=[];const still=!pendAny(),txt=heroView().includes('gespart');h.origin='novize';return{a,t,m,m2,r,still,txt,offen:!!pendAny()}});
 A.deepEqual(aus.a,[1,0,1]);A.deepEqual(aus.t,[1,0]);A.deepEqual([aus.m.attr,aus.m.tal,aus.m.alt,aus.m.core],[0,0,3,1]);A.deepEqual(aus.m2,aus.m);A.deepEqual(aus.r,[2,2,1]);A.equal(aus.still,true);A.equal(aus.txt,true);A.equal(aus.offen,true);
 await p.evaluate(()=>{H().pend={attr:1,tal:2,alt:1,core:0,path:0,sub:0};U.view='hero';U.htab='werte';render();scrollTo(0,0)});A.match(await p.evaluate(()=>document.body.innerText),/2 Attributpunkte[\s\S]*3 Talentpunkte/);A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await p.screenshot({path:`${out}${name}-${w}-held.png`});
 A.deepEqual(err,[]);await p.context().close();console.log('PASS Startwerte '+name+' '+w)}}finally{await b.close()}}})().catch(e=>{console.error(e);process.exit(1)});
