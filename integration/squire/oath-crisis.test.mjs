import test from 'node:test';
import A from 'node:assert/strict';
import * as K from './oath-crisis.mjs';
import * as V from './virtue-deeds.mjs';
const b=(i,tag,tugend='mercy')=>({id:'b'+i,tat:'gequaelt',tugend,tag,text:'x'});
test('old saves are calm, damaged ones do not break, nobody falls on his own',()=>{A.equal(K.lage(undefined).phase,0);A.equal(K.lage({phase:9,brueche:'x',suehne:5}).phase,0);let o;for(let i=0;i<60;i++)o=K.bruch(o,b(i,1+i),0).next;A.equal(o.phase,4);A.equal(K.setze(o,5).phase,4)});
test('a single break never changes the phase; one phase a day; two, four, six, eight breaks',()=>{
 let o=K.bruch(undefined,b(1,1),0);A.equal(o.neu,false);A.equal(o.next.phase,0);A.equal(K.bruch(o.next,b(1,1),0).next.brueche.length,1,'the same break counts once');
 o=o.next;const seq=[];for(let i=2;i<=9;i++){const r=K.bruch(o,b(i,i),0);o=r.next;seq.push(o.phase)}A.deepEqual(seq,[1,1,2,2,3,3,4,4]);
 let q;for(let i=1;i<=9;i++)q=K.bruch(q,b(i,5),0).next;A.equal(q.phase,1,'all on one day')});
test('old breaks and high virtues do not weigh',()=>{let o;for(let i=1;i<=9;i++)o=K.bruch(o,b(i,i*31),0).next;A.equal(o.phase,0);for(let i=1;i<=9;i++)o=K.bruch(o,b('h'+i,300+i),51).next;A.equal(o.phase,0);A.equal(K.bruch(undefined,b(1,1),0).next.phase,0)});
test('the thresholds of the order fit the three lowest virtues',()=>{let v,o;const ph=[];for(let i=1;i<=9;i++){const r=V.werte(v,{id:'b'+i,tat:['gequaelt','unheil','verleumdet'][i%3],tag:i,szene:'s'+i});v=r.next;o=K.bruch(o,b(i,i),V.tiefste(v)).next;ph.push(o.phase)}A.deepEqual(ph,[0,1,1,2,2,3,3,4,4]);A.equal(V.tiefste(undefined),50)});
test('the way back answers for a real break, with great deeds of the same virtue on different days',()=>{
 let o;for(let i=1;i<=6;i++)o=K.bruch(o,b(i,i,i%2?'mercy':'courage'),0).next;A.equal(o.phase,3);const t=(id,tag,tugend='mercy',gross=true)=>({id,tag,tugend,gross});
 A.equal(K.tat(o,t('a',9)).schritt,false,'nothing chosen yet');A.equal(K.beginne(o,'erfunden',7),null);o=K.beginne(o,'b1',7);A.equal(K.suehne(o).noetig,2);
 A.equal(K.tat(o,t('a',8,'mercy',false)).schritt,false,'small things do not count');A.equal(K.tat(o,t('a',8,'courage')).schritt,false);A.equal(K.tat(o,t('a',6)).schritt,false,'deeds from before');
 let r=K.tat(o,t('a',8));A.deepEqual([r.schritt,r.fertig],[true,false]);A.equal(K.tat(r.next,t('b',8)).schritt,false,'same day');r=K.tat(r.next,t('b',9));A.equal(r.fertig,true);A.equal(r.next.phase,2);A.equal(r.next.brueche.some(x=>x.id==='b1'),false);A.equal(r.next.suehne,null);
 o=K.beginne(r.next,'b2',9);A.equal(K.tat(o,t('c',9,'courage')).warte,true);r=K.tat(o,t('c',10,'courage'));A.equal(r.next.phase,1);r=K.tat(K.beginne(r.next,'b3',10),t('d',11));A.equal(r.next.phase,0);A.equal(K.beginne(r.next,'b4',12),null)});
test('weakness grows with the phase and every phase explains itself',()=>{A.deepEqual([0,1,2,3,4].map(K.schwaeche),[0,0,0,-15,-30]);for(const p of K.PHASEN.slice(1))A.ok(p.kurz&&p.weg&&p.auftrag&&p.schritte>0);A.doesNotMatch(JSON.stringify(K.PHASEN),/Büßer|Eidlos|Schattenpaladin|Blutritter|Leere/)});
