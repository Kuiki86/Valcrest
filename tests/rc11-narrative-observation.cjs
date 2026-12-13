'use strict';
const assert=require('node:assert/strict');
require('../data/rc11-rules.js');
const {narrativeObservation:observe}=globalThis.VC_RC11;
const plan=Object.freeze({id:'C14',verb:'inspect',target:'Testobjekt',loc:'Testort'});
const answer=Object.freeze({...plan,note:'  Beobachtung  ',status:'observed',loot:['x'],mana:12});
for(const status of ['observed','blocked','failed']){
 const {loc,...input}={...answer,status};
 assert.deepEqual(observe(plan,input),{...plan,status,note:'Beobachtung'});
}
for(const key of ['id','verb','target','loc','status']){
 assert.equal(observe(plan,{...answer,[key]:'fremd'}),null,key);
}
for(const note of [null,12,'   ','Geheimer Effekt','geheime Synergie','Zusatzregister','ix-c14','a'.repeat(410)+' IX-A01']){
 assert.equal(observe(plan,{...answer,note}),null);
}
assert.equal(observe(plan,{...answer,note:'a'.repeat(450)}).note.length,400);
assert.equal(observe(plan,Object.create(answer)),null);
assert.equal(observe(null,answer),null);
assert.equal(observe(plan,null),null);
assert.equal(observe({},{}),null);
console.log('RC11 Beobachtung, Planbindung und Spoilermarker bestanden');
