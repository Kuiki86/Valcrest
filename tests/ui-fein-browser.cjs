'use strict';
// The fine dress is the standard, the old one is kept by whoever chooses it, per device. With it come gestures; vibration follows the sounds wherever the device can.
const A=require('node:assert/strict'),pw=require('playwright');
const url=(process.env.VC_URL||'http://127.0.0.1:8765/')+'index.html',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean);
(async()=>{for(const name of engines){const b=await pw[name].launch({headless:true});try{
 const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
 await p.addInitScript(()=>{window.__v=[];Object.defineProperty(Navigator.prototype,'vibrate',{configurable:true,value(x){__v.push(x);return true}})});
 await p.goto(url);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
 await p.evaluate(()=>{tutOpen=()=>{};recapOpen=()=>{};dm=()=>{};newGame({name:'admin_dev',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:14,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();S.prolog={phase:'main'};U.view='story';render();
  window.wisch=(x,y,x2,y2,z)=>{const e=z||document.elementFromPoint(x,y),t=(X,Y)=>[{identifier:1,target:e,clientX:X,clientY:Y}],f=(n,X,Y,aus)=>{const v=new Event(n,{bubbles:true,cancelable:true});Object.assign(v,{touches:aus?[]:t(X,Y),changedTouches:t(X,Y)});e.dispatchEvent(v)};f('touchstart',x,y);f('touchmove',(x+x2)/2,(y+y2)/2);f('touchend',x2,y2,true)}});
 // everybody wears it, also with an old save, and it is on before the first picture is drawn; nothing is stored for that
 A.deepEqual(await p.evaluate(()=>[document.documentElement.dataset.kleid,localStorage.getItem('vc-kleid'),[...document.querySelectorAll('head link[id^=vcFein]')].length,document.querySelector('head').innerHTML.includes('/*KLEID*/')]),['fein',null,3,true]);
 // the typefaces come with the game: they load although every foreign address is blocked, and none is asked for
 A.deepEqual(await p.evaluate(async()=>{const l=['500 16px Cinzel','400 16px Spectral','500 16px Spectral','italic 400 16px Spectral','400 16px Inter','500 16px Inter','600 16px Inter'];const r=await Promise.all(l.map(f=>document.fonts.load(f,'Aä„')));return[r.every(x=>x.length===1&&x[0].status==='loaded'),document.head.innerHTML.includes('fonts.g')]}),[true,false]);
 // the old dress is one choice away and stays after a reload
 await p.evaluate(()=>{U.og={Ansicht:1};U.view='hero';U.htab='opt';render()});await p.locator('[data-a="kleidWahl"][data-v="alt"]').click();A.deepEqual(await p.evaluate(()=>[document.documentElement.dataset.kleid,localStorage.getItem('vc-kleid')]),[undefined,'']);
 {const q=await ctx.newPage();await q.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());await q.goto(url);await q.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);A.equal(await q.evaluate(()=>document.documentElement.dataset.kleid),undefined);await q.close()}
 await p.evaluate(()=>{U.view='story';render()});await p.evaluate(()=>wisch(300,500,120,505));A.equal(await p.evaluate(()=>U.view),'story');
 A.equal(await p.evaluate(()=>{modal(casinoModal());const n=document.querySelectorAll('.vc-mehr').length;closeModal();return n}),0);
 // chosen in the options, kept on this device
 await p.evaluate(()=>{U.view='hero';U.htab='opt';render()});await p.locator('[data-a="kleidWahl"][data-v="fein"]').click();A.equal(await p.evaluate(()=>[document.documentElement.dataset.kleid,localStorage.getItem('vc-kleid')].join()),'fein,fein');await p.waitForFunction(()=>getComputedStyle(document.querySelector('nav.tabs')).borderRadius==='0px');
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
 A.deepEqual(r,{antwort:'antwort_klar',frei:'mulde',senden:'knopf_haupt',kachel:'kachel',angebot:'offen',unterstrichen:'Heiltränkeunderline'});
 // four tools fit into a row, on a narrow phone too, and every word stays inside its tile
 for(const w of [360,390]){await p.setViewportSize({width:w,height:844});A.deepEqual(await p.evaluate(()=>{render();const T=[...document.querySelectorAll('.tbar2 .tb')],y=T[0].getBoundingClientRect().top;return[T.filter(t=>Math.abs(t.getBoundingClientRect().top-y)<2).length,T.every(t=>t.scrollWidth<=t.clientWidth+1&&t.getBoundingClientRect().height>=44)]}),[4,true],w+'px')}
 // every view fits and every button can be hit
 for(const k of ['story','map','inv','spells','craft','hero']){await p.evaluate(k=>{U.view=k;render()},k);const r=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,[...document.querySelectorAll('nav.tabs button,main.wrap button.pri,main.wrap button.ghost')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43).length]);A.ok(r[0]<=1,k+' width '+r[0]);A.equal(r[1],0,k)}
 // a hero far into the game shows five tabs: all of them fit, chosen or not they are buttons, and no words stick out of any of them
 await p.evaluate(()=>{const h=H();h.level=h.lvl=12;h.talents={...h.talents,[Object.keys(TALENTS)[1]]:2};U.view='hero';U.htab='talente';render()});
 for(const w of [360,411]){await p.setViewportSize({width:w,height:844});const r=await p.evaluate(()=>{render();const L=document.querySelector('.htabs'),B=[...L.children],raus=e=>{const g=document.createRange(),r=e.getBoundingClientRect();g.selectNodeContents(e);return[...g.getClientRects()].some(q=>q.right>r.right-1||q.left<r.left+1)};return{zahl:B.length,passt:L.scrollWidth<=L.clientWidth+1,raus:B.filter(raus).map(b=>b.textContent),bild:[...new Set(B.map(b=>getComputedStyle(b).borderImageSource.match(/(\w+)_[ab]\.webp/)[1]))].sort(),punkt:/•/.test(L.textContent),steine:document.querySelectorAll('.tal .vc-steine i.voll').length>1,text:document.querySelectorAll('main.wrap .card>.vc-mehr').length}});A.deepEqual(r,{zahl:5,passt:true,raus:[],bild:['knopf_haupt','schlicht'],punkt:false,steine:true,text:2},w+'')}
 await p.setViewportSize({width:390,height:844});
 // start page: a fine golden line around "Fortsetzen", not a second button; names keep their words; normal narration lies on petrol; 18+ text and scene bar lie on wine red
 const st=await p.evaluate(()=>{const s0=S,w0=innerWidth;S.log=[{who:'dm',text:'Die Reise beginnt.'},{who:'fsk',ai:'horde',text:'Ein ruhiger Abend am Feuer.'}];U.view='story';render();const normal=getComputedStyle(document.querySelector('.ent.dm')).backgroundImage,grund=getComputedStyle(document.querySelector('.ent.fsk')).backgroundImage;const bar=document.createElement('div');bar.className='card fsk-bar';document.body.append(bar);const barGrund=getComputedStyle(bar).backgroundImage;bar.remove();const d=document.createElement('main');d.className='vc-title';d.innerHTML='<section class="vc-slots">'+slotCard(1,{name:'Rhea Silberbach',cls:'Magierin',lv:1,day:2,loc:'Arkanum',fig:'char_basis_w2'})+'</section>';document.body.append(d);const b=d.querySelector('.vc-gold'),l=getComputedStyle(b,'::before'),n=d.querySelector('.vc-name'),wort=t=>{const r=document.createRange(),i=n.textContent.indexOf(t);r.setStart(n.firstChild,i);r.setEnd(n.firstChild,i+t.length);return r.getClientRects().length};const o={rahmen:getComputedStyle(b).borderImageSource,linie:l.display+' '+/evenodd/.test(l.clipPath),worte:[wort('Rhea'),wort('Silberbach')],petrol:/rgba\(15, 58, 64/.test(normal),weinrot:/rgba\(94, 16, 39/.test(grund),szene:/rgba\(74, 14, 32/.test(barGrund)};d.remove();return o});
 A.deepEqual(st,{rahmen:'none',linie:'block true',worte:[1,1],petrol:true,weinrot:true,szene:true});
 // Narration and portrait refinements: both mobile and wide viewport, plus no leakage into standard dress.
 for(const width of [390,1280]){
  await p.setViewportSize({width,height:844});
  const styles=await p.evaluate(()=>{
   const dm=document.querySelector('.story .ent.dm'),fsk=document.querySelector('.story .ent.fsk'),root=document.documentElement;
   const voice=document.createElement('p');voice.className='txt voice';const holder=document.createElement('div');holder.className='txt';holder.append(voice);dm.append(holder);
   const getVoice=()=>{const v=getComputedStyle(voice);return [v.borderLeftWidth,v.borderLeftColor,v.backgroundColor,v.borderRadius]};
   const frame=e=>{const s=getComputedStyle(e);return {widths:[s.borderTopWidth,s.borderRightWidth,s.borderBottomWidth,s.borderLeftWidth],style:[s.borderTopStyle,s.borderRightStyle,s.borderBottomStyle,s.borderLeftStyle],colors:[s.borderTopColor,s.borderRightColor,s.borderBottomColor,s.borderLeftColor],radius:s.borderTopLeftRadius,image:s.borderImageSource}};
   const normal=frame(dm),adult=frame(fsk),petrol=getComputedStyle(dm).backgroundImage,spoken=getVoice();
   const d=document.createElement('main');d.className='vc-title';d.innerHTML='<section class="vc-slots">'+slotCard(1,{name:'Rhea Silberbach',cls:'Magierin',lv:1,day:2,loc:'Arkanum',fig:'char_basis_w2'})+'</section>';document.body.append(d);
   const portrait=d.querySelector('.vc-por:not(.opt)'),character=portrait.querySelector('.vc-por-in'),glow=getComputedStyle(portrait,'::before');
   const mask=glow.getPropertyValue('mask-image')||glow.getPropertyValue('-webkit-mask-image');
   const out={normal,adult,petrol:petrol.includes('rgba(15, 58, 64, 0.6)')&&petrol.includes('rgba(10, 38, 44, 0.6)'),glow:glow.opacity,feather:/radial-gradient\((ellipse )?57% 57% at 50% 49%/.test(mask)&&/(transparent|rgba\(0, 0, 0, 0\)) 100%/.test(mask)&&glow.backgroundImage.includes('209, 138, 67'),character:getComputedStyle(character).opacity,portrait:getComputedStyle(portrait).opacity};
   const prev=root.dataset.kleid;delete root.dataset.kleid;
   out.standardNotFramed=frame(dm).radius!=='8px';out.standardWine=getComputedStyle(fsk).backgroundImage.includes('94, 16, 39');out.voiceUnchanged=JSON.stringify(getVoice())===JSON.stringify(spoken);
   root.dataset.kleid=prev;holder.remove();d.remove();return out;
  });
  const expectedFrame={widths:['1px','1px','1px','1px'],style:['solid','solid','solid','solid'],colors:['rgb(225, 196, 139)','rgb(177, 152, 98)','rgb(128, 103, 62)','rgb(197, 170, 114)'],radius:'8px',image:'none'};
  A.deepEqual(styles,{normal:expectedFrame,adult:expectedFrame,petrol:true,glow:'0.6',feather:true,character:'1',portrait:'1',standardNotFramed:true,standardWine:true,voiceUnchanged:true},width+'px');
 }
 await p.setViewportSize({width:390,height:844});
 // vibration: patterns follow the sounds, the switch silences them, a pin rattles
 const kann=await p.evaluate(()=>fuehlKann());A.equal(kann,true);
 A.deepEqual(await p.evaluate(()=>{__v.length=0;SFX.hurt();SFX.win();const a=JSON.stringify(__v);kleidMerk('fuehl','0');__v.length=0;SFX.hurt();const b=__v.length;kleidMerk('fuehl','1');return[a,b]}),['[[45,30,25],[20,60,20,60,70]]',0]);
 // the squire's games have no sounds of their own: their state is felt
 A.deepEqual(await p.evaluate(async()=>{const g={status:'active',lives:3,gut:0},n=()=>__v.filter(x=>x!==5),bis=async k=>{for(let i=0;i<100&&n().length<k;i++)await new Promise(r=>setTimeout(r,40))};__v.length=0;vcSpuere(g);g.gut=1;await bis(1);g.lives=2;await bis(2);g.status='passed';await bis(3);g.lives=0;await new Promise(r=>setTimeout(r,200));return n()}),[18,[45,30,25],[20,60,20,60,70]]);
 await p.evaluate(()=>schlossTest('30'));await p.waitForFunction(()=>window.schlossSpiel??schlossSpiel);await p.waitForTimeout(500);const n=await p.evaluate(async()=>{const g=schlossSpiel.stand();const {druecke}=await import(new URL('data/schloss/schloss.mjs',document.baseURI).href);__v.length=0;druecke(g,0);for(let i=0;i<100&&__v.filter(x=>x===5).length<2;i++)await new Promise(r=>setTimeout(r,60));return __v.filter(x=>x===5).length});A.ok(n>=2,'the pin rattles '+n);
 A.deepEqual(errors,[]);console.log(name+': feines Kleid, Gesten und Vibration geprüft')}finally{await b.close()}}})().catch(e=>{console.error(e);process.exit(1)});
