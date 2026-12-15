'use strict';
const assert=require('node:assert/strict');
require('./helpers/rc39-browser.cjs')('H01/C12/H10',async(page,click)=>{
 assert.deepEqual(await page.evaluate(async()=>{
  S.inv.items=[];
  const seal=give('H01'),book=give('C12');
  give('H10').y=3;
  const x=Math.max(...shapeOf(seal).cells.map(c=>c[0]))+1;
  book.x=x;
  S.npcs.Gast={rel:0};S.talk={n:'Gast'};
  getSample=async()=>async()=>({text:JSON.stringify({rc11_observation:{
   id:'H01',verb:'contract',target:'Gast',status:'observed',note:'ZUGESTIMMT'}})});
  const n=rc11TravelMemory();
  await rc11ContractOffer('H01','Ohne Aufnahme',1);
  const untouched=!n.recorders;
  if(typeof rc11DiaryChange==='function')rc11DiaryChange('C12');
  else n.recorders={C12:{active:true,entries:[]}};
  book.x=x+1;
  await rc11ContractOffer('H01','Mit Abstand',1);
  book.x=x;
  await rc11ContractOffer('H01','Aufgenommen',2);
  const entries=n.recorders.C12.entries;
  n.recorders.C12.active='false';
  await rc11ContractOffer('H01','Ungültiger Schalter',1);
  window.confirm=()=>true;
  rc39Breach('H01',n.contracts[0].key);
  const stale=rc11DeadlineAdd('H10',0);
  S.day++;rc11TimeTick();
  rc11DeadlineOpen('H10');
  return [untouched,entries.map(e=>e.hero),stale,n.contracts.length,!!n.contracts[0].reminded];
 }),[true,['Aufgenommen'],false,4,false]);
 await click('rc11DeadlineAdd');
 assert.deepEqual(await page.evaluate(()=>{
  const n=S.rc11Narrative,d=n.deadlines[0];
  return [d.label,d.due===n.contracts[2].due];
 }),['Gast: Aufgenommen',true]);
}).catch(e=>{console.error(e);process.exitCode=1});
