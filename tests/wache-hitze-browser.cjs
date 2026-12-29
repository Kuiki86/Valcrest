'use strict';
// Entscheidung 194: Strafe und Kerker, Festnahme statt Tod durch die Wache, Bestechung im Kampf, überhitzte Pistolen, Jagdtiere.
const A=require('node:assert/strict'),pw=require('playwright');
const url=(process.env.VC_URL||'http://127.0.0.1:8765/')+'index.html',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean);
(async()=>{for(const name of engines){const b=await pw[name].launch({headless:true});try{
 const p=await (await b.newContext({viewport:{width:360,height:780},serviceWorkers:'block'})).newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
 await p.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());await p.goto(url);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
 await p.evaluate(()=>{window.__noPlay=1;tutOpen=()=>{};recapOpen=()=>{};hausOpen=()=>{};window.dms=[];dm=x=>{dms.push(x)};
  window.held=(def='langschwert')=>{if(S)S.combat=null;newGame({name:'Rhea',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:14,GES:14,KON:14,INT:12,WEI:12,CHA:12},skills:[]});closeModal();S.prolog={phase:'main'};H().level=6;H().bonds={};S.inv.items=[];const w=makeItem(def,0);w.x=0;w.y=0;w.placed=true;S.inv.items.push(w);if(IT[def].ammo){const a=makeItem('kugel_feuer',0);for(let y=0;y<S.inv.rows&&!a.placed;y++)for(let x=0;x<COLS&&!a.placed;x++)if(fits(a,x,y)){a.x=x;a.y=y;a.placed=true;if(!npcEquipmentAdjacent(w,a))a.placed=false}S.inv.items.push(a)}U.mc=null;H().hp=maxHp();H().cu=5000;dms.length=0;S.loc='hafen';return w};
  window.gegen=(...n)=>{startCombat(n.map(x=>({name:x,tier:'normal',element:'phys',level:6})),null,{npc:true});return C()};
  window.wuerfel=v=>{const r=Math.random;Math.random=()=>v;return()=>{Math.random=r}}});
 // Strafe: 5 Silber aufwärts nach Schwere, nie fallend; ein Tag Kerker kostet 20 Kupfer und nichts sonst
 A.deepEqual(await p.evaluate(()=>[strafe(1),strafe(10),strafe(11),strafe(40),strafe(100),[...Array(100)].every((_,i)=>strafe(i+1)>=strafe(i))]),[250,250,750,2500,10000,true]);
 for(const [weg,ku,tage] of [['pay',250,0],['kerker',20,1]])A.deepEqual(await p.evaluate(weg=>{held();S.wanted=10;const n=S.inv.items.length,g=H().cu,d=S.day;modal(arrestModal());document.querySelector(`#mbox [data-a="arrest"][data-v="${weg}"]`).click();return[g-H().cu,S.day-d,S.wanted,S.inv.items.length===n,dms.length]},weg),[ku,tage,0,true,1]);
 A.deepEqual(await p.evaluate(()=>{held();S.wanted=60;const g=H().cu,d=S.day;arrest('court');return[g-H().cu,S.day-d,S.wanted]}),[80,4,0]);
 A.deepEqual(await p.evaluate(()=>{held();S.wanted=10;H().cu=7;arrest('kerker');return[H().cu,S.wanted]}),[0,0]);
 // Wer sich ergibt oder von der Wache besiegt wird, ist festgenommen: kein Tod, kein Raub, nur Strafe oder Kerker
 for(const besiegt of [false,true])A.deepEqual(await p.evaluate(besiegt=>{held();S.wanted=0;const c=gegen('Stadtwache','Stadtwache'),g=H().cu,r=[nurWachen(c)];if(besiegt){H().hp=0;endCheck()}else surrender();const v=[...document.querySelectorAll('#mbox [data-a="arrest"]')].map(x=>x.dataset.v).join();document.querySelector('#modal').click();return[...r,!S.combat,H().hp>0,H().cu===g,S.wanted,v,document.querySelector('#modal').classList.contains('on'),!U.death]},besiegt),[true,true,true,true,10,'pay,kerker',true,true]);
 // auch nach dem Laden bleibt er festgenommen, bis er wählt
 A.deepEqual(await p.evaluate(()=>{const s=JSON.parse(JSON.stringify(S.flags));arrest('pay');return[s.festnahme,S.flags.festnahme===undefined,S.wanted]}),[1,true,0]);
 // andere Gegner rauben und töten wie bisher
 A.deepEqual(await p.evaluate(()=>{held();const c=gegen('Bandit','Stadtwache'),r=[nurWachen(c)];const g=H().cu;surrender();return[...r,H().cu<g,!S.flags.festnahme]}),[false,true,true]);
 // Bestechung: nur Käufliche, Preis steigt mit der Stufe, Überzeugen senkt ihn, ein Versuch je Kampf
 A.deepEqual(await p.evaluate(()=>['Bandit','Söldner','Hafenpirat','Stadtwache','Ritter','Wolf','Hexenmeister'].map(n=>{held();const r=bestechlich(gegen(n));S.combat=null;return r})),[true,true,true,true,false,false,false]);
 A.deepEqual(await p.evaluate(()=>{const r=[];held();gegen('Bandit');r.push(bestechPreis());C().en[0].L=3;r.push(bestechPreis());C().en[0].L=6;for(const w of [.99,0]){held();gegen('Bandit');const g=H().cu,f=wuerfel(w);let x;try{x=bestechen()}finally{f()}r.push(x,g-H().cu,!S.combat,dms.at(-1)?.kind)}return r}),[220,130,'fled',154,true,'parley','fled',220,true,'parley']);
 A.deepEqual(await p.evaluate(()=>{const lauf=w=>{held();S.wanted=0;gegen('Stadtwache');const g=H().cu,f=wuerfel(w);let x;try{x=bestechen()}finally{f()}const r=[x,g-H().cu>0,S.wanted,!!S.combat,S.combat?bestechen():null];S.combat=null;return r};held();gegen('Söldner');H().cu=5;const arm=bestechen();S.combat=null;return[lauf(.9),lauf(.1),arm]}),[[true,false,10,true,false],['fled',true,0,false,null],false]);
 // Hitze: fünf Schüsse in Folge, −1 beim vierten, −2 beim fünften, dann gesperrt; zwei Runden Ruhe; andere Waffen bleiben kalt
 const h=await p.evaluate(()=>{const lauf=def=>{const w=held(def),c=gegen('Wolf'),e=c.en[0];e.hp=e.max=9e5;e.x=2;e.y=1;c.g.h=[2,4];c.g.t={};c.g.combat2=null;c.g.z=null;e.veil=null;const o=[];for(let i=0;i<9;i++){H().hp=maxHp();const m=hitzeMinus(w),r=attack(w,{noDouble:false});o.push([m,r===true]);c.round++;hitzeRuhe(c)}S.combat=null;return o};return{p:lauf('pistole'),b:lauf('gewehr')}});
 A.deepEqual(h.p,[[0,true],[0,true],[0,true],[1,true],[2,true],[2,false],[1,false],[0,true],[0,true]]);A.ok(h.b.every(([m,r])=>m===0&&r));
 // die Knöpfe im echten Kampffenster
 A.deepEqual(await p.evaluate(()=>{const w=held('pistole');(S.unl??={}).taktik=1;const c=gegen('Söldner');const e=c.en[0];c.target=e.id;c.hitze={[w.uid]:{h:100,r:c.round,zu:1}};U.cmenu='atk';const a=btMenu(c,H(),M(),target());U.cmenu='tak';const t=btMenu(c,H(),M(),target());c.en[0].npcProfile=undefined;c.en[0].name='Stadtwache';const f=btMenu(c,H(),M(),target());S.combat=null;return[/überhitzt/.test(a),/data-a="atk"[^>]*disabled/.test(a),/Bestechen<\/span>/.test(t),/Ergeben/.test(t),/Festnehmen lassen/.test(f)]}),[true,true,true,true,true]);
 // Jagdtiere: alle vier Arten kommen vor und stehen wirklich auf dem Feld
 A.deepEqual(await p.evaluate(()=>{const n=new Set();for(let i=0;i<160&&n.size<4;i++){held();gegen('Tierführer');for(const e of C()?.en||[])if(e.npcHerr)n.add(e.name);S.combat=null}return[...n].sort()}),['Jagdfalke','Jagdhund','Jagdwolf','Luchs']);
 for(const w of [360,820]){await p.setViewportSize({width:w,height:800});A.deepEqual(await p.evaluate(()=>{held();S.wanted=45;modal(arrestModal());const B=document.querySelector('#mbox');return[B.scrollWidth<=B.clientWidth+1,/3 Tage Kerker, je Tag 20 Kupfer/.test(B.innerText)]}),[true,true])}
 A.deepEqual(err,[]);console.log(name+': Strafe, Festnahme, Bestechung, Hitze und Jagdtiere geprüft');
}finally{await b.close()}}})().catch(e=>{console.error(e);process.exit(1)});
