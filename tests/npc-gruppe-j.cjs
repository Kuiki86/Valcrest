'use strict';
// NPC-059 bis 068: Werte wie im Entwurf, Porträts vorhanden, jede Ankündigung lässt eine Antwort zu.
const A=require('node:assert/strict');
const host=require('./helpers/host.cjs'),g=host.load(['C','H','NPC_FAM','NPC_K','NPC_BILDNAME','npcZug','npcPhase','npcZ','npcAuftritt','npcGearValid','npcFamilieZu','npcFelder','npcFeld','npcTon','npcAbsicht','npcEigenChips','npcMinenTritt','npcVerstoss','npcSchadenRein','npcSchritt','npcImWasser','npcSchulter','npcReach','npcNach','npcHeldBewegt','npcGegenzauber','isUndead','rc11CombatLighting','hitEnemy','newGame','mkEnemy','startCombat','foeImg','gTer','dHero']);
host.combat(g);g.U().sim=false;
const pics=require('../integration/npc-encounter/group-g/portrait-manifest.json'),plain=x=>JSON.parse(JSON.stringify(x)),IDS=Array.from({length:10},(_,i)=>'NPC-0'+(59+i));
const F=[...require('../integration/npc-encounter/group-i/variants.json').families.filter(f=>f.id>='NPC-059'),...require('../integration/npc-encounter/group-j/variants.json').families];A.deepEqual(F.map(f=>f.id),IDS);
for(const f of F){const q=plain(g.NPC_FAM[f.id]);A.deepEqual([q.n,q.st,q.hp,q.mana,q.mv,q.min,q.fest,q.waffen,q.kram,q.orte,q.r],[f.name,['STR','GES','KON','INT','WEI','CHA'].map(k=>f.attributes[k]),f.hp,f.mana,f.move,f.minLevel,f.resist,f.weapons,f.carry,f.places,f.armor]);
 A.equal(q.v.length,4);A.deepEqual(q.v.map(v=>[v.k,v.n,v.g]),f.variants.map(v=>[v.key,v.name,v.weight]));A.equal(q.v.reduce((a,v)=>a+v.g,0),100);A.equal(q.r.reduce((a,w)=>a+w[1],0),100);
 for(const [i,v] of f.variants.entries()){const {k,n,g:w,waffen,a,...x}=q.v[i];A.deepEqual([waffen,a,x],[v.weapons,v.skills,v.special||{}],v.name);A.equal((waffen||q.waffen).reduce((s,w)=>s+w[1],0),100);for(const s of a)A.ok(g.NPC_K[s]||['riposte','abwehrstoss'].includes(s),s);for(const p of ['m1','w1'])A.ok(pics[`img/npc/${f.id.slice(4)}/${g.NPC_BILDNAME(v.name)}_${p}.webp`],v.name);A.equal(g.npcFamilieZu(v.name)?.v?.n,v.name)}}
for(const [n,f] of [['Rebellin','Rebell'],['Aufständischer','Rebell'],['Ork-Krieger','Ork'],['Vampirin','Vampir'],['Meerjungfrau',null],['Vampirfürst',null],['Norkfischer',null],['Goblin','Goblin'],['Oger','Oger'],['Kobold','Kobold'],['Werwölfin','Werwolf'],['Kriegsrichterin','Kriegsrichter'],['Kurierreiter','Kavallerist']])A.equal(g.npcFamilieZu(n)?.f.n||null,f,n);
const zufall=g.math.random;
function auf(fam,v,L=5){g.math.random=zufall;g.S().combat=null;Object.assign(g.H(),{hp:200,mana:20,hc:{},level:L});g.startCombat([{name:'Probe',tier:'normal',level:L}]);const c=g.C(),e=g.mkEnemy({name:g.NPC_FAM[fam].n,tier:'normal',level:L});A.ok(g.npcAuftritt(e,{fam,var:v}));A.ok(g.npcGearValid(e.npcGear));A.ok(pics[g.foeImg(e)]);
 c.en=[e];c.round=1;c.g.t={};delete c.g.combat2;delete c.g.z;c.g.h=[0,0];delete c.g.cp;c.allies=[];e.x=3;e.y=3;e.sz=1;c.lighting=g.rc11CombatLighting(null);g.math.random=()=>.6;return [c,e,g.npcZ(e)]}
