'use strict';
// Author 24.12.2026: the room of passion stays off the map until its side quest begins or a successful search in the Arkanum finds it.
const assert=require('node:assert/strict');
const api=require('./helpers/host.cjs').load(['newGame','geoRevealFacts','geoSearch','geoKnowledgeSync','sqStart','migrate']);
const reveal=api.window.ValcrestMapReveal,fresh=(mature=false)=>{api.newGame({name:'Test',gender:'m',origin:'novize',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature,look:1});api.S().loc='arkanum';api.geoKnowledgeSync();return api.S()};
const shown=()=>reveal.visible(api.S().mapDiscovery,api.geoRevealFacts()).some(r=>r.id==='ARK-043');
const probe=(text,skill='Nachforschung')=>api.geoSearch({skill,text,reason:''});
fresh(true);assert(!shown(),'hidden at first');
assert.equal(probe('Ich suche in den Regalen nach einem Buch.'),'');assert.equal(probe('Ich suche nach einer verborgenen Tür.','Athletik'),'');assert(!shown(),'an ordinary search finds nothing');
api.S().loc='hafen';assert.equal(probe('Ich suche nach einer verborgenen Tür.'),'');assert(!shown(),'only in the Arkanum');
api.S().loc='arkanum';assert(probe('Ich suche im Gang nach einer verborgenen Tür.').includes('Raum der Leidenschaft'));assert(shown(),'a successful search finds it');assert.equal(probe('Ich suche nach einer verborgenen Tür.'),'','only once');api.migrate();assert(shown(),'and it stays');
fresh(false);assert.equal(probe('Ich suche nach dem Sündenraum.'),'');assert(!shown(),'without the adult setting only the quest opens it');
api.sqStart('M05',[]);assert(shown(),'the side quest opens it');
fresh(true);api.sqStart('M06',[]);assert(!shown(),'other quests do not');
console.log('Raum der Leidenschaft: verborgen bis zur Suche oder Nebengeschichte');
