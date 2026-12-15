'use strict';
const assert=require('node:assert/strict');
require('./helpers/rc39-browser.cjs')('H05/C26',async(page,click,reload)=>{
 const start=await page.evaluate(()=>{
  S.inv.items=[];
  const box=give('H05'),compass=give('C26');
  box.x=0;box.y=0;compass.x=Math.max(...shapeOf(box).cells.map(x=>x[0]))+1;compass.y=0;
  S.npcs.Gast={rel:0};S.talk={n:'Gast'};
  const id=Object.keys(IT).find(k=>IT[k].sh?.length===1&&IT[k].k==='material')||'heiltrank';
  for(let i=0;i<5;i++){const it=makeItem(id);it.uid='test'+i;it.x=i;it.y=3;it.placed=true;S.inv.items.push(it)}
  modal(vcOwnedItemModal(box));
  return chkBonus('Einblick','WEI',false).bonus;
 });
 await click('rc39Open');
 await page.locator('[data-a="rc11KeepAdd"][data-v="test0"]').click({timeout:5000});
 const result=await page.evaluate(()=>{
  const bonus=chkBonus('Einblick','WEI',false).bonus;
  const duplicate=rc11KeepsakeChange('H05','test0',false);
  for(let i=1;i<=4;i++)rc11KeepsakeChange('H05','test'+i,false);
  const hits=rc11KeepsakeResonance('C26');
  const rest=[rc11RestMemory(()=>0),rc11RestMemory(()=>0)];
  S.talk=null;
  return [bonus,duplicate,S.rc11Narrative.keepsakes.H05.length,hits,rest,rc11KeepsakeBonus('Einblick')];
 });
 assert.deepEqual(result,[start+1,false,4,[{npc:'Gast',loc:'gosse'}],[true,false],0]);
 await reload();
 await page.waitForFunction(()=>!U.busy);
 const count=await page.evaluate(()=>{
  rc11KeepsakeChange('H05','test0',true);
  return S.rc11Narrative.keepsakes.H05.length;
 });
 assert.equal(count,3);
}).catch(e=>{console.error(e);process.exitCode=1});
