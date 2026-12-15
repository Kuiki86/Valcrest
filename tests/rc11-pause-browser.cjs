'use strict';
const assert=require('node:assert/strict');
require('./helpers/rc39-browser.cjs')('H08',async(page,click)=>{
 page.setDefaultTimeout(5000);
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
  for(let k=0;k<4;k++){console.log('DEBUG',JSON.stringify(await page.evaluate(()=>{const b=document.querySelector('[data-a="rc39Pause"]');const out={play:!!U.play,busy:!!U.busy,n:document.querySelectorAll('[data-a="rc39Pause"]').length};if(!b)return out;const r=b.getBoundingClientRect();out.rect=[r.x,r.y,r.width,r.height].map(Math.round);out.vw=[innerWidth,innerHeight];const chain=[];let e=b;while(e&&e!==document.body){const cs=getComputedStyle(e);chain.push([e.tagName+'.'+String(e.className).slice(0,30),cs.display,cs.visibility,cs.opacity,cs.animationName,cs.transform.slice(0,30),cs.overflow].join('|'));e=e.parentElement}out.chain=chain;const p=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);out.top=p&&(p.tagName+'.'+String(p.className).slice(0,40));out.dis=b.disabled;out.aria=b.getAttribute('aria-disabled');out.html=b.outerHTML.slice(0,300);return out})));console.log('RAF',await page.evaluate(()=>new Promise(res=>{let n=0;const t0=performance.now();const f=()=>{n++;if(performance.now()-t0<500)requestAnimationFrame(f);else res(n)};requestAnimationFrame(f)})));await page.waitForTimeout(400)}
  try{await page.locator('[data-a="rc39Pause"]').first().click({trial:true,timeout:3000});console.log('TRIAL ok')}catch(e){console.log('TRIAL fail',String(e).split('\n').slice(0,12).join(' / '))}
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
