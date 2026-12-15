'use strict';
const assert=require('node:assert/strict');
require('./helpers/rc39-browser.cjs')('H07 Umleitung',async(page,click,reload)=>{
 await page.waitForFunction(()=>!U.expAutoP);
 const report=await page.evaluate(()=>{
  S.inv.items=[];const it=give('H07');H().mana=10;
  S.scene={loc:S.loc,ort:'Brückenmarkt'};
  const walk=(name,text='Ich gehe weiter.')=>{
   applyEffects({szene:{ort:name},narration:'Test'},{chips:[],text:'Test'},{kind:'free',text});
   geoRevealSync();
  };
  rc11RouteStart(it.uid);
  walk('Bäckergasse');walk('Schreiberwerkstatt');
  rc11RouteStart(it.uid);
  walk('Unter den Brücken');walk('Brückenmarkt');
  const before=rc39Detour(it);
  S.locationKnowledge=ValcrestLocationContext.sanitizeState({blocked:['GOS-002']});
  const snapshot=JSON.stringify(S),route=rc39Detour(it);
  const prompt=rc39RouteWarning({kind:'free',text:'Ich gehe zurück.'});
  const unchanged=snapshot===JSON.stringify(S);
  modal(vcOwnedItemModal(it));
  return {before,route,prompt,unchanged};
 });
 assert.deepEqual(report.before,[]);
 assert.equal(report.unchanged,true);
 assert.deepEqual(report.route.map(s=>s.split(' · ').pop()),['Brückenmarkt','Bäckergasse','Schreiberwerkstatt']);
 assert.match(report.prompt,/Bäckergasse/);
 assert.doesNotMatch(report.prompt,/GOS-/);
 assert.match(await page.innerText('#mbox'),/Bekannter Umweg zum Start/);
 await reload();await page.waitForFunction(()=>!U.busy);
 const checks=await page.evaluate(()=>{
  const f=rc39Item('H07'),r=S.rc11Narrative.routes.H07,walks=r.walks;
  const count=()=>rc39Detour(f).length;
  const initial=count();
  S.locationKnowledge.blocked.push('GOS-017');const blocked=count();S.locationKnowledge.blocked.pop();
  S.worldDoors=[{id:JSON.stringify(['gosse','bäckergasse','rote tür']),status:'verschlossen'}];
  const door=count();S.worldDoors=[];
  r.walks=[walks[0].slice().reverse()];const reverse=count();
  r.walks=[walks[0].slice(0,2),walks[0].slice(1)];const gap=count();
  r.walks=[[walks[0][0],'TIE-027',walks[0][2]]];const secret=count();
  delete r.walks;const legacy=count();r.walks=walks;
  f.placed=false;const absent=count();f.placed=true;
  const same=rc39RouteWarning({kind:'free',text:'Ich gehe nicht zurück.'});
  return [initial,blocked,door,reverse,gap,secret,legacy,absent,same];
 });
 assert.deepEqual(checks,[3,0,0,0,0,0,0,0,'']);
 const remaining=await page.evaluate(()=>{
  const f=rc39Item('H07');
  function visit(ort){
   applyEffects({szene:{ort},narration:'Test'},{chips:[],text:'Test'},{kind:'free',text:'Ich gehe weiter.'});
   geoRevealSync();
   return rc39Detour(f).map(s=>s.split(' · ').pop());
  }
  const first=visit('Bäckergasse');
  const prompt=buildPrompt({kind:'free',text:'Ich gehe zurück.'});
  return [first,prompt.includes('Bereits in dieser Richtung begangene Alternative'),visit('Schreiberwerkstatt')];
 });
 assert.deepEqual(remaining,[['Bäckergasse','Schreiberwerkstatt'],true,[]]);
}).catch(e=>{console.error(e);process.exitCode=1});