const nr=()=>{const c=g.C();c.round++;g.npcPhase(c)},zug=e=>g.npcZug(g.C(),e,false),hp=()=>g.H().hp;
const dazu=(fam,v,x,y,L=5)=>{const r=g.math.random;g.math.random=zufall;const e=g.mkEnemy({name:g.NPC_FAM[fam].n,tier:'normal',level:L});A.ok(g.npcAuftritt(e,{fam,var:v}));Object.assign(e,{x,y,sz:1});g.C().en.push(e);g.math.random=r;return e};
{ // Rebell: Signal, Unterbrechung, Obergrenze; der Kurier lässt sich nicht stören
 const [c,e,z]=auf('NPC-059','STEIN');c.round=2;g.npcPhase(c);A.equal(zug(e),true);A.match(g.npcAbsicht(e),/Signal/);nr();A.equal(zug(e),true);A.equal(c.en.length,2);A.equal(c.en[1].summon,1);c.en[1].hp=0;z.cd={};nr();zug(e);A.ok(!z.signal,'einmal je Kampf');
 const [c1,e1,z1]=auf('NPC-059','STEIN');c1.round=2;g.npcPhase(c1);zug(e1);e1.hp--;nr();A.ok(!z1.signal);zug(e1);A.equal(c1.en.length,1);
 const [c2,e2,z2]=auf('NPC-059','KURIER');c2.round=2;g.npcPhase(c2);zug(e2);e2.hp--;nr();A.ok(z2.signal);zug(e2);A.equal(c2.en.length,2);
 const [c3,e3,z3]=auf('NPC-059','AUFWIEGLER');for(let i=0;i<4;i++){z3.cd={};nr();zug(e3)}A.equal(c3.npcSignale,2);A.ok(c3.en.length<=3);
}
{ // Kavallerist: Bahn leuchtet, trifft und stößt; daneben passiert nichts, ein Hindernis wirft ihn ab
 const [c,e,z]=auf('NPC-060','LEICHT');c.g.h=[2,2];e.x=5;e.y=5;g.npcPhase(c);A.equal(zug(e),true);A.match(g.npcAbsicht(e),/Anlauf/);A.match(g.npcFeld(c,2,2),/npc-wucht/);const h=hp();A.equal(h,200);nr();zug(e);A.ok(hp()<h);A.notDeepEqual(plain(c.g.h),[2,2]);
 const [c1,e1]=auf('NPC-060','LEICHT');c1.g.h=[2,2];e1.x=5;e1.y=5;g.npcPhase(c1);zug(e1);c1.g.h=[2,5];nr();zug(e1);A.equal(hp(),200);A.ok(e1.x<5);
 const [c2,e2]=auf('NPC-060','LANZE');c2.g.h=[1,1];e2.x=5;e2.y=5;g.npcPhase(c2);zug(e2);c2.g.t['3,3']='deckung';const a=e2.hp;nr();zug(e2);A.equal(hp(),200);A.ok(e2.hp<a);A.ok(e2.cond.stunned);
}
{ // Kriegsrichter: nur der Verstoß wird bestraft, einmal, und das Verbot verstreicht
 for(const v of ['ANKLAEGER','URTEIL','EID','VOLLSTRECKER'])for(const art of ['waffe','zauber','schritt']){const [c,e]=auf('NPC-061',v);c.g.h=[2,2];g.npcPhase(c);A.equal(zug(e),true);A.ok(c.npcVerbot);A.ok(g.npcEigenChips(c,e,g.npcZ(e)).join().includes('verbietet'));c.npcVerbot.art=art;g.math.random=()=>.95;for(const x of ['waffe','zauber','schritt'])if(x!==art)g.npcVerstoss(x);A.equal(hp(),200);const m=g.H().mana;g.npcVerstoss(art);A.ok(hp()<200,v);const h=hp();g.npcVerstoss(art);A.equal(hp(),h);if(v==='EID')A.equal(g.H().mana,m-3);if(v==='ANKLAEGER')A.ok(g.H().hc.marked)}
 const [c,e]=auf('NPC-061','URTEIL');g.npcPhase(c);c.g.h=[1,1];zug(e);A.ok(c.npcVerbot);c.npcVerbot.art='schritt';g.npcHeldBewegt(c,[1,1],[[1,2]]);A.ok(hp()<200);
 const [c1,e1]=auf('NPC-061','URTEIL');g.npcPhase(c1);zug(e1);nr();A.ok(!c1.npcVerbot);A.equal(hp(),200);
}
{ // Vampir: gilt als untot, Biss heilt, Nebel hält fast alles ab außer Licht
 const [c,e,z]=auf('NPC-062','KANAL');A.equal(g.isUndead(e),true);c.g.h=[2,2];e.hp=Math.floor(e.max*.8);const a=e.hp;g.math.random=()=>.95;g.npcPhase(c);z.cd.blutender_schnitt=9;zug(e);A.ok(hp()<200);A.ok(e.hp>a);
 const [c1,e1,z1]=auf('NPC-062','NEBEL');e1.hp=Math.floor(e1.max*.6);g.npcPhase(c1);A.equal(zug(e1),true);A.ok(z1.nebel);A.ok(g.npcSchadenRein(e1,20,'phys')<=5);A.equal(g.npcSchadenRein(e1,20,'licht'),20);A.equal(g.npcSchadenRein(e1,20,'phys'),20);
}
{ // Werwolf: ein Zug Verwandlung mit Schwäche, danach stärker und schneller
 const [c,e,z]=auf('NPC-063','GRAU'),s=g.npcSchritt(e),f=g.npcTon(c,e,null).flat;e.hp=Math.floor(e.max*.4);e.cond.burning=2;g.npcPhase(c);const a=e.hp;A.equal(zug(e),true);A.equal(e.hp,a,'Feuer hält die Heilung auf');A.match(g.npcAbsicht(e),/verwandelt/);A.equal(hp(),200);A.equal(g.npcSchadenRein(e,10,'phys'),15);nr();zug(e);A.ok(z.wild);A.equal(g.npcSchadenRein(e,10,'phys'),10);A.equal(g.npcSchritt(e),s+1);A.equal(g.npcTon(c,e,null).flat,f+2);
 delete e.cond.burning;e.hp=5;nr();zug(e);A.ok(e.hp>5);
 const [c1,e1]=auf('NPC-063','RUDEL');e1.hp=5;g.npcPhase(c1);zug(e1);nr();zug(e1);A.equal(c1.en.length,2);A.equal(c1.en[1].npcHerr,e1.id);
}
{ // Ork und Goblin: Nähe zählt; der letzte Goblin läuft
 const [c,e]=auf('NPC-064','SPALTER'),f=g.npcTon(c,e,null),o=dazu('NPC-064','BRECHER',3,4),q=g.npcTon(c,e,null);A.deepEqual([q.flat-f.flat,q.hit-f.hit],[2,1]);o.x=6;o.y=6;A.equal(g.npcTon(c,e,null).flat,f.flat);
 const [c1,e1]=auf('NPC-065','SCHROTT');c1.g.h=[2,2];const t0=g.npcTon(c1,e1,null),b=dazu('NPC-065','PILZ',2,3),t1=g.npcTon(c1,e1,null);A.deepEqual([t1.flat-t0.flat,t1.hit-t0.hit],[1,1]);g.npcPhase(c1);zug(e1);b.hp=0;let n=0;while(e1.hp>0&&n++<12){c1.g.h=[2,2];nr();zug(e1)}A.equal(e1.fled,1);
 const [c2,e2,z2]=auf('NPC-065','SCHROTT');g.npcPhase(c2);zug(e2);A.ok(!z2.lauf,'ein einzelner Goblin kämpft erst');
}
{ // Oger: ausholen, dann trifft es die Felder; wer weggeht, bleibt heil
 for(const [v,weit] of [['KEULE',1],['FELS',1],['LAST',0],['KETTE',0]]){const [c,e,z]=auf('NPC-066',v);if(v==='FELS')c.g.h=[0,3];else c.g.h=[2,2];for(const k of g.NPC_FAM['NPC-066'].v.flatMap(x=>x.a))z.cd[k]=99;g.npcPhase(c);A.equal(zug(e),true);A.equal(hp(),200);A.match(g.npcAbsicht(e),/holt aus/);A.match(g.npcFeld(c,...c.g.h),/npc-wucht/);nr();zug(e);A.ok(hp()<200,v);
  z.cd.schlag=0;nr();c.g.h=v==='FELS'?[0,3]:[2,2];zug(e);const h=hp();A.ok(z.schlag);c.g.h=[6,6];nr();zug(e);A.equal(hp(),h);A.ok(!g.npcFeld(c,2,2).includes('wucht'))}
}
{ // Kobold: Dunkelheit einmal, Licht-Schaden macht wieder hell; Draht hält fest
 const [c,e,z]=auf('NPC-067','LICHT');A.ok(!g.npcTon(c,e,null).plus2);g.npcPhase(c);A.equal(zug(e),true);A.equal(c.lighting.dark,true);A.deepEqual(plain(g.npcTon(c,e,null).plus2),[1,4]);g.hitEnemy(e,1,'licht',{});A.equal(!!c.lighting.dark,false);
 const [c1,e1,z1]=auf('NPC-067','DRAHT');c1.g.h=[1,1];e1.x=5;e1.y=5;for(let i=0;i<6;i++){z1.cd={licht_loeschen:99};g.npcPhase(c1);zug(e1);c1.round++}const d=g.npcFelder(c1,'draht');A.ok(d.length>=1&&d.length<=3);A.match(g.npcFeld(c1,d[0].x,d[0].y),/npc-rune/);g.npcMinenTritt(c1,[[d[0].x,d[0].y]]);A.ok(c1.scRooted>0);
}
{ // Meervolk: Flut stärkt und heilt, außerhalb nicht; die Flut verläuft sich
 const [c,e]=auf('NPC-068','RIFF');c.g.h=[1,1];const f=g.npcTon(c,e,null).flat;g.npcPhase(c);A.equal(zug(e),true);A.ok(g.npcImWasser(c,e.x,e.y));A.equal(g.npcTon(c,e,null).flat,f+2);e.hp=5;nr();A.ok(e.hp>5);e.x=6;e.y=6;const h=e.hp;nr();A.equal(e.hp,h);for(let i=0;i<5;i++)nr();A.equal(g.npcFelder(c,'flut').length,0);
 const [c1,e1,z1]=auf('NPC-068','TANG');c1.g.h=[2,2];c1.g.t['2,2']='wasser';z1.cd={flut:9,gezielter_stoss:9};g.npcPhase(c1);zug(e1);A.ok(c1.scRooted>0);
 const [c2,e2,z2]=auf('NPC-068','GEZEITEN');c2.g.h=[0,3];e2.x=4;z2.cd.flut=9;g.math.random=()=>.05;g.npcPhase(c2);zug(e2);A.ok(g.dHero(e2)<4);
}
console.log('PASS NPC-059 bis 068 · Rebell, Kavallerist, Kriegsrichter, Vampir, Werwolf, Ork, Goblin, Oger, Kobold, Meervolk');
