'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm');
const source=require('./helpers/game-source.cjs').html();
const start=source.indexOf('function rc11MapPlaces('),end=source.indexOf('function rc11ScoutOptions(',start);
assert(start>=0&&end>start);
const map=require('../data/locations/map-reveal.js');
const S={loc:'gosse',locationKnowledge:{blocked:[]}};
const ctx=vm.createContext({S,U:{},ValcrestMapReveal:map,geoRevealFacts:()=>({knowledge:S.locationKnowledge})});
vm.runInContext(source.slice(start,end),ctx);
const room=name=>({loc:S.loc,name});
const a=room('Brückenmarkt'),b=room('Bäckergasse'),c=room('Schreiberwerkstatt');
const step=(r,x,y,action={},from=x)=>ctx.rc39RememberWalk(r,x,y,from,{kind:'free',text:'Ich gehe weiter.',...action});
for(const action of [{kind:'wake'},{kind:'combatEnd'},{text:'Ich gehe nicht weiter.'},
 {text:'Ich gehe durchs Portal.'},{text:'Ich bleibe hier.'},{rollOk:false}]){
 const r={walks:[]};
 step(r,a,b,action);
 assert.equal(r.walks.length,0);
}
const r={walks:[]};
step(r,a,b,{},c);
step(r,a,room('Unbekannter Weg'));
step(r,a,room('Verlassener Wasserspeicher'));
assert.equal(r.walks.length,0);
step(r,a,b);step(r,b,c);
assert.deepEqual(Array.from(r.walks[0]),['GOS-004','GOS-017','GOS-013']);
S.locationKnowledge.blocked=['GOS-017'];
step(r,c,b);assert.equal(r.walks[0].length,3);
S.locationKnowledge.blocked=[];
step(r,c,a);
assert.equal(r.walks.length,2);
assert.deepEqual(Array.from(r.walks[1]),['GOS-013','GOS-004']);
console.log('H07: direction, gaps, non-walking actions, location gates and failure checks passed');
