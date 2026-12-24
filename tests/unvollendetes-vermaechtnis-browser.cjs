'use strict';
// IX-D10 in the real game: choosing a path, requirements, practice, cumulative ranks, every promised effect, card and save/load.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/vermaechtnis/',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['chromium',{viewport:{width:320,height:640},hasTouch:true,isMobile:true},'schmal'],['webkit',{...devices['iPad Pro 11']},'ipad']].filter(p=>engines.includes(p[0]));
const ausstattung={krieger:['langschwert','lederwams','holzschild'],magier:['f_flammen','fokus','runenstein'],ingenieur:['IX-A01','saeulenkristall','wetzstein'],alchemist:['heiltrank','giftphiole','bp_s20'],wanderer:['kletterhaken','feldration','IX-C10'],schatten:['dolch','giftphiole','bp_s13']};
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const quiet=require('./helpers/quiet-update.cjs')(p),boot=async()=>{await quiet();await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);await p.evaluate(()=>{tutOpen=()=>{};recapOpen=()=>{};
    // Places the artifact and lays the given items directly beside it, using the game's own geometry.
    window.lege=(defs,mastery)=>{for(let vy=0;vy<S.inv.rows-1;vy++)for(let vx=0;vx<COLS-1;vx++){S.inv.items=[];const v=makeItem('IX-D10');Object.assign(v,{x:vx,y:vy,placed:true});if(mastery)v.mastery=mastery;S.inv.items.push(v);U.mc=null;
     if(defs.every(d=>{const it=zufall(.5,()=>makeItem(d));it.uid='nb'+S.inv.items.length;S.inv.items.push(it);for(let r=0;r<4;r++)for(let y=0;y<S.inv.rows;y++)for(let x=0;x<COLS;x++){it.rot=r;if(!fits(it,x,y))continue;Object.assign(it,{x,y,placed:true});if(rc11AdjTo(v).includes(it))return true;it.placed=false}return false}))return v}throw new Error('no room beside the artifact: '+defs)};
    window.kampf=()=>{S.combat=null;S.min=600;startCombat([{name:'Übungsgegner',tier:'normal'}]);const c=S.combat,e=c.en[0];e.hp=e.max=9999;e.ac=1;e.cond={};e.el='phys';c.target=e.id;const[hx,hy]=c.g.h;e.x=hx+1<gW()?hx+1:hx-1;e.y=hy;U.mc=null;return e};
    window.zufall=(v,f)=>{const R=Math.random;Math.random=()=>v;try{return f()}finally{Math.random=R}};window.stufe=(w,n)=>({active:w,progress:{[w]:n},lastEventSeq:0})})};
   await boot();
   await p.evaluate(async()=>{const echt=dm;dm=()=>{};newGame({name:'Tara',gender:'w',origin:'knappe',st:{STR:14,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.prolog={phase:'main'};H().level=2;H().hp=maxHp();render();save();await flush()});

   // The card: nothing chosen yet, readable text, no design notes, the secret stays secret.
   const karte=p.locator('.verm').last(),oeffne=()=>p.evaluate(()=>{const it=vermItem()||S.inv.items.find(i=>i.def==='IX-D10');U.sel=it.uid;render();panOpen(vcOwnedItemModal(it),'tutD')});
   await p.evaluate(d=>{lege(d)},ausstattung.krieger);await oeffne();let t=await karte.innerText();
   A.match(t,/Wähle einen Weg/);A.doesNotMatch(await p.locator('.vc-owned-item').innerText(),/Zusatzregister|vorgeschlagen|pro Instanz/);A.doesNotMatch(t,/sechs Wege sind gemeistert|zweiten Weg/i);A.equal(await karte.locator('[data-a="vermWeg"]').count(),6);
   await p.evaluate(()=>{const b=document.querySelector('#mbox .tut-body'),v=b.querySelector('.verm');b.scrollTop+=v.getBoundingClientRect().top-b.getBoundingClientRect().top-8;document.querySelector('#toast').replaceChildren()});await p.screenshot({path:out+label+'-wahl.png'});
   for(const h of await karte.locator('button').evaluateAll(l=>l.map(e=>e.getBoundingClientRect().height)))A.ok(h>=44,'button '+h);
   await karte.locator('[data-v="krieger"]').click();await p.waitForFunction(()=>vermItem().mastery?.active==='krieger');t=await karte.innerText();
   A.match(t,/Weg des Kriegers/);A.match(t,/0 von 20 Übungen bis Novize/);A.equal(await karte.locator('.verm-bars .bar').count(),3);A.equal(await karte.locator('ul').first().locator('li.ok').count(),3);A.doesNotMatch(t,/ruht/);
   A.ok(await p.evaluate(()=>document.querySelector('.vc-owned-item').scrollWidth<=document.querySelector('.vc-owned-item').clientWidth+1),'the card fits');

   // Real attacks count once per round and at most six times per fight; no path change in combat.
   const n=w=>p.evaluate(w=>vermItem().mastery?.progress?.[w]||0,w);
   const r=await p.evaluate(()=>{const e=kampf(),w=S.inv.items.find(i=>i.def==='langschwert'),n=()=>vermItem().mastery.progress.krieger,o=[];zufall(.5,()=>{attack(w);o.push(n());attack(w);o.push(n());for(let i=0;i<9;i++){C().round++;attack(w)}o.push(n())});vermWaehlen(vermItem().uid,'magier');o.push(vermItem().mastery.active);S.combat=null;return o});
   A.deepEqual(r,[1,1,6,'krieger']);

   // A missing requirement puts the path to rest: no practice, no bonus, and the card says what is missing.
   A.deepEqual(await p.evaluate(()=>{vermItem().mastery=stufe('krieger',20);U.mc=null;const voll=M().ac;S.inv.items.find(i=>i.def==='lederwams').dur=0;const ohneR=M;U.mc=null;const ruht=!M().verm;kampf();vermUse('krieger');S.combat=null;return [ruht,vermItem().mastery.progress.krieger]}),[true,20]);
   await oeffne();t=await karte.innerText();A.match(t,/Der Weg ruht/);A.match(t,/Rüstung: fehlt/);

   // Every path: requirements, ranks at 20/60/150, cumulative bonuses.
   for(const [w,defs] of Object.entries(ausstattung)){
    const z=await p.evaluate(([w,defs])=>{S.combat=null;const o=[];for(const u of [0,20,60,150]){lege(defs,stufe(w,u));U.mc=null;o.push([Object.keys(M().verm.n).length,M().verm.cap.size,vermReq(vermItem(),w).every(Boolean)])}return o},[w,defs]);
    A.deepEqual(z[0],[0,0,true],w);A.ok(z[1][0]>0&&z[2][0]>=z[1][0]&&z[3][1]>0&&z[2][1]===0,w+' '+JSON.stringify(z));
    // The step from 19 to 20 raises the rank.
    A.deepEqual(await p.evaluate(([w,defs])=>{lege(defs,stufe(w,19));kampf();vermUse(w);S.combat=null;return [vermItem().mastery.progress[w],vermPr(vermItem()).paths.find(q=>q.id===w).rank]},[w,defs]),[20,1],w);
   }

   // Promised numbers arrive where the game calculates.
   const wert=(w,u,f)=>p.evaluate(([w,defs,u,f])=>{S.combat=null;lege(defs,null);U.mc=null;const g=(0,eval)(f),a=g();lege(defs,stufe(w,u));U.mc=null;const b=g();return b-a},[w,ausstattung[w],u,f.toString()]);
   A.equal(await wert('krieger',20,()=>M().ac),1);A.equal(await wert('krieger',60,()=>M().elRes.phys||0),10);
   A.equal(await wert('magier',20,()=>maxMana()),3);A.equal(await wert('magier',60,()=>maxMana()),5);A.equal(await wert('magier',60,()=>M().combo?.shatter||0),10);
   A.equal(await wert('ingenieur',20,()=>M().hexPct||0),15);A.equal(await wert('ingenieur',60,()=>vermCraft('Hextech-Feinmechaniker')),2);
   A.equal(await wert('alchemist',20,()=>M().potionPct),20);A.equal(await wert('alchemist',60,()=>vermCraft('Alchemist')),2);A.equal(await wert('alchemist',60,()=>M().dot?.poisoned||0),10);
   A.equal(await wert('wanderer',20,()=>M().checks.Wahrnehmung||0),2);A.equal(await wert('wanderer',60,()=>vermFall(-10,'fall')),2);A.equal(await wert('wanderer',60,()=>vermFall(-10,'other')),0);A.equal(await wert('wanderer',150,()=>M().checks['Überleben']||0),2);
   A.equal(await wert('schatten',20,()=>M().checks.Heimlichkeit||0),2);A.equal(await wert('schatten',20,()=>M().elPct.schatten||0),10);A.equal(await wert('schatten',60,()=>M().checks['Täuschung']||0),2);

   // Weapon damage, counter, last stand.
   const krieger=await p.evaluate(d=>{const hieb=(u,hp)=>{lege(d,u==null?null:stufe('krieger',u));const e=kampf();H().hp=hp||maxHp();const v=e.hp;zufall(.6,()=>attack(S.inv.items.find(i=>i.def==='langschwert')));return v-e.hp};const a=hieb(),b=hieb(20),m=hieb(150),k=hieb(150,2);
    lege(d,stufe('krieger',150));const e=kampf();H().hp=maxHp();const v=e.hp;zufall(.05,()=>e2('struck',{e,el:'phys',direct:1,melee:true,phys:true,n:3}));const konter=v-e.hp;zufall(.5,()=>e2('struck',{e,el:'phys',direct:1,melee:true,phys:true,n:3}));const keiner=v-e.hp-konter;S.combat=null;H().hp=maxHp();return {a,b,m,k,konter,keiner}},ausstattung.krieger);
   A.ok(krieger.b>krieger.a&&krieger.m===krieger.b&&krieger.k>krieger.m,JSON.stringify(krieger));A.ok(krieger.konter>0);A.equal(krieger.keiner,0);

   // Real spells: practice, stronger effect, three elements, mana back.
   const magier=await p.evaluate(d=>{const sp=(core)=>({id:core,name:core,core,form:'strahl',runes:[],traits:[]}),kern=el=>Object.keys(CORES).find(k=>CORES[k].el===el&&CORES[k].k==='dmg'&&!CORES[k].cond),wirf=(u,el)=>{lege(d,u==null?null:stufe('magier',u));const e=kampf();H().mana=1;const v=e.hp;zufall(.6,()=>cast(sp(kern(el)),0));return v-e.hp};
    const a=wirf(null,'arkan'),b=wirf(20,'arkan'),n=vermItem().mastery.progress.magier;lege(d,stufe('magier',150));const e=kampf(),els=Object.keys(EL).filter(k=>k!=='phys'&&kern(k)).slice(0,3);H().mana=1;zufall(.6,()=>{for(const x of els){C().round++;cast(sp(kern(x)),0)}});const bereit=C().log.join(' ').includes('Drei Elemente');zufall(.6,()=>{C().round++;cast(sp(kern(els[0])),0)});const traf=C().e2.verm.drei;const m0=H().mana=0;zufall(.05,()=>e2('spell',{el:'feuer',manual:true}));const mana=H().mana-m0;S.combat=null;return {a,b,n,bereit,traf,mana}},ausstattung.magier);
   A.ok(magier.b>magier.a,JSON.stringify(magier));A.equal(magier.n,21);A.equal(magier.bereit,true);A.equal(magier.traf,2);A.equal(magier.mana,1);

   // Hextech: a module trains, one in ten runs free, three different ones give a shield once.
   const ing=await p.evaluate(d=>{lege(d,stufe('ingenieur',150));vermItem().mastery.progress.ingenieur=149;kampf();H().mana=3;zufall(.5,()=>rc11CommitHexCost({pay:1,key:'a'}));const n=vermItem().mastery.progress.ingenieur;U.mc=null;zufall(.05,()=>rc11CommitHexCost({pay:1,key:'a'}));const frei=H().mana;const s0=C().shield||0;zufall(.5,()=>{rc11CommitHexCost({pay:0,key:'b'});rc11CommitHexCost({pay:0,key:'c'})});const s1=C().shield||0;zufall(.5,()=>rc11CommitHexCost({pay:0,key:'d'}));const s2=C().shield||0;S.combat=null;return [n,frei,s1>s0,s2===s1]},ausstattung.ingenieur);
   A.deepEqual(ing,[150,2,true,true]);

   // Potions: a wasted one is no practice, a helpful one is; masters lose one ailment per fight.
   const alch=await p.evaluate(d=>{const trink=hp=>{lege(d,stufe('alchemist',0));S.combat=null;delete S.vermT;H().hp=hp;H().mana=maxMana();useItem(S.inv.items.find(i=>i.def==='heiltrank'));return vermItem().mastery.progress.alchemist};const voll=trink(maxHp()),leer=trink(1);lege(d,stufe('alchemist',150));kampf();H().hp=1;spellcraftHeroStatusWrite('poisoned','set',3);useItem(S.inv.items.find(i=>i.def==='heiltrank'));const weg=!H().hc.poisoned;S.combat=null;
    lege(d,stufe('alchemist',150));U.mc=null;H().mats.kraeuter=0;const g=zufall(.05,()=>vermSpar('Alchemist',{kraeuter:2}));return [voll,leer,weg,g,H().mats.kraeuter,zufall(.05,()=>vermSpar('Schmied',{kraeuter:2}))]},ausstattung.alchemist);
   A.deepEqual(alch,[0,1,true,'kraeuter',1,null]);

   // Checks outside combat: one practice per half hour, failures never (the die is fixed: a natural 1 always fails); the DM hears of the wanderer's sense only from the master.
   const wand=await p.evaluate(d=>{lege(d,stufe('wanderer',0));S.combat=null;delete S.vermT;S.min=600;const n=()=>vermItem().mastery.progress.wanderer,o=[],probe=(...a)=>zufall(.5,()=>check(...a));probe('Wahrnehmung','WEI',99);o.push(n());probe('Wahrnehmung','WEI',-99);probe('Wahrnehmung','WEI',-99);o.push(n());S.min+=30;probe('Natur','INT',-99);o.push(n());o.push(heroSheet().includes('Vermächtnis'));lege(d,stufe('wanderer',150));U.mc=null;o.push(heroSheet().includes('anderen Zugang'));const g={holz:1};o.push(zufall(.05,()=>vermFund(g)),g.holz);return o},ausstattung.wanderer);
   A.deepEqual(wand.slice(0,3),[0,1,2],JSON.stringify(wand));A.deepEqual(wand.slice(3),[false,true,true,2]);

   // Shadow: sneaking in leaves an image that takes one melee hit, then it is gone.
   const sch=await p.evaluate(d=>{lege(d,stufe('schatten',149));S.combat=null;S.min=600;vermProbe('Heimlichkeit');const rang=vermItem().mastery.progress.schatten;U.mc=null;S.vermStill={d:S.day,m:600};const e=kampf();zufall(.6,()=>attack(S.inv.items.find(i=>i.def==='dolch')));const da=C().vermBild;const f=zufall(.05,()=>vermBild(e)),nochmal=vermBild(e);S.combat=null;
    const hieb=g=>{const e=kampf();if(g)e.cond.poisoned=9;const v=e.hp;zufall(.6,()=>attack(S.inv.items.find(i=>i.def==='dolch')));S.combat=null;return v-e.hp};lege(d,stufe('schatten',60));const a=hieb(1);lege(d,stufe('schatten',150));return [rang,da,f,nochmal,hieb(1)>=a]},ausstattung.schatten);
   A.deepEqual(sch,[150,1,true,false,true]);

   // All six mastered: +2 on every attribute, two paths at once. Save and load keep everything.
   await p.evaluate(d=>{S.combat=null;const alle=Object.fromEntries(Object.keys(VERM).map(k=>[k,150]));lege(['langschwert','f_flammen'],{active:'krieger',progress:{...alle,krieger:149},lastEventSeq:0});window.vor=rc11EffectiveStat(H(),'INT');vermItem().mastery.progress.krieger=150;U.mc=null},0);
   A.equal(await p.evaluate(()=>rc11EffectiveStat(H(),'INT')-vor),2);await oeffne();await karte.locator('summary').click();await p.evaluate(()=>{const b=document.querySelector('#mbox .tut-body'),v=b.querySelector('.verm');b.scrollTop+=v.getBoundingClientRect().top-b.getBoundingClientRect().top-8;document.querySelector('#toast').replaceChildren()});await p.screenshot({path:out+label+'-vollendet.png'});await karte.locator('[data-a="vermZweit"][data-v="magier"]').click();
   A.equal(await p.evaluate(()=>vermItem().mastery.secondary),'magier');A.match(await karte.innerText(),/Zweiter Weg des Magiers/);
   await p.evaluate(async d=>{lege(d,{active:'krieger',progress:{krieger:27,magier:8},lastEventSeq:0});render();save();await flush()},ausstattung.krieger);await oeffne();await p.evaluate(()=>{const b=document.querySelector('#mbox .tut-body'),v=b.querySelector('.verm');b.scrollTop+=v.getBoundingClientRect().top-b.getBoundingClientRect().top-8;document.querySelector('#toast').replaceChildren()});await p.screenshot({path:out+label+'-weg.png'});
   await boot();await p.locator('[data-a="continue"]').first().click();await p.waitForFunction(()=>U.screen==='game');A.equal(await n('krieger'),27);A.equal(await n('magier'),8);await oeffne();A.match(await karte.innerText(),/27 von 60 Übungen bis Adept/);
   A.deepEqual(errors,[]);console.log('PASS Unvollendetes Vermächtnis',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
