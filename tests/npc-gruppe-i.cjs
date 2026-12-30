'use strict';
// Gruppe I (ab NPC-052): Werte wie im Entwurf, Porträts vorhanden, Geräte, Barrikaden, Minen und Tunnel halten ihre Regeln ein.
const A=require('node:assert/strict');
const host=require('./helpers/host.cjs'),g=host.load(['C','H','NPC_FAM','NPC_K','NPC_BILDNAME','npcZug','npcPhase','npcZ','npcAuftritt','npcGearValid','npcFamilieZu','npcGefallen','npcGearClaimVictory','npcProfileCombatStats','npcForderung','npcZahlen','npcFluchtText','npcAlarmDazu','npcAuftritte','npcEigenChips','npcNach','npcFeld','npcFelder','npcMinenTritt','npcAufstellung','npcTierZug','NPC_TIERART','npcDienerTakt','npcSchritt','npcGeraetZug','npcGeraetVon','npcErreichbar','npcHindernis','gTer','gReach','hitEnemy','gCombat2Line','npcAbsicht','npcTon','npcHat','IT','mkEnemy','foeImg','startCombat','newGame']);
host.combat(g);g.U().sim=false;
const G=require('../integration/npc-encounter/group-i/variants.json'),pics=require('../integration/npc-encounter/group-g/portrait-manifest.json'),plain=x=>JSON.parse(JSON.stringify(x));
for(const f of G.families){const q=plain(g.NPC_FAM[f.id]);A.deepEqual([q.n,q.st,q.hp,q.mana,q.mv,q.min,q.fest,q.waffen,q.kram,q.orte,q.r],[f.name,['STR','GES','KON','INT','WEI','CHA'].map(k=>f.attributes[k]),f.hp,f.mana,f.move,f.minLevel,f.resist,f.weapons,f.carry,f.places,f.armor]);
 A.deepEqual(q.v.map(v=>[v.k,v.n,v.g]),f.variants.map(v=>[v.key,v.name,v.weight]));A.equal(q.v.reduce((a,v)=>a+v.g,0),100);A.equal(q.r.reduce((a,w)=>a+w[1],0),100);
 for(const [i,v] of f.variants.entries()){const {k,n,g:w,waffen,a,...x}=q.v[i];A.deepEqual([waffen,a,x],[v.weapons,v.skills,v.special||{}],v.name);A.equal((waffen||q.waffen).reduce((s,w)=>s+w[1],0),100);for(const s of a)A.ok(g.NPC_K[s],s);for(const p of ['m1','w1'])A.ok(pics[`img/npc/${f.id.slice(4)}/${g.NPC_BILDNAME(v.name)}_${p}.webp`],v.name)}}
for(const [n,f] of [['Hextech-Ingenieur','Hextech-Ingenieur'],['Hextech-Schütze','Hextech-Schütze'],['Drohnenführer','Hextech-Ingenieur'],['Sappeur','Sappeur'],['Minenleger','Sappeur']])A.equal(g.npcFamilieZu(n)?.f.n,f,n);
const zufall=g.math.random;
function auf(fam,v,L=5){g.math.random=zufall;g.S().combat=null;Object.assign(g.H(),{hp:200,hc:{},level:L});g.startCombat([{name:'Probe',tier:'normal',level:L}]);const c=g.C(),e=g.mkEnemy({name:g.NPC_FAM[fam].n,tier:'normal',level:L});A.ok(g.npcAuftritt(e,{fam,var:v}));A.ok(g.npcGearValid(e.npcGear));A.ok(pics[g.foeImg(e)]);
 c.en=[e];c.round=1;c.g.t={};delete c.g.combat2;delete c.g.z;c.g.h=[0,0];delete c.g.cp;c.allies=[];e.x=3;e.y=3;e.sz=1;g.math.random=()=>.6;return [c,e,g.npcZ(e)]}
