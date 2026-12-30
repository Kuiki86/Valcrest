'use strict';
// Author 30.12.2026: titles stay on top while the text slides beneath, long buttons break, no way leads into an empty window, the moon shines at night,
// a pull never leaves a game of skill, and nothing covers the names on the map.
const A=require('node:assert/strict'),pw=require('playwright');
const url=(process.env.VC_URL||'http://127.0.0.1:8765/')+'index.html',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean);
const FENSTER=[['Unterricht','lessonModal()'],['Coup',"(U.hp={target:'',diff:2,approach:'heimlich',friends:[],specs:[],intel:0,scouts:0},heistModal())"],['Tempel','templeModal()'],['Chronik','chronikModal()']];
(async()=>{for(const name of engines){const b=await pw[name].launch({headless:true});try{for(const kleid of ['fein','']){
 const p=await b.newPage({viewport:{width:360,height:740},serviceWorkers:'block'}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
 await p.addInitScript(k=>localStorage.setItem('vc-kleid',k),kleid);await p.goto(url);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
 await p.evaluate(()=>{tutOpen=()=>{};recapOpen=()=>{};dm=()=>{};toast=()=>{};closeModal();newGame({name:'Kaja Fenwick',gender:'w',origin:'novize',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();delete S.flags.hauswahl;U.hausWahl=null;S.house='glutfeder';S.prolog={phase:'main'};H().cu=9000;S.unl={...S.unl,wetter:1};S.wx='klar';S.loc='gosse';S.min=720;S.day=5;U.view='story';render()});
 if(kleid)for(const [n,f] of FENSTER){await p.evaluate(f=>{modal((0,eval)(f))},f);
  const r=await p.evaluate(()=>{const m=document.querySelector('#mbox'),k=m.querySelector('.vc-mhead')||m.querySelector('h2');m.scrollTop=(m.scrollHeight-m.clientHeight)/2;const a=m.getBoundingClientRect(),q=k.getBoundingClientRect();return{roll:m.scrollTop,oben:Math.round(q.top-a.top-m.clientTop),breit:m.scrollWidth-m.clientWidth,raus:[...m.querySelectorAll('button')].filter(x=>x.offsetParent&&x.getBoundingClientRect().right>a.right-8).map(x=>x.textContent)}});
  A.ok(r.roll>20,n+' is long');A.ok(r.oben<=0&&r.oben>=-3,`${n}: title at ${r.oben}`);A.ok(r.breit<=1,n+' wide');A.deepEqual(r.raus,[],n+' buttons');
  // drawn anew it stays where it was, the next window starts at its top
  await p.evaluate(f=>modal((0,eval)(f)),f);A.ok(await p.evaluate(()=>document.querySelector('#mbox').scrollTop)>20,n+' keeps its place');await p.evaluate(()=>closeModal())}
 // the trade behind the bars is offered only while there is something to do
 A.deepEqual(await p.evaluate(()=>{const da=()=>/data-a="expOpen"/.test(chronikModal());S.exp=null;const a=da();S.exp=expInit();const leer=da();S.exp.sec.III='begonnen';S.exp.bowl={paid:1,opened:0,d:1,ids:[]};const voll=da();S.exp=null;return[a,leer,voll]}),[false,false,true]);
 // sun by day, moon by night, clouds at any hour
 const wx=(min,w)=>p.evaluate(([m,w])=>{S.min=m;S.wx=w;render();const e=document.querySelector('.m-wx');return[e.querySelectorAll('svg').length,e.getAttribute('aria-label'),e.innerHTML]},[min,w]);
 const tag=await wx(720,'klar'),nacht=await wx(1260,'klar'),frueh=await wx(300,'klar'),w1=await wx(720,'regen'),w2=await wx(1260,'regen');
 A.equal(tag[0],1);A.match(tag[1],/^Klar/);A.notEqual(tag[2],nacht[2]);A.equal(nacht[2],frueh[2]);A.equal(w1[2],w2[2]);
 if(kleid){
  // three hands only: titles, the telling, everything else; the rich setting only for what is chosen or comes first
  const pruef=n=>p.evaluate(()=>{const V=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden',R=document.querySelector('#modal.on')?'#mbox':'#app',A=[...document.querySelectorAll(R+' *')].filter(V);
   return{fremd:[...new Set(A.filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&!/^"?(Cinzel|Spectral|Inter)/.test(getComputedStyle(e).fontFamily)).map(e=>e.tagName+'.'+e.className+' '+getComputedStyle(e).fontFamily.slice(0,20)))],reich:A.filter(e=>e.tagName==='BUTTON'&&/knopf_(haupt_)?[ab]/.test(getComputedStyle(e).borderImageSource)&&!e.matches('.pri,.gold,.on,.vc-gold,.opt,[aria-pressed=true],[data-a=use],[data-a=garWear]')).map(e=>e.textContent)}}).then(r=>A.deepEqual(r,{fremd:[],reich:[]},n));
  for(const v of ['story','map','inv','spells','craft','hero','book']){await p.evaluate(v=>{closeModal();U.view=v;render()},v);await pruef(v)}
  // one thing, one window: from a word in the story and from the bag it looks the same
  const ding=f=>p.evaluate(f=>{const it=S.inv.items[0];U.sel=it.uid;panOpen(f==='wort'?itemInfoModal(it.def):vcOwnedItemModal(it),'tutD');const t=document.querySelector('#tutH'),b=document.querySelector('.ii-pic img,.itemimg').getBoundingClientRect(),l=document.querySelector('.vc-ding li'),c=getComputedStyle(l);return[getComputedStyle(t).fontSize,Math.round(b.width),Math.round(b.height),c.fontFamily,c.fontSize,document.querySelector('.ii-ico')?getComputedStyle(document.querySelector('.ii-ico')).display:'none',document.querySelector('#mbox').innerText.split(t.textContent).length]},f);
  const wort=await ding('wort');await pruef('word');A.deepEqual(await ding('tasche'),wort);A.equal(wort[5],'none');await pruef('thing');
  // the fight speaks like the head: life red, mana by its name, every button fits a thumb
  await p.evaluate(()=>{closeModal();U.view='story';startCombat([{name:'Wächter',tier:'normal',element:'phys',level:3}]);render()});await pruef('fight');
  for(const m of ['','atk','zau','item','tak']){await p.evaluate(m=>{U.cmenu=m;render()},m);const k=await p.evaluate(()=>[[...document.querySelectorAll('.bt-cmd,.bt-item,.bt-back,.bt-spd,.gb-info')].filter(e=>e.getBoundingClientRect().height<43.5).map(e=>e.className),[...document.querySelectorAll('.bt-hp em')].map(e=>e.textContent).join(),/#|rgb\(184, 50, 60\)/.test(getComputedStyle(document.querySelector('.bt-hp i')).backgroundImage),document.documentElement.scrollWidth-innerWidth<=1]);A.deepEqual(k,[[],'LP,Mana,LP',true,true],'fight '+m)}
  await p.evaluate(()=>{S.combat=null;U.cmenu='';render()})}
 if(kleid){
  // what the player says stands free, behind a crystal; the telling is ragged right
  const wort=await p.evaluate(()=>{S.log=[{who:'dm',text:'Er lacht leise.'},{who:'you',text:'Ich nicke.'}];U.view='story';render();const y=getComputedStyle(document.querySelector('.ent.you')),c=getComputedStyle(document.querySelector('.ent.you'),'::before');return[getComputedStyle(document.querySelector('.ent.dm p')).textAlign,y.borderTopWidth,c.content,/raute/.test(c.backgroundImage)]});A.deepEqual(wort,['left','0px','""',true]);
  // the head is one line; the arrow opens the rest, a warning turns its number red
  const kopf=()=>p.evaluate(()=>{const h=document.querySelector('header.hdr'),n=h.querySelector('.hdr-n');return[h.querySelector('.m-fx').getClientRects().length>0,Math.round(h.querySelector('.meta').getBoundingClientRect().height)<=40,!!n?.classList.contains('rot'),n?.textContent]});
  await p.evaluate(()=>{U.hdrOpen=false;S.wanted=3;render()});const zu=await kopf();A.deepEqual(zu.slice(0,3),[false,true,true]);await p.locator('.hdr-tog').click();A.equal((await kopf())[0],true);A.equal(await p.evaluate(()=>document.querySelectorAll('.m-fx .fxrow .chip').length),Number(zu[3]));await p.locator('.hdr-tog').click();A.equal((await kopf())[0],false);
  // settings: groups that fold and stay as they were left, switches that switch
  await p.evaluate(()=>{S.wanted=0;U.og=null;U.view='hero';U.htab='opt';render()});A.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('details.og')].map(d=>d.open)),Array(7).fill(false));A.ok(await p.evaluate(()=>document.querySelector('.og-menu').getBoundingClientRect().height)<520,'the menu fits a phone');
  await p.locator('details.og[data-og="Klang"]>summary').click();const klang=p.locator('[data-a="amb"]');A.equal(await klang.getAttribute('aria-checked'),'true');await klang.click();A.equal(await klang.getAttribute('aria-checked'),'false');A.equal(await p.evaluate(()=>document.querySelector('details.og[data-og="Klang"]').open),true);await klang.click();
  await p.locator('[data-a="vol"][data-v="1"]').click();A.equal(await p.evaluate(()=>S.settings.vol),1);
  // everything the old list offered is still there
  const alles=k=>p.evaluate(k=>{const d=document.documentElement.dataset;d.kleid=k;render();const L=[...new Set([...document.querySelectorAll('main.wrap .hsec:not([hidden]) [data-a]')].map(e=>e.dataset.a))].sort();d.kleid='fein';return L},k);A.deepEqual(await alles('fein'),await alles('alt'));await p.evaluate(()=>render());
  A.deepEqual(await p.evaluate(()=>{document.querySelectorAll('details.og').forEach(d=>d.open=true);return[...document.querySelectorAll('.og-menu button')].filter(b=>b.getBoundingClientRect().height<39.5||b.scrollWidth>b.clientWidth+1).map(b=>b.textContent)}),[]);
  // no dot opens a line, the trader's things are one row each
  A.deepEqual(await p.evaluate(()=>{modal(templeModal());return[...document.querySelectorAll('#mbox .small.mute')].filter(e=>/^\s*·/.test(e.textContent)&&e.getBoundingClientRect().left<e.parentElement.getBoundingClientRect().left+4).map(e=>e.textContent)}),[]);
  A.deepEqual(await p.evaluate(()=>{S.loc=Object.keys(DIST).find(k=>DIST[k].shop&&k!=='gosse');S.min=720;S.day=5;U.vcShopCat='all';modal(shopModal());const L=[...document.querySelectorAll('.vc-shop-item')],r=[L.length>0,L.some(e=>/Details/.test(e.innerText)),document.querySelector('#mbox').scrollWidth-document.querySelector('#mbox').clientWidth<=1];closeModal();S.loc='gosse';U.view='story';render();return r}),[true,false,true])}
 // the name of the place sits at the foot of its picture and never fades with it
 if(kleid)A.deepEqual(await p.evaluate(()=>{const b=document.querySelector('.banner'),r=b.getBoundingClientRect(),q=b.querySelector('span').getBoundingClientRect();return[r.bottom-q.bottom>=0&&r.bottom-q.bottom<12,getComputedStyle(b).maskImage]}),[true,'none']);
 // the round buttons stand beside the map, once, and still work after a redraw
 await p.evaluate(()=>{S.wx='klar';U.view='map';render();render()});await p.waitForFunction(()=>document.querySelector('.vk-lv .vk-zoom'));
 const k=await p.evaluate(()=>{const z=document.querySelectorAll('.vk-zoom'),a=z[0].getBoundingClientRect(),v=document.querySelector('.vk-view').getBoundingClientRect();return[z.length,a.bottom<=v.top||a.top>=v.bottom,document.documentElement.scrollWidth-innerWidth]});A.equal(k[0],1);A.equal(k[1],true);A.ok(k[2]<=1);
 const lage=()=>p.evaluate(()=>document.querySelector('.vk-plane').style.transform),vor=await lage();await p.locator('.vk-zoom [data-vk="in"]').click();await p.waitForFunction(v=>document.querySelector('.vk-plane').style.transform!==v,vor);
 // a quick pull closes a window, but never a game of skill
 const zieh=q=>p.evaluate(q=>{const e=document.querySelector(q),f=(n,y,aus)=>{const v=new Event(n,{bubbles:true,cancelable:true}),t=[{identifier:1,target:e,clientX:180,clientY:y}];Object.assign(v,{touches:aus?[]:t,changedTouches:t});e.dispatchEvent(v)};f('touchstart',200);f('touchmove',300);f('touchend',420,1);return document.querySelector('#modal').classList.contains('on')},q);
 if(kleid){await p.evaluate(()=>modal(templeModal()));A.equal(await p.evaluate(()=>document.querySelector('#mbox').scrollTop),0);A.equal(await zieh('#mbox h2'),false)}
 await p.evaluate(()=>{closeModal();newGame({name:'Kaja Fenwick',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();S.prolog={phase:'main'};S.min=600;tascheLektion()});await p.locator('.vta-feld').waitFor();A.equal(await zieh('.vta-feld'),true);A.equal(await zieh('#mbox h2'),true);
 A.deepEqual(errors,[]);await p.close()}
 console.log(name+': Fenster, Karte und Wetter in Ordnung')}finally{await b.close()}}})().catch(e=>{console.error(e);process.exit(1)});
