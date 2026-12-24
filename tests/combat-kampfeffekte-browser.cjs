"use strict";
// Kampfeffekte (08a): jede Waffentechnik und jeder Zauberkern hat einen eigenen Effekt, keiner blendet,
// Ereignisse tragen die echten Ziele, und Schaden erscheint erst mit dem Einschlag.
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const G=require('./helpers/game-source.cjs'),host=G.html(),end=G.END;
assert.ok(host.includes(end),"game scope terminator changed");
const hook=`window.__kfx={
start(noPlay=true){dm=()=>{};tutOpen=()=>{};window.__noPlay=noPlay;U.play=null;
 newGame({name:'Effekt',gender:'w',origin:'gosse',st:{STR:16,GES:14,KON:14,INT:16,WEI:14,CHA:12},skills:[],mature:false,look:1});this.fight()},
fight(){H().hp=maxHp();S.loc='steinbezirk';U.view='story';startCombat([{name:'Wache',level:3,tier:'normal'},{name:'Wolf',level:3,tier:'normal'},{name:'Bandit',level:3,tier:'elite'}]);try{closeModal()}catch(_){}
 const c=C();c.g.t={};if(c.g.combat2)c.g.combat2.objects=[];c.g.h=[1,3];c.en.forEach((e,i)=>{[e.x,e.y]=[[2,2],[1,1],[4,4]][i];e.hp=e.max=9999;e.ac=1;e.veil=null;e.cond={}});c.target=c.en[0].id;render()},
ids(){return {tech:[...Object.values(WMT).flat(),...Object.values(WMP).flat()].map(x=>x.id).concat(Object.keys(WSIG).map(k=>'sig_'+k)),cores:Object.keys(CORES),sc:Object.keys(PROF_SPELLCRAFT)}},
own(l){const seen=new Map(),bad=[];for(const n of l){const d=KFX.D[n];if(!d){bad.push(n+' fehlt');continue}const s=String(d.draw);if(seen.has(s))bad.push(n+' = '+seen.get(s));seen.set(s,n)}return bad},
all(){return Object.keys(KFX.D)},
measure(q,ev0){const [n,form]=q.split('@');KFX.manual=true;KFX.list=[];KFX.exp=1;const c=C(),d=KFX.D[n],core=n[0]==='c'?n.slice(2):n[0]==='x'&&form,el=core?CORES[core].el:'licht',lead=KFX.play(ev0||{fx:n,el,r:3,aura:'healing',form,...(n[0]==='x'&&form?{core:form}:{}),ids:d.self?[]:c.en.map(e=>e.id)});let white=0,hid=0,seen=0,ground=0,below=0,k=0;const L=[];
 while(KFX.list.length&&k<110){KFX.step(1/30);k++;const cv=KFX.fc,W=cv.width,Y=Math.round(KFX.bot*KFX.d),q=cv.getContext('2d').getImageData(0,0,W,cv.height).data;let w=0,h=0,l=0,N=0;for(let i=0;i<q.length;i+=16){const a=q[i+3]/255;if((i>>2)/W>=Y+1){if(a>.02)below++;continue}N++;if(!a)continue;const v=(q[i]*.2126+q[i+1]*.7152+q[i+2]*.0722)/255;l+=v*a;if(a>.75)h++;if(a>.7&&v>.86)w++}white=Math.max(white,w/N);hid=Math.max(hid,h/N);seen=Math.max(seen,l/N);L.push(l/N);const g=KFX.bc.getContext('2d').getImageData(0,0,W,Y).data;let b=0;for(let i=0;i<g.length;i+=16)if(g[i+3]>60&&Math.max(g[i],g[i+1],g[i+2])>140)b++;ground=Math.max(ground,b/N)}
 let last=L[0]||0,dir=0;const T=[];for(let i=1;i<L.length;i++){const f=L[i]-last,s=Math.sign(f);if(Math.abs(f)>.02){if(s!==dir){T.push(i);dir=s}last=L[i]}else if(s===dir)last=L[i]}
 const flash=Math.max(0,...T.map(t=>T.filter(x=>x>=t&&x<t+30).length/2));KFX.step(1/30);const r={lead,white,hid,seen,ground,below,flash,open:KFX.list.length,k};KFX.manual=false;return r},
rec(fn){U.rec=[];U.evq=[];let r;try{r=fn()}finally{const ev=U.rec.flatMap(x=>x.ev||[]).concat(U.evq);U.rec=null;U.evq=[];return {r,fx:ev.filter(x=>x.k==='fx'),hits:[...new Set(ev.filter(x=>x.k==='hit').map(x=>x.id))]}}},
tech(id){this.fight();const c=C(),sig=id.startsWith('sig_')?id.slice(4):null;const wc=sig?wclass(sig):Object.keys(WMT).find(k=>WMT[k].some(x=>x.id===id))||Object.keys(WMP).find(k=>WMP[k].some(x=>x.id===id));
 const def=sig||Object.keys(WSIG).find(k=>wclass(k)===wc);S.inv.items=[];const w=makeItem(def,1);w.placed=true;w.x=0;w.y=0;w.rot=0;S.inv.items=[w];if(IT[def].ammo){const am=wc==='feuer'?'kugel_feuer':'pfeile';const a=makeItem(am,1);a.placed=true;S.inv.items.push(a)}
 const mM=M;const t=c.en[0];c.moved=0;c.wmHitT={id:t.id,r:c.round};c.wmSpellR=c.round;t.shield=5;S.lanze={bogen:{2:1,3:1},duell:{2:1,3:1}};H().mast={[wc]:{lvl:12,xp:0}};if(id==='distanz'){t.x=3;t.y=2}
 const keep=attack;let rr;try{if(IT[def].ammo){const r0=M;globalThis.__m=1;M=function(){const m=r0();m.ammo={...m.ammo,[w.uid]:m.ammo[w.uid]||S.inv.items[1]};return m}}const old=Math.random;Math.random=()=>.93;try{const o=wmList(w,t).find(o=>o.x.id===id);rr=this.rec(()=>wmRun(w.uid,id));rr.why=o?o.why:'nicht gelistet'}finally{Math.random=old}}finally{M=mM}return rr},
core(k,form){this.fight();const c=C(),old=Math.random;H().hp=5;H().korr=0;c.hasteUsed=0;const f=form||(['heal','shield','haste','levit','deflect'].includes(CORES[k].k)?'selbst':CORES[k].k==='coat'?'waffe':'geschoss');Math.random=()=>.93;try{return this.rec(()=>{cast({id:'t',name:CORES[k].n,core:k,form:f,runes:[],traits:[],amp:0},0);return true})}finally{Math.random=old}},
fusion(k,f,i){const r=this.core(k,f),ev=r.fx[i];if(!ev)throw Error(k+' '+f+' '+i);render();return this.measure('c:'+k,ev)},
miss(){this.fight();C().en[0].ac=999;const old=Math.random;Math.random=()=>.3;try{return this.rec(()=>{cast({id:'t',name:'x',core:'funke',form:'geschoss',runes:[],traits:[],amp:0},0);return true})}finally{Math.random=old}},
aura(id){this.fight();const c=C(),h=H();h.mana=500;h.hp=5;delete c.scAura;delete h.spellcraftVitality;const v=SPELLCRAFT_AURAS[id];S.spellcraft=S.spellcraft||{};S.spellcraft.personal={x:{effectId:id,family:v?'aura':'vitalityFusion',rank:2,name:'Test',source:'lesson',experimental:false}};const r=this.rec(()=>spellcraftPersonalCast('x'));r.puls=v?this.rec(()=>{spellcraftAuraTick(c);clog('x')}).fx:[];r.want=v?'a:'+v.effect:'v:'+h.spellcraftVitality?.effect;return r},
holyIds(){return {auras:Object.keys(SPELLCRAFT_AURAS),vit:Object.entries(spellcraftCombatEngines().vitality.fusions).filter(([,f])=>['light','steadfast','bastion'].includes(f)).map(([k])=>k)}},
ability(name){this.fight();const c=C();S.inv.items=[];const w=makeItem('langschwert',1);w.placed=true;w.x=0;w.y=0;w.rot=0;S.inv.items=[w];c.used=0;const old=Math.random,sub=subName,ha=heroAct,self=this;let out;Math.random=()=>.93;try{subName=()=>name;heroAct=fn=>{out=self.rec(fn)};useAbility()}finally{Math.random=old;subName=sub;heroAct=ha}return out},
playback(){this.fight();window.__noPlay=false;H().hp=maxHp();C().en.forEach(e=>{e.hp=e.max=40;e.cond={stunned:1}});render();const old=Math.random;Math.random=()=>.93;try{heroAct(()=>{cast({id:'t',name:'Feuerball',core:'feuerball',form:'geschoss',runes:[],traits:[],amp:0},0);return true})}finally{Math.random=old}return !!U.play},
state(){const id=C().en[0].id,b=document.querySelector('.bt-mini[data-hp="'+id+'"] i');return {w:b?parseFloat(b.style.width):-1,pend:!!(U.play&&U.play.pend),play:!!U.play,i:U.play?U.play.i:null,fx:KFX.list.length,raf:!!KFX.raf}},
next(){btStep()}
};`;
const html=host.replace(end,"\n"+hook+end);
async function open(browser,reduced){
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block",reducedMotion:reduced?'reduce':'no-preference'});
 await context.route(u=>u.hostname!=="127.0.0.1",r=>r.abort());
 await context.route(u=>u.pathname==="/index.html"&&!u.search.includes("vc_update"),r=>r.fulfill({status:200,contentType:"text/html; charset=utf-8",body:html}));
 const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)+(e.stack?"\n"+e.stack:"")));page.on("console",m=>{if(/Kampfeffekt/.test(m.text()))errors.push(m.text())});
 await page.goto("http://127.0.0.1:8765/index.html",{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>typeof window.__kfx?.start==="function"&&typeof U!=="undefined"&&!U.loading&&!U.busy);
 return {page,errors,context};
}
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME?{executablePath:process.env.CHROME}:{})});
 try{
  const {page,errors,context}=await open(browser,false);
  await page.evaluate(()=>window.__kfx.start());await page.waitForTimeout(400);
  const ids=await page.evaluate(()=>window.__kfx.ids());
  assert.equal(new Set(ids.tech).size,45,'45 Waffentechniken');assert.equal(ids.cores.length,47,'47 Zauberkerne');assert.equal(ids.sc.length,24,'24 erforschte Kerne');
  const want=[...new Set(ids.tech)].map(x=>'t:'+x).concat(ids.cores.map(x=>'c:'+x),ids.sc.map(x=>'s:'+x));
  assert.deepEqual(await page.evaluate(l=>window.__kfx.own(l),want),[],'jede Technik und jeder Kern hat einen eigenen Effekt');
  // Blendschutz: Weißanteil, Verdeckung, Hell-Dunkel-Wechsel, freie LP-Tafeln
  // Dazu jeder Schadenskern in jeder Form; Drache, Schlange und Wirbel mit dem Kern, aus dem sie geformt sind
  const dmg=await page.evaluate(()=>Object.keys(CORES).filter(k=>!KFX.D['c:'+k].self));
  // Fusionskerne laufen durch den echten Zauber: Weg, Wanderung und jeder einzelne Sturzflug
  const fus=await page.evaluate(()=>Object.keys(FUSF)),fusEv=(await page.evaluate(()=>Object.entries(FUSF).map(([k,f])=>[k,FUSM[f.muster][1]]))).flatMap(([k,n])=>[...['geschoss','strahl','kegel','flaeche','beruehrung'].map(f=>[k,f,0]),...Array.from({length:n},(_,i)=>[k,'drache',i])]);
  const mix=dmg.flatMap(k=>[...['strahl','kegel','flaeche','beruehrung'].map(f=>'c:'+k+'@'+f),...['drache','schlange','wirbel'].map(f=>'x:'+f+'@'+k)]);
  for(const n of [...await page.evaluate(()=>window.__kfx.all()),...mix.filter(n=>!fus.some(k=>n==='x:drache@'+k||n.startsWith('c:'+k+'@'))),...fusEv]){
   const r=typeof n==='string'?await page.evaluate(n=>window.__kfx.measure(n),n):await page.evaluate(([k,f,i])=>window.__kfx.fusion(k,f,i),n);
   assert.ok(n==='a:puls'?r.lead===0:r.lead>150&&r.lead<1200,n+': Einschlagzeit '+r.lead);
   assert.ok(r.seen>.0015||r.ground>.002,n+': sichtbar '+r.seen+' / Boden '+r.ground);
   assert.ok(r.white<.06,n+': höchstens 6 % fast weiße Fläche, war '+r.white.toFixed(3));
   assert.ok(r.hid<.2,n+': höchstens 20 % verdeckt, war '+r.hid.toFixed(3));
   assert.ok(r.flash<=3,n+': höchstens drei Lichtwechsel je Sekunde, war '+r.flash);
   assert.equal(r.below,0,n+': LP-Tafeln bleiben frei');
   assert.equal(r.open,0,n+': endet von selbst');
  }
  // Echte Spielhandlungen liefern genau ein passendes Ereignis mit den getroffenen Zielen
  for(const id of new Set(ids.tech)){
   const r=await page.evaluate(id=>window.__kfx.tech(id),id);
   assert.equal(r.why,'',id+': ausführbar');assert.equal(r.r,true,id+': ausgeführt');
   assert.equal(r.fx.length,1,id+': ein Ereignis');assert.equal(r.fx[0].fx,'t:'+id);
   if(!r.fx[0].self){assert.ok(r.hits.length&&!r.fx[0].miss,id+': trifft');assert.deepEqual(r.fx[0].ids,r.hits,id+': Ziele')}
  }
  for(const k of ids.cores){
   const r=await page.evaluate(k=>window.__kfx.core(k),k);
   assert.equal(r.fx.length,1,k+': ein Ereignis');assert.equal(r.fx[0].fx,'c:'+k);
   if(r.hits.length)assert.deepEqual(r.fx[0].ids,r.hits,k+': Ziele');else assert.equal(r.fx[0].self,1,k+': wirkt auf den Helden');
  }
  for(const f of ['geschoss','strahl','kegel','flaeche','beruehrung']){const r=await page.evaluate(f=>window.__kfx.core('feuersturm',f),f);assert.equal(r.fx[0].fx,'c:feuersturm');assert.equal(r.fx[0].form,f,'Form '+f+' am Ereignis')}
  {const r=await page.evaluate(()=>window.__kfx.core('feuersturm','drache'));assert.equal(r.fx.length,2);assert.ok(r.fx.every(v=>v.fx==='x:sturz'&&v.path.length>1),'Feuersturm-Drache stürzt zweimal')}{const r=await page.evaluate(()=>window.__kfx.core('funke','drache'));assert.equal(r.fx[0].fx,'x:drache');assert.equal(r.fx[0].core,'funke','Drache kennt seinen Kern')}
  const forms={falle:'x:falle',waffe:'x:waffe',wirbel:'x:wirbel',schlange:'x:schlange',drache:'x:drache',flaeche:'c:funke'};
  for(const [f,want] of Object.entries(forms)){const r=await page.evaluate(f=>window.__kfx.core('funke',f),f);assert.deepEqual(r.fx.map(x=>x.fx),[want],'Form '+f)}
  // Heilige Kräfte: Auren, Segen und die Fähigkeiten von Paladin und Bannerträger
  const hol=await page.evaluate(()=>window.__kfx.holyIds());assert.equal(hol.auras.length,5);assert.equal(hol.vit.length,3);
  const holy=[];for(const id of [...hol.auras,...hol.vit]){const r=await page.evaluate(id=>window.__kfx.aura(id),id);assert.equal(r.r,true,id+': gewirkt');assert.equal(r.fx.length,1,id);assert.equal(r.fx[0].holy,r.want,id);holy.push(r.want);if(hol.auras.includes(id)){assert.equal(r.fx[0].r,3,id+': Reichweite');assert.equal(r.puls[0]?.fx,'a:puls',id+': Atemzug je Runde')}}
  const gs=await page.evaluate(()=>window.__kfx.ability('Paladin'));assert.deepEqual(gs.fx.map(x=>x.fx),['f:gottschlag']);assert.deepEqual(gs.fx[0].ids,gs.hits);
  assert.deepEqual((await page.evaluate(()=>window.__kfx.ability('Bannerträger'))).fx.map(x=>x.fx),['f:banner']);
  const pal=['eidklinge','richthammer','lichtlanze','geweiht','laeuterung','fuerbitte','lichtkette','zuflucht','riposte','brecher','ansturm','eroeffnung','warnschuss','parade','entwaffnen','mauer','waidmesser','fallenschlag','saufeder','blattschuss','grosswild','wurzeln','schlinge','dickicht'].map(x=>'t:w_'+x);
  assert.deepEqual(await page.evaluate(l=>window.__kfx.own(l),[...holy,...pal,'f:gottschlag','f:banner']),[],'eigene heilige Effekte');
  const weg=await page.evaluate(()=>typeof WMW==='undefined'?[]:Object.values(WMW).flatMap(w=>Object.values(w)).map(x=>'t:'+x.id));if(weg.length)assert.deepEqual([...weg].sort(),[...pal].sort(),'jede Wegtechnik hat ihren Effekt');
  assert.equal(await page.evaluate(()=>KFX.play({fx:'t:unbekannt',ids:[]})),0,'Technik ohne Effekt hält den Ablauf nicht auf');
  const m=await page.evaluate(()=>window.__kfx.miss());assert.equal(m.fx[0].miss,1,'Fehlschlag markiert');assert.equal(m.fx[0].ids.length,1);
  // Wiedergabe: Lebensbalken sinkt erst mit dem Einschlag; Antippen löst ihn sofort aus
  assert.equal(await page.evaluate(()=>window.__kfx.playback()),true);
  await page.waitForFunction(()=>window.__kfx.state().pend,null,{timeout:5000});
  const a=await page.evaluate(()=>window.__kfx.state());assert.equal(a.w,100,'vor dem Einschlag voll');assert.ok(a.fx>0,'Effekt läuft');
  await page.evaluate(()=>window.__kfx.next());const b=await page.evaluate(()=>window.__kfx.state());assert.equal(b.pend,false);assert.equal(b.i,a.i,'gleicher Schritt');assert.ok(b.w<100,'Antippen löst den Einschlag aus');
  await page.waitForFunction(()=>{const s=window.__kfx.state();return !s.play&&!s.fx&&!s.raf},null,{timeout:60000});
  assert.deepEqual(errors,[]);await context.close();
  const q=await open(browser,true);await q.page.evaluate(()=>window.__kfx.start());
  assert.equal(await q.page.evaluate(()=>KFX.play({fx:'c:feuerball',el:'feuer',ids:[]})),0,'reduzierte Bewegung: aus');
  assert.equal(await q.page.evaluate(()=>window.__kfx.playback()),true);
  await q.page.waitForFunction(()=>window.__kfx.state().w<100,null,{timeout:8000});
  assert.equal((await q.page.evaluate(()=>window.__kfx.state())).fx,0);assert.deepEqual(q.errors,[]);
  console.log("PASS chromium 390x844 Kampfeffekte: "+(want.length+holy.length+pal.length+2)+" eigene Effekte, Blendschutz, Ziele, Einschlagzeitpunkt, reduzierte Bewegung");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
