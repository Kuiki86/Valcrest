'use strict';
const assert=require('node:assert/strict');
require('./helpers/rc39-browser.cjs')('H08',async(page,click)=>{
 // WebKit im CI zeichnet ohne GPU: nach großen Kampf-Renders liefert es anfangs nur etwa 2 Bilder pro Sekunde,
 // Playwrights Stabilitätsprüfung braucht dann länger als 5 s. Nur dort mehr Zeit; Prüfungen unverändert.
 page.setDefaultTimeout(process.env.RC39_IPAD==='1'?20000:5000);
 await page.waitForFunction(()=>!U.expAutoP);
 await page.evaluate(async()=>{save();await flush()});
 await page.waitForFunction(()=>!saving&&!dirty);
 const gates=await page.evaluate(()=>{
  S.unl={...S.unl,taktik:1};S.npcs.Gast={rel:0};S.npcs.Wache={rel:0};
  H().st.GES=40;
  startCombat([{name:'Gast'},{name:'Wache'}]);
  const c=C(),e=c.en[1],ok=()=>!!rc39PauseParty(c);
  const gates=[ok()];const it=give('H08');gates.push(ok());
  for(const [obj,k,val] of [[it,'placed',false],[e,'undead',true],[e.cond,'stunned',1],
   [e,'name','Unbekannt'],[e,'name','Gast'],[c,'duel',true],[c,'parleyR',c.round],
   [U,'play',true],[U,'sim',true],[U,'busy',true]]){
   const prev=obj[k];obj[k]=val;gates.push(ok());obj[k]=prev;
  }
  U.cmenu='tak';render();
  window.before=JSON.stringify(S);
  window.reply=(agreed)=>({text:JSON.stringify({replies:[
   {name:'Gast',agreed:true,note:'<b>Halt</b>'},{name:'Wache',agreed,note:'Gut.'}
  ],xp:999,combatEnd:true})});
  window.calls=0;
  getSample=async()=>async()=>{calls++;return reply(false)};
  return gates;
 });
 assert.deepEqual(gates,[false,true,...Array(10).fill(false)]);
 const ask=async()=>{
  await page.locator('[data-a="rc39Pause"]').first().click();
  await page.fill('#rc39Words','Halt!');
  await page.click('#rc39Ask');
 };
 await ask();
 assert.match(await page.innerText('#mbox'),/nicht zu/);
 assert.doesNotMatch(await page.innerText('#mbox'),/Halt/);
 await click('close');
 await page.evaluate(()=>{getSample=async()=>async()=>{calls++;return reply(true)}});
 await ask();
 assert.match(await page.innerText('#mbox'),/<b>Halt<\/b>/);
 await click('close');
 assert.equal(await page.evaluate(()=>before===JSON.stringify(S)&&calls===2),true);
 await page.evaluate(()=>{getSample=async()=>()=>new Promise(resolve=>{window.finish=()=>resolve(reply(true));calls++})});
 await ask();
 await page.evaluate(()=>document.querySelector('#rc39Ask').click());
 await click('close');
 await page.evaluate(()=>finish());
 assert.equal(await page.evaluate(()=>calls===3&&!$('#modal').classList.contains('on')&&before===JSON.stringify(S)),true);
 await page.evaluate(()=>{delete window.finish});
 await ask();
 await page.evaluate(()=>{C().round++;finish()});
 assert.doesNotMatch(await page.innerText('#mbox'),/Gut\./);
}).catch(e=>{console.error(e);process.exitCode=1});
