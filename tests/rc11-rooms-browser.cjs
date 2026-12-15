'use strict';
const assert=require('node:assert/strict');
require('./helpers/rc39-browser.cjs')('H04/H07',async(page,click)=>{
 const result=await page.evaluate(()=>{
  const m=give('H04'),f=give('H07');H().mana=5;
  S.scene={loc:S.loc,ort:'Halle'};rc11RouteStart(f.uid);
  rc39RecordRoom();rc39RecordRoom();
  S.scene.ort='Vorraum';rc39RecordRoom();
  S.worldDoors=[{id:JSON.stringify([S.loc,'halle','rote tür']),status:'verschlossen'},
    {id:JSON.stringify([S.loc,'keller','blaue tür']),status:'verschlossen'}];
  rc11MapCopy(m.uid);
  const a=rc11RoutePanel(f);
  S.worldDoors[0].status='offen';S.scene.ort='Hof';rc39RecordRoom();
  const b=rc11RoutePanel(f);
  const p=rc11MapPanel(m);
  f.placed=false;S.scene.ort='Gang';rc39RecordRoom();
  return [a.includes('Orte (2)'),a.includes('rote tür'),a.includes('blaue tür'),
   b.includes('rote tür'),b.includes('hof'),p.includes('hof'),p.includes('vorraum'),
   S.rc11Narrative.routes.H07.paused];
 });
 assert.deepEqual(result,[true,true,false,false,true,false,true,true]);
}).catch(e=>{console.error(e);process.exitCode=1});
