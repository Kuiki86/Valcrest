"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {chromium,webkit}=require("playwright");
const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const anchor="U.loading=true;render();";
const hook=`window.__combatLightTest={draw(mode){
const tiles=Array.from({length:25},(_,i)=>({x:i%5,y:Math.floor(i/5)}));
const objects=[{objectId:"lightCrystal",instanceId:"red",x:0,y:2,hp:6,state:"intact",lightColor:"#ff0000"},{objectId:"lightCrystal",instanceId:"blue",x:4,y:2,hp:mode==="destroyed"?0:6,state:"intact",lightColor:"#0000ff"}];
const arena={tiles,objects,zones:[]};
let root=document.getElementById("light-test");
if(!root){root=document.createElement("div");root.id="light-test";root.style.cssText="position:fixed;inset:10px auto auto 10px;width:280px;z-index:99999";document.body.appendChild(root);}
root.innerHTML='<div class="gb-in"><button id="light-probe" style="position:absolute;left:40%;top:40%;width:30px;height:30px">Test</button>'+vcC2LightMap(arena,true)+'</div>';
root.querySelector("#light-probe").onclick=()=>root.dataset.clicked="yes";
return ValcrestCombatLighting.calculate(arena,{dark:true})["2,2"];
}};`;
(async()=>{
assert.ok(html.includes(anchor));
for(const [name,engine] of [["chromium",chromium],["webkit",webkit]]){
const browser=await engine.launch({headless:true});
try{for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
const context=await browser.newContext({viewport,serviceWorkers:"block"});
await context.route("**/*",route=>new URL(route.request().url()).hostname==="127.0.0.1"?route.continue():route.abort());
await context.route(u=>u.pathname==="/index.html",route=>{const at=html.lastIndexOf(anchor);return route.fulfill({status:200,contentType:"text/html; charset=utf-8",body:html.slice(0,at)+hook+html.slice(at)});});
const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(String(e)));
await page.goto("http://127.0.0.1:8765/index.html",{waitUntil:"domcontentloaded"});
await page.waitForFunction(()=>typeof window.__combatLightTest?.draw==="function");
const mixed=await page.evaluate(()=>window.__combatLightTest.draw("mixed"));
assert.deepEqual(mixed.color,[128,0,128]);
const overlay=page.locator("#light-test .vc-c2-lightmap");
assert.equal(await overlay.count(),1);
assert.ok(await overlay.locator('polygon[fill="rgb(128,0,128)"]').count()>0);
assert.equal(await overlay.evaluate(e=>getComputedStyle(e).pointerEvents),"none");
assert.equal(await overlay.locator("feGaussianBlur").getAttribute("stdDeviation"),"1.7");
await page.locator("#light-probe").click();
assert.equal(await page.locator("#light-test").getAttribute("data-clicked"),"yes");
const single=await page.evaluate(()=>window.__combatLightTest.draw("destroyed"));
assert.deepEqual(single.color,[255,0,0]);
assert.equal(await overlay.locator('polygon[fill="rgb(128,0,128)"]').count(),0);
assert.deepEqual(errors,[]);
await context.close();
console.log("PASS combat light overlay "+name+" "+JSON.stringify(viewport));
}}finally{await browser.close();}
}
})().catch(e=>{console.error(e);process.exitCode=1;});
