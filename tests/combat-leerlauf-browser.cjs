'use strict';
// Performance rule of 22.12.2026 (index.html): the decorative combat loops (move-field
// pulse, target bob) stop after three cycles and restart with the next redraw. A running
// loop kept 7-15 % CPU busy on an idle combat screen.
const assert=require('node:assert/strict');
const pw=require('playwright');
const engines=(process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean);
(async()=>{
 for(const name of engines){
  const browser=await pw[name].launch({headless:true});
  try{
   const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   await page.goto('http://127.0.0.1:8765/index.html');
   await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
   await page.evaluate(()=>{tutOpen=()=>{};dm=()=>{};newGame({name:'L',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal()});
   const combat=await page.evaluate(()=>{
    S.loc='gildenring';S.scene={ort:'Großer Platz des Handels'};
    startCombat([{name:'Wache',level:1,tier:'normal'},{name:'Schütze',level:1,tier:'normal',ranged:true},{name:'Hauptmann',level:2,tier:'boss'}]);render();
    const pulse=document.querySelector('.gt.mv'),tgt=document.querySelector('.bt-tgt');
    return {pulse:pulse?getComputedStyle(pulse,'::after').animationIterationCount:null,tgt:tgt?getComputedStyle(tgt).animationIterationCount:null};
   });
   assert.equal(combat.pulse,'3',name+': move fields pulse three times');
   assert.equal(combat.tgt,'3',name+': target marker bobs three times');
   // Wait for the animations themselves rather than a fixed time: WebKit on the CPU-only
   // CI runner can draw about one frame per second.
   const loops=await page.evaluate(async()=>{
    const list=document.getAnimations().filter(a=>/gpulse|bob/.test(a.animationName||''));
    const finite=list.every(a=>a.effect.getComputedTiming().iterations===3);
    const done=await Promise.race([Promise.all(list.map(a=>a.finished)).then(()=>true),new Promise(r=>setTimeout(()=>r(false),30000))]);
    return {count:list.length,finite,done,running:document.getAnimations().filter(a=>a.playState==='running'&&/gpulse|bob/.test(a.animationName||'')).length};
   });
   assert(loops.count>0,name+': combat shows the hint animations');
   assert.equal(loops.finite,true,name+': every hint animation is limited to three cycles');
   assert.equal(loops.done,true,name+': the hint animations finish');
   assert.equal(loops.running,0,name+': no decorative loop runs on an idle combat screen');
   const again=await page.evaluate(()=>{render();return document.getAnimations().filter(a=>a.playState==='running'&&/gpulse|bob/.test(a.animationName||'')).length});
   assert(again>0,name+': a redraw (next turn) shows the hint again');
   assert.deepEqual(errors,[]);
   console.log(name+': Kampf-Zierschleifen enden nach drei Durchläufen');
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
