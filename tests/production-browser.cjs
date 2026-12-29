'use strict';
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const html=require('./helpers/game-source.cjs').html();
function section(a,b){const x=html.indexOf(a),y=html.indexOf(b,x);assert.ok(x>=0&&y>x);return html.slice(x,y);}
async function run(browserType){
 const browser=await browserType.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setContent('<main id="app"></main>');
 await page.addScriptTag({path:path.join(root,'data/rc11-rules.js')});
 await page.addScriptTag({path:path.join(root,'data/engine/production-transaction-planner.js')});
 await page.addScriptTag({content:`
 var S={hero:{mats:{saatgut:2}},inv:{items:[]},combat:false,persist:{revision:0,ledger:[]}};
 var ico=()=>'',matCol=()=>'';var U={busy:false};var MATS={saatgut:'Saatgut',kraeuter:'Kräuter',glutkraut:'Glutkraut',blutkraut:'Blutkraut',nachtkraut:'Nachtkraut',giftkraut:'Giftkraut',daemmerbluete:'Dämmerblüte'};
 var IT={'IX-D04':{k:'werkzeug'},runenstein:{k:'werkzeug'}};var GEMS={};
 var H=()=>S.hero,shapeOf=i=>({cells:i.cells}),esc=s=>String(s);
 var persistInit=()=>S.persist,dig=o=>JSON.stringify(o),ledFind=id=>S.persist.ledger.find(x=>x.id===id),LEDMAX=100;
 var save=()=>localStorage.setItem('test-garden',JSON.stringify(S)),render=()=>document.querySelector('#app').innerHTML=rc11GardenPanel(S.inv.items[0]);
 `+html.match(/const itemEl=it=>[^;]+;/)[0]+html.match(/function vcRC11InventoryItem\(i\)\{[^\n]+\}/)[0]+section('function tx(id,payload,fn,o)','// UI-Ereignis:')+section('function vcMaterialProduction(','function advMin(')});
 // Isolated browser origin for persistence; no live account or API access.
 await page.route('https://production.test/**',r=>r.fulfill({contentType:'text/html',body:'<main id="app"></main>'}));
 // The initial about:blank can deny localStorage; use an in-memory save fixture.
 await page.evaluate(()=>{save=()=>{window.savedGarden=JSON.stringify(S)};
 S.inv.items=[{uid:'g',def:'IX-D04',x:2,y:2,placed:true,cells:[[0,0],[1,0],[0,1],[1,1]]},... [['natur',1,2],['licht',2,1],['frost',3,1],['feuer',4,2]].map(([el,x,y])=>({uid:el,def:'runenstein',el,x,y,placed:true,cells:[[0,0]]}))];
 document.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b)return;const ds=b.dataset;if(ds.a==='gardenReserve')rc11GardenAction(ds.u,'reserve');if(ds.a==='gardenCollect')rc11GardenAction(ds.u,'collect',ds.v);});render();});
 await page.getByRole('button',{name:/Aussäen/}).click();
 assert.equal(await page.evaluate(()=>S.hero.mats.saatgut),1);
 await page.evaluate(()=>{rc11GardenTick(576);render()});
 assert.equal(await page.locator('progress').getAttribute('value'),'50');
 await page.evaluate(()=>{rc11GardenTick(576);render()});
 assert.equal(await page.locator('progress').getAttribute('value'),'100');
 await page.getByRole('button',{name:'6 × Glutkraut ernten'}).click();
 assert.equal(await page.evaluate(()=>S.hero.mats.glutkraut),6);
 assert.equal(await page.evaluate(()=>JSON.parse(savedGarden).hero.mats.glutkraut),6);
 assert.equal(await page.getByRole('button',{name:/ernten/}).count(),0);
 assert.deepEqual(errors,[]);
 console.log(browserType.name()+': production DOM, clicks, progress and save fixture passed');
 }finally{await browser.close();}
}
(async()=>{for(const b of [chromium,webkit])await run(b)})().catch(e=>{console.error(e);process.exitCode=1});
