'use strict';
// Author 24.12.2026: Rector Maelis Sternwart leads the academy for every origin. Fenn stays a suspect, as prorector.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const api=require('./helpers/host.cjs').load(['newGame','buildPrompt','myst','REKTORIN']);
const hero=origin=>{api.newGame({name:'Test',gender:'m',origin,st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});return api.S()};
const ask=()=>api.buildPrompt({kind:'free',say:'Ich sehe mich um.',text:'Ich sehe mich um.'});
for(const origin of ['novize','knappe','gosse']){
 hero(origin).loc='arkanum';const p=ask();assert(p.includes('LEITUNG DER AKADEMIE: Rektorin Maelis Sternwart'),origin+' knows who leads the academy');assert(!p.includes('Rektor Aurelius Fenn'));
 api.S().loc='hafen';assert(!ask().includes('LEITUNG DER AKADEMIE'),'only at the academy');
}
const S=hero('novize'),m=api.myst();assert.notEqual(m.drahtzieher,'Rektor Aurelius Fenn');
m.drahtzieher='Rektor Aurelius Fenn';assert.equal(api.myst().drahtzieher,'Prorektor Aurelius Fenn','older saves follow');
for(let i=0;i<200;i++){delete Object.values(S).find(v=>v&&v.myst)?.myst;assert(!/Sternwart/.test(api.myst().drahtzieher),'the rector is never the instigator')}
const sq=fs.readFileSync(path.join(__dirname,'../data/sq.js'),'utf8');assert(sq.includes(api.REKTORIN),'same name in the side quests');
console.log('Schulleitung: Rektorin Maelis Sternwart gilt überall');