const nr=()=>{const c=g.C();c.round++;g.npcPhase(c)},zug=e=>g.npcZug(g.C(),e,false);
const dazu=(fam,v,x,y,L=5)=>{const r=g.math.random;g.math.random=zufall;const e=g.mkEnemy({name:g.NPC_FAM[fam].n,tier:'normal',level:L});A.ok(g.npcAuftritt(e,{fam,var:v}));Object.assign(e,{x,y,sz:1});g.C().en.push(e);g.math.random=r;return e};
for(const v of ['GESCHUETZ','DROHNE','SPULE','REPARATUR']){ // Ingenieur: ein Gerät zugleich, höchstens zwei je Kampf; es verstummt mit ihm
 const [c,e,z]=auf('NPC-052',v);g.npcPhase(c);A.equal(zug(e),true);const s=g.npcGeraetVon(c,e);A.ok(s,v);A.equal(s.construct,true);A.equal(s.summon,1);A.ok(require('node:fs').existsSync(require('node:path').join(__dirname,'..',g.foeImg(s))));nr();zug(e);A.equal(c.en.length,2);
 g.math.random=()=>.95;c.g.h=[s.x>2?s.x-2:s.x+2,s.y];const hp=g.H().hp,ort=[s.x,s.y];A.equal(g.npcGeraetZug(c,s),true);if(v==='SPULE'){A.equal(g.H().hp,hp);A.match(g.npcFeld(c,...c.g.h),/npc-entladung/);A.match(g.npcAbsicht(s),/entlädt/);A.equal(g.npcGeraetZug(c,s),true)}A.ok(g.H().hp<hp,v);if(v!=='DROHNE')A.deepEqual([s.x,s.y],ort);
 if(v==='REPARATUR'){s.hp=2;nr();zug(e);A.ok(s.hp>2)}
 s.hp=0;z.cd={};nr();zug(e);A.ok(g.npcGeraetVon(c,e));g.npcGeraetVon(c,e).hp=0;z.cd={};nr();zug(e);A.ok(!g.npcGeraetVon(c,e),'kein drittes');
 const [c1,e1]=auf('NPC-052',v);g.npcPhase(c1);zug(e1);const s1=g.npcGeraetVon(c1,e1);e1.hp=0;nr();A.equal(s1.hp,0);
}
{ // Spule: außerhalb von zwei Feldern passiert nichts
 const [c,e]=auf('NPC-052','SPULE');g.npcPhase(c);zug(e);const s=g.npcGeraetVon(c,e);s.x=0;s.y=0;c.g.h=[3,3];g.npcGeraetZug(c,s);const hp=g.H().hp;g.npcGeraetZug(c,s);A.equal(g.H().hp,hp);
}
{ // Barrikadenbauer: versperrt den Weg, aber nie ganz; höchstens vier
 const [c,e,z]=auf('NPC-053','BARRIKADE');e.x=4;e.y=4;c.g.h=[1,1];let n=0;for(let i=0;i<8;i++){z.cd={};g.npcPhase(c);zug(e);c.round++;A.ok(g.npcErreichbar(c,e),'es bleibt ein Weg')}n=Object.values(c.g.t).filter(x=>x==='deckung').length;A.ok(n>=1&&n<=4);
 const [c1]=auf('NPC-053','BARRIKADE');const weg=g.npcHindernis(c1,2,2);A.equal(g.gTer(2,2),'deckung');weg();A.equal(g.gTer(2,2),null);
}
{ // Minen: sichtbar, höchstens drei, lösen auch im Vorbeigehen aus
 const [c,e,z]=auf('NPC-053','MINE');e.x=4;e.y=4;c.g.h=[0,0];for(let i=0;i<6;i++){z.cd={};g.npcPhase(c);zug(e);c.round++}const m=g.npcFelder(c,'mine');A.equal(m.length,3);A.match(g.npcFeld(c,m[0].x,m[0].y),/npc-rune/);const hp=g.H().hp;c.g.h=[6,6];g.npcMinenTritt(c,[[m[0].x,m[0].y],[6,6]]);A.ok(g.H().hp<hp);A.equal(g.npcFelder(c,'mine').length,2);const h2=g.H().hp;g.npcMinenTritt(c,[[6,5]]);A.equal(g.H().hp,h2);
}
{ // der Weg führt um eine Mine herum, das Feld selbst bleibt wählbar
 const [c,e]=auf('NPC-053','MINE');e.x=4;e.y=4;c.g.h=[0,0];c.npcBoden=[{x:1,y:1,art:'mine',r:1,bis:99,von:e.id}];const wege={};const r=g.gReach(0,0,4,'hero',wege);A.ok(r['1,1']!=null);for(const [k,w] of Object.entries(wege))if(k!=='1,1')A.ok(!w.some(p=>p[0]===1&&p[1]===1),k);
}
{ // Tunnelgräber: bricht neben dem Helden hervor; Mauerbrecher beschädigt die Rüstung und stößt
 const [c,e]=auf('NPC-053','TUNNEL');e.x=5;e.y=5;c.g.h=[1,1];g.math.random=()=>.95;const hp=g.H().hp;g.npcPhase(c);A.equal(zug(e),true);A.ok(Math.max(Math.abs(e.x-1),Math.abs(e.y-1))===1);A.ok(g.H().hp<hp);
}
console.log('PASS Gruppe I · '+G.families.length+' Familien, Ingenieur, Sappeur');
