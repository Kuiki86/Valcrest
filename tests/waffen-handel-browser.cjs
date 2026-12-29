'use strict';
// Neue Waffen (Entscheidung 192): eigene Rucksacksynergien, Handel nach Stufe und Laden, Beute mit Affixen.
const A=require('node:assert/strict'),pw=require('playwright');
const url=(process.env.VC_URL||'http://127.0.0.1:8765/')+'index.html',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean);
(async()=>{for(const name of engines){const b=await pw[name].launch({headless:true});try{
 const p=await (await b.newContext({viewport:{width:411,height:870},serviceWorkers:'block'})).newPage(),err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='warning'&&/E2|NPC/.test(m.text()))err.push(m.text())});
 await p.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());await p.goto(url);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
 await p.evaluate(()=>{window.__noPlay=1;tutOpen=()=>{};recapOpen=()=>{};hausOpen=()=>{};dm=()=>{};
  // ein Nachbar je Kennzeichen, den es im Spiel wirklich gibt
  window.NB={Klinge:'dolch',Axt:'streitaxt',Schild:'holzschild',Metall:'bp_s07',Heilig:'symbol',Werkzeug:'wetzstein','Rüstung':'lederwams',Fluch:'gierkelch',Feuerwaffe:'pistole',Stange:'speer',Stoff:'bp_s26'};
  window.lege=(id,nb)=>{if(S)S.combat=null;newGame({name:'Rhea',gender:'w',origin:'knappe',mature:false,look:1,st:{STR:16,GES:14,KON:14,INT:14,WEI:12,CHA:10},skills:[]});closeModal();S.prolog={phase:'main'};H().level=6;H().echoes=[];S.inv.items=[];
   const w=makeItem(id,0);w.aff=[];delete w.syn;w.bonus={dmg:0,ac:0};S.inv.items.push(w);const o=makeItem(nb,0);o.aff=[];delete o.syn;o.bonus={dmg:0,ac:0};S.inv.items.push(o);w.x=0;w.y=0;w.placed=true;
   let da=false;for(let y=0;y<S.inv.rows&&!da;y++)for(let x=0;x<COLS&&!da;x++)if(fits(o,x,y)){o.x=x;o.y=y;o.placed=true;if(npcEquipmentAdjacent(w,o))da=true;else o.placed=false}
   if(!da)throw Error(id+' und '+nb+' passen nicht nebeneinander');U.mc=null;startCombat([{name:'Probe',tier:'normal',element:'phys',level:6}]);const c=C();c.en[0].hp=c.en[0].max=500;c.e2={};return[w,o,c,c.en[0]]}});
 // jede Synergie wirkt neben ihrem Nachbarn und schweigt ohne ihn
 const r=await p.evaluate(()=>{const out={};for(const id of Object.keys(WSYN)){const lauf=nah=>{const [w,o,c,e]=lege(id,NB[WSYN[id][1]]);if(!nah)o.placed=false;c.moved=1;c.round=1;e.apR=1;H().hp=5;e.cond={};delete c.tAC;const vor=[e.hp,c.shield||0,H().hp],x={e,kind:'weapon',it:w,manual:true,adv:1,el:'phys',pre:{}},R=Math.random;Math.random=()=>.01;
   try{U.mc=null;e2('acMiss',{e});e2('hit',x);e2('kill',x)}finally{Math.random=R}return[vor[0]-e.hp>0,(c.shield||0)>vor[1],H().hp>vor[2],Object.values(e.cond).some(v=>v>0),!!c.tAC].some(Boolean)};out[id]=[lauf(true),lauf(false)]}S.combat=null;return out});
 for(const [id,v] of Object.entries(r))A.deepEqual(v,[true,false],id);A.equal(Object.keys(r).length,20);
 // jede käufliche neue Waffe hat eine Synergie, und die Karte nennt sie
 A.deepEqual(await p.evaluate(()=>[...new Set(Object.values(WSHOP).flatMap(x=>x.w.map(q=>q[0])))].filter(id=>!WSYN[id]||!IT[id]||!itemPic(id))),[]);
 A.deepEqual(await p.evaluate(()=>{const [w,o]=lege('rapier','dolch');S.combat=null;U.mc=null;const an=itemLines(w,M()).join('|');o.placed=false;U.mc=null;const aus=itemLines(w,M()).join('|');return[/Fechterpaar, neben Klinge: .*\(aktiv\)/.test(an),/Fechterpaar, neben Klinge: .*\(inaktiv\)/.test(aus)]}),[true,true]);
 // ein echter Angriff löst die Eigenschaft aus, einmal je Runde
 A.deepEqual(await p.evaluate(()=>{const [w,o,c,e]=lege('streitkolben','symbol');if(c.g){c.g.h=[2,2];e.x=2;e.y=1}c.target=e.id;const R=Math.random;Math.random=()=>.8;let n;try{const L=()=>S.log.concat(c.log||[]).length;const z=()=>JSON.stringify([c.log,S.log]).split('Gesegneter Kolben').length-1;attack(w);n=z();attack(w);n=[n>0,z()===n]}finally{Math.random=R}S.combat=null;return n}),[true,true]);
 // Handel: Stufe und Laden entscheiden, das Regal bleibt beim Wiederkommen gleich, Unverkäufliches fehlt
 A.deepEqual(await p.evaluate(()=>{const f=[];held:for(const L of [1,2,3,5,12])for(const [d,x] of Object.entries(DIST)){if(!WSHOP[x.shop])continue;H().level=L;let neu=0;for(let i=0;i<12;i++){S.shops={};const st=shopStock(d),w=st.filter(i=>WSYN[i.def]);neu+=w.length;if(w.some(i=>!WSHOP[x.shop].w.some(([k,ab])=>k===i.def&&ab<=L)))f.push(d+L+' zu früh');if(new Set(w.map(i=>i.def)).size!==w.length)f.push(d+' doppelt');if(st.some(i=>NICHT_IM_HANDEL.includes(i.def)))f.push(d+' unverkäuflich');if(shopStock(d)!==st)f.push(d+' wechselt');if(w.some(i=>!(priceOf(i)>0)||!i.q))f.push(d+' Preis oder Güte')}if(!neu&&L>1)f.push(d+L+' leer')}return f}),[]);
 // ein echter Kauf: das Stück wechselt mit Güte und Affixen vom Regal in den Rucksack
 const kauf=await p.evaluate(()=>{lege('dolch','oel');S.combat=null;H().level=5;H().cu=1e6;S.loc='gildenring';S.shops={};let st,i=-1;while(i<0){S.shops={};st=shopStock('gildenring');i=st.findIndex(x=>WSYN[x.def])}vcTradeOpen=()=>true;const it=st[i],k=document.createElement('button');k.dataset.a='buy';k.dataset.i=i;k.dataset.uid=it.uid;k.dataset.price=priceOf(it);document.querySelector('main').append(k);const r={uid:it.uid,preis:priceOf(it),aff:JSON.stringify([it.q,it.aff,it.syn])};k.click();return r});
 await p.waitForFunction(u=>S.inv.items.some(i=>i.uid===u),kauf.uid,{timeout:10000});
 A.deepEqual(await p.evaluate(k=>{const it=S.inv.items.find(i=>i.uid===k.uid);return[JSON.stringify([it.q,it.aff,it.syn])===k.aff,H().cu===1e6-k.preis,shopStock('gildenring').some(i=>i.uid===k.uid)]},kauf),[true,true,false]);
 // Beute: schlicht Getragenes bekommt Seltenheit und Affixe, Kennung bleibt; Seltenes und Geworfenes bleibt, wie es ist
 A.deepEqual(await p.evaluate(()=>{let edel=0,falsch=0;for(let i=0;i<400;i++){const it=makeItem('saebel',0),n=wbeute(it);if(n.uid!==it.uid||n.def!=='saebel'||n.placed!==it.placed)falsch++;if(n.rar>0&&(n.aff||[]).length)edel++}const r=makeItem('saebel',3),t=makeItem('pfeile',0);return[falsch,edel>60,wbeute(r)===r,wbeute(t)===t]}),[0,true,true,true]);
 A.deepEqual(err,[]);
 console.log(name+': 20 Waffensynergien, Handel und Beute mit Affixen geprüft');
}finally{await b.close()}}})().catch(e=>{console.error(e);process.exit(1)});
