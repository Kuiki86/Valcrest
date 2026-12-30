'use strict';
// Author 30.12.2026: the city map shows where the hero is, and a place chosen on it is handed to the DM for a scene description.
const assert=require('node:assert/strict');
const api=require('./helpers/host.cjs').load(['newGame','geoHere','geoZiel','geoWeg','geoStandortDM','geoAngekommen','geoRevealSync','geoStatus','buildPrompt']);
const P=api.window.ValcrestPlaces;
const start=()=>{api.newGame({name:'Test',gender:'w',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});const S=api.S();S.prolog={phase:'main'};S.srt=null;S.loc='hafen';S.scene=null;S.combat=null;S.talk=null;api.geoRevealSync();return S};
let S=start();
const known=P.rows.filter(r=>r.d==='hafen'&&r.x!==undefined&&!r.u&&['open','discovered'].includes(api.geoStatus(r.id))),hidden=P.rows.filter(r=>r.d==='hafen'&&!api.geoStatus(r.id));
assert(known.length>2,'some places are known');assert(hidden.length>0,'some places are hidden');
// tracker
assert.equal(api.geoHere().id,'','no scene: only the district');
const a=known[0],b=known[known.length-1];
S.scene={loc:'hafen',ort:a.n.de,anw:[],lage:'',t:1};assert.deepEqual([api.geoHere().id,api.geoHere().exakt],[a.id,true]);
S.scene.loc='gosse';assert.equal(api.geoHere().id,'','a scene of another district does not count');S.scene.loc='hafen';
S.scene.ort='Irgendein Hinterhof ohne Namen';assert.equal(api.geoHere().id,'');
// The DM naming a public place counts as a visit, as before; secret, restricted and event places stay hidden.
const open=new Set(require('../data/locations/registry.json').locations.filter(x=>x.visibility==='public').map(x=>x.id)),closed=P.rows.filter(r=>!open.has(r.id)&&!api.geoStatus(r.id));assert(closed.length>5);
for(const r of closed){S.loc=r.d;S.scene={loc:r.d,ort:r.n.de,anw:[],lage:'',t:1};assert.notEqual(api.geoHere().id,r.id,'a hidden place is not given away: '+r.id);assert.equal(api.geoZiel(r.id),null)}
S.loc='hafen';S.scene={loc:'hafen',ort:a.n.de,anw:[],lage:'',t:1};
const before=JSON.stringify(S);api.geoHere();api.geoStandortDM({kind:'free'});api.geoWeg(b.id);assert.equal(JSON.stringify(S),before,'nothing is written to the save');
// walking time
for(const r of known){const m=api.geoWeg(r.id);assert(m>=5&&m<=20&&m%5===0,r.id+': '+m)}assert(Number.isNaN(api.geoWeg('NOPE-1')));
// handover to the DM
const go={kind:'travel',from:'hafen',platz:b.id,tm:5},t=api.geoStandortDM(go);
assert(t.includes('ZIEL VON DER STADTKARTE')&&t.includes(b.n.de)&&t.includes('"szene.ort" genau auf "'+b.n.de+'"')&&t.includes('Beschreibe zuerst die Szene')&&t.includes('"loc" ist null'));
assert(!api.geoStandortDM({...go,from:'gosse'}).includes('"loc" ist null'),'the journey between districts has its own rule');
for(const r of hidden)assert(!t.includes(r.n.de),'the DM text names no unknown neighbour: '+r.id);
assert(!/[A-Z]{3}-\d{3}/.test(t),'no internal numbers');
const look=api.geoStandortDM({kind:'free',umsehen:1});assert(look.includes('UMSEHEN')&&look.includes(a.n.de));
assert(api.geoStandortDM({kind:'free'}).includes('STANDORT AUF DER STADTKARTE: '+a.n.de));
const full=api.buildPrompt({...go,say:'x'});assert.equal(full.split('ZIEL VON DER STADTKARTE').length,2);assert(full.includes('auf der Stadtkarte gewählt hat: „'+b.n.de));
S.scene=null;assert.equal(api.geoStandortDM({kind:'free'}),'','no exact place, no line');
// arrival without a scene from the DM
api.geoAngekommen(go);assert.equal(S.scene.ort,b.n.de);assert.equal(api.geoHere().id,b.id);
S.scene={loc:'hafen',ort:'Vor dem Tor',anw:[],lage:'',t:1};api.geoAngekommen(go);assert.equal(S.scene.ort,'Vor dem Tor','the DM decides where the hero really stands');
S.scene=null;S.loc='gosse';api.geoAngekommen(go);assert.equal(S.scene,null,'held back in the other district');
// a rumour stays a rumour until the DM confirms the arrival
S=start();const ru=P.rows.find(r=>r.d==='hafen'&&api.geoStatus(r.id)==='rumored')||(()=>{for(const r of P.rows)if(r.d==='hafen'&&!api.geoStatus(r.id)){S.mapDiscovery[r.id]='rumored';if(api.geoStatus(r.id)==='rumored')return r;delete S.mapDiscovery[r.id]}})();
assert(ru,'a rumoured place exists');const g={kind:'travel',from:'hafen',platz:ru.id,tm:5};
assert(api.geoStandortDM(g).includes('nur als Hinweis'));api.geoAngekommen(g);assert.equal(S.scene,null);
S.scene={loc:'hafen',ort:ru.n.de,anw:[],lage:'',t:1};api.geoRevealSync();assert.equal(S.mapDiscovery[ru.id],'visited');
console.log('Karte: Standort, Ziel und Übergabe an den DM');
