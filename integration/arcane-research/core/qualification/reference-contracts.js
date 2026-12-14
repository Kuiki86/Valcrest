'use strict';
// Compare the three existing host reference answer contracts by stage, without
// creating a second host/XP path. Expected historical values are pinned here.
const assert=require('node:assert/strict'),M=require('../mechanica/model'),L=require('../labs/core');require('../labs/electrica');require('../labs/optica');
const expected={ 'MEC-001':[[2,2,1,4],[3,2,2,3],[2,3,3,2]],'OPT-001':[[-90,3],[-30,5],[-120,2]],'ELE-006':[[9,6,3],[8,6,2],[12,6,6]]};
let rows=[];for(const id of Object.keys(expected)){let found=new Set();for(let seed=0;seed<64&&found.size<3;seed++){const m=id==='MEC-001'?M:L,p=m.generate(id,seed,false);if(found.has(p.stage))continue;found.add(p.stage);let answer=m.solve(p)[0],actual=id==='MEC-001'?[p.left,p.arm,p.right,answer.slot]:id==='OPT-001'?[p.target,answer.slot]:[p.all,p.lamp,answer.other];assert.deepEqual(actual,expected[id][p.stage],id);rows.push({id,stage:p.stage,seed,actual});}assert.equal(found.size,3);}
console.log(JSON.stringify({cases:rows.length,scope:'Historical scalar contract vectors; live host installation and save binding not exercised',rows,status:'PASS'},null,2));
