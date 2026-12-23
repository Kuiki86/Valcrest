'use strict';
// The page looks for a new release 1.5 s after loading and then once a minute.
// Leaving it while that request is running cancels the fetch, and WebKit reports
// the cancellation as a page error. A test therefore leaves the page only after
// the first check has finished and none is running. Every page-error check stays.
module.exports=page=>{
 const running=new Set();let done=0,loaded=false;
 const mine=r=>r.url().includes('vc_update=');
 page.on('request',r=>{if(mine(r))running.add(r)});
 for(const e of ['requestfinished','requestfailed'])page.on(e,r=>{if(running.delete(r))done++});
 return async()=>{
  if(loaded){let calm=0;for(let i=0;i<200&&calm<4;i++){calm=done&&!running.size?calm+1:0;await new Promise(r=>setTimeout(r,100))}}
  loaded=true;done=0;
 };
};
