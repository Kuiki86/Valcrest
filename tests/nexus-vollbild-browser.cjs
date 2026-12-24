'use strict';
// The real Nexus examination as a full page: field first, stock as icons, the task as a whispered thought. Needs the staged runtime.
const A=require('node:assert/strict'),fs=require('node:fs'),{chromium,webkit,devices}=require('playwright');
const Model=require('../integration/arcane-research/core/nexus2/model');
const url=process.env.VC_URL||'http://127.0.0.1:8765/',out='test-results/nexus/',root='#vc-native-nexus',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const touch={hasTouch:true,isMobile:true};
const views=[['chromium',{...touch,viewport:{width:390,height:844}},'handy'],['chromium',{...touch,viewport:{width:320,height:568}},'schmal'],['chromium',{...touch,viewport:{width:844,height:390}},'quer'],['chromium',{viewport:{width:1280,height:900}},'rechner'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194}},'ipad']].filter(v=>engines.includes(v[0]));
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [engine,profile,label] of views){
  const b=await({chromium,webkit})[engine].launch({headless:true,...(engine==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const shot=n=>p.screenshot({path:out+label+'-'+n+'.png'});
   await p.goto(url);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);await p.locator('[data-a="create"][data-n="1"]').click();
   await p.evaluate(async()=>{dm=()=>{};tutOpen=()=>{};recapOpen=()=>{};newGame({name:'Mira',gender:'w',origin:'gosse',st:{STR:10,GES:12,KON:12,INT:16,WEI:12,CHA:10},skills:[],mature:false,look:1});H().multi=[{o:'novize',i:0}];closeModal();S.prolog={phase:'main'};S.loc='arkanum';S.scene={loc:S.loc,ort:'Zauberwerkstatt'};S.present=[SUBJ.bann[1]];S.min=720;S.pending=null;S.talk=null;U.view='story';S.log=[{who:'dm',text:'Magister Corvin Hale erwartet dich in der Zauberwerkstatt.'}];Object.assign(H().mats,{staub:30,ess_bindung:0,tinte:10,arkankristall:10});render();save();await flush()});await p.waitForFunction(()=>!dirty&&!saving&&!U.busy&&!U.play&&spellcraftNexusHere());
   await p.evaluate(()=>void spellcraftOpenNexus());await p.locator(root).getByRole('button',{name:'Nexus befragen',exact:true}).waitFor();await shot('start');
   const voll=()=>p.evaluate(()=>{const r=document.querySelector('#mbox').getBoundingClientRect();return [r.x,r.y,Math.round(r.width)-innerWidth,Math.round(r.height)-innerHeight]});A.deepEqual(await voll(),[0,0,0,0],'full page');
   // Random draw only: 50 gives the general order with three examinations; the host decides everything else.
   await p.evaluate(w=>{window.__wurf=w;const g=crypto.getRandomValues.bind(crypto);let n=0;crypto.getRandomValues=a=>{if(a instanceof Uint32Array&&a.length===1){a[0]=n++===0?50:window.__wurf;return a}return g(a)}},label==='schmal'?7:label==='quer'?7:9);
   await p.locator(root).getByRole('button',{name:'Nexus befragen',exact:true}).click();const f=p.frameLocator(root+' iframe');await f.locator('#n2-board').waitFor();await f.locator('.nx-whisper.on').waitFor();await p.waitForTimeout(900);
   const o=await p.evaluate(()=>structuredClone(S.spellcraft.nexus.order)),t=o.tasks[0];console.log(label,JSON.stringify(o.tasks.map(x=>[x.type,x.tier])));A.equal(o.stage,'puzzles');await shot('fluestern');
   const frame=p.frames().find(x=>x.url().includes('arcane-research'));
   const g=await frame.evaluate(()=>{const R=e=>{const r=document.querySelector(e).getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,r:r.right,b:r.bottom}},hex=[...document.querySelectorAll('#n2-board .nexus-editable>path:first-child')].map(e=>e.getBoundingClientRect());
    return {W:innerWidth,H:innerHeight,field:R('#n2-viewport'),check:R('#n2-check'),hexW:Math.min(...hex.map(r=>r.width)),inside:hex.every(r=>r.left>=-1&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight),scroll:document.documentElement.scrollHeight<=innerHeight,small:[...document.querySelectorAll('#nexus2 button')].filter(b=>b.offsetParent&&!b.closest('.nx-sr')).map(b=>{const r=b.getBoundingClientRect();return [b.id||b.className,Math.round(r.width),Math.round(r.height)]}).filter(x=>x[1]<44||x[2]<44),text:(n=>{n.querySelectorAll('.nx-sr,style').forEach(x=>x.remove());return n.textContent})(document.querySelector('#nexus2').cloneNode(true)).replace(/Fachregister.*/,''),voice:document.querySelector('.nx-whisper').innerText}});
   const page=p.viewportSize(),share=g.field.w*g.field.h/(page.width*page.height);console.log(label,'Spielfeld',Math.round(share*100)+' %','Feld',Math.round(g.hexW)+' px');
   A.ok(share>(label==='schmal'||label==='quer'?.38:.55),label+' share '+share);A.ok(g.hexW>=(label==='quer'||label==='schmal'?36:52),label+' hex '+g.hexW);A.ok(g.inside,'all playable cells are visible');A.ok(g.scroll,'nothing to scroll');A.deepEqual(g.small,[]);A.ok(g.check.b<=g.H+1&&g.check.w>=80);
   A.doesNotMatch(g.text,/Mausrad|Verbrauch beim Einsetzen|Meisterkonstruktion · Stufe|Bestand/);A.ok(g.voice.split('\n')[0].length<100);
   // Every tile can be reached, by the arrows if the list is longer than its place.
   A.ok(await frame.evaluate(()=>{const r=document.querySelector('#n2-rack'),n=document.querySelector('#n2-rack-nav'),b=n.getBoundingClientRect();return r.scrollHeight<=r.clientHeight+1?n.hidden:!n.hidden&&b.height>=88&&b.right<=innerWidth}),'rack navigation');
   // Stock as coloured icons; what is missing says where to get it.
   const chips=f.locator('.nx-chip');A.ok(await chips.count()>=1);A.match(await f.locator('[data-mat=staub]').getAttribute('aria-label'),/du hast 30/);
   if(await f.locator('[data-mat=ess_bindung]').count()){A.match(await f.locator('[data-mat=ess_bindung]').getAttribute('class'),/nx-low/);A.match(g.voice,/Bindungsessenz fehlt dir/);await f.locator('[data-mat=ess_bindung]').click();A.match(await f.locator('#n2-status').innerText(),/Laden des Arkanums/)}
   // The thought fades with the first touch, can be heard again, and the sheet holds the full task.
   await f.locator('#n2-fit').click();await f.locator('.nx-whisper:not(.on)').waitFor({state:'attached'});await f.locator('#n2-fit').click();await f.locator('#n2-whisper').click();await f.locator('.nx-whisper.on').waitFor();
   await f.locator('#n2-book-open').click();A.ok(await f.locator('#n2-goal').isVisible());A.ok(await f.locator('#n2-relations p').count()>0);await p.waitForTimeout(800);await shot('buch');await f.locator('.nx-sheet summary').click();await f.locator('#n2-goal').waitFor({state:'hidden'});
   // Solve the first examination by real taps: the stock falls, the next one begins with its own whisper.
   await p.evaluate(()=>{H().mats.ess_bindung=3});await p.locator(root).getByRole('button',{name:'Schließen',exact:true}).click();await p.evaluate(()=>void spellcraftOpenNexus());await f.locator('.nx-whisper.on').waitFor();
   const a=Model.solve(Model.generate(t.type,t.tier,t.seed)).solutions[0];let i=0;
   for(const [k,v] of Object.entries(a)){if(t.answer[k]===v)continue;await f.locator('#n2-board [data-key="'+k+'"] path').first().click();await f.locator('[data-aspect="'+v+'"].n2-tile').click();i++;await p.waitForFunction(([k,v])=>S.spellcraft.nexus.order.tasks[0].answer[k]===v,[k,v]);A.equal(await f.locator('[data-mat=staub]').innerText(),String(30-i))}
   await p.waitForTimeout(800);await shot('geloest');await f.locator('#n2-check').click();await f.locator('#n2-profile').filter({hasText:'Prüfung 2/3'}).waitFor();await f.locator('.nx-whisper.on').waitFor();
   A.ok(await p.locator(root).getByRole('button',{name:'Forschungsauftrag abbrechen'}).isVisible());await p.locator(root).getByRole('button',{name:'Schließen',exact:true}).click();
   await p.evaluate(()=>modal('<h2>Test</h2>'));A.equal(await p.evaluate(()=>document.querySelector('#modal').classList.contains('nexus')),false,'other windows keep their frame');
   A.deepEqual(errors,[]);console.log('PASS Nexus als ganze Seite',label);await ctx.close();
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
