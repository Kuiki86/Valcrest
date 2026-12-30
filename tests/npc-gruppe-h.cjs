'use strict';
// Gruppe H (ab NPC-042): Werte wie im Entwurf, Porträts vorhanden, Schmuggler und Matrose halten ihre Regeln ein.
const A=require('node:assert/strict');
const host=require('./helpers/host.cjs'),g=host.load(['C','H','NPC_FAM','NPC_K','NPC_BILDNAME','npcZug','npcPhase','npcZ','npcAuftritt','npcGearValid','npcFamilieZu','npcGefallen','npcAbsicht','npcTon','npcHat','IT','mkEnemy','foeImg','startCombat','newGame']);
host.combat(g);g.U().sim=false;
const G=require('../integration/npc-encounter/group-h/variants.json'),pics=require('../integration/npc-encounter/group-g/portrait-manifest.json'),plain=x=>JSON.parse(JSON.stringify(x));
for(const f of G.families){const q=plain(g.NPC_FAM[f.id]);A.deepEqual([q.n,q.st,q.hp,q.mana,q.mv,q.min,q.fest,q.waffen,q.kram,q.orte,q.r],[f.name,['STR','GES','KON','INT','WEI','CHA'].map(k=>f.attributes[k]),f.hp,f.mana,f.move,f.minLevel,f.resist,f.weapons,f.carry,f.places,f.armor]);
 A.deepEqual(q.v.map(v=>[v.k,v.n,v.g]),f.variants.map(v=>[v.key,v.name,v.weight]));A.equal(q.v.reduce((a,v)=>a+v.g,0),100);A.equal(q.r.reduce((a,w)=>a+w[1],0),100);
 for(const [i,v] of f.variants.entries()){const {k,n,g:w,waffen,a,...x}=q.v[i];A.deepEqual([waffen,a,x],[v.weapons,v.skills,v.special||{}],v.name);A.equal((waffen||q.waffen).reduce((s,w)=>s+w[1],0),100);for(const s of a)A.ok(g.NPC_K[s],s);for(const p of ['m1','w1'])A.ok(pics[`img/npc/${f.id.slice(4)}/${g.NPC_BILDNAME(v.name)}_${p}.webp`],v.name)}}
for(const [n,f] of [['Schmuggler','Schmuggler'],['Kaihändler','Schmuggler'],['Matrosin','Matrose'],['Harpunier','Matrose'],['Hafenpirat','Pirat']])A.equal(g.npcFamilieZu(n)?.f.n,f,n);
const zufall=g.math.random;
function auf(fam,v,L=5){g.math.random=zufall;g.S().combat=null;Object.assign(g.H(),{hp:200,hc:{},level:L});g.startCombat([{name:'Probe',tier:'normal',level:L}]);const c=g.C(),e=g.mkEnemy({name:g.NPC_FAM[fam].n,tier:'normal',level:L});A.ok(g.npcAuftritt(e,{fam,var:v}));A.ok(g.npcGearValid(e.npcGear));A.ok(pics[g.foeImg(e)]);
 c.en=[e];c.round=1;c.g.t={};delete c.g.combat2;delete c.g.z;c.g.h=[0,0];delete c.g.cp;c.allies=[];e.x=3;e.y=3;e.sz=1;g.math.random=()=>.6;return [c,e,g.npcZ(e)]}
const nr=()=>{const c=g.C();c.round++;g.npcPhase(c)},zug=e=>g.npcZug(g.C(),e,false);
{ // Schmuggler: läuft ab Runde drei zum Rand, ist einen Zug später weg, wer neben ihm steht, hält ihn auf
 const [c,e,z]=auf('NPC-042','VERSTECK');A.equal(z.ware.length,1);A.ok(g.IT[z.ware[0]]);g.npcPhase(c);zug(e);A.ok(!z.lauf);c.round=2;nr();let n=0;while(!z.rand&&n++<6){A.equal(zug(e),true);nr()}A.ok(z.lauf);A.match(g.npcAbsicht(e),/flieht/);A.ok(e.hp>0);
 c.g.h=[Math.max(0,e.x-1),e.y===0?1:e.y-1];zug(e);A.ok(!e.fled,'der Held steht daneben');
 const [c1,e1,z1]=auf('NPC-042','VERSTECK');c1.round=3;for(let i=0;i<6&&!e1.fled;i++){g.npcPhase(c1);zug(e1);c1.round++}A.equal(e1.fled,1);const inv=g.S().inv.items.length;g.npcGefallen(c1,e1);A.equal(g.S().inv.items.length,inv,'entkommen: keine Ware');
 const [c2,e2,z2]=auf('NPC-042','KAI');A.equal(z2.ware.length,2);const vor=g.S().inv.items.length;e2.hp=0;g.npcPhase(c2);A.equal(g.S().inv.items.length,vor+2);g.npcPhase(c2);g.npcGefallen(c2,e2);A.equal(g.S().inv.items.length,vor+2,'nur einmal');
 const [c3,e3,z3]=auf('NPC-042','VERSTECK');e3.hp=Math.floor(e3.max*.5);g.npcPhase(c3);zug(e3);A.ok(z3.lauf,'verwundet flieht er sofort');
 A.ok(g.npcHat(auf('NPC-042','KANAL')[1],'rauchbombe'));
}
{ // Matrose: Schlinge, Harpune zieht heran, der Lotse stärkt Gefährten
 const [c,e]=auf('NPC-043','TAKLER');c.g.h=[1,3];g.math.random=()=>.05;g.npcPhase(c);A.equal(zug(e),true);A.ok(c.scRooted>0);
 const [c1,e1]=auf('NPC-043','HARPUNE');e1.x=5;c1.g.h=[1,3];g.math.random=()=>.99;g.npcPhase(c1);const hp=g.H().hp;zug(e1);A.ok(g.H().hp<hp);A.deepEqual(plain(c1.g.h),[3,3]);
 const [c2,e2]=auf('NPC-043','LOTSE');g.math.random=zufall;const x=g.mkEnemy({name:'Matrose',tier:'normal',level:5});A.ok(g.npcAuftritt(x,{fam:'NPC-043',var:'DECK'}));Object.assign(x,{x:5,y:5,sz:1});c2.en.push(x);g.math.random=()=>.6;const vor=g.npcTon(c2,x,null).hit;g.npcPhase(c2);A.equal(zug(e2),true);A.equal(g.npcTon(c2,x,null).hit,vor+2);
}
console.log('PASS Gruppe H · '+G.families.length+' Familien, Schmuggler, Matrose');
