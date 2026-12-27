'use strict';
// The fine dress is a preview: off by default, chosen per device. With it come gestures; vibration follows the sounds wherever the device can.
const A=require('node:assert/strict'),pw=require('playwright');
const url=(process.env.VC_URL||'http://127.0.0.1:8765/')+'index.html',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean);
(async()=>{for(const name of engines){const b=await pw[name].launch({headless:true});try{
 const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
 await p.addInitScript(()=>{window.__v=[];Object.defineProperty(Navigator.prototype,'vibrate',{configurable:true,value(x){__v.push(x);return true}})});
 await p.goto(url);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
 await p.evaluate(()=>{tutOpen=()=>{};recapOpen=()=>{};dm=()=>{};newGame({name:'admin_dev',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:14,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();S.prolog={phase:'main'};U.view='story';render();
  window.wisch=(x,y,x2,y2,z)=>{const e=z||document.elementFromPoint(x,y),t=(X,Y)=>[{identifier:1,target:e,clientX:X,clientY:Y}],f=(n,X,Y,aus)=>{const v=new Event(n,{bubbles:true,cancelable:true});Object.assign(v,{touches:aus?[]:t(X,Y),changedTouches:t(X,Y)});e.dispatchEvent(v)};f('touchstart',x,y);f('touchmove',(x+x2)/2,(y+y2)/2);f('touchend',x2,y2,true)}});
 // nothing changes for anybody who did not choose it
 A.equal(await p.evaluate(()=>document.documentElement.dataset.kleid),undefined);await p.evaluate(()=>wisch(300,500,120,505));A.equal(await p.evaluate(()=>U.view),'story');
 A.equal(await p.evaluate(()=>{modal(casinoModal());const n=document.querySelectorAll('.vc-mehr').length;closeModal();return n}),0);
 // chosen in the options, kept on this device
 await p.evaluate(()=>{U.view='hero';U.htab='opt';render()});await p.locator('[data-a="kleidWahl"]').click();A.equal(await p.evaluate(()=>[document.documentElement.dataset.kleid,localStorage.getItem('vc-kleid')].join()),'fein,fein');await p.waitForFunction(()=>getComputedStyle(document.querySelector('nav.tabs')).borderRadius==='0px');
 // swipe through the tabs, never past the ends, never from the edge, never on a drawing
 await p.evaluate(()=>{U.view='story';render();scrollTo(0,0)});const v=()=>p.evaluate(()=>U.view);const w=(...a)=>p.evaluate(a=>wisch(...a,document.querySelector('main.wrap h1,main.wrap .banner,main.wrap')),a);
 await w(300,500,120,505);A.equal(await v(),'map');await w(120,500,300,505);A.equal(await v(),'story');await w(120,500,300,505);A.equal(await v(),'story');await w(10,500,200,505);A.equal(await v(),'story');await w(300,500,250,700);A.equal(await v(),'story');
 // pull down closes a window, long explanations wait behind the i, holding shows the whole text
 await p.evaluate(()=>modal(casinoModal()));A.equal(await p.evaluate(()=>[document.querySelectorAll('.vc-mehr').length,document.querySelector('.vc-mehr').open].join()),'1,false');await p.evaluate(()=>{closeModal();modal(templeModal())});
 await p.evaluate(()=>wisch(200,200,205,420,document.querySelector('#mbox h2')));A.equal(await p.evaluate(()=>document.querySelector('#modal').classList.contains('on')),false);
 await p.evaluate(()=>{modal(gaSchoolModal());const o=document.querySelector('#mbox button.opt'),ev=new Event('touchstart',{bubbles:true});Object.assign(ev,{touches:[{clientX:100,clientY:300}]});o.dispatchEvent(ev)});await p.waitForFunction(()=>document.querySelector('#mbox button.opt').classList.contains('lang'));await p.evaluate(()=>{const o=document.querySelector('#mbox button.opt');o.click()});A.equal(await p.evaluate(()=>document.querySelector('#modal').classList.contains('on')),true,'the click after a hold is no choice');
 await p.evaluate(()=>closeModal());
 // answers and the place to write are framed, offers stay open; the setting is metal around a plate and never swallows the corner
 const r=await p.evaluate(()=>{U.view='story';S.log=[{who:'dm',text:'Auf dem Tisch stehen zwei Heiltränke.'}];S.opts=[{t:'Einen Trank nehmen'},{t:'Weitergehen'}];render();const f=q=>{const e=document.querySelector(q);return e?getComputedStyle(e).borderImageSource.match(/\w+(?=_[ab]\.webp)/)?.[0]??'offen':'fehlt'};return{antwort:f('.opts>.opt.op'),frei:f('#free'),senden:f('.compose .pri'),kachel:f('.tbar2 .tb'),angebot:f('.opt:not(.op)'),unterstrichen:[...document.querySelectorAll('.story .ilink')].map(e=>e.textContent+getComputedStyle(e).textDecorationLine).join()}});
 A.deepEqual(r,{antwort:'antwort',frei:'mulde',senden:'knopf_haupt',kachel:'knopf',angebot:'offen',unterstrichen:'Heiltränkeunderline'});
 // every view fits and every button can be hit
 for(const k of ['story','map','inv','spells','craft','hero']){await p.evaluate(k=>{U.view=k;render()},k);const r=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,[...document.querySelectorAll('nav.tabs button,main.wrap button.pri,main.wrap button.ghost')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43).length]);A.ok(r[0]<=1,k+' width '+r[0]);A.equal(r[1],0,k)}
 // vibration: patterns follow the sounds, the switch silences them, a pin rattles
 const kann=await p.evaluate(()=>fuehlKann());A.equal(kann,true);
 A.deepEqual(await p.evaluate(()=>{__v.length=0;SFX.hurt();SFX.win();const a=JSON.stringify(__v);kleidMerk('fuehl','0');__v.length=0;SFX.hurt();const b=__v.length;kleidMerk('fuehl','1');return[a,b]}),['[[45,30,25],[20,60,20,60,70]]',0]);
 // the squire's games have no sounds of their own: their state is felt
 A.deepEqual(await p.evaluate(async()=>{const g={status:'active',lives:3,gut:0},n=()=>__v.filter(x=>x!==5),bis=async k=>{for(let i=0;i<100&&n().length<k;i++)await new Promise(r=>setTimeout(r,40))};__v.length=0;vcSpuere(g);g.gut=1;await bis(1);g.lives=2;await bis(2);g.status='passed';await bis(3);g.lives=0;await new Promise(r=>setTimeout(r,200));return n()}),[18,[45,30,25],[20,60,20,60,70]]);
 await p.evaluate(()=>schlossTest('30'));await p.waitForFunction(()=>window.schlossSpiel??schlossSpiel);await p.waitForTimeout(500);const n=await p.evaluate(async()=>{const g=schlossSpiel.stand();const {druecke}=await import(new URL('data/schloss/schloss.mjs',document.baseURI).href);__v.length=0;druecke(g,0);for(let i=0;i<100&&__v.filter(x=>x===5).length<2;i++)await new Promise(r=>setTimeout(r,60));return __v.filter(x=>x===5).length});A.ok(n>=2,'the pin rattles '+n);
 A.deepEqual(errors,[]);console.log(name+': feines Kleid, Gesten und Vibration geprüft')}finally{await b.close()}}})().catch(e=>{console.error(e);process.exit(1)});
