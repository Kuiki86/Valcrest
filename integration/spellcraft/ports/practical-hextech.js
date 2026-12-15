'use strict';
// A separate instrumented DC test bench using the already existing Spellcraft
// Hextech circuit/diagnosis implementations, not copied #163 solver files.
// The board is an isolated workshop instrument, not an inventory product or
// a combat construct. The host alone authorizes recipe costs and settlement.
const hex=require('../Valcrest_Research_1.5/hextech/circuit');
const diagnosis=require('../Valcrest_Research_1.5/electrica/diagnosis');
const {ok,int}=require('../valcrest_spellcraft_work/modular_transaction');
const rvals=[2,4,8,12],volts=[4,6,8,12],near=(a,b)=>Math.abs(a-b)<1e-8;
const keys=(a,k)=>a&&Object.keys(a).sort().join(',')===k;
function measureSupply(p,a){
 ok(p.taskId==='ELE-007'&&p.practice===false&&keys(a,'r,source')&&rvals.includes(a.r)&&volts.includes(a.source)&&[5,10,20].includes(p.t)&&
  [p.minP,p.cap,p.vorrat].every(x=>Number.isFinite(x)&&x>0),'PRACTICAL_HEXTECH_INPUT');
 const board={...hex.series,'1-2':'r'+a.r,'2-7':'wire'},r=hex.solve(board,a.source,p.cap);
 const part=r.parts['1-2'],current=Math.abs(part.current),power=part.power,energy=power*p.t;
 ok(near(current,r.sourceCurrent)&&near(power,r.sourcePower),'PRACTICAL_HEXTECH_LEDGER');
 return {passed:r.status==='ok'&&power>=p.minP-1e-8&&current<=p.cap+1e-8&&energy<=p.vorrat+1e-8,current,power,energy,engine:'hextech/circuit.solve',revision:'ele007-dc-bench-v1'};
}
function measureRepair(p,a){
 ok(p.taskId==='ELE-009'&&p.practice===false&&int(p.fault,0,3)&&keys(a,'diagnosis,point,second')&&
  diagnosis.probes.includes(a.point)&&diagnosis.probes.includes(a.second)&&['A','B','C','D'].includes(a.diagnosis),'PRACTICAL_HEXTECH_INPUT');
 const before=diagnosis.network(p.fault),experiment=diagnosis.experiment(p.fault);
 ok(near(before.sourceCurrent,0),'PRACTICAL_HEXTECH_BROKEN');
 const first=experiment.measure(a.point);
 if(a.second===a.point)return {passed:false,first,revision:'ele009-diagnostic-bench-v1'};
 const second=experiment.measure(a.second),candidates=experiment.candidates(),repair=experiment.repair(a.diagnosis,'gap');
 if(typeof repair!=='number')return {passed:false,first,second,candidates,reason:repair,revision:'ele009-diagnostic-bench-v1'};
 const after=diagnosis.network(4);
 ok(after.status==='ok'&&near(repair,after.sourceCurrent)&&after.sourceCurrent>0,'PRACTICAL_HEXTECH_REPAIR');
 return {passed:true,first,second,candidates,current:after.sourceCurrent,revision:'ele009-diagnostic-bench-v1',engine:'electrica/diagnosis.experiment'};
}
function measureCore(p,a){
 ok(p.taskId==='ELE-016'&&p.practice===false&&p.u===6&&[10,15,20].includes(p.t)&&[.5,.75,1].includes(p.need)&&Array.isArray(p.sources)&&
  keys(a,'eye,guard,store,warn')&&rvals.includes(a.eye)&&rvals.includes(a.warn)&&p.sources.includes(a.store)&&[0,1].includes(a.guard),'PRACTICAL_HEXTECH_INPUT');
 const board={...hex.parallel,'1-6':'r'+a.warn,'2-7':'r'+a.eye},normal=hex.solve(board,p.u,3);
 const warning=Math.abs(normal.parts['1-6'].current),eye=Math.abs(normal.parts['2-7'].current),energy=normal.sourcePower*p.t;
 ok(near(normal.sourceCurrent,warning+eye),'PRACTICAL_HEXTECH_LEDGER');
 const fault=hex.solve({...board,'2-7':a.guard?'open':'wire'},p.u,3);
 const safe=fault.status==='ok'&&Math.abs(fault.parts['1-6']?.current??0)>=.5;
 return {passed:normal.status==='ok'&&eye>=p.need&&warning>=.5&&a.store>=energy&&safe,warning,eye,energy,faultStatus:fault.status,safe,revision:'ele016-core-bench-v1',engine:'hextech/circuit.solve'};
}
const make=(taskId,revision,execute)=>Object.freeze({taskId,revision,execute});
module.exports=Object.freeze([
 make('ELE-007','ele007-dc-bench-v1',measureSupply),
 make('ELE-009','ele009-diagnostic-bench-v1',measureRepair),
 make('ELE-016','ele016-core-bench-v1',measureCore)
]);
