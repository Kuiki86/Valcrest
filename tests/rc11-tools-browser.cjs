'use strict';
const assert=require('node:assert/strict');
require('./helpers/rc39-browser.cjs')('Werkzeuge',async(page,click,reload)=>{
 await page.evaluate(()=>{
  S.inv.items=[];
  const it=give('H01');S.talk={n:'Gast'};S.npcs.Gast={rel:0};
  window.answer='Nein';
  getSample=async()=>async prompt=>{
   const o=JSON.parse(prompt.split('\nSchema ')[1].split('\nDaten ')[0]).rc11_observation;
   if(answer==='stale')S.talk=null;
   return {text:JSON.stringify({rc11_observation:{...o,note:answer==='stale'?'ZUGESTIMMT':answer},gold:99999,quests:['X']})};
  };
  modal(vcOwnedItemModal(it));
 });
 await click('rc39Open');
 await page.fill('#rc11ContractTerms','Testvertrag');
 await click('rc11ContractOffer');
 await page.waitForFunction(()=>!U.busy);
 assert.deepEqual(await page.evaluate(async()=>{
  const counts=()=>S.rc11Narrative?.contracts?.length||0;
  const before=counts();answer='stale';
  const stale=await rc11ContractOffer('H01','Testvertrag',1);
  S.talk={n:'Gast'};answer='ZUGESTIMMT';
  const accepted=await rc11ContractOffer('H01','Testvertrag',1);
  const retry=await rc11ContractOffer('H01','Testvertrag',1);
  const n=S.rc11Narrative;
  give('C30');n.decisions=[{id:'d',choice:'A',alternatives:['B'],scene:'Test'}];
  answer='Vielleicht B';const snapshot=JSON.stringify(S);
  const alternative=await rc11AlternativeView('C30','d');
  return [before,stale,accepted,retry,counts(),alternative,snapshot===JSON.stringify(S)];
 }),[0,false,true,false,1,true,true]);
 assert.deepEqual(await page.evaluate(async()=>{
  give('C11');H().mana=8;
  answer='IX-A01';const bad=await rc11NarrativeUse('C11','Mantel');
  answer='Blau';const good=await rc11NarrativeUse('C11','Mantel');
  const active=rc39ReminderDM({kind:'free'}).includes('Blau');
  advMin(60);
  return [bad,good,H().mana,active,rc39ReminderDM({kind:'free'}).includes('Blau')];
 }),[false,true,5,true,false]);
}).catch(e=>{console.error(e);process.exitCode=1});
