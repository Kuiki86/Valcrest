"use strict";
// Combat Visuals 2.0 asset pipeline in a real browser: approved manifest sprite (anchor/scale),
// approved but missing file (fallback without mechanics change), legacy sprite unchanged.
// The manifest override is test-only. Production: all 42 sprites approved on 08.12.2026 (35 objects, 7 Gossenhäuser), each file loads.
const assert=require("node:assert/strict");
const {chromium,webkit}=require("playwright");
const SPRITE="/assets/kampfgelaende-wege/ux-cand-009.webp",MISSING="/assets/combat2/objects/__missing_test__.webp";
(async()=>{
for(const [name,engine] of [["chromium",chromium],["webkit",webkit]]){
 const browser=await engine.launch({headless:true});
 try{for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const context=await browser.newContext({viewport,serviceWorkers:"block"});
  await context.route(url=>url.hostname!=="127.0.0.1",route=>route.abort());
  const page=await context.newPage();const errors=[],requests=[];
  page.on("pageerror",e=>errors.push(String(e)));page.on("request",r=>requests.push(new URL(r.url()).pathname));
  await page.goto("http://127.0.0.1:8765/index.html",{waitUntil:"domcontentloaded"});
  await page.waitForFunction(()=>typeof vcTerrainVisual==="function"&&!!globalThis.ValcrestCombatAssets&&!!globalThis.ValcrestCombatVisual);
  // Production manifest: the 18 approved sprites, every file decodes; pending sprites are not requested.
  const ready=await page.evaluate(()=>ValcrestCombatAssets.entries.filter(e=>e.ready).map(e=>e.path));
  assert.equal(ready.length,42,"all 35 objects (candle retired) + 7 Gossenhäuser");
  const loaded=await page.evaluate(paths=>Promise.all(paths.map(p=>new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth===624&&i.naturalHeight===624||[p,i.naturalWidth,i.naturalHeight]);i.onerror=()=>r(p);i.src=p;}))),ready);
  assert.deepEqual(loaded.filter(x=>x!==true),[],"approved sprites decode at 624x624");
  const res=await page.evaluate(({SPRITE,MISSING})=>{
   const prod=globalThis.ValcrestCombatAssets;
   globalThis.ValcrestCombatAssets={...prod,path:t=>t==="hay"?SPRITE:t==="bench"?MISSING:null};
   const tiles=Array.from({length:25},(_,i)=>({x:i%5,y:Math.floor(i/5)}));
   const arena={tiles,zones:[],objects:[{objectId:"hay",instanceId:"h1",x:1,y:1,hp:4,state:"intact"},{objectId:"bench",instanceId:"b1",x:2,y:2,hp:4,state:"intact"},{objectId:"crate",instanceId:"c1",x:3,y:3,hp:6,state:"intact"}]};
   const before=JSON.stringify(arena);
   let root=document.getElementById("asset-test");if(!root){root=document.createElement("div");root.id="asset-test";root.style.cssText="position:fixed;left:10px;top:10px;width:300px;z-index:99999";document.body.appendChild(root)}
   const cells=[[1,1],[2,2],[3,3]].map(([x,y])=>`<div class="gt" id="cell-${x}-${y}" style="left:${10+x*20}%;top:${10+y*18}%">${vcTerrainVisual("",x,y,null,false,arena)}</div>`).join("");
   root.innerHTML=`<div class="gb"><div class="gb-in">${cells}</div></div>`;
   globalThis.ValcrestCombatAssets=prod;
   return {unchanged:JSON.stringify(arena)===before};
  },{SPRITE,MISSING});
  assert.equal(res.unchanged,true,"projection must not mutate arena");
  const hay=page.locator("#cell-1-1 img.vc-c2-manifest-geometry");
  await hay.waitFor();await page.waitForFunction(()=>{const i=document.querySelector("#cell-1-1 img.vc-c2-manifest-geometry");return i&&i.complete&&i.naturalWidth>0});
  const m=await page.evaluate(()=>{
   const img=document.querySelector("#cell-1-1 img.vc-c2-manifest-geometry"),cell=document.getElementById("cell-1-1");
   const r=img.getBoundingClientRect(),c=cell.getBoundingClientRect(),cs=getComputedStyle(img);
   const ax=parseFloat(img.style.getPropertyValue("--vc-object-anchor-x"))/100,ay=parseFloat(img.style.getPropertyValue("--vc-object-anchor-y"))/100;
   const k=Math.min(r.width/img.naturalWidth,r.height/img.naturalHeight),cw=img.naturalWidth*k,ch=img.naturalHeight*k;
   const foot=[r.left+(r.width-cw)/2+ax*cw,r.top+(r.height-ch)/2+ay*ch],center=[c.left+c.width/2,c.top+c.height/2];
   return {ax,ay,box:[r.left+ax*r.width-center[0],r.top+ay*r.height-center[1]],foot:[foot[0]-center[0],foot[1]-center[1]],pe:cs.pointerEvents,fallbackHidden:img.nextElementSibling?.hidden};
  });
  assert.equal(m.ax,.5);assert.equal(m.ay,.84);
  assert.ok(Math.abs(m.box[0])<1&&Math.abs(m.box[1])<1,"box anchor on cell centre "+JSON.stringify(m));
  assert.ok(Math.abs(m.foot[0])<1.5&&Math.abs(m.foot[1])<1.5,"visible sprite foot on cell centre "+JSON.stringify(m));
  assert.equal(m.pe,"none");assert.equal(m.fallbackHidden,true);
  // Approved but missing file: image hidden, fallback label shown, no pageerror.
  await page.waitForFunction(()=>{const i=document.querySelector("#cell-2-2 img");return i&&i.hidden});
  const miss=await page.evaluate(()=>{const f=document.querySelector("#cell-2-2 .vc-c2-fallback");return {shown:!!f&&!f.hidden&&getComputedStyle(f).display!=="none",text:f?.textContent}});
  assert.equal(miss.shown,true);assert.ok(miss.text.length>0);
  // Legacy sprite: legacy class only, no manifest geometry.
  const legacy=await page.evaluate(()=>{const i=document.querySelector("#cell-3-3 img");return {cls:i?.className,src:i?.getAttribute("src"),style:i?.getAttribute("style")}});
  assert.ok(legacy.cls.includes("vc-terrain-object")&&!legacy.cls.includes("vc-c2-manifest-geometry"),JSON.stringify(legacy));
  assert.equal(legacy.style,null);
  assert.ok(!requests.some(p=>p.startsWith("/assets/combat2/objects/")&&p!==MISSING&&p!==SPRITE&&!ready.includes(p.slice(1))),"board requests no unapproved sprites");

  // Delivered sprite candidates: format, transparency and foot point (normalised at y=552, ground objects centred).
  const files=await page.evaluate(async()=>{const out=[];for(const e of ValcrestCombatAssets.entries){const r=await fetch("/"+e.path,{method:"HEAD"});if(!r.ok)continue;const im=new Image();im.src="/"+e.path;await im.decode();const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;const g=c.getContext("2d");g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height).data;let top=1e9,bottom=-1,left=1e9,right=-1,corner=d[3]+d[(c.width-1)*4+3];for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>128){top=Math.min(top,y);bottom=Math.max(bottom,y);left=Math.min(left,x);right=Math.max(right,x)}out.push({type:e.type,w:c.width,h:c.height,top,bottom,cx:(left+right)/2,cy:(top+bottom)/2,corner,ground:["ground","overhead"].includes(ValcrestCombatVisual.geometry(e.type).layer)})}return out});
  assert.ok(files.length>=18,"delivered sprites present: "+files.length);
  for(const f of files){assert.equal(f.w,624,f.type);assert.equal(f.h,624,f.type);assert.equal(f.corner,0,f.type+" transparent background");assert.ok(Math.abs(f.cx-312)<=3,f.type+" centred "+f.cx);
   if(f.ground)assert.ok(Math.abs(f.cy-312)<=3,f.type+" ground or overhead centred");else assert.ok(Math.abs(f.bottom-552)<=2,f.type+" foot at 552: "+f.bottom);assert.ok(f.top>=4,f.type+" not cut at the top")}
  assert.deepEqual(errors,[]);
  console.log(`PASS ${name} ${viewport.width}x${viewport.height} anchor box ${m.box.map(v=>v.toFixed(2))} foot ${m.foot.map(v=>v.toFixed(2))}`);

  // Paket C: depth-sorted sprite layer outside clipped tiles (board mode).
  const lay=await page.evaluate(({SPRITE,MISSING})=>{
   const prod=globalThis.ValcrestCombatAssets;
   globalThis.ValcrestCombatAssets={...prod,path:t=>["hay","water","chandelier"].includes(t)?SPRITE:t==="bench"?MISSING:null};
   const tiles=Array.from({length:25},(_,i)=>({x:i%5,y:Math.floor(i/5)}));
   const arena={tiles,zones:[],objects:[{objectId:"hay",instanceId:"h1",x:1,y:1,hp:4,state:"intact"},{objectId:"bench",instanceId:"b1",x:2,y:2,hp:4,state:"intact"},{objectId:"crate",instanceId:"c1",x:3,y:3,hp:6,state:"intact"},{objectId:"water",instanceId:"o1",x:0,y:4,hp:1,state:"intact"},{objectId:"chandelier",instanceId:"k1",x:4,y:0,hp:2,state:"intact"}]};
   const before=JSON.stringify(arena);let cells="";
   for(let y=0;y<5;y++)for(let x=0;x<5;x++)cells+=`<button class="gt" id="bt-${x}-${y}" data-x="${x}" data-y="${y}" style="left:${50+(x-y)*10}%;top:${(x+y)*9.25+9.25}%">${vcTerrainVisual("",x,y,null,true,arena,true)}</button>`;
   let root=document.getElementById("layer-test");if(!root){root=document.createElement("div");root.id="layer-test";root.style.cssText="position:fixed;left:10px;top:120px;width:340px;z-index:99999";document.body.appendChild(root)}
   root.innerHTML=`<div class="gb"><div class="gb-in">${cells}${vcC2SpriteLayer(arena)}</div></div>`;
   globalThis.ValcrestCombatAssets=prod;
   return {unchanged:JSON.stringify(arena)===before,sprites:[...root.querySelectorAll(".vc-c2-sprite")].map(e=>[e.dataset.c2Sprite,e.style.zIndex,e.className])};
  },{SPRITE,MISSING});
  assert.equal(lay.unchanged,true);
  const z=Object.fromEntries(lay.sprites.map(([k,v])=>[k,+v]));
  assert.equal(z["1-1-0"],12,"object depth z = 10+x+y");assert.equal(z["0-4-0"],2,"ground layer below tokens");assert.equal(z["4-0-0"],64,"overhead above tokens");
  assert.ok(!lay.sprites.some(([k])=>k==="3-3-0"),"legacy crate not in sprite layer");
  await page.waitForFunction(()=>{const i=document.querySelector('[data-c2-sprite="1-1-0"] img');return i&&i.complete&&i.naturalWidth>0});
  const L=await page.evaluate(()=>{
   const sp=document.querySelector('[data-c2-sprite="1-1-0"]'),img=sp.querySelector("img"),cell=document.getElementById("bt-1-1");
   const r=img.getBoundingClientRect(),c=cell.getBoundingClientRect();const k=Math.min(r.width/img.naturalWidth,r.height/img.naturalHeight),cw=img.naturalWidth*k,ch=img.naturalHeight*k;
   const foot=[r.left+(r.width-cw)/2+.5*cw-(c.left+c.width/2),r.top+(r.height-ch)/2+.84*ch-(c.top+c.height/2)];
   const probe=[c.left+c.width/2,r.top+r.height*.3];const hit=document.elementFromPoint(probe[0],probe[1]);
   const centreHit=document.elementFromPoint(c.left+c.width/2,c.top+c.height/2);
   return {foot,overhang:r.top<c.top,inCellImg:!!cell.querySelector(".vc-c2-object img"),inCellFbHidden:cell.querySelector(".vc-c2-fallback")?.hidden,hitInLayer:!!hit?.closest(".vc-c2-sprites"),centre:centreHit?.closest(".gt")?.id};
  });
  assert.ok(Math.abs(L.foot[0])<1.5&&Math.abs(L.foot[1])<1.5,"layer foot on cell centre "+JSON.stringify(L));
  assert.equal(L.overhang,true,"sprite may overhang the clipped tile");assert.equal(L.inCellImg,false,JSON.stringify(L));assert.equal(L.inCellFbHidden,true);
  assert.equal(L.hitInLayer,false,"sprite never captures pointer "+JSON.stringify(L));assert.equal(L.centre,"bt-1-1","tile under sprite stays clickable");
  await page.waitForFunction(()=>document.querySelector('[data-c2-sprite="2-2-0"]')?.hidden===true);
  assert.equal(await page.evaluate(()=>{const f=document.querySelector('[data-c2-fb="2-2-0"]');return !!f&&!f.hidden}),true,"missing sprite shows in-cell fallback");
  assert.deepEqual(errors,[]);
  console.log(`PASS ${name} ${viewport.width}x${viewport.height} layer foot ${L.foot.map(v=>v.toFixed(2))}`);
  await context.close();
 }}finally{await browser.close()}
}
})().catch(e=>{console.error(e);process.exit(1)});
