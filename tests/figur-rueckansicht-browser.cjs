'use strict';
// Report 22.12.2026: in the back view of the underwear figure, changing the underwear
// jumped back to the front view. The chosen view now stays; a piece without a back
// image shows its front, and the back view returns with the next piece that has one.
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
   await page.evaluate(()=>{
    tutOpen=()=>{};dm=()=>{};
    newGame({name:'R',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();
    // Youth-safe pieces (jf) that have front and back images for this figure.
    for(const k of ['uw_standard','uw_crop']){const it=makeItem(k);it.placed=true;S.inv.items.push(it)}
    U.view='hero';U.htab='figur';U.figBare=true;U.figBack=false;render();
   });
   const view=()=>page.evaluate(()=>{const img=document.querySelector('.figstage img');const btn=document.querySelector('[data-a="figBack"]');return {src:img?img.getAttribute('src'):'',pressed:btn?btn.getAttribute('aria-pressed'):null,flag:U.figBack,worn:(wornUnter()||{}).def||null}});
   await page.locator('[data-a="figBack"]').click();
   let v=await view();
   assert.match(v.src,/_back_/,name+': back view shows the back image');assert.equal(v.pressed,'true');
   const seen=new Set([v.worn]);
   for(let i=0;i<3;i++){
    await page.locator('[data-a="uwCyc"][data-v="1"]').click();
    v=await view();seen.add(v.worn);
    assert.equal(v.flag,true,name+': changing the underwear keeps the back view');
    assert.match(v.src,/_back_/,name+': the new piece is shown from the back ('+v.worn+')');
   }
   assert(seen.size>=2,name+': the underwear actually changed '+JSON.stringify([...seen]));
   // A piece without a back image: front is shown, the chosen view is remembered.
   const noBack=await page.evaluate(()=>{const g=bodyG();const k=Object.keys(IT).find(k=>IT[k].k==='unter'&&IT[k].jf&&uwFigurePair(IT[k],g).front&&!uwFigurePair(IT[k],g).back);return k||null});
   if(noBack){
    await page.evaluate(k=>{const it=makeItem(k);it.placed=true;S.inv.items.push(it);S.uwSel=it.uid;render()},noBack);
    v=await view();assert.doesNotMatch(v.src,/_back_/);assert.equal(v.flag,true,name+': view preference kept without a back image');
   }
   await page.locator('[data-a="figBack"]').click();
   v=await view();assert.equal(v.flag,false,name+': the turn button still switches to the front');
   assert.deepEqual(errors,[]);
   console.log(name+': Rückansicht bleibt beim Wechsel der Unterwäsche');
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
