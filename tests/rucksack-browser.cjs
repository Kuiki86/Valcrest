'use strict';
// The bag of the fine dress: one drawing and one outline per piece, pieces follow the finger or the mouse, the rules of the bag stay the rules of the bag.
const A=require('node:assert/strict'),pw=require('playwright'),fs=require('node:fs');
const url=(process.env.VC_URL||'http://127.0.0.1:8765/')+'index.html',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean),shots='test-results/rucksack';fs.mkdirSync(shots,{recursive:true});
(async()=>{for(const name of engines){const b=await pw[name].launch({headless:true});try{
 const ctx=await b.newContext({viewport:{width:411,height:870},hasTouch:true,isMobile:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
 await p.goto(url);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
 await p.evaluate(()=>{tutOpen=()=>{};recapOpen=()=>{};dm=()=>{};newGame({name:'Rhea',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:16,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();S.prolog={phase:'main'};
  window.lege=(...K)=>{U.sel=null;U.ruckVor=null;S.inv.items=S.inv.items.filter(isClothing);for(const [k,x,y,r=0] of K){const it=makeItem(k,0);it.uid='t_'+k+S.inv.items.length;it.rot=r;if(x!=null){it.x=x;it.y=y;it.placed=true}S.inv.items.push(it)}U.view='inv';render()};
  window.da=k=>{const i=S.inv.items.find(i=>i.def===k);return i?[i.placed,i.x,i.y,i.rot].join():'weg'};
  window.ort=(x,y)=>{const r=document.querySelector('.ruck-gitter').getBoundingClientRect(),c=r.width/COLS;return[r.left+x*c,r.top+y*c]};
  // the finger: a hold, some moves, letting go; r = tap a second finger on the way
  window.finger=async(k,x,y,o={})=>{const q=o.von||ort(...o.start),t=document.elementFromPoint(...q),f=(n,X,Y,id=7)=>t.dispatchEvent(new PointerEvent(n,{bubbles:true,cancelable:true,composed:true,pointerId:id,pointerType:'touch',isPrimary:id===7,clientX:X,clientY:Y,button:n==='pointermove'?-1:0})),w=ms=>new Promise(r=>setTimeout(r,ms));
   f('pointerdown',...q);await w(o.kurz?30:330);const z=o.nach||ort(x,y),e=[z[0],z[1]+(o.nach?0:ort(0,.35)[1]-ort(0,0)[1])];for(let i=1;i<=5;i++){f('pointermove',q[0]+(e[0]-q[0])*i/5,q[1]+(e[1]-q[1])*i/5);await w(12)}for(let i=0;i<(o.dreh||0);i++){f('pointerdown',200,300,8);f('pointerup',200,300,8)}
   const an=[...document.querySelectorAll('.ruck-ziel rect')].map(r=>r.getAttribute('class'));f('pointerup',...e);await w(260);return an}});
 // whoever did not choose the fine dress keeps the old bag
 await p.evaluate(()=>lege(['armbrust',0,0]));A.deepEqual(await p.evaluate(()=>[document.querySelectorAll('.ruck').length,document.querySelectorAll('.vc-item-icon').length>0]),[0,true]);
 await p.evaluate(()=>{kleidSetze(true);lege(['armbrust',0,0],['heiltrank',4,0],['langschwert'],['dolch',4,1])});await p.waitForFunction(()=>getComputedStyle(document.querySelector('.ruck-gitter')).display==='grid'&&getComputedStyle(document.querySelector('.ruck-gitter')).touchAction==='pan-y');
 // one drawing per piece over all of its cells, and the cells are as large as the page allows
 const m=await p.evaluate(()=>{const G=document.querySelector('.ruck-gitter').getBoundingClientRect(),a=document.querySelector('.ruck-teil[data-u^="t_armbrust"] .ruck-linie').getBoundingClientRect(),c=G.width/COLS;return{teile:document.querySelectorAll('.ruck-gitter .ruck-teil').length,breit:Math.round(a.width/c),hoch:Math.round(a.height/c),feld:c>=Math.min(86,(innerWidth-40)/COLS),passt:document.documentElement.scrollWidth<=innerWidth+1,boden:document.querySelectorAll('.ruck-boden .it').length}});
 A.deepEqual(m,{teile:3,breit:3,hoch:2,feld:true,passt:true,boden:1});
 // every shape has its place: no drawing leaves the cells of its piece, every picture is there
 A.deepEqual(await p.evaluate(()=>Object.keys(IT).filter(k=>IT[k].sh&&IT[k].k!=='unter').filter(k=>{const it=makeItem(k,0),h=ruckTeil(it,0,0,null);return !/<image/.test(h)||/NaN|undefined/.test(h)})),[]);
 // choosing: everything needed fits into the strip, nothing is pushed out of the screen
 await p.locator('.ruck-gitter .cell[aria-label*="Armbrust"]').first().click();await p.waitForFunction(()=>document.querySelector('#ruckLeiste.an')?.getBoundingClientRect().bottom<=innerHeight+1);
 A.deepEqual(await p.evaluate(()=>{const L=document.getElementById('ruckLeiste'),T=[...L.querySelectorAll('.ruck-taten button')];return{name:L.querySelector('h3').textContent,warn:/Munition/.test(L.querySelector('.warn').textContent),tat:T.map(b=>b.dataset.a).slice(0,2),greifbar:T.every(b=>{const r=b.getBoundingClientRect();return r.height>=43&&r.width>=70&&r.bottom<=innerHeight&&b.scrollWidth<=b.clientWidth+1}),marke:document.querySelectorAll('.ruck-fehlt').length>0}}),{name:'Armbrust',warn:true,tat:['rot','drop'],greifbar:true,marke:true});
 await p.screenshot({path:shots+'/'+name+'-gewaehlt.png'});
 // tapping still works as before: choose a piece, tap a free cell
 await p.evaluate(()=>document.querySelector('.cell[data-x="0"][data-y="2"]').click());A.equal(await p.evaluate(()=>da('armbrust')),'true,0,2,0');await p.locator('.ruck-zu').click();A.equal(await p.evaluate(()=>document.querySelector('#ruckLeiste').classList.contains('an')),false);
 // the finger: lift, target lights up, drop. A short swipe only scrolls the page.
 await p.evaluate(()=>lege(['armbrust',0,0],['heiltrank',4,0],['langschwert'],['dolch',4,1]));
 A.deepEqual(await p.evaluate(()=>finger('heiltrank',0.5,2.5,{start:[4.5,.5]})),['ja']);A.equal(await p.evaluate(()=>da('heiltrank')),'true,0,2,0');
 A.deepEqual(await p.evaluate(()=>finger('heiltrank',1.5,.5,{start:[.5,2.5]})),['nein']);A.equal(await p.evaluate(()=>da('heiltrank')),'true,0,2,0');
 await p.evaluate(()=>finger('heiltrank',3.5,3.5,{start:[.5,2.5],kurz:true}));A.equal(await p.evaluate(()=>da('heiltrank')),'true,0,2,0');
 // a second finger turns the piece
 await p.evaluate(()=>finger('dolch',2,3,{start:[4.5,2],dreh:1}));A.equal((await p.evaluate(()=>da('dolch'))).split(',').filter((_,i)=>i===0||i===3).join(),'true,1');
 // down to the ground and up again
 A.equal(await p.evaluate(async()=>{const r=document.querySelector('.ruck-boden').getBoundingClientRect();await finger('armbrust',0,0,{start:[1.5,.5],nach:[r.left+120,r.top+50]});return da('armbrust').split(',')[0]}),'false');
 A.equal(await p.evaluate(async()=>{const r=document.querySelector('.ruck-boden .it[data-u^="t_langschwert"] i').getBoundingClientRect();await finger('langschwert',3.5,2,{von:[r.left+20,r.top+20]});return da('langschwert')}),'true,3,0,0');
 // a curse holds on, whatever the finger does
 const fluch=await p.evaluate(async()=>{const k=Object.keys(IT).find(k=>IT[k].curse&&IT[k].sh.length===1)||Object.keys(IT).find(k=>IT[k].curse);lege([k,0,0]);const r=document.querySelector('.ruck-rest').getBoundingClientRect();await finger(k,0,0,{start:[.5,.5],nach:[r.left+80,r.top+90]});return da(k)});A.equal(fluch,'true,0,0,0');
 // held and let go: all details. No page scroll, no leftovers.
 await p.evaluate(()=>{lege(['armbrust',0,0]);return finger('armbrust',0,0,{start:[1.5,.5],nach:ort(1.5,.5)})});A.deepEqual(await p.evaluate(()=>[!!document.querySelector('#modal.on .vc-owned-item'),document.querySelectorAll('.ruck-geist').length,!!ruckZug]),[true,0,false]);
 // throwing away asks again
 await p.evaluate(()=>document.querySelector('#mbox [data-a=trash]').click());A.notEqual(await p.evaluate(()=>da('armbrust')),'weg');A.match(await p.evaluate(()=>document.querySelector('#mbox [data-a=trash]').textContent),/Wirklich/);await p.evaluate(()=>document.querySelector('#mbox [data-a=trash]').click());A.equal(await p.evaluate(()=>da('armbrust')),'weg');
 // tidying keeps every piece and every bonus and can be taken back
 const o=await p.evaluate(()=>{lege(['kurzschwert',4,0],['wetzstein',3,1],['heiltrank',0,2],['dolch',2,2],['lederwams',0,0],['ring',2,0]);const st=()=>Object.values(M().stars).filter(v=>v===true).length,n=ruckLiegt().length,s=st(),v=ruckStand();document.querySelector('[data-a=ruckOrdne]').click();const r=[ruckLiegt().length===n,st()>=s,Object.keys(occ()).length===ruckLiegt().reduce((a,i)=>a+shapeOf(i).cells.length,0),ruckStand()!==v];document.querySelector('[data-a=ruckZurueck]')?.click();return[...r,ruckStand()===v]});A.deepEqual(o,[true,true,true,true,true]);
 // a bag worn in its slot shows its picture
 A.equal(await p.evaluate(()=>{lege(['rucksack']);vcBagEquip(S.inv.items.find(i=>i.def==='rucksack'));render();return /url\(/.test(getComputedStyle(document.querySelector('button.ruck-tasche')).backgroundImage)}),true);
 // not while fighting
 A.equal(await p.evaluate(async()=>{lege(['heiltrank',0,0]);S.combat={};try{await finger('heiltrank',2.5,2.5,{start:[.5,.5]})}finally{S.combat=null}return da('heiltrank')}),'true,0,0,0');
 // hero tab, narrow phone, tablet, desktop: nothing sticks out, everything can be hit
 for(const [w,h,v] of [[360,740,'inv'],[411,870,'figur'],[820,1100,'inv'],[820,1100,'figur'],[1366,800,'inv'],[1366,800,'figur']]){await p.setViewportSize({width:w,height:h});const r=await p.evaluate(v=>{lege(['armbrust',0,0],['heiltrank',4,0],['langschwert'],['dolch',4,1],['turmschild'],['umhang',3,2]);if(v==='figur'){U.view='hero';U.htab='figur'}render();const G=document.querySelector('.ruck-gitter').getBoundingClientRect(),K=document.querySelector('.ruck-kopf'),q=e=>e.getBoundingClientRect(),H=document.createRange();H.selectNodeContents(K.querySelector('h2'));return{breite:document.documentElement.scrollWidth<=innerWidth+1,feld:G.width/COLS>=40,drin:G.right<=innerWidth+1&&G.left>=-1,kopf:H.getBoundingClientRect().right<=q(K.querySelector('.ruck-voll')).left,leiste:!(innerWidth>1200&&document.querySelector('nav.tabs').offsetWidth>200),knopf:[...document.querySelectorAll('.ruck-zeile button')].every(b=>b.scrollWidth<=b.clientWidth+1&&q(b).height>=43)}},v);await p.waitForTimeout(150);await p.screenshot({path:`${shots}/${name}-${w}-${v}.png`});A.deepEqual(r,{leiste:true,breite:true,feld:true,drin:true,kopf:true,knopf:true},w+' '+v)}
 // the mouse drags at once, R turns
 await p.evaluate(()=>{lege(['dolch',0,0]);scrollTo(0,0)});const P=(x,y)=>p.evaluate(a=>ort(...a),[x,y]);await p.mouse.move(...await P(.5,.5));await p.mouse.down();await p.mouse.move(...await P(1.2,1),{steps:4});await p.keyboard.press('r');await p.mouse.move(...await P(3,2.5),{steps:4});await p.mouse.up();A.equal((await p.evaluate(()=>da('dolch'))).split(',').filter((_,i)=>i!==1&&i!==2).join(),'true,1');A.notEqual(await p.evaluate(()=>da('dolch')),'true,0,0,1');
 A.deepEqual(errors,[]);console.log(name+': Rucksack, Ziehen, Leiste und Aufräumen geprüft')}finally{await b.close()}}})().catch(e=>{console.error(e);process.exit(1)});
