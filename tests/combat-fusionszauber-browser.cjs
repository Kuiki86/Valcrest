"use strict";
// Fusionszauber (04g, Entscheidung 128): Bodenfelder je Kern und Form, Flugmuster der Drachen,
// unveränderter Hauptschaden im Mittelpunkt, Wirkung nur auf Gegner, Ablauf und Darstellung.
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const G=require('./helpers/game-source.cjs'),host=G.html(),end=G.END;
assert.ok(host.includes(end),"game scope terminator changed");
const hook=`window.__fus={
start(){dm=()=>{};tutOpen=()=>{};window.__noPlay=true;U.play=null;newGame({name:'Fusion',gender:'w',origin:'gosse',st:{STR:16,GES:14,KON:14,INT:16,WEI:14,CHA:12},skills:[],mature:false,look:1});this.fight()},
fight(pos){H().hp=maxHp();S.loc='steinbezirk';U.view='story';startCombat([{name:'Wache',level:3,tier:'normal'},{name:'Wolf',level:3,tier:'normal'},{name:'Bandit',level:3,tier:'elite'}]);try{closeModal()}catch(_){}
 gEnsure();const c=C();for(const e of c.en)e.x=null;c.g={h:[1,3],cp:null,t:{}};c.en.forEach((e,i)=>{e.x=i;e.y=0});gEnsure();c.g.t={};if(c.g.combat2){c.g.combat2.objects=[];c.g.combat2.zones=[]}c.g.h=[1,3];c.en.forEach((e,i)=>{[e.x,e.y]=(pos||[[3,2],[4,2],[0,0]])[i];e.hp=e.max=9999;e.ac=1;e.veil=null;e.cond={};e.el='phys';e.res={};e.shield=0});c.target=c.en[0].id;H().korr=0;return c},
cast(k,form,pos){const c=this.fight(pos),old=Math.random;Math.random=()=>.93;U.rec=[];U.evq=[];let ev;try{cast({id:'t',name:'Probe',core:k,form,runes:[],traits:[],amp:0},0)}finally{ev=U.rec.flatMap(x=>x.ev||[]).concat(U.evq);this.log=U.rec.map(x=>x.t);U.rec=null;U.evq=[];Math.random=old}
 const hits=ev.filter(x=>x.k==='hit').map(x=>[c.en.findIndex(e=>e.id===x.id),x.n]);return {hits,fus:c.fusF||[],fx:ev.filter(x=>x.k==='fx').map(x=>({fx:x.fx,path:x.path,ids:(x.ids||[]).length})),w:gW(),h:gH(),pos:c.en.map(e=>[e.x,e.y]),log:this.log,snap:cSnap().pos.fus.length}},
tick(){const c=C(),h=H();h.hp=5;const a=c.en.map(e=>e.hp),hp=h.hp,cond=c.en.map(e=>({...e.cond}));fusTick();return {d:c.en.map((e,i)=>a[i]-e.hp),hero:h.hp-hp,left:(c.fusF||[]).map(z=>z.left),cond:c.en.map(e=>Object.keys(e.cond))}},
fus(){return Object.fromEntries(Object.entries(FUSF).map(([k,f])=>[k,{...f,laeufe:FUSM[f.muster][1]}]))},
kerne(){return Object.keys(FUSION)},
texte(){return Object.keys(FUSF).map(k=>Object.keys(FORMS).filter(f=>!['waffe','selbst'].includes(f)&&!fusText(k,f)).join()).join('')+fusText('funke','drache')+fusText('feuersturm','waffe')},
layer(){render();return {n:document.querySelectorAll('.gb-in .bodfl .bodf.feuer').length,tip:document.querySelectorAll('.gb-in [data-tip*="Brandspur"]').length,pe:getComputedStyle(document.querySelector('.gb-in .fusfl')).pointerEvents}},
eis(){const c=this.fight([[4,4],[0,4],[4,0]]);c.fusF=[{x:2,y:3,core:'seelenfrost',el:'frost',left:2}];const O=(id,x,y,state)=>({instanceId:id+x+y,objectId:id,x,y,hp:5,state,discovered:true});c.g.combat2.zones=[{x:0,y:0,type:'ice',duration:3},{x:1,y:0,type:'ice',duration:1},{x:2,y:0,type:'wet',duration:2}];c.g.combat2.objects=[O('crate',0,0,'intact'),O('water',3,1,'frozen'),O('water',3,2,'intact')];render();const q=s=>document.querySelectorAll('.gb-in '+s).length;return {lage:q('.bodfl .bodf.eis'),aus:q('.bodfl .bodf.aus'),kachel:q('.gt .bodf.eis'),bild:getComputedStyle(document.querySelector('.bodf.eis')).backgroundImage,pe:getComputedStyle(document.querySelector('.bodfl')).pointerEvents,alt:q('.vc-c2-effect'),kris:q('.bodfl .kris'),nebel:(()=>{const cv=document.querySelector('.gb-in .feuerfl');cv._f=JSON.parse(cv.dataset.f);cv.width=700;cv.height=460;cv._tw=.2;cv._th=.185;const anteil=()=>{const d=cv.getContext('2d').getImageData(0,0,700,460).data;let n=0,m=0;for(let i=3;i<d.length;i+=4){if(d[i]>8)n++;if(d[i]>m)m=d[i]}return n/(d.length/4)};FeldFeuer.malen(cv,3);return anteil()})()}},
feuer(){const c=this.fight([[4,4],[0,4],[4,0]]);c.fusF=[{x:2,y:3,core:'lavastrom',el:'feuer',left:2},{x:3,y:3,core:'heiligfeuer',el:'licht',left:1}];c.g.combat2.zones=[{x:0,y:0,type:'fire',duration:3}];render();const cv=document.querySelector('.gb-in .feuerfl'),f=JSON.parse(cv.dataset.f);
 return new Promise(r=>setTimeout(()=>{const x=cv.getContext('2d'),d=x.getImageData(0,0,cv.width,cv.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>8)n++;const an=FeldFeuer.aktiv;c.fusF=[];c.g.combat2.zones=[];render();setTimeout(()=>r({arten:f.map(z=>z.art).sort(),teil:n/(d.length/4),an,aus:FeldFeuer.aktiv,leer:document.querySelector('.gb-in .feuerfl').dataset.f,texturen:document.querySelectorAll('.bodf').length}),200)},400))},
blitz(){const c=this.fight([[4,4],[0,4],[4,0]]);c.fusF=[{x:2,y:3,core:'gewitter',el:'blitz',left:2}];c.g.combat2.zones=[{x:0,y:0,type:'electric',duration:1},{x:1,y:0,type:'electric',duration:2}];render();const cv=document.querySelector('.gb-in .feuerfl'),q=s=>document.querySelectorAll('.gb-in '+s).length;cv._f=JSON.parse(cv.dataset.f);cv.width=700;cv.height=460;cv._tw=.2;cv._th=.185;
 const an=t=>{FeldFeuer.malen(cv,t);const d=cv.getContext('2d').getImageData(0,0,700,460).data;let n=0,w=0;for(let i=0;i<d.length;i+=4){if(d[i+3]>8)n++;if(d[i+3]>200&&d[i]>225)w++}return[n/(d.length/4),w/(d.length/4)]},M=Array.from({length:120},(_,i)=>an(3+i/20));
 return{felder:q('.bodf.blitz'),glimm:q('.bodf.blitz>i'),aus:q('.bodf.blitz.aus'),alt:q('.vc-c2-effect')+q('.fusf'),teil:Math.max(...M.map(m=>m[0])),min:Math.min(...M.map(m=>m[0])),weiss:Math.max(...M.map(m=>m[1]))}},
runden(){const c=C();for(let i=0;i<4;i++)fusTick();return c.fusF.length},
prisma(){const c=this.fight();cast({id:'t',name:'P',core:'feuersturm',form:'strahl',runes:[],traits:[],amp:0,rc11PrismEl:'frost'},0);return (c.fusF||[]).length}};`;
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.CHROME?{executablePath:process.env.CHROME}:{})});try{
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 await context.route(url=>url.hostname!=="127.0.0.1",r=>r.abort());await context.route(url=>url.pathname==="/index.html",r=>r.fulfill({status:200,contentType:"text/html; charset=utf-8",body:host.replace(end,"\n"+hook+end)}));
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__fus&&typeof U!=="undefined"&&!U.loading&&!U.busy);await page.evaluate(()=>window.__fus.start());
 const F=await page.evaluate(()=>window.__fus.fus());assert.deepEqual(Object.keys(F).sort(),(await page.evaluate(()=>window.__fus.kerne())).sort(),'jeder Fusionskern hat Regeln');
 assert.equal(await page.evaluate(()=>window.__fus.texte()),'','Beschreibung für jede Form, nur für Fusionskerne');
 const go=(k,f,p)=>page.evaluate(([k,f,p])=>window.__fus.cast(k,f,p),[k,f,p]),has=(r,x,y)=>r.fus.some(z=>z.x===x&&z.y===y);
 const ok=(r,n)=>{assert.ok(r.fus.length>0,n+': Felder');assert.equal(new Set(r.fus.map(z=>z.x+','+z.y)).size,r.fus.length,n+': kein Feld doppelt');assert.ok(r.fus.every(z=>z.x>=0&&z.y>=0&&z.x<r.w&&z.y<r.h),n+': im Kampffeld');assert.ok(!has(r,1,3),n+': das eigene Feld bleibt frei');assert.equal(r.snap,r.fus.length,n+': im Schnappschuss')};
 for(const k of Object.keys(F)){
  for(const f of ['geschoss','strahl','kegel','flaeche','beruehrung','wirbel','schlange','drache'])ok(await go(k,f),k+' '+f);
  // Drache: Hauptschaden bleibt in der Summe gleich, ein Einschlag je Sturzflug, Flugbahn trifft jeden höchstens einmal
  const d=await go(k,'drache'),mitte=d.hits.filter(([i])=>i===0),neben=d.hits.filter(([i])=>i!==0);
  assert.equal(mitte.length,F[k].laeufe,k+': ein Einschlag je Sturzflug');assert.equal(d.fx.filter(v=>v.fx==='x:sturz').length,F[k].laeufe,k+': eine Darstellung je Sturzflug');
  assert.ok(neben.length>=1,k+': Flugbahn oder Odem trifft einen zweiten Gegner');if(!F[k].stoss)assert.equal(new Set(neben.map(([i])=>i)).size,neben.length,k+': Nebenziel nur einmal je Runde');
  assert.ok(d.fx.filter(v=>v.fx==='x:sturz').every(v=>v.path.some(([x,y])=>x===3&&y===2)),k+': jede Bahn führt durch die Mitte');
 }
 assert.equal(await page.evaluate(()=>!!C().g.combat2),true,'mit Arena geprüft');
 const total=async k=>(await go(k,'drache')).hits.filter(([i])=>i===0).reduce((a,[,n])=>a+n,0);
 const plain=await page.evaluate(()=>{const f=FUSF.feuersturm;delete FUSF.feuersturm;try{return window.__fus.cast('feuersturm','drache').hits}finally{FUSF.feuersturm=f}});
 assert.ok(Math.abs(await total('feuersturm')-plain.find(([i])=>i===0)[1])<=1,'zwei Sturzflüge ergeben zusammen den bisherigen Hauptschaden');
 // Das X: beide Achsen durch das Ziel, zwei Felder weit
 const x=await go('feuersturm','drache');for(const [a,b] of [[3,2],[2,2],[4,2],[3,1],[3,3]])assert.ok(has(x,a,b),`X deckt ${a},${b}`);assert.ok(!has(x,2,1)&&!has(x,4,3),'zwischen den Armen bleibt frei');
 // Strahl: wer auf der Bahn steht, wird mitgetroffen
 const s=await go('feuersturm','strahl',[[4,3],[2,3],[0,0]]);assert.deepEqual([...new Set(s.hits.map(([i])=>i))].sort(),[0,1],'Bahn trifft den Gegner davor');assert.ok(s.hits.find(([i])=>i===1)[1]<s.hits.find(([i])=>i===0)[1],'halber Schaden auf der Bahn');
 assert.deepEqual(s.fus.map(z=>z.x+','+z.y).sort().slice(0,3),['2,3','3,3','4,3']);
 // Sog und Stoß
 const g=await go('leerenblitz','drache',[[2,2],[4,2],[0,0]]);assert.deepEqual(g.pos[1],[3,2],'Leerenriss zieht zur Mitte');
 const b=await go('dampfstoss','strahl',[[3,3],[0,0],[0,1]]);assert.deepEqual(b.pos[0],[4,3],'Dampfstoß stößt ein Feld zurück');
 // Runde: Gegner auf dem Feld leiden, der Held nicht; Weihefeuer heilt in der Nähe; Felder laufen ab
 await go('feuersturm','flaeche');let t=await page.evaluate(()=>window.__fus.tick());assert.ok(t.d[0]>0&&t.d[1]>0&&t.d[2]===0,'nur wer im Feuer steht: '+t.d);assert.equal(t.hero,0);assert.ok(t.cond[0].includes('burning'));assert.ok(t.left.every(n=>n===1));
 const l=await page.evaluate(()=>window.__fus.layer());assert.equal(l.n,5,'fünf Felder gezeichnet');assert.ok(l.tip>=1);assert.equal(l.pe,'none','Felder fangen keine Tipps ab');
 assert.equal(await page.evaluate(()=>window.__fus.runden()),0,'Felder verlöschen');
 await go('heiligfeuer','geschoss',[[2,3],[4,2],[0,0]]);t=await page.evaluate(()=>window.__fus.tick());assert.ok(t.hero>0,'Weihefeuer heilt den Helden daneben');
 assert.ok((await go('funke','drache')).fus.length===0,'einfache Kerne unverändert');assert.equal(await page.evaluate(()=>window.__fus.prisma()),0,'umgefärbter Zauber ohne Fusionsfeld');
 // Vereiste Felder: Eiszone, gefrorenes Wasser und Seelenreif tragen die Eistextur; unter einer Kiste liegt sie in der Kachel
 const eis=await page.evaluate(()=>window.__fus.eis());assert.deepEqual([eis.lage,eis.aus,eis.kachel,eis.alt],[3,1,1,1],JSON.stringify(eis));assert.match(eis.bild,/effects\/vereist\.webp/);assert.equal(eis.pe,'none');assert.ok(eis.nebel>.01&&eis.nebel<.3,'Nebel und Eisstaub, Feld bleibt lesbar: '+eis.nebel);assert.ok(eis.kris>=4,'Kristalle auf jedem freien Eisfeld: '+eis.kris);assert.equal(await page.evaluate(async()=>(await fetch('assets/combat2/effects/eiskristalle.webp')).status),200);assert.equal(await page.evaluate(async()=>(await fetch('assets/combat2/effects/vereist.webp')).status),200);
 // Brennende Felder: Flammen, Funken und Rauch auf eigener Fläche; ohne Feuer steht die Zeichenschleife still
 const fe=await page.evaluate(()=>window.__fus.feuer());assert.deepEqual(fe.arten,['feuer','heilig','lava']);assert.ok(fe.teil>.01&&fe.teil<.35,'Flammen gezeichnet, Feld bleibt lesbar: '+fe.teil);assert.equal(fe.an,true);assert.equal(fe.aus,false,'Schleife ruht ohne Feuer');assert.equal(fe.leer,'');assert.equal(fe.texturen,0);assert.equal(await page.evaluate(async()=>(await fetch('assets/combat2/effects/verkohlt.webp')).status),200);
 // Elektrische Felder: eigene Textur mit Glimmen, Entladungen bleiben klein und blenden nicht
 const bl=await page.evaluate(()=>window.__fus.blitz());assert.deepEqual([bl.felder,bl.glimm,bl.aus,bl.alt],[3,3,0,0],JSON.stringify(bl));assert.ok(bl.min>.005&&bl.teil<.3&&bl.weiss<.01,'Entladungen sichtbar, aber nicht grell: '+JSON.stringify(bl));assert.equal(await page.evaluate(async()=>(await fetch('assets/combat2/effects/elektrisch.webp')).status),200);
 assert.deepEqual(errors,[]);console.log('PASS Fusionszauber: '+Object.keys(F).length+' Kerne × 8 Formen, Muster, Schaden, Felder, Darstellung');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
