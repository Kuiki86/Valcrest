'use strict';
// Performance rules of 22.12.2026 (index.html):
// - old story entries skip layout off screen (content-visibility), the newest four always
//   render, and the scroll after a DM answer still lands on the newest answer;
// - the decorative combat loops (move-field pulse, target bob) stop after three cycles.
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
   const story=await page.evaluate(async()=>{
    tutOpen=()=>{};const real=dm;dm=()=>{};
    newGame({name:'L',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();dm=real;
    const txt='Der Regen trommelt auf die Dächer der Gosse. '.repeat(12);
    while(S.log.length<80){S.log.push({who:'you',text:'Ich sehe mich um.'});S.log.push({who:'dm',text:txt})}
    U.view='story';render();
    dmSample=async()=>({j:{narration:'NEUESTE ANTWORT '+txt,minuten:5,safe:true,options:['Weiter']}});
    await dm({kind:'free',text:'Ich gehe weiter',say:'Ich gehe weiter'});
    await new Promise(r=>setTimeout(r,400));
    const ents=[...document.querySelectorAll('.story>.ent')],cv=ents.map(e=>getComputedStyle(e).contentVisibility);
    const last=[...document.querySelectorAll('.story .ent.dm')].pop(),r=last.getBoundingClientRect();
    return {n:ents.length,old:cv.slice(0,-4),newest:cv.slice(-4),lastText:last.textContent.includes('NEUESTE ANTWORT'),lastTop:r.top,lastBottom:r.bottom,vh:innerHeight};
   });
   assert(story.n>=80,'story has its entries');
   assert(story.old.every(v=>v==='auto'),name+': older entries skip layout off screen');
   assert(story.newest.every(v=>v!=='auto'),name+': the newest four always render');
   assert.equal(story.lastText,true);
   assert(story.lastTop<story.vh&&story.lastBottom>0,name+': the scroll lands on the newest answer '+JSON.stringify(story));
   const combat=await page.evaluate(()=>{
    S.loc='gildenring';S.scene={ort:'Großer Platz des Handels'};
    startCombat([{name:'Wache',level:1,tier:'normal'},{name:'Schütze',level:1,tier:'normal',ranged:true},{name:'Hauptmann',level:2,tier:'boss'}]);render();
    const pulse=document.querySelector('.gt.mv'),tgt=document.querySelector('.bt-tgt');
    return {pulse:pulse?getComputedStyle(pulse,'::after').animationIterationCount:null,tgt:tgt?getComputedStyle(tgt).animationIterationCount:null};
   });
   assert.equal(combat.pulse,'3',name+': move fields pulse three times');
   assert.equal(combat.tgt,'3',name+': target marker bobs three times');
   await page.waitForTimeout(5600);
   const running=await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'&&/gpulse|bob/.test(a.animationName||'')).length);
   assert.equal(running,0,name+': no decorative loop runs on an idle combat screen');
   const again=await page.evaluate(()=>{render();return document.getAnimations().filter(a=>a.playState==='running'&&/gpulse|bob/.test(a.animationName||'')).length});
   assert(again>0,name+': a redraw (next turn) shows the hint again');
   assert.deepEqual(errors,[]);
   console.log(name+': Story überspringt alte Einträge, Kampf-Zierschleifen enden nach drei Durchläufen');
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
