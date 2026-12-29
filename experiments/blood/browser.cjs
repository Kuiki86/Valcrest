const fs=require('node:fs'),assert=require('node:assert/strict');
const pw=require('playwright');
(async()=>{
  for(const [browser,width,height] of [['chromium',390,844],['webkit',820,1180]]){
    const instance=await pw[browser].launch();
    try{
      const page=await instance.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
      await page.goto('http://127.0.0.1:8805/');
      await page.locator('button').tap();
      const status=page.locator('#status[data-state]');
      await status.waitFor();
      assert.equal(await status.getAttribute('data-state'),'ok',await status.innerText());
      const report=await page.evaluate(async()=>await (await fetch(document.querySelector('a').href)).json());
      assert.deepEqual(report.results.map(r=>[r.n,r.verified]),[[10000,true],[100000,true],[1000000,true]]);
      fs.writeFileSync(browser+'.json',JSON.stringify(report,null,2));
    }finally{await instance.close()}
  }
})().catch(err=>{console.error(err);process.exitCode=1});
