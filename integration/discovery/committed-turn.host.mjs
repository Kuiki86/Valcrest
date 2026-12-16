import test from 'node:test';
import A from 'node:assert/strict';
import h from '../../tests/helpers/host.cjs';
function fixture(){
 const g=h.load(['newGame','persistInit','tx','discoveryCommittedTurnRef','discoveryObserveCommittedTurn'],{sim:false});
 g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
 const s=g.S();g.persistInit();const calls=[];
 g.window.ValcrestDiscoveryHost={enabled:true,observeCommittedTurn:r=>{calls.push(r);return Promise.resolve()}};
 const a={kind:'free',say:'Kraft erforschen',_discoveryInput:true};
 const receipt=g.tx('dm:real',{action:'free'},()=>{s.flags.testDiscovery=1;return true},{rev:s.persist.revision});
 return {g,s,a,receipt,calls};
}
test('only actual successful native ledger receipt is reported',()=>{const {g,s,a,receipt,calls}=fixture();const ref=g.discoveryCommittedTurnRef(a,receipt,s);A.deepEqual(ref,{runId:s.persist.run_id,turnId:'dm:real',saveRevision:s.persist.revision});g.discoveryObserveCommittedTurn(ref);A.equal(calls.length,1);A.deepEqual(calls[0],ref);A.equal(calls[0].playerText,undefined);});
test('disabled, replay, non-player, cast, stale and sim paths never report',()=>{const {g,s,a,receipt,calls}=fixture();for(const r of [{...receipt,status:'retry'},{...receipt,id:'dm:unknown'},{...receipt,revision:receipt.revision+1}])A.equal(g.discoveryCommittedTurnRef(a,r,s),null);for(const b of [{...a,_discoveryInput:false},{...a,_sbr:{kind:'cast'}},{...a,kind:'combatEnd'}])A.equal(g.discoveryCommittedTurnRef(b,receipt,s),null);const ref=g.discoveryCommittedTurnRef(a,receipt,s);g.U().sim=true;g.discoveryObserveCommittedTurn(ref);A.equal(calls.length,0);g.U().sim=false;g.window.ValcrestDiscoveryHost.enabled=false;A.equal(g.discoveryCommittedTurnRef(a,receipt,s),null);g.discoveryObserveCommittedTurn(ref);A.equal(calls.length,0);});
test('adapter failure cannot alter native save or throw into DM path',()=>{const {g,s,a,receipt}=fixture();const before=JSON.stringify(s);g.window.ValcrestDiscoveryHost.observeCommittedTurn=()=>{throw Error('offline')};g.discoveryObserveCommittedTurn(g.discoveryCommittedTurnRef(a,receipt,s));A.equal(JSON.stringify(s),before);});
