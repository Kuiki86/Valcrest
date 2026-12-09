"use strict";
// Zauber im Kampf: zwei runde Symbolknöpfe (sofort / aufladen) direkt in der Liste statt Auswahlfenster.
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const host=require('./helpers/game-source.cjs').html();
const end=require('./helpers/game-source.cjs').END;
assert.ok(host.includes(end),"game scope terminator changed");
const hook=`window.__spellTest={
start(hourglass){dm=()=>{};tutOpen=()=>{};window.__noPlay=true;U.play=null;
 newGame({name:'ZauberTest',gender:'w',origin:'gosse',st:{STR:10,GES:12,KON:12,INT:15,WEI:12,CHA:10},skills:[],mature:false,look:1});
 const core=Object.keys(CORES).find(k=>CORES[k].k==='dmg'&&!S.spells.some(s=>s.core===k));if(core)teachSpell(core);
 const h=H();h.mana=maxMana();S.loc='gildenring';U.view='story';startCombat([{name:'Wache',level:1,tier:'normal'}]);
 if(hourglass)S.combat.hourglass=true;try{closeModal()}catch(_){}document.querySelectorAll('.tut-pop,.nfi').forEach(e=>e.remove());U.cmenu='zau';render();
 return {spells:S.spells.length,mana:h.mana,hp:h.hp,cast:(S.combat.log||[]).length};
},
state(){const c=S.combat;return {mana:H().mana,hp:H().hp,cast:c?(c.log||[]).length:0,charging:c?!!c.charging:null,modal:document.getElementById('modal').classList.contains('on'),log:(c&&c.log||[]).slice(-3).join(' | ')}}
};`;
const html=host.replace(end,"\n"+hook+end);
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block",deviceScaleFactor:2});
  await context.route(u=>u.hostname!=="127.0.0.1",r=>r.abort());
  await context.route(u=>u.pathname==="/index.html"&&!u.search.includes("vc_update"),r=>r.fulfill({status:200,contentType:"text/html; charset=utf-8",body:html}));
  const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.goto("http://127.0.0.1:8765/index.html",{waitUntil:"domcontentloaded"});
  await page.waitForFunction(()=>typeof window.__spellTest?.start==="function");
  const r=await page.evaluate(()=>window.__spellTest.start(false));
  assert.ok(r.spells>=1,"hero knows a spell");
  const row=page.locator('.bt-spell').first();
  await row.waitFor();
  const now=row.locator('[data-a="castNow"]'),charge=row.locator('[data-a="castCharge"]');
  assert.equal(await page.locator('[data-a="castPick"]').count(),0,"no more pick modal button");
  for(const b of [now,charge]){
   const box=await b.boundingBox();
   assert.ok(box&&box.width>=40&&Math.abs(box.width-box.height)<1,"round touch target ≥40px");
   assert.match(await b.getAttribute('aria-label'),/sofort wirken|aufladen beginnen/);
  }
  if(process.env.SHOT)await page.screenshot({path:process.env.SHOT});
  // Manche Zauber kosten LP statt Mana: es genügt, dass gewirkt wurde (Kosten oder Kampfprotokoll).
  // Läuft gerade noch die Gegnerphase (Initiative), nimmt der Held den Befehl erst danach an: bis zu 5 Versuche.
  const acted=r0=>{const s=window.__spellTest.state();return s.mana<r0.mana||s.hp<r0.hp||s.cast>r0.cast};
  let ok=false;for(let i=0;i<5&&!ok;i++){const r0=await page.evaluate(()=>window.__spellTest.state());await page.locator('.bt-spell [data-a="castNow"]').first().click({timeout:5000}).catch(()=>{});ok=await page.waitForFunction(acted,r0,{timeout:3000}).then(()=>true,()=>false)}
  assert.ok(ok,'Sofort-Knopf wirkt den Zauber');
  assert.equal((await page.evaluate(()=>window.__spellTest.state())).modal,false,"no modal opened");
  await page.evaluate(()=>window.__spellTest.start(false));
  // Aufladen beginnt: Kosten werden bezahlt und der Zustand gesetzt. Ein Treffer im Gegnerzug kann das Laden per Konzentrationswurf sofort beenden – dann zählen die bezahlten Kosten.
  let ch=false;for(let i=0;i<5&&!ch;i++){const r0=await page.evaluate(()=>window.__spellTest.state());await page.locator('.bt-spell [data-a="castCharge"]').first().click({timeout:5000}).catch(()=>{});ch=await page.waitForFunction(r0=>{const s=window.__spellTest.state();return s.charging===true||s.mana<r0.mana||s.hp<r0.hp},r0,{timeout:3000}).then(()=>true,()=>false)}
  assert.ok(ch,'Aufladen beginnt');
  await page.evaluate(()=>window.__spellTest.start(true));
  assert.match(await page.locator('.bt-spell [data-a="castNow"]').first().getAttribute('aria-label'),/Stundenglas/);
  assert.deepEqual(errors,[]);
  console.log("PASS chromium 390x844 Zauberknöpfe: sofort, aufladen, Stundenglas, kein Auswahlfenster");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
