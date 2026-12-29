'use strict';
// Kochendes Blut (decision 207) in the real game: +4 damage, 9 mana, one field slower, sometimes no special techniques, only by research.
const A=require('node:assert/strict'),pw=require('playwright');
(async()=>{for(const name of (process.env.VC_ENGINES||'chromium,webkit').split(',')){const b=await pw[name].launch({headless:true});try{
 const p=await (await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})).newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
 await p.evaluate(()=>{window.__noPlay=1;tutOpen=()=>{};dm=()=>{};newGame({name:'Ira',gender:'w',origin:'novize',mature:false,look:1,st:{STR:10,GES:12,KON:12,INT:16,WEI:12,CHA:10},skills:[]});closeModal();S.prolog={phase:'main'};
  window.kampf=(o={})=>{S.combat=null;H().level=5;H().hp=maxHp();U.mc=null;startCombat([{name:'Probe',tier:o.tier||'normal',element:'phys',level:5}]);const c=S.combat,e=c.en[0];e.hp=e.max=9999;e.ac=1;c.g.h=[2,4];e.x=2;e.y=2;H().mana=500;return[c,e]};
  window.wirke=(core,z)=>{const [c,e]=kampf(),r=Math.random;Math.random=()=>z;try{cast({id:'t',name:'x',core,form:'geschoss',runes:[],traits:[],amp:0},0)}finally{Math.random=r}return[c,e]}});
 // cost, dice, the flat four, slower by one field, no field bonus left out of the shown average
 A.deepEqual(await p.evaluate(()=>{const st=spellStats({core:'kochendes_blut',form:'geschoss',runes:[],traits:[],amp:0}),alt=CORES.kochendes_blut.flat,m0=(CORES.kochendes_blut.flat=0,spellStats({core:'kochendes_blut',form:'geschoss',runes:[],traits:[],amp:0}).avg);CORES.kochendes_blut.flat=alt;const h=z=>{const[,e]=wirke('kochendes_blut',z);return 9999-e.hp},voll=h(.5);CORES.kochendes_blut.flat=0;const ohne=h(.5);CORES.kochendes_blut.flat=alt;return[st.mana>=9,st.s,st.avg-m0,voll>ohne]}),[true,8,4,true]);
 A.deepEqual(await p.evaluate(()=>{const[c,e]=wirke('kochendes_blut',.5);return[!!e.cond.slowed,npcSchritt({...e,cond:{}})-npcSchritt(e),e.technikSperre??null,c.fusF.length>0]}),[true,1,null,true]);
 // ten in a hundred: the lock holds until the end of the next turn and spares spells
 A.deepEqual(await p.evaluate(()=>{const[c,e]=kampf();let n=0;const r=Math.random;for(let i=0;i<2000;i++){delete e.technikSperre;e.hp=9999;H().hp=maxHp();c.fusF=[];cast({id:'t',name:'x',core:'kochendes_blut',form:'geschoss',runes:[],traits:[],amp:0},0);if(e.technikSperre===c.round+1)n++}Math.random=r;return n>110&&n<290||n}),true);
 A.deepEqual(await p.evaluate(()=>{const [c,e]=kampf({tier:'boss'}),lad=s=>{e.tc=2;e.charging=0;if(s)e.technikSperre=c.round+1;else delete e.technikSperre;H().hp=maxHp();c.rb={};enemyTurn();return e.charging};return[lad(0),lad(1)]}),[1,0]);
 // only with both elements, only by research, never among the plain cores
 A.deepEqual(await p.evaluate(()=>{S.combat=null;H().level=4;H().cores=['blutpakt','funke'];H().coreXp={blutpakt:9999,funke:9999};ACAD();const q=spellcraftNexusClassicQuote('kochendes_blut');H().cores=['funke'];return[q.eligible,q.elements,q.forbidden,canFuse('kochendes_blut'),plainCore('kochendes_blut')]}),[true,['blut','feuer'],true,false,false]);
 A.deepEqual(err,[]);console.log('PASS Kochendes Blut '+name)}finally{await b.close()}}})().catch(e=>{console.error(e);process.exit(1)});
