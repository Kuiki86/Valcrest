"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {chromium,webkit}=require("playwright");
const html=require('./helpers/game-source.cjs').html();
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
},storeReloadFixture(){
 const N=ValcrestCombatNarration;
 const state={hero:{hp:9,mana:3,cu:50,xp:120},inv:{items:[{def:"testReward",uid:"reward-1"}]},combat:null,log:[],opts:[],persist:{ledger:[]},combat2PendingFinale:N.pendingFinale({kind:"combatEnd",text:"Sieg über Wächter",combatFinale:{id:"reload-test",actions:[{kind:"weapon",name:"Langschwert",element:"phys",target:"Wächter",result:"defeated"}],environment:[]}})};
 localStorage.setItem("vc-test-combat-finale",JSON.stringify(state));
 return state.combat2PendingFinale.key;
},recoverReloadFixture(commit=false){
 const state=JSON.parse(localStorage.getItem("vc-test-combat-finale")),ui={};
 const source=gCombat2RecoverFinale.toString();
 const recover=new Function("S","U","globalThis","persistInit","save",source+";return gCombat2RecoverFinale();");
 const persist=()=>localStorage.setItem("vc-test-combat-finale",JSON.stringify(state));
 if(commit&&state.combat2PendingFinale){state.persist.ledger.push({id:state.combat2PendingFinale.key});}
 const result=recover(state,ui,globalThis,()=>state.persist,persist);
 return {result,key:ui.retry?.a?._eid||null,hero:state.hero,items:state.inv.items,logCount:state.log.length,pending:!!state.combat2PendingFinale,combat:state.combat};
},finaleProbe(){
 const N=ValcrestCombatNarration;
 const previous=S,previousRetry=U.retry,previousDirty=dirty;
 const saved={hero:{hp:9,mana:3,cu:50},inv:{items:[]},combat:null,log:[],opts:[],persist:{ledger:[]},combat2PendingFinale:N.pendingFinale({kind:"combatEnd",text:"Sieg",combatFinale:{id:"browser-test",actions:[{kind:"spell",name:"Blitzschlag",element:"blitz",target:"Wächter",result:"hit"}],environment:[]}})};
 // Execute actual host guard and recovery against a sandboxed save; replace only the save callback in the extracted recovery function to avoid writing a synthetic slot.
 const source=gCombat2RecoverFinale.toString();
 const recover=new Function("S","U","globalThis","persistInit","save",source+";return gCombat2RecoverFinale();");
 const state=JSON.parse(JSON.stringify(saved)),ui={};
 try{
 S=state;
 applyEffects({narration:"Der Blitz erhellt die Gasse.",options:[{text:"Weitergehen",check:{dc:30}}],hp:99,mana:99,gold:999,loot:[{}],combat:{name:"Neu"}},{chips:[]},{kind:"combatEnd"});
 const recovered=recover(state,ui,globalThis,()=>state.persist,()=>{});
 const retry=ui.retry.a;
 const again=recover(state,ui,globalThis,()=>state.persist,()=>{});
 const count=state.log.length;
 state.persist.ledger.push({id:retry._eid});
 const committed=recover(state,ui,globalThis,()=>state.persist,()=>{});
 return {hero:state.hero,items:state.inv.items,combat:state.combat,opts:state.opts,recovered,again,count,committed,pending:!!state.combat2PendingFinale,key:retry._eid,packet:N.promptPacket(retry.combatFinale)};
 }finally{S=previous;U.retry=previousRetry;dirty=previousDirty;}
}};`;
(async()=>{
assert.ok(html.includes(anchor));
for(const [name,engine] of [["chromium",chromium],["webkit",webkit]]){
const browser=await engine.launch({headless:true});
try{for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
const context=await browser.newContext({viewport,serviceWorkers:"block"});
// Do not intercept same-origin background fetches: WebKit can race route.continue() against a document reload.
await context.route(url=>url.hostname!=="127.0.0.1",route=>route.abort());
await context.route(u=>u.pathname==="/index.html"&&!u.searchParams.has("vc_update"),route=>{const at=html.lastIndexOf(anchor);return route.fulfill({status:200,contentType:"text/html; charset=utf-8",body:html.slice(0,at)+hook+html.slice(at)});});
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
const finale=await page.evaluate(()=>window.__combatLightTest.finaleProbe());
assert.deepEqual(finale.hero,{hp:9,mana:3,cu:50});
assert.deepEqual(finale.items,[]);
assert.equal(finale.combat,null);
assert.deepEqual(finale.opts,[{t:"Weitergehen",c:null,lock:null}]);
assert.equal(finale.recovered,true);
assert.equal(finale.again,true);
assert.equal(finale.count,1);
assert.equal(finale.committed,false);
assert.equal(finale.pending,false);
assert.equal(finale.key,"combat-final:browser-test");
assert.deepEqual(finale.packet.actions[0],["spell","Blitzschlag","blitz","Wächter","hit",""]);
// WebKit hands localStorage to its storage process in the background: a reload right after setItem can come up without the value.
// So the page is only left once a fresh look from outside sees exactly what the page itself sees.
const stored=async()=>{const want=await page.evaluate(()=>localStorage.getItem("vc-test-combat-finale"));for(let i=0;i<100;i++){const seen=(await context.storageState()).origins.flatMap(o=>o.localStorage).find(x=>x.name==="vc-test-combat-finale")?.value;if(seen===want)return;await new Promise(r=>setTimeout(r,100))}assert.fail("localStorage never arrived")};
const reloadKey=await page.evaluate(()=>window.__combatLightTest.storeReloadFixture());
assert.equal(reloadKey,"combat-final:reload-test");
await stored();await page.reload({waitUntil:"domcontentloaded"});
await page.waitForFunction(()=>typeof window.__combatLightTest?.recoverReloadFixture==="function");
const reload=await page.evaluate(()=>window.__combatLightTest.recoverReloadFixture());
assert.equal(reload.result,true);
assert.equal(reload.key,reloadKey);
assert.deepEqual(reload.hero,{hp:9,mana:3,cu:50,xp:120});
assert.deepEqual(reload.items,[{def:"testReward",uid:"reward-1"}]);
assert.equal(reload.combat,null);
assert.equal(reload.logCount,1);
await stored();await page.reload({waitUntil:"domcontentloaded"});
await page.waitForFunction(()=>typeof window.__combatLightTest?.recoverReloadFixture==="function");
const again=await page.evaluate(()=>window.__combatLightTest.recoverReloadFixture());
assert.equal(again.key,reloadKey);
assert.equal(again.logCount,1);
const committed=await page.evaluate(()=>window.__combatLightTest.recoverReloadFixture(true));
assert.equal(committed.result,false);
assert.equal(committed.pending,false);
await stored();await page.reload({waitUntil:"domcontentloaded"});
await page.waitForFunction(()=>typeof window.__combatLightTest?.recoverReloadFixture==="function");
const finalState=await page.evaluate(()=>window.__combatLightTest.recoverReloadFixture());
assert.equal(finalState.result,false);
assert.equal(finalState.pending,false);
assert.equal(finalState.key,null);
assert.deepEqual(finalState.hero,reload.hero);
assert.deepEqual(finalState.items,reload.items);
assert.equal(finalState.logCount,1);
assert.deepEqual(errors,[]);
console.log("PASS combat finale real page reload "+name+" "+JSON.stringify(viewport));
console.log("PASS combat finale host guard and recovery "+name+" "+JSON.stringify(viewport));
await context.close();
console.log("PASS combat light overlay "+name+" "+JSON.stringify(viewport));
}}finally{await browser.close();}
}
})().catch(e=>{console.error(e);process.exitCode=1;});
