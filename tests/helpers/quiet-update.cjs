'use strict';
// The page looks for a new release 1.5 s after loading and then once a minute.
// Leaving it while that request is running cancels the fetch, and WebKit reports
// the cancellation as a page error. A test therefore leaves the page only after
// no check is running and no new one can start. Every page-error check stays.
module.exports=page=>{
 const running=new Set();let loaded=false;
 const mine=r=>r.url().includes('vc_update=');
 page.on('request',r=>{if(mine(r))running.add(r)});
 for(const e of ['requestfinished','requestfailed'])page.on(e,r=>running.delete(r));
 return async()=>{
  if(loaded){
   // No new check may start between the last look and the moment the page is left.
   await page.evaluate(()=>{const f=window.fetch;window.fetch=(u,...a)=>String(u?.url??u).includes('vc_update=')?new Promise(()=>{}):f.call(window,u,...a)}).catch(()=>{});
   let calm=0;for(let i=0;i<200&&calm<4;i++){calm=running.size?0:calm+1;await new Promise(r=>setTimeout(r,100))}}
  loaded=true;
 };
};
