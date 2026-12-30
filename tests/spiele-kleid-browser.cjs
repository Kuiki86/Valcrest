'use strict';
// Author 30.12.2026: the games of skill wear the fine dress. Every window fits a narrow phone, can be left, and nothing is cut off.
const A=require('node:assert/strict'),pw=require('playwright');
const url=(process.env.VC_URL||'http://127.0.0.1:8765/')+'index.html',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean);
const SPIELE=[['tasche',()=>tascheLektion(),'.vta'],['schloss',()=>schlossLektion(),'.vsl canvas'],['schatten',()=>schattenLektion(),'.vsg[data-vsg-ready]'],['daecher',()=>dachLektion(),'.vdl[data-vdl-ready]'],['seil',()=>seilTest('2'),'.vsi[data-vsi-ready]']];
(async()=>{for(const name of engines){const b=await pw[name].launch({headless:true});try{for(const kleid of ['fein','']){
 const p=await b.newPage({viewport:{width:360,height:740},serviceWorkers:'block'}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
 await p.addInitScript(k=>localStorage.setItem('vc-kleid',k),kleid);await p.goto(url);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
 for(const [n,auf,da] of SPIELE){
  await p.evaluate(()=>{tutOpen=()=>{};recapOpen=()=>{};dm=()=>{};toast=()=>{};devIsHero=()=>true;closeModal();newGame({name:'R',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();S.prolog={phase:'main'};S.loc='gosse';S.min=600;S.day=5;U.view='story';render()});
  await p.evaluate(`(${auf})()`);await p.locator('#mbox '+da).waitFor({timeout:30000});await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{const m=document.querySelector('#mbox'),x=m.querySelector('.vc-mx'),k=x?.getBoundingClientRect();return{breit:m.scrollWidth-m.clientWidth-(b=>b>=11.5&&b<13?b:0)(m.offsetWidth-m.clientWidth-parseFloat(getComputedStyle(m).borderLeftWidth)-parseFloat(getComputedStyle(m).borderRightWidth))/* WebKit counts its own scroll bar when the content fits only just */,hoch:m.scrollHeight-m.clientHeight,zu:!!x&&k.width>=43&&k.height>=43,text:[...m.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.classList.contains('vc-mx')&&b.scrollWidth>b.clientWidth+1).map(b=>b.textContent)}});
  A.ok(r.breit<=1,`${kleid} ${n} wide ${r.breit}`);A.equal(r.zu,true,`${kleid} ${n} can be closed`);
  if(kleid){A.ok(r.hoch<=2,`${n} is cut off by ${r.hoch}`);A.deepEqual(r.text,[],n+' button text')}
  await p.locator('#mbox .vc-mx').click();A.equal(await p.locator('#modal.on').count(),0,n+' closed');
 }
 // the heart is one sound for all games and beats faster the tighter it gets
 if(kleid)A.deepEqual(await p.evaluate(async()=>{const m=await import(new URL('data/spiele/gefuehl.mjs',document.baseURI).href),zahl=e=>{let n=0;const h=m.herz(()=>n++);for(let i=0;i<300;i++)h(e,.01);return n};return[zahl(0),zahl(.2)<zahl(1),[SCHLOSS_TON,TASCHE_TON,SCHATTEN_TON,DACH_TON,SEIL_TON].every(t=>typeof t.herz==='function')]}),[0,true,true]);
 A.deepEqual(errors,[]);await p.close()}
 console.log(name+': fünf Geschicklichkeitsspiele passen, lassen sich schließen und klopfen')}finally{await b.close()}}})().catch(e=>{console.error(e);process.exit(1)});
