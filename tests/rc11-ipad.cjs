'use strict';
// From the repository root with Playwright and WebKit installed:
// python3 -m http.server 8765 --bind 127.0.0.1
// In another terminal: node tests/rc11-ipad.cjs
// Each script starts its own browser and uses isolated local saves.
const {spawnSync}=require('node:child_process');
const path=require('node:path');
const cases=['rotation','services','offer','blocks','detour','rooms','messages','memory','contract','tools','vision','pause'];
const failures=[];
for(const name of cases){
 const file=path.join(__dirname,'rc11-'+name+'-browser.cjs');
 const result=spawnSync(process.execPath,[file],{
  env:{...process.env,RC39_IPAD:'1'},stdio:'inherit'
 });
 if(result.error)throw result.error;
 if(result.status!==0)failures.push(name);
}
console.log('WebKit iPad · '+(cases.length-failures.length)+'/'+cases.length+' Szenarien in beiden Ausrichtungen bestanden.');
if(failures.length){
 console.error('Fehlgeschlagen: '+failures.join(', '));
 process.exitCode=1;
}
