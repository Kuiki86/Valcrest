'use strict';
// Decision 164: the dodge roll against ranged attacks and magic, and the lessons with the shooting dummies.
const assert=require('node:assert/strict'),fs=require('node:fs');
const pw=require('playwright');
const url=(process.env.VC_URL||'http://127.0.0.1:8765/')+'index.html';
const engines=(process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean),out='test-results/ausweichrolle/';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const name of engines){
  const browser=await pw[name].launch({headless:true});
  try{
   const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:name==='chromium',serviceWorkers:'block'}),page=await ctx.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));const geholt=new Set();page.on('request',r=>/\/bewegung\//.test(r.url())&&geholt.add(r.url().split('/').pop()));await page.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   await page.goto(url);await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
   // A foe with the better initiative strikes at once and can fell a hero of level 1 before the fight begins; it waits here.
   await page.evaluate(()=>{window.ruhig=f=>{const e=enemyTurn;enemyTurn=()=>{};try{return f()}finally{enemyTurn=e}}});
   const neu=(origin,loc)=>page.evaluate(([origin,loc])=>{closeModal();tutOpen=()=>{};recapOpen=()=>{};window.sent=[];dm=x=>{sent.push(x)};window.__noPlay=1;S&&(S.combat=null);
    newGame({name:'R',gender:'w',origin,mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});if(S.flags.hauswahl){S.acad={house:'quell',pts:{glut:0,quell:0,sturm:0,wurzel:0,nacht:0},cups:0,month:0,wahl:'selbst'};delete S.flags.hauswahl}U.hausWahl=0;closeModal();S.loc=loc;S.min=600;S.opts=[];U.view='story';render();save();return{lehrer:rolleDa()?.n||null,knopf:rolleOffers().length}},[origin,loc]);

   // who teaches whom, and nowhere else
   assert.deepEqual(await neu('gosse','gosse'),{lehrer:'Krähe Lin',knopf:1});assert.deepEqual(await neu('gosse','kronhuegel'),{lehrer:null,knopf:0});
   assert.deepEqual(await neu('knappe','kronhuegel'),{lehrer:'Kira Falkenaug',knopf:1});assert.deepEqual(await neu('novize','arkanum'),{lehrer:null,knopf:0});assert.deepEqual(await neu('novize','kronhuegel'),{lehrer:'Kira Falkenaug',knopf:1});
   assert.deepEqual(await page.evaluate(()=>{S.min=1300;const a=!!rolleDa();S.min=600;return a}),false);

   // no other way to the talent: not found, not brooded over, not bought with a level, not named to the DM
   assert.deepEqual(await page.evaluate(()=>{const h=H();const a=discoverTalent('ausweichrolle','x');talResearch('ausweichrolle');h.talents.ausweichrolle=1;talResearch('ausweichrolle');const b=(h.tRes||[]).length,k=talentCard(),p=talPool().includes('ausweichrolle');h.pend={...(h.pend||{}),attr:1};delete h.talents.ausweichrolle;h.pend.attr=0;return{a,b,p,vertiefen:k.includes('data-v="ausweichrolle"'),lehrt:/lehrt nur Kira Falkenaug/.test(k),disc:(h.tDisc||[]).includes('ausweichrolle')}}),{a:false,b:0,p:false,vertiefen:false,lehrt:true,disc:false});

   // decision 176: armour protects, shield and skill make you hard to hit; both stand on the item, and the total says what it is made of
   const rk=await page.evaluate(()=>{const alt=S.inv.items,h=H(),l0=h.level,ges=h.st.GES,ohne=[],falsch=[],stueck=(def,ac=0,dur)=>({...makeItem(def,0),aff:[],prop:null,placed:true,x:0,y:0,bonus:{dmg:0,ac},...(dur===undefined?{}:{dur})});
    const trag=(...l)=>{S.inv.items=l;U.mc=null;return M()};
    for(const [id,d] of Object.entries(IT)){if(d.k!=='ruestung'&&d.k!=='schild')continue;const it=stueck(id),m=trag(it),soll=d.k==='schild'?'Rüstungsklasse +'+d.ac:`Schutz ${d.ac}: ${d.ac*10} % weniger körperlicher Schaden`;if(!itemLines(it,m).includes(soll))ohne.push(id);if(rkTeile(m).reduce((a,x)=>a+x[1],0)!==AC(m)||d.k==='ruestung'&&schutzPunkte(m)!==d.ac)falsch.push(id)}
    const zeile=(def,ac,dur)=>{const it=stueck(def,ac,dur);return itemLines(it,trag(it)).find(l=>/^(Schutz|Rüstungsklasse)/.test(l))};const o={ohne,falsch,boost:zeile('robe',2),kaputt:zeile('kettenhemd',0,0),schwer:Object.values(IT).filter(d=>(d.tags||[]).includes('Schwer')&&!(d.ac>=3)).length};
    let m;{const o2=h.origin,e=h.echoes,p=h.path;h.st.GES=10;h.echoes=[];h.path=null;m=trag();o.nackt=[m.ac===0?AC(m):0];m=trag(stueck('novizengewand'));o.nackt.push(schutzZeile(m));h.st.GES=ges;h.echoes=e;h.path=p}o.ohneSchutz=Object.values(IT).filter(d=>d.k==='ruestung'&&!(d.ac>0)).length;m=trag();const leer=AC(m);m=trag(stueck('plattenpanzer'));o.panzer=AC(m)-leer;m=trag(stueck('lederwams'),stueck('kettenhemd',1),stueck('turmschild'));o.summe=rkZeile(m);o.schutz=schutzZeile(m);
    // the cap holds at every level: any foe hits with 30 % or more, and what is above the cap protects
    h.st.GES=30;o.chance=[1,5,10,15,20].map(l=>{h.level=l;m=trag(stueck('plattenpanzer',2),stueck('turmschild',2));return(21-(AC(m)-heldAtk(mkEnemy({tier:'normal',level:l}))))*5>=30&&AC(m)===rkGrenze()&&schutzPunkte(m)>7&&schutzProzent(schutzPunkte(m))===70});
    h.level=l0;h.st.GES=ges;m=trag(stueck('plattenpanzer'));let sum=0;for(let i=0;i<4000;i++)sum+=nachSchutz(4,m);o.mittel=Math.abs(sum/4000-2)<.06;o.eins=nachSchutz(1,m);
    // only a foe's physical blow is softened
    const hp=(el,src)=>{h.hp=maxHp()+500;const a=h.hp;hurtHero(100,el,src);return a-h.hp};o.schlag=[hp('phys',{name:'x'}),hp('feuer',{name:'x'}),hp('phys',null)];h.hp=maxHp();S.inv.items=alt;U.mc=null;return o});
   assert.deepEqual(rk.ohne,[]);assert.deepEqual(rk.falsch,[]);assert.equal(rk.schwer,0);assert.deepEqual(rk.nackt,[0,'1 = 1 Novizengewand: 10 % weniger körperlicher Schaden']);assert.equal(rk.ohneSchutz,0);assert.equal(rk.panzer,0);assert.equal(rk.boost,'Schutz 3: 30 % weniger körperlicher Schaden (Grundwert 1, Verstärkung +2)');assert.equal(rk.kaputt,'Schutz 3: 30 % weniger körperlicher Schaden – zurzeit unwirksam');assert.match(rk.summe,/^\d+ = 2 Geschick \+ 2 Turmschild/);assert.equal(rk.schutz,'4 = 4 Kettenhemd: 40 % weniger körperlicher Schaden');
   assert.deepEqual(rk.chance,[true,true,true,true,true]);assert.equal(rk.mittel,true);assert.equal(rk.eins,1);assert.deepEqual(rk.schlag,[50,100,100]);

   // the chance counts only the worn armour itself
   const rules=await page.evaluate(async()=>{const m=await import(new URL('data/rolle/rolle.mjs',document.baseURI).href);return{c:[...m.CHANCE],l:[...m.LEKTIONEN],c2:[...ROLLE_CHANCE],l2:[...ROLLE_LEKTIONEN]}});assert.deepEqual(rules.c,rules.c2);assert.deepEqual(rules.l,rules.l2);
   assert.deepEqual(await page.evaluate(()=>{const h=H(),alt=S.inv.items;h.talents.ausweichrolle=3;const trag=(def,ac=0)=>({uid:'t'+def,def,rar:0,placed:true,x:0,y:0,rot:0,bonus:{dmg:0,ac},aff:[],gems:[]});const o={};S.inv.items=[];o.ohne=rolleChance();S.inv.items=[trag('lederwams')];o.leder=rolleChance();S.inv.items=[trag('kettenhemd',1)];o.kette=rolleChance();S.inv.items=[trag('lederwams'),trag('holzschild')];o.schild=rolleChance();S.inv.items=[{...trag('kettenhemd'),placed:false}];o.beutel=rolleChance();h.talents.ausweichrolle=1;S.inv.items=[trag('schuppenpanzer',2)];o.schwer=rolleChance();S.inv.items=alt;return o}),{ohne:40,leder:38,kette:32,schild:38,beutel:40,schwer:3});

   // in a fight: a sure roll, the figure stands one field beside, nothing lost, dodge effects fire
   await page.evaluate(()=>{const R0=rolleChance,e20=e2;
    window.zug=({fern=true,p=100,atk=99,kraft=false,boss=null,held=[2,3],feind=[2,0],zu=[],nah=null,kette=0,dodge=0})=>{S.combat=null;S.log=[];S.comp=null;U.play=null;U.busy=false;H().hp=maxHp();H().hc={};
     ruhig(()=>startCombat([{name:'Schütze',tier:kraft||boss?'boss':'normal',level:3,element:'feuer',fernkampf:fern},...(nah?[{name:'Wolf',tier:'normal',level:1}]:[])]));const c=C(),e=c.en[0];for(const k of['z','links','hp','hm','hl'])delete c.g[k];c.g.combat2.objects=[];c.g.combat2.zones=[];c.g.combat2.terrain={};c.g.t={};
     for(const [x,y] of zu)c.g.t[gk(x,y)]='deckung';c.g.h=[...held];[e.x,e.y]=feind;if(nah)Object.assign(c.en[1],{x:nah[0],y:nah[1],cond:{...c.en[1].cond,stunned:9}});Object.assign(e,{ranged:fern,atk,boss,mon:null,sig:null,role:null,phase:1,tc:0,bc:boss==='pirat'?1:2,charging:kraft?1:0});if(boss){delete e.bz;bossZ(e).droht={art:{pirat:'blitz',mech:'kanone',orc:'axt'}[boss],z:[[...held]],r:c.round-1}}c.shield=0;c.decoy=0;
     const M0=M,ev=[];M=()=>({...M0(),dodge});rolleChance=()=>p;e2=(k,x)=>{if(k==='dodge')ev.push(x.rolle?'rolle':'weicht');return e20(k,x)};const r=Math.random,hp=H().hp;Math.random=()=>.5;c.combat2ActionHighlights=[];
     try{enemyTurn()}finally{Math.random=r;rolleChance=R0;e2=e20;M=M0}
     return{h:c.g.h,verlust:hp-H().hp,ev,text:c.log.map(x=>typeof x==='string'?x:x.t||x.text||'').join('\n'),hi:(c.combat2ActionHighlights||[]).filter(x=>x.name==='Schütze').map(x=>[x.result,x.mode,x.ability||''])}}});
   const zug=o=>page.evaluate(o=>zug(o),o);
   let r=await zug({});assert.equal(r.verlust,0,JSON.stringify(r));assert.ok([[1,3],[3,3]].some(f=>f.join()===r.h.join()),JSON.stringify(r.h));assert.deepEqual(r.ev,['rolle']);assert.match(r.text,/Ausweichrolle!/);assert.deepEqual(r.hi[0],['dodge','ranged','Ausweichrolle']);
   r=await zug({zu:[[1,3]]});assert.deepEqual(r.h,[3,3],'the only free side');r=await zug({zu:[[3,3]]});assert.deepEqual(r.h,[1,3]);
   r=await zug({zu:[[1,3],[3,3]]});assert.deepEqual(r.h,[2,3],'no free field, no roll');assert.ok(r.verlust>0);assert.deepEqual(r.ev,[]);
   r=await zug({zu:[[1,3],[3,3]],dodge:100});assert.equal(r.verlust,0);assert.deepEqual(r.ev,['weicht'],'the ordinary dodge still answers after the roll');
   r=await zug({held:[0,3],feind:[0,0]});assert.deepEqual(r.h,[1,3],'at the edge only inwards');
   r=await zug({nah:[1,4]});assert.deepEqual(r.h,[3,3],'away from the wolf');
   r=await zug({held:[3,3],feind:[1,1]});assert.ok(['2,4','4,2'].includes(r.h.join()),'diagonal shot '+r.h);
   r=await zug({fern:false,feind:[2,2]});assert.deepEqual(r.h,[2,3],'not against a blow');assert.ok(r.verlust>0);
   r=await zug({p:0});assert.deepEqual(r.h,[2,3]);assert.ok(r.verlust>0);r=await zug({atk:-99});assert.deepEqual(r.h,[2,3]);assert.deepEqual(r.ev,[],'a miss needs no roll');
   r=await zug({kraft:true});assert.equal(r.verlust,0);assert.deepEqual(r.hi[0],['dodge','power','Kraftangriff']);assert.notDeepEqual(r.h,[2,3]);r=await zug({kraft:true,fern:false,feind:[2,2]});assert.deepEqual(r.h,[2,3]);
   for(const [boss,was] of[['pirat','Blitzschlag'],['mech','Kanonensalve'],['orc','Schädelspalter']]){r=await zug({boss,fern:false});assert.equal(r.verlust,0,boss+JSON.stringify(r));assert.match(r.text,new RegExp(was+' von Schütze: Du rollst'));r=await zug({boss,fern:false,p:0});assert.ok(r.verlust>0,boss)}

   // the lesson shows the hero in his own armour, never bare; in a fight the portrait hops and turns once
   assert.deepEqual(await page.evaluate(()=>{const h=H(),alt=S.inv.items,trag=def=>({uid:'t',def,rar:0,placed:true,x:0,y:0,rot:0,bonus:{dmg:0,ac:0},aff:[],gems:[]}),o=[];for(const [org,def] of [['knappe','kettenhemd'],['gosse',null],['novize',null]]){h.origin=org;S.inv.items=def?[trag(def)]:[];o.push(rolleFigur().bild)}h.origin='novize';S.inv.items=alt;return o}),['img/char_kette_w.webp','img/char_leder_w.webp','img/char_robe_n_w.webp']);
   for(const [k,wort] of [['rolle','Ausweichrolle'],['seite','Ausgewichen']]){
    await page.evaluate(k=>{window.__noPlay=0;S.combat=null;U.play=null;U.busy=false;H().hp=maxHp();ruhig(()=>startCombat([{name:'Schütze',tier:'normal',level:2,fernkampf:true}]));H().hp=maxHp();const c=C(),e=c.en[0];for(const x of['z','links','hp','hm','hl'])delete c.g[x];c.g.combat2.objects=[];c.g.combat2.zones=[];c.g.combat2.terrain={};c.g.t={};c.g.h=[2,3];[e.x,e.y]=[2,0];e.atk=99;e.role=null;c.log=[];render();
     window.__M=M;window.__R=rolleChance;M=()=>({...__M(),dodge:k==='seite'?100:0});rolleChance=()=>k==='rolle'?100:0},k);
    await page.evaluate(()=>{window.__f=0;window.__w='';new MutationObserver(()=>{__w+=[...document.querySelectorAll('.bt-pop')].map(e=>e.textContent).join(' ');const p=document.querySelector('#btHero.rolle .bt-por');if(p)__f=getComputedStyle(p).animationName}).observe(document.body,{subtree:true,childList:true,attributes:true});const w=Math.random;Math.random=()=>.5;try{freeAct(()=>{enemyTurn();return true})}finally{Math.random=w}}); // a natural 1 would miss, and there is nothing to dodge then
    await page.waitForFunction(()=>!!window.__f,null,{timeout:15000});await page.waitForFunction(w=>window.__w.includes(w),wort,{timeout:8000});assert.equal(await page.evaluate(()=>window.__f),'btRolle');await page.waitForTimeout(300);
    const h=await page.evaluate(()=>{M=__M;rolleChance=__R;const h=C().g.h.join();window.__noPlay=1;U.play=null;U.busy=false;S.combat=null;return h});assert.equal(h!=='2,3',k==='rolle')}

   // the lesson, through the real buttons: time passes, one a day, the third game day brings rank II
   await neu('novize','kronhuegel');
   const rolleLoesen=async(gut=true)=>{await page.locator('[data-vro="los"]:not([disabled])').click();await page.waitForSelector('[data-vro-state="spielt"]');
    await page.evaluate(gut=>{window.__hand=setInterval(()=>{const g=rolleSpiel?.runde;if(!g||g.status!=='active'){clearInterval(window.__hand);return}if(!gut)return;const z=g.ziele.filter(z=>z.flug!=null&&z.bahnen.includes(g.bahn)).sort((a,b)=>a.flug-b.flug)[0];if(!z||g.rollt||g.ruhe)return;
      const w=[-1,1].filter(d=>{const b=g.bahn+d;return b>=0&&b<5&&!g.kisten.includes(b)&&!g.ziele.some(q=>q.flug>0&&q.bahnen.includes(b))});if(w.length)document.dispatchEvent(new KeyboardEvent('keydown',{key:w[0]<0?'ArrowLeft':'ArrowRight',bubbles:true}))},16)},gut);
    await page.waitForSelector('[data-vro-state="passed"],[data-vro-state="failed"]',{timeout:150000});return page.locator('.vro').getAttribute('data-vro-state')};
   const stand=()=>page.evaluate(()=>({rang:rolleRang(),...rolleStand(),min:S.min,dm:sent.length}));
   await page.locator('[data-a="rolleLehre"]').click();await page.waitForSelector('[data-a="rolleLektion"]');await page.screenshot({path:out+name+'-lehrer.png'});
   await page.locator('[data-a="rolleLektion"]').click();await page.locator('[data-vro="los"]:not([disabled])').waitFor();await page.waitForTimeout(300);await page.screenshot({path:out+name+'-start.png'});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   // standing still fails, costs nothing, and can be tried again
   assert.equal(await rolleLoesen(false),'failed');assert.deepEqual(await stand(),{rang:0,n:0,tag:null,min:600,dm:0});await page.locator('[data-vro="nochmal"]').click();
   assert.equal(await rolleLoesen(),'passed');assert.match(await page.locator('.vro-info').innerText(),/Rang I erreicht! Chance 1\d %/);assert.deepEqual(await stand(),{rang:1,n:0,tag:await page.evaluate(()=>S.day),min:720,dm:0});
   await page.locator('[data-vro="weiter"]').click();await page.waitForFunction(()=>sent.length===1);assert.match(await page.evaluate(()=>sent[0].text),/Ausweichrolle jetzt auf Rang I;/);
   assert.equal(await page.evaluate(()=>{render();rolleLektion();return $('#modal').classList.contains('on')}),false,'one lesson a day');
   // like the lessons of the academy: the offer is gone for today and back tomorrow
   assert.deepEqual(await page.evaluate(()=>{const da=()=>/rolleLehre/.test(offersPanel()),heute=da();S.day++;const morgen=da();S.day--;return[heute,morgen]}),[false,true]);
   // the next days: two lessons for rank II (the rules decide, the hand is quick)
   for(const [n,rang] of[[1,1],[0,2]]){await page.evaluate(()=>{S.day++;S.min=600;render();save()});await page.evaluate(()=>rolleLektion());assert.equal(await rolleLoesen(),'passed');const s=await stand();assert.deepEqual([s.rang,s.n],[rang,n]);await page.locator('[data-vro="weiter"]').click()}
   // it survives saving and loading
   await page.evaluate(async()=>{save();await flush()});assert.equal(await page.evaluate(()=>{const s=JSON.parse(JSON.stringify(S));return s.hero.talents.ausweichrolle}),2);
   // decision 186: each of the four figures has its own painted movement; without the pictures the old way still plays
   const uebe=async()=>{await page.evaluate(()=>{closeModal();rolleUeben(1)});await page.locator('[data-vro="los"]:not([disabled])').waitFor();return page.locator('.vro').getAttribute('data-vro-figur')};
   await page.route('**/assets/bewegung/**',r=>r.abort());await page.evaluate(()=>{S.settings.body='m'});assert.equal(await uebe(),'gebogen');assert.equal(await rolleLoesen(),'passed');await page.unroute('**/assets/bewegung/**');
   for(const [g,look,soll] of[['m',1,'m'],['w',1,'w'],['w',2,'w2'],['w',3,'w3']]){await page.evaluate(([g,look])=>{S.settings.body=g;S.settings.look=look},[g,look]);assert.equal(await page.evaluate(()=>rolleFigur().modell),soll);const art=await uebe();assert.equal(art,'gemalt');assert.ok(geholt.has(soll+'_rolle.webp'),soll+' loads its own sheet')}await page.evaluate(()=>closeModal());
   assert.deepEqual(errors,[]);console.log(name+': Ausweichrolle im Kampf und beim Lehrer geprüft');
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
