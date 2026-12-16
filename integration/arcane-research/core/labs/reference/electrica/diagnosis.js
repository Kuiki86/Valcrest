'use strict';
const solver=typeof module==='object'?require('../hextech/circuit'):globalThis.Hextech;
const rails=['1-2','2-7','7-12','12-17'],nodes=[1,2,7,12,17],letters='ABCD';
const probes=['A','B','C','D','AB','BC','CD'];
function network(fault){
 if(!Number.isInteger(fault)||fault<0||fault>4)throw Error('Ungültiger Fehlerort');
 const board={...solver.series};
 rails.forEach((edge,i)=>board[edge]=i===fault?'fault':'r2');
 return solver.solve(board,12);
}
function read(fault,key){
 if(!probes.includes(key)||fault===4)throw Error('Ungültige Messung');
 const model=network(fault),first=letters.indexOf(key);
 return Math.abs(model.potentials[nodes[first]]-model.potentials[nodes[first+key.length]]);
}
function experiment(fault){
 if(!Number.isInteger(fault)||fault<0||fault>3)throw Error('Fehlender Defekt');
 const history=[];let solved=false;
 const candidates=()=>[0,1,2,3].filter(k=>history.every(m=>Math.abs(read(k,m.key)-m.volts)<1e-8));
 return {
  measure(key){
   if(solved||history.length>=2||history.some(m=>m.key===key))throw Error('Messung gesperrt');
   const volts=read(fault,key);history.push({key,volts});return volts;
  },
  candidates,
  repair(choice,reason){
   if(solved||candidates().length!==1)return 'evidence';
   if(choice!==letters[fault])return 'location';
   if(reason!=='gap')return 'physics';
   solved=true;return network(4).sourceCurrent;
  }
 };
}
if(typeof module==='object')module.exports={experiment,network,read,probes};
