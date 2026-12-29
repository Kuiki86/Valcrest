'use strict';
// Rules stay short: the open sentence of a window has at most 30 words, the rare rest waits behind a small "i" that a thumb can hit, in both looks.
const A=require('node:assert/strict'),pw=require('playwright');
const url=(process.env.VC_URL||'http://127.0.0.1:8765/')+'index.html',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean);
(async()=>{for(const name of engines){const b=await pw[name].launch({headless:true});try{for(const kleid of ['','fein']){
 const ctx=await b.newContext({viewport:{width:360,height:740},hasTouch:true,isMobile:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());await p.addInitScript(k=>localStorage.setItem('vc-kleid',k),kleid);
 await p.goto(url);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
 await p.evaluate(()=>{tutOpen=()=>{};hausOpen=()=>{};recapOpen=()=>{};dm=()=>{};newGame({name:'Rhea',gender:'w',origin:'novize',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:16,WEI:12,CHA:10},skills:[]});closeModal();S.prolog={phase:'main'};H().level=12;render()});
 // the banner window of the first evening: both labels stay inside their buttons
 await p.evaluate(()=>modal(hausModal()));await p.waitForTimeout(250);A.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#mbox .tut-act .tut-b')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent)),[],kleid+' banner');
 for(const f of ['castModal','lessonModal','profModal','trainModal','templeModal','senchModal']){await p.evaluate(f=>modal(eval(f)()),f);await p.waitForTimeout(120);
  const r=await p.evaluate(()=>{const B=document.querySelector('#mbox'),k=B.querySelector('p[data-kurz]'),i=B.querySelector('.vc-mehr'),s=i?.querySelector('summary').getBoundingClientRect();return{worte:(k?.textContent.match(/\S+/g)||[]).length,offen:!!k&&k.getBoundingClientRect().height>0,passt:B.scrollWidth<=B.clientWidth+1,i:i?[s.width>=44&&s.height>=36,i.open]:null}});
  A.ok(r.offen&&r.worte>3&&r.worte<=30&&r.passt,kleid+' '+f+' '+JSON.stringify(r));if(r.i){A.deepEqual(r.i,[true,false],kleid+' '+f);await p.locator('#mbox .vc-mehr>summary').first().click();A.ok(await p.evaluate(()=>{const d=document.querySelector('#mbox .vc-mehr');return d.open&&d.querySelector('p').getBoundingClientRect().height>10}),kleid+' '+f+' opens')}}
 // the rules of the fight are a list to look up
 await p.evaluate(()=>{closeModal();const b=document.createElement('button');b.dataset.a='gLegend';document.querySelector('main').append(b);b.click()});A.deepEqual(await p.evaluate(()=>[document.querySelectorAll('.lg-regeln dt').length,document.querySelector('.lg-regeln').scrollWidth<=document.querySelector('.lg-regeln').clientWidth+1]),[7,true]);
 A.deepEqual(errors,[]);await ctx.close()}console.log(name+': kurze Texte und „i“ in beiden Ansichten geprüft')}finally{await b.close()}}})().catch(e=>{console.error(e);process.exit(1)});
