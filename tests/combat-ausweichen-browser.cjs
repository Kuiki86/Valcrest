'use strict';
// Decision 162: dodging also answers the announced boss power attack. A failed attack roll is a miss, not a dodge.
const assert=require('node:assert/strict');
const pw=require('playwright');
const url=(process.env.VC_URL||'http://127.0.0.1:8765/')+'index.html';
const engines=(process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean);
(async()=>{
 for(const name of engines){
  const browser=await pw[name].launch({headless:true});
  try{
   const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   await page.goto(url);await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
   await page.evaluate(()=>{
    tutOpen=()=>{};dm=()=>{};window.__noPlay=1;
    newGame({name:'R',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();S.loc='tempel';
    // One enemy turn next to the hero. seq: the first random numbers (attack roll, dodge roll, ...), then always .5
    const M0=M,e20=e2;
    // A foe with the better initiative strikes at once and can fell a hero of level 1 before the fight begins; it waits here.
    const ruhig=f=>{const e=enemyTurn;enemyTurn=()=>{};try{return f()}finally{enemyTurn=e}};
    window.zug=({kraft=true,atk=99,dodge=0,retal=0,seq=[]})=>{S.combat=null;S.log=[];S.comp=null;U.play=null;U.busy=false;H().hp=maxHp();
     ruhig(()=>startCombat([{name:'Wächter',tier:'boss',level:3}]));const c=C(),e=c.en[0];for(const k of['z','links','hp','hm','hl'])delete c.g[k];c.g.combat2.objects=[];c.g.combat2.zones=[];c.g.combat2.terrain={};c.g.t={};c.g.h=[2,3];[e.x,e.y]=[2,2];
     e.ranged=false;e.atk=atk;e.boss=null;e.mon=null;e.sig=null;e.phase=1;e.tc=0;e.charging=kraft?1:0;c.shield=0;c.decoy=0;
     const ev=[];M=()=>({...M0(),dodge,retal});e2=(k,x)=>{if(['dodge','acMiss'].includes(k))ev.push(k);return e20(k,x)};
     const r=Math.random,hp=H().hp;Math.random=()=>seq.length?seq.shift():.5;c.combat2ActionHighlights=[];
     try{enemyTurn()}finally{Math.random=r;M=M0;e2=e20}
     const l=(c.log||[]).map(x=>typeof x==='string'?x:x.t||x.text||'').join('\n');
     return{verlust:hp-H().hp,ev,retB:c.retB||0,charging:!!e.charging,text:l,hi:(c.combat2ActionHighlights||[]).filter(x=>x.name==='Wächter').map(x=>[x.result,x.mode,x.ability||''])}};});
   const zug=o=>page.evaluate(o=>zug(o),o);

   // hit without a dodge chance: full power attack
   let r=await zug({});assert.ok(r.verlust>0,JSON.stringify(r));assert.deepEqual(r.ev,[]);assert.deepEqual(r.hi[0],['hit','power','Kraftangriff']);assert.match(r.text,/entfesselt den Kraftangriff: \d+/);
   // it would have hit, but the hero dodges: no damage, the dodge effects fire, the charge is spent
   r=await zug({dodge:100,retal:2});assert.equal(r.verlust,0);assert.deepEqual(r.ev,['dodge']);assert.equal(r.retB,2);assert.equal(r.charging,false);
   assert.deepEqual(r.hi[0],['dodge','power','Kraftangriff']);assert.match(r.text,/Kraftangriff – du weichst im letzten Moment aus!/);
   // even a natural 20 can be dodged
   r=await zug({dodge:100,seq:[.99]});assert.equal(r.verlust,0);assert.deepEqual(r.ev,['dodge']);
   // a failed attack roll is a miss and says so; dodging is not asked
   r=await zug({dodge:100,atk:-99,retal:2});assert.equal(r.verlust,0);assert.deepEqual(r.ev,[]);assert.equal(r.retB,0);
   assert.deepEqual(r.hi[0],['miss','power','Kraftangriff']);assert.match(r.text,/Kraftangriff \(-?\d+ gegen RK \d+\) – verfehlt!/);assert.doesNotMatch(r.text,/weichst/);
   // the chance decides: roll 50 against 35 and against 51
   r=await zug({dodge:35});assert.ok(r.verlust>0);r=await zug({dodge:51});assert.equal(r.verlust,0);
   // the ordinary attack keeps its behaviour and its words
   r=await zug({kraft:false,dodge:100,retal:2});assert.equal(r.verlust,0);assert.deepEqual(r.ev,['dodge']);assert.equal(r.retB,2);assert.match(r.text,/Du weichst Wächter geschickt aus\./);
   r=await zug({kraft:false});assert.ok(r.verlust>0);r=await zug({kraft:false,dodge:100,atk:-99});assert.deepEqual(r.ev,['acMiss']);
   // still capped at 35 percent for every source together
   assert.equal(await page.evaluate(()=>{H().echoes=['schattengang','duellkunst','windross'];const m=M().dodge;H().echoes=[];return m<=35&&m>=5}),true);
   assert.deepEqual(errors,[]);console.log(name+': Ausweichen gegen Kraftangriffe geprüft');
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
