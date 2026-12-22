'use strict';
// Leaving the legacy page while its update check still reads cancels that
// fetch; WebKit reports the cancellation as a page error. Tests leave the page
// only once the page's own check has finished. Every page-error check stays.
async function watch(page){
 await page.addInitScript(()=>{
  if(location.pathname!=='/legacy/index.html')return;
  const seen={inFlight:0,completed:0};window.__vcLegacyCheck=seen;let wrapped;
  Object.defineProperty(window,'vcCheck',{configurable:true,get:()=>wrapped,set:fn=>{
   wrapped=function(...args){seen.inFlight++;return Promise.resolve(fn.apply(this,args)).finally(()=>{seen.inFlight--;seen.completed++;});};
  }});
 });
}
const settled=page=>page.waitForFunction(()=>window.__vcLegacyCheck?.completed>0&&window.__vcLegacyCheck.inFlight===0,{},{timeout:20000});
module.exports={watch,settled};
