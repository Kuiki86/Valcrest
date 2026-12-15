'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm');
const src=require('./helpers/game-source.cjs').html();
const S={day:1,min:1438,log:[],loc:'a',npcs:{Gast:{}},present:['Gast'],inv:{items:['H09','H10'].map(uid=>({uid,placed:true,def:'IX-'+uid}))}};
const hero={mana:2}, c=vm.createContext({S,U:{},H:()=>hero,DIST:{a:{},b:{}},DPOS:{a:[0,0],b:[30,30]},
 npcKnowledgeWitnesses:()=>new Set(S.present),txUI:(k,v,f)=>({status:'ok',result:f()}),rid:()=>1,
 save(){},closeModal(){},render(){},toast(){},IT:{}});
vm.runInContext(src.slice(src.indexOf('function rc39Item('),src.indexOf('/* ============ Wiederholungs-Wächter')),c);
c.rc39Observe();
const send=name=>c.rc11MessageSend('H09',name,'Nur an den Empfänger');
assert.equal(send('Gast'),false);hero.mana=3;
assert.equal(send('Unbekannt'),false);assert.equal(hero.mana,3);
assert(send('Gast'));assert.equal(hero.mana,0);
const n=S.rc11Narrative;
S.day++;S.min=2;c.rc39Observe();assert.equal(n.messages[0].status,'transit');
S.loc='b';S.min++;c.rc39Observe();assert.equal(n.messages[0].status,'waiting');
S.loc='a';c.rc11TimeTick();assert.equal(n.messages[0].status,'waiting');
c.rc39Observe();c.rc39Observe();assert.equal(S.npcs.Gast.rc11Inbox.length,1);
assert(!c.rc11DeadlineAdd('H10',null,'Test',0));assert(c.rc11DeadlineAdd('H10',null,'Test',1));
assert(!c.rc11DeadlineAdd('H10',null,'Test',1));
S.day++;c.rc11TimeTick();c.rc11TimeTick();
assert.equal(S.log.filter(e=>e.text==='Termin erreicht: Test').length,1);
S.opts=[{t:'Alternative',lock:true}];
n.decisions=[{at:c.rc11Clock(),loc:'a',alternatives:['Alternative']}];
assert(!c.rc11DeadlineOpportunity('H10'));S.opts[0].lock=false;
assert(c.rc11DeadlineOpportunity('H10'));assert(!c.rc11DeadlineOpportunity('H10'));
S.day+=7;assert(!c.rc11DeadlineOpportunity('H10'));
console.log('Mail travel, fresh confirmation, midnight, reminders and opportunity cooldown passed');
