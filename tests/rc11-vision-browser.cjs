'use strict';
const assert=require('node:assert/strict');
require('./helpers/rc39-browser.cjs')('C13',async(page,click,reload)=>{
 assert.deepEqual(await page.evaluate(async()=>{
  S.inv.items=[];give('C13');give('H04').x=3;const shield=give('C18');
  const blocked=rc11VisionStart('C13',()=>0);
  shield.placed=false;
  const edge=rc11VisionStart('C13',()=>.02);
  getSample=async()=>async()=>({text:JSON.stringify({rc11_observation:{id:'C13',verb:'memory',target:'Test',status:'observed',note:'Ein Bild'}})});
  const orig=Math.random;
  Math.random=()=>.001;
  try{await rc11NarrativeUse('C13','Test')}finally{Math.random=orig}
  return [blocked,edge,S.rc11Narrative.vision.stage];
 }),[false,false,0]);
 await click('rc11VisionMap');
 await page.keyboard.press('Escape');
 assert.equal(await page.evaluate(async()=>{
  const snap=JSON.stringify(S);
  closeModal();await dm({kind:'free',text:'Test'});
  return snap===JSON.stringify(S)&&document.querySelector('#modal').classList.contains('on')&&!!S.rc11Narrative.vision.maps.H04;
 }),true);
 await click('rc11VisionStep');
 await page.locator('#mbox [data-v="advance"]').click();
 await reload();
 await page.waitForFunction(()=>!U.busy);
 assert.equal(await page.evaluate(()=>S.rc11Narrative.vision.foe),6);
 await page.evaluate(()=>{S.rc11Narrative.vision.hp=1;window.world=JSON.stringify([H().xp,S.inv.items,S.loc,S.opts]);});
 await click('rc11VisionStep');
 assert.deepEqual(await page.evaluate(()=>[H().hp,!!S.rc11Narrative.vision,!!S.combat,world===JSON.stringify([H().xp,S.inv.items,S.loc,S.opts])]),[1,false,false,true]);
 assert.deepEqual(await page.evaluate(()=>{
  const t=rc11Clock();
  rc11VisionStart('C13',()=>0);
  for(let i=0;i<3;i++)rc11VisionStep('observe');
  return [rc11Clock()-t,!!S.rc11Narrative.vision];
 }),[30,false]);
}).catch(e=>{console.error(e);process.exitCode=1});
