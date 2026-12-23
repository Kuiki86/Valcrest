import test from 'node:test';
import A from 'node:assert/strict';
import * as V from './virtue-deeds.mjs';
const tun=(o,tat,id,tag=1,szene='s'+id)=>V.werte(o,{id,tat,tag,szene}),leb=o=>V.stand(o).stand.living;
test('old saves start at 50, unknown deeds and numbers from outside are refused',()=>{A.deepEqual(new Set(Object.values(leb(undefined))),new Set([50]));for(const x of ['erfunden','__proto__','constructor',5,null,{id:'versorgt',wert:99}])A.equal(tun(undefined,x,'a').ok,false);const r=tun(undefined,'versorgt','a');A.equal(r.next.stand.living.mercy,53);A.equal(V.schnitt({stand:{living:{mercy:9}}}),50);A.deepEqual(leb({stand:{living:{mercy:999}},taten:'x'}),leb())});
test('the same event counts once, one deed of a kind per scene, six points per virtue and day',()=>{
 let o=tun(undefined,'versorgt','a').next;A.equal(tun(o,'versorgt','a').grund,'schon');A.equal(V.werte(JSON.parse(JSON.stringify(o)),{id:'a',tat:'versorgt',tag:9,szene:'x'}).grund,'schon');
 A.equal(tun(o,'beweise','b',1,'sa').grund,'szene');A.equal(tun(o,'wortbruch','b',1,'sa').ok,true,'a break is not covered by an earlier good deed');
 const r=tun(o,'verschont','c');A.equal(r.d,3);o=r.next;A.equal(leb(o).mercy,56);A.equal(tun(o,'versorgt','d').grund,'tag');A.equal(tun(o,'versorgt','d',2).d,3);A.equal(tun(o,'beweise','e').d,3);
 o=tun(o,'verweigert','f').next;A.equal(leb(o).mercy,52);A.equal(tun(o,'verweigert','g').d,-2);A.equal(tun(tun(o,'verweigert','g').next,'gequaelt','h').d,-10,'a grave break knows no day limit')});
test('values stay between 0 and 100, breaks of the last days are kept',()=>{let o;for(let i=0;i<30;i++)o=tun(o,'gequaelt','x'+i,1+i).next;A.equal(leb(o).mercy,0);for(let i=0;i<60;i++)o=tun(o,'geopfert','y'+i,31).next??o;for(let i=0;i<60;i++)o=tun(o,'geopfert','z'+i,32+i).next;A.equal(leb(o).sacrifice,100);A.ok(o.taten.length<=80);
 let q;for(let i=0;i<20;i++)q=tun(q,'wortbruch','b'+i,1+i).next;for(let i=0;i<8;i++)for(const k of ['beweise','versorgt','wortgehalten','benannt','nachgefragt','geopfert'])q=tun(q,k,k+i,21+i).next;A.equal(q.taten.filter(x=>x.d<0).length,20)});
test('holy magic grows with the mean of all six virtues, not with one',()=>{const alle=n=>V.setze(undefined,Object.fromEntries(Object.keys(V.TUGENDEN).map(k=>[k,n])));A.deepEqual([50,59,60,70,80,100,10].map(n=>V.heilig(alle(n))),[0,0,5,10,15,15,0]);A.equal(V.heilig(V.setze(undefined,{mercy:100})),0);A.equal(V.heilig(undefined),0);A.deepEqual(V.auffaellig(V.setze(undefined,{mercy:75,courage:25})),{hoch:['Mitgefühl'],tief:['Mut']})});
test('every virtue can rise and fall',()=>{for(const k of Object.keys(V.TUGENDEN)){const l=Object.values(V.TATEN).filter(t=>t.tugend===k);A.ok(l.some(t=>t.wert>0)&&l.some(t=>t.wert<0),k);for(const t of l)A.ok([3,6,-4,-10].includes(t.wert))}});
