'use strict';
const assert=require('node:assert/strict');
require('./helpers/rc39-browser.cjs')('H09/H10',async(page,click,reload)=>{
 await page.evaluate(()=>{
  const raven=give('H09');give('H10');H().mana=6;
  S.npcs.Gast={rel:0};S.present=['Gast'];rc39Observe();
  modal(vcOwnedItemModal(raven));
 });
 await click('rc39Open');
 await page.fill('#rc11MessageText','Testbrief');
 await click('rc11MessageSend');
 const result=await page.evaluate(()=>{
  const mana=H().mana;S.present=[];advMin(6);
  const m=S.rc11Narrative.messages[0],wait=m.status;
  const hidden=rc11InboxDM();
  S.present=['Gast'];rc39Observe();rc39Observe();
  const arrived=buildPrompt({kind:'free',text:'Hallo'}).includes('Testbrief');
  S.present=[];
  return [mana,wait,hidden,m.status,S.npcs.Gast.rc11Inbox.length,arrived,rc11InboxDM()];
 });
 assert.deepEqual(result,[3,'waiting','','delivered',1,true,'']);
 await page.evaluate(()=>rc39Open('H10'));
 await page.fill('#rc11DeadlineLabel','Treffen');
 await click('rc11DeadlineManual');
 await reload();
 const state=await page.evaluate(()=>{
  const n=S.rc11Narrative;
  advMin(1440);rc11TimeTick();
  return [n.messages[0].status,n.deadlines[0].reminded,S.log.filter(x=>x.text==='Termin erreicht: Treffen').length];
 });
 assert.deepEqual(state,['delivered',true,1]);
}).catch(e=>{console.error(e);process.exitCode=1});
