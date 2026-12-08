'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const source=require('./helpers/game-source.cjs').html();
const script=source.match(/<script>\/\*PWA\*\/[\s\S]*?<\/script>/)[0];
const build=JSON.parse(fs.readFileSync('version.json','utf8')).build;
assert(script.includes("window.VC_BUILD='"+build+"'"));
const origin='http://127.0.0.1:8765';
(async()=>{for(const [name,engine,options] of [['Chromium',chromium,{}],['iPad WebKit',webkit,devices['iPad (gen 7)']||{viewport:{width:810,height:1080},isMobile:true,hasTouch:true}]]){
 const browser=await engine.launch({headless:true});
 try{
 const context=await browser.newContext({...options,serviceWorkers:'block'});
 let current=build,changed=false,failed=false,checks=0;
 const html=()=>'<html><head><title>Chroniken von Valcrest</title>'+script+'</head><body><script data-vc-release-source>window.fixture='+ (changed?2:1) +';</script></body></html>';
 await context.route('**/*',async route=>{
  const u=new URL(route.request().url());if(u.origin!==origin)return route.abort();
  if(u.pathname==='/version.json'){checks++;if(failed)return route.abort();return route.fulfill({contentType:'application/json',body:JSON.stringify({build:current})})}
  if(u.pathname==='/index.html'||u.pathname==='/'){if(failed&&u.searchParams.has('vc_update'))return route.abort();return route.fulfill({contentType:'text/html',body:html()})}
  return route.abort();
 });
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(origin+'/index.html');await page.evaluate(()=>vcCheck());
 assert.equal(await page.locator('#vcUpd').count(),0);
 await page.evaluate(()=>{const s=document.createElement('script');s.textContent='window.runtimeOnly=1';document.body.append(s)});await page.evaluate(()=>window.dispatchEvent(new Event('online')));await page.waitForTimeout(300);assert.equal(await page.locator('#vcUpd').count(),0);
 failed=true;await page.evaluate(()=>vcCheck());assert.equal(await page.locator('#vcUpd').count(),0);
 failed=false;current='next-release';await page.evaluate(()=>window.dispatchEvent(new Event('online')));
 await page.locator('#vcUpd').waitFor({state:'visible'});assert.equal(await page.locator('#vcUpd').count(),1);
 await page.evaluate(()=>Promise.all([vcCheck(),vcCheck()]));assert.equal(await page.locator('#vcUpd').count(),1);
 // A busy or unsaved game must never be reloaded.
 await page.evaluate(()=>{window.S={hero:{}};window.U={busy:true};});
 await page.locator('#vcUpd button').click();assert.equal(await page.locator('#vcUpd button').innerText(),'Erneut versuchen');
 await page.evaluate(()=>{window.S=null;localStorage.setItem('test-save','keep')});
 const nav=page.waitForURL(/vc_reload=/);await page.locator('#vcUpd button').click();await nav;
 assert.equal(await page.evaluate(()=>localStorage.getItem('test-save')),'keep');
 // Same build, changed HTML fallback.
 current=build;changed=false;await page.goto(origin+'/index.html');await page.evaluate(()=>vcCheck());assert.equal(await page.locator('#vcUpd').count(),0);
 changed=true;await page.evaluate(()=>window.dispatchEvent(new Event('online')));await page.locator('#vcUpd').waitFor({state:'visible'});
 assert(checks>=3);assert.deepEqual(errors,[]);
 console.log(name+': version detection, unchanged content, network failure, duplicate events, busy save protection, reload and HTML fallback passed');
 await context.close();
 }finally{await browser.close()}
}})().catch(e=>{console.error(e);process.exitCode=1});
