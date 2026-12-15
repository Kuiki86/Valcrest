'use strict';
const assert=require('node:assert/strict');
require('./helpers/rc39-browser.cjs')('H07 Ortssperren',async(page,click,reload)=>{
 const results=await page.evaluate(()=>{
  S.inv.items=[];
  const f=give('H07'),id='GOS-043';
  S.scene={loc:S.loc,ort:'Verlassener Wasserspeicher'};
  H().mana=5;rc11RouteStart(f.uid);
  // Ein zugangsbeschränkter Ort wird nur über die Ortsfreigabe bekannt.
  S.locationKnowledge=ValcrestLocationContext.syncState({granted:[id]});
  geoRevealSync();
  const old=S.loc;S.loc='hafen';S.scene=null;rc11MapRecord(old,S.loc);
  const warn=()=>rc39RouteWarning({kind:'free',text:'Ich gehe zurück.'});
  const clear=warn();
  S.locationKnowledge=ValcrestLocationContext.syncState(S.locationKnowledge,{war:true});
  const snapshot=JSON.stringify(S);
  const actual=warn(),unchanged=snapshot===JSON.stringify(S);
  const prompt=buildPrompt({kind:'free',text:'Ich gehe zurück.'});
  const negative=rc39RouteWarning({kind:'free',text:'Ich gehe nicht zurück.'});
  const route=S.rc11Narrative.routes.H07;
  route.paused=true;const paused=warn();delete route.paused;
  f.placed=false;const absent=warn();f.placed=true;
  const room=route.rooms[0];room.loc='hafen';const mismatch=warn();room.loc=old;
  S.locationKnowledge.granted=[];S.mapDiscovery[id]='rumored';const rumor=warn();
  S.locationKnowledge.granted=[id];geoRevealSync();
  modal(vcOwnedItemModal(f));
  return [clear,actual,unchanged,prompt.includes('HEIMWEGFADEN'),negative,paused,absent,mismatch,rumor];
 });

 assert.deepEqual(results.slice(2),[true,true,'','','','','']);
 assert.equal(results[0],'');
 assert.match(results[1],/Verlassener Wasserspeicher/);
 assert.doesNotMatch(results[1],/TIE-027|GOS-043/);
 assert.match(await page.innerText('#mbox'),/Auf dem Rückweg gesperrt/);
 await reload();
 await page.waitForFunction(()=>!U.busy);
 assert.deepEqual(await page.evaluate(()=>{
  const f=rc39Item('H07');
  const before=rc39BlockedStops(f).length;
  S.locationKnowledge.blocked=[];
  return [before,rc39BlockedStops(f).length];
 }),[1,0]);
}).catch(e=>{console.error(e);process.exitCode=1});
