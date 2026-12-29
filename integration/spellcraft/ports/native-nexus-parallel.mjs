// Runs native-study.contract.mjs for one Nexus seed on every processor of the test machine.
// Each process plays its share of the profiles; the reports are joined and checked for completeness here.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import A from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const seed=process.env.NEXUS_NATIVE_SEED,target=process.env.NEXUS_NATIVE_REPORT;
A.ok(['0','7','23'].includes(seed),'NEXUS_NATIVE_SEED');A.ok(target,'NEXUS_NATIVE_REPORT');
const n=Math.max(1,Number(process.env.NEXUS_PROCESSES)||os.availableParallelism());
const file=path.join(path.dirname(fileURLToPath(import.meta.url)),'native-study.contract.mjs');
const profiles=`^Nexus .* seed ${seed}: native learning, materials, resume, single reward$`,partial=`^Tier IV/V native partial seed ${seed}: paid networks and missing lesson gate$`;
const run=i=>new Promise(done=>{
 // The first process also covers everything outside the profile matrix: all of it for seed 0, the tier test otherwise.
 const pattern=i?[profiles]:seed==='0'?[]:[profiles+'|'+partial],report=`${target}.${i}`;
 fs.rmSync(report,{force:true});
 const p=spawn(process.execPath,['--test','--test-reporter=dot',...pattern.map(x=>'--test-name-pattern='+x),file],{env:{...process.env,NEXUS_NATIVE_SHARD:`${i}/${n}`,NEXUS_NATIVE_REPORT:report},stdio:['ignore','pipe','pipe']});
 let out='';for(const s of [p.stdout,p.stderr])s.on('data',d=>out+=d);
 p.on('error',e=>done({code:1,out:String(e),report}));
 p.on('close',code=>done({code,out,report}));
});
const parts=await Promise.all(Array.from({length:n},(_,i)=>run(i)));
parts.forEach((p,i)=>console.log(`--- ${i+1}/${n}: exit ${p.code}\n${p.out}`));
const reports=parts.filter(p=>fs.existsSync(p.report)).map(p=>JSON.parse(fs.readFileSync(p.report,'utf8')));
for(const p of parts)fs.rmSync(p.report,{force:true});
const results=reports.flatMap(r=>r.results),first=reports[0];
if(first)fs.writeFileSync(target,JSON.stringify({...first,results},null,2)+'\n');
A.ok(parts.every(p=>p.code===0),'a process failed');
A.equal(reports.length,n,'a report is missing');
A.ok(first.expectedProfiles>0);A.equal(results.length,first.expectedProfiles,'incomplete Nexus native seed matrix');
A.equal(new Set(results.map(r=>r.id)).size,results.length,'every profile exactly once');
