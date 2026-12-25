"use strict";
// Vertical Warfare B: real combat in the browser with the default 5x5 and a test-forced 8x8 arena.
// Checks tile count, bounds, unique positions, placement, movement click, save/reload of the format.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {chromium,webkit}=require("playwright");
const host=require('./helpers/game-source.cjs').html();
const end=require('./helpers/game-source.cjs').END;
assert.ok(host.includes(end),"game scope terminator changed");
// Do not navigate away while the host's automatic version check is fetching.
const hook=`const arenaVersionCheck=window.vcCheck;
window.vcCheck=async function(...args){
 const pending=arenaVersionCheck.apply(this,args);
 window.__arenaVersionCheck=pending;
 return pending;
};
// A foe with the better initiative strikes at once and can fell a hero of level 1 before the fight begins; it waits here.
const ruhig=f=>{const e=enemyTurn;enemyTurn=()=>{};try{return f()}finally{enemyTurn=e}};
window.__arenaTest={
start(fmt,ort,nEn){globalThis.VC_C2_FORCE_ARENA=fmt||null;dm=()=>{};tutOpen=()=>{};
 newGame({name:'ArenaTest',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
 S.loc='gildenring';if(ort)S.scene={...(S.scene||{}),ort};U.view='story';ruhig(()=>startCombat([{name:'Wache',level:1,tier:'normal'},{name:'Schütze',level:1,tier:'normal',ranged:true},{name:'Hauptmann',level:2,tier:'boss'}].slice(0,nEn||3)));
 globalThis.VC_C2_FORCE_ARENA=null;render();const c=S.combat;
 return {legacyOnly:!c.g.combat2,proj:JSON.stringify(c.g.t)===JSON.stringify(globalThis.ValcrestEnvironment.terrain(c.g.combat2?.objects||[])),aw:c.g.aw??null,ah:c.g.ah??null,hero:c.g.h,cp:c.g.cp||null,en:c.en.map(e=>[e.x,e.y,e.sz||1]),terrain:Object.keys(c.g.t),objects:(c.g.combat2?.objects||[]).map(o=>[o.x,o.y]),tiles:c.g.combat2?.tiles?.length??null};
},
async persist(){save();if(typeof flush==='function')await flush();return lkey(U.slot||1)},
zoom(){const sc=document.querySelector('.gb-scroll'),hero=document.getElementById('btHero');if(!sc)return {on:false,btn:!!document.querySelector('.gb-zoombtn')};const r=hero.getBoundingClientRect(),v=sc.getBoundingClientRect();return {on:true,btn:!!document.querySelector('.gb-zoombtn'),overflow:sc.scrollWidth>sc.clientWidth+4,heroVisible:r.left>=v.left&&r.right<=v.right&&r.top>=v.top&&r.bottom<=v.bottom,tile:Math.round(document.querySelector('.gb-in > .gt').getBoundingClientRect().width)}},
pan(){const sc=document.querySelector('.gb-scroll');sc.scrollLeft+=60;sc.scrollTop+=30;sc.dispatchEvent(new Event('scroll'));return [sc.scrollLeft,sc.scrollTop]},
rerender(){render();const sc=document.querySelector('.gb-scroll');return sc?[sc.scrollLeft,sc.scrollTop]:null},
elev(){const c=S.combat;c.g.z={'1,1':1,'2,1':2};c.g.links=[{a:[1,2],b:[1,1],k:'treppe'}];render();const t=[...document.querySelectorAll('.gb-in > .gt')];return {g1:document.querySelectorAll('.gb-in > .gt.gz1').length,g2:document.querySelectorAll('.gb-in > .gt.gz2').length,marks:[...document.querySelectorAll('.gb-in .gzl')].map(e=>e.textContent),label:t.some(x=>(x.getAttribute('aria-label')||x.getAttribute('title')||'').includes('Höhe 2'))}},
state(){const c=typeof S!=='undefined'&&S?S.combat:null;return c?{aw:c.g.aw??null,ah:c.g.ah??null,hero:c.g.h}:null},
restore(){const t=localStorage.getItem(lkey(U.slot||1));if(!t)throw Error('missing save');S=JSON.parse(t);migrate();U.view='story';render();return !!S.combat}
};`;
const html=host.replace(end,"\n"+hook+end);
(async()=>{
for(const [name,engine] of [["chromium",chromium],["webkit",webkit]]){
 const browser=await engine.launch({headless:true});
 try{for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const context=await browser.newContext({viewport,serviceWorkers:"block"});
  await context.route(u=>u.hostname!=="127.0.0.1",r=>r.abort());
  await context.route(u=>u.pathname==="/index.html"&&!u.search.includes("vc_update"),r=>r.fulfill({status:200,contentType:"text/html; charset=utf-8",body:html}));
  const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.goto("http://127.0.0.1:8765/index.html",{waitUntil:"domcontentloaded"});
  await page.waitForFunction(()=>typeof window.__arenaTest?.start==="function"&&!!globalThis.ValcrestArenaGeometry&&typeof U!=="undefined"&&!U.loading);
  await page.waitForFunction(()=>!!window.__arenaVersionCheck);
  await page.evaluate(()=>window.__arenaVersionCheck);
  await page.waitForFunction(()=>typeof U!=="undefined"&&!U.loading&&!U.busy&&!U.play);
  // Format choice (Autorin 09.12.2026): Platz mit 3 Gegnern -> 7x7; wenige Gegner -> 5x5.
  const auto=await page.evaluate(()=>window.__arenaTest.start(null,"Großer Platz des Handels"));
  assert.equal(auto.aw,7,"Marktplatz mit 3 Gegnern: 7x7");assert.equal(auto.ah,7);
  const few=await page.evaluate(()=>window.__arenaTest.start(null,"Großer Platz des Handels",1));
  assert.equal(few.aw,null,"Marktplatz mit 1 Gegner: 5x5");
  for(const fmt of [{width:5,height:5},{width:7,height:7},{width:8,height:8}]){
   const W=fmt.width,H=fmt.height;
   const r=await page.evaluate(f=>window.__arenaTest.start(f),fmt);
   assert.equal(r.legacyOnly,false,"every combat has a Combat 2 arena");assert.equal(r.proj,true,"legacy terrain is the projection of arena objects");
   if(W!==5){assert.equal(r.aw,W);assert.equal(r.ah,H)}else{assert.equal(r.aw,null,"5x5 grid keeps old shape");assert.equal(r.ah,null)}
   assert.deepEqual(r.hero,[Math.floor((W-1)/2),H-1]);
   const inb=([x,y],z=1)=>x>=0&&y>=0&&x+z<=W&&y+z<=H;
   for(const e of r.en)assert.ok(inb(e,e[2]),"enemy in bounds "+JSON.stringify(e)+" "+W);
   for(const k of r.terrain)assert.ok(inb(k.split(",").map(Number)),"terrain "+k);
   for(const o of r.objects)assert.ok(inb(o),"object "+o);
   if(r.tiles!=null)assert.equal(r.tiles,W*H,"combat2 arena tiles");
   await page.waitForSelector(".gb-in .gt");
   const b=await page.evaluate(()=>{const board=document.querySelector(".gb-in"),br=board.getBoundingClientRect();const ts=[...board.querySelectorAll(":scope > .gt")];const seen=new Set();let out=0,dup=0;
    for(const t of ts){const r=t.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;if(cx<br.left-1||cx>br.right+1||cy<br.top-1||cy>br.bottom+1)out++;const k=Math.round(cx)+"|"+Math.round(cy);if(seen.has(k))dup++;seen.add(k)}
    const hero=document.getElementById("btHero").getBoundingClientRect();return {heroRatio:hero.width/br.width,n:ts.length,out,dup,label:document.querySelector(".gb").getAttribute("aria-label"),heroIn:hero.left>=br.left-hero.width&&hero.right<=br.right+hero.width,moves:board.querySelectorAll('[data-a="gmove"]').length}});
   assert.equal(b.n,W*H);assert.equal(b.out,0);assert.equal(b.dup,0);assert.equal(b.label,`Kampffeld ${W} mal ${H}`);assert.ok(b.heroIn);assert.ok(Math.abs(b.heroRatio-.12*10/(W+H))<.006,"token scales with format "+b.heroRatio);
   if(b.moves){const before=await page.evaluate(()=>window.__arenaTest.state().hero);
    // The first movement field can lie under a large enemy token or, on a phone,
    // under the fixed header (random placement made this test flaky). Click a
    // movement field that is actually reachable at its centre, as a player would.
    const moves=page.locator('.gb-in [data-a="gmove"]'),count=await moves.count();let idx=-1;
    for(let i=0;i<count&&idx<0;i++){const free=await moves.nth(i).evaluate(el=>{el.scrollIntoView({block:"center",inline:"center",behavior:"instant"});const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!hit&&(hit===el||el.contains(hit))});if(free)idx=i}
    assert.ok(idx>=0,"at least one movement field is clickable");
    await moves.nth(idx).click();
    // Read the position as soon as the hero has moved: the enemy turn that follows
    // may end the combat (hero defeated or enemies gone), after which there is no
    // combat state to read (seen in CI as "reading 'hero' of null").
    const after=await page.waitForFunction(h=>{const s=window.__arenaTest.state();return s&&(s.hero[0]!==h[0]||s.hero[1]!==h[1])?s.hero:false},before,{timeout:5000}).then(r=>r.jsonValue());
    assert.ok(inb(after),"hero moved inside "+after);
    // Let the enemy turn animation after the move finish before the next combat
    // starts; its timers would otherwise act on the new combat.
    await page.waitForFunction("!U.busy&&!U.play",null,{timeout:15000})}
   if(W!==5){
    await page.waitForFunction(()=>!!window.__arenaVersionCheck);
    await page.evaluate(()=>window.__arenaVersionCheck);
    // If the enemy turn after the move ended the combat, start the same format again.
    await page.evaluate(f=>{if(!window.__arenaTest.state())window.__arenaTest.start(f)},fmt);
    await page.evaluate(()=>window.__arenaTest.persist());
    await page.reload({waitUntil:"domcontentloaded"});
    await page.waitForFunction(()=>typeof window.__arenaTest?.state==="function");
    await page.getByRole("button",{name:"Fortsetzen"}).first().click();await page.waitForFunction(()=>window.__arenaTest.state()!==null,null,{timeout:8000});
    const s=await page.evaluate(()=>window.__arenaTest.state());
    assert.ok(s,"combat restored");assert.equal(s.aw,W);assert.equal(s.ah,H);await page.waitForFunction(()=>document.querySelectorAll(".gb-in > .gt").length>0,null,{timeout:8000}).catch(()=>{});const cnt=await page.locator(".gb-in > .gt").count();assert.ok(cnt===W*H,"reloaded board keeps format: "+cnt+" "+(await page.evaluate(()=>document.querySelector("#app,body").innerText.slice(0,200))));
    console.log(`PASS ${name} ${viewport.width}x${viewport.height} ${W}x${H} reload restored`)}
   else console.log(`PASS ${name} ${viewport.width}x${viewport.height} ${W}x${H}`);
  }
  // 7x7 auf dem Handy: Feld bleibt antippbar (Zoom an, Kacheln breit genug).
  if(viewport.width<=900){await page.evaluate(()=>window.__arenaTest.start({width:7,height:7}));const z7=await page.evaluate(()=>window.__arenaTest.zoom());assert.equal(z7.on,true,'phone zooms 7x7');assert.ok(z7.tile>=36,'7x7 tile wide enough: '+z7.tile);assert.ok(z7.heroVisible,'hero visible on 7x7');}
  // Zoom on large arenas: phones zoom by default, desktop shows the whole field; toggle works; panning is not a move.
  await page.evaluate(()=>window.__arenaTest.start({width:8,height:8}));
  const z=await page.evaluate(()=>window.__arenaTest.zoom());
  if(viewport.width<=900){assert.equal(z.on,true,"phone zooms 8x8");assert.ok(z.overflow,"zoomed board scrolls");assert.ok(z.heroVisible,"hero centred in view");assert.ok(z.tile>=36,"tile wide enough to tap: "+z.tile);
   const h0=await page.evaluate(()=>window.__arenaTest.state().hero);const p=await page.evaluate(()=>window.__arenaTest.pan());const h1=await page.evaluate(()=>window.__arenaTest.state().hero);assert.deepEqual(h1,h0,"panning does not move the hero");
   const kept=await page.evaluate(()=>window.__arenaTest.rerender());assert.deepEqual(kept,p,"scroll position survives a re-render");
   await page.locator(".gb-zoombtn").click();const z2=await page.evaluate(()=>window.__arenaTest.zoom());assert.equal(z2.on,false,"toggle shows the whole field");await page.locator(".gb-zoombtn").click();}
  else{assert.equal(z.on,false,"desktop shows the whole field");assert.equal(z.btn,true,"zoom available")}
  await page.evaluate(()=>window.__arenaTest.start(null));assert.equal((await page.evaluate(()=>window.__arenaTest.zoom())).btn,false,"5x5 has no zoom");
  // Ground material is visible (the UI skin used to force a turquoise tile background over every Combat 2 ground).
  // Since 08.12.2026 the ground is drawn by the feathered floor layer (.gf); the field buttons above stay transparent.
  const gr=await page.evaluate(()=>{const gb=document.querySelector(".gb"),gf=document.querySelector(".gb .gfloor .gf"),gt=document.querySelector(".gb-in > .gt:not(.mv):not(.tg):not(.gz-mod)");return {atm:gb.classList.contains("vc-c2-ground"),base:getComputedStyle(gb).getPropertyValue("--c2-base").trim(),bg:gf&&getComputedStyle(gf).backgroundColor,floorShown:gf&&getComputedStyle(gf.parentNode).display!=="none",tile:getComputedStyle(gt).backgroundColor,fields:document.querySelectorAll(".gb .gfloor .gf").length,cells:document.querySelectorAll(".gb-in > .gt").length}});
  if(gr.atm){const hex=gr.base.replace("#","");const rgb=`rgb(${parseInt(hex.slice(0,2),16)}, ${parseInt(hex.slice(2,4),16)}, ${parseInt(hex.slice(4,6),16)})`;assert.equal(gr.bg,rgb,"ground material visible");assert.ok(gr.floorShown,"floor layer shown");assert.equal(gr.fields,gr.cells,"one floor patch per field");assert.equal(gr.tile,"rgba(0, 0, 0, 0)","field button transparent above the floor")}
  const ev=await page.evaluate(()=>window.__arenaTest.elev());assert.equal(ev.g1,1);assert.equal(ev.g2,1);assert.deepEqual(ev.marks.sort(),['▲1','▲2']);assert.equal(ev.label,true,'level in tile label');
  assert.deepEqual(errors,[]);await context.close();
 }}finally{await browser.close()}
}
})().catch(e=>{console.error(e);process.exit(1)});
