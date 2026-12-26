'use strict';
// Author 26.12.2026: the city map shows the civil war when the story tells it, the great fire when it happened, and traces afterwards.
const assert=require('node:assert/strict');
const api=require('./helpers/host.cjs').load(['newGame','geoWar','STY','arcList','migrate','PRO']);
for(const origin of ['novize','gosse','knappe']){
 api.newGame({name:'Test',gender:'w',origin,st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});const S=api.S();
 S.prolog={phase:'main'};S.srt=null;assert.equal(api.geoWar(),'',origin+': peace at first');
 // the big story arc: signs in act II, war in act III
 api.STY().arc.act=1;assert.equal(api.geoWar(),'');api.STY().arc.act=2;assert.equal(api.geoWar(),'krieg');S.flags.stadtbrand=1;assert.equal(api.geoWar(),'brand');
 // the canonical scenes: only the confirmed departure starts it, act IV ends it
 api.STY().arc.act=0;S.flags.stadtbrand=0;const k={novize:'HN',gosse:'HG',knappe:'HK'}[origin];S.srt={on:1,cur:k+'19-S01',done:[],acc19:0};assert.equal(api.geoWar(),'','not before the hero sets out');
 S.srt.war=1;assert.equal(api.geoWar(),'krieg');S.srt.cur=k+'26-S04';assert.equal(api.geoWar(),'krieg');S.srt.cur='H27-S01';assert.equal(api.geoWar(),'spuren');S.flags.stadtbrand=1;assert.equal(api.geoWar(),'asche');
 S.srt={on:0,end:1,war:1,done:[]};S.flags.stadtbrand=0;assert.equal(api.geoWar(),'spuren');
 S.prolog={phase:'intro'};assert.equal(api.geoWar(),'','the prologue knows nothing of it');S.prolog={phase:'main'};
 const before=JSON.stringify(S);api.geoWar();assert.equal(JSON.stringify(S),before,'nothing is written to the save')}
console.log('Kriegskarte: Frieden, Bürgerkrieg, Stadtbrand und Spuren folgen der Geschichte');
