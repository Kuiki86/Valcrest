'use strict';
// Gruppe I (ab NPC-052): Werte wie im Entwurf, Porträts vorhanden, Geräte, Barrikaden, Minen und Tunnel halten ihre Regeln ein.
const A=require('node:assert/strict');
const host=require('./helpers/host.cjs'),g=host.load(['C','H','NPC_FAM','NPC_K','NPC_BILDNAME','npcZug','npcPhase','npcZ','npcAuftritt','npcGearValid','npcFamilieZu','npcGefallen','npcGearClaimVictory','npcProfileCombatStats','npcForderung','npcZahlen','npcFluchtText','npcAlarmDazu','npcAuftritte','npcEigenChips','npcNach','npcFeld','npcFelder','npcMinenTritt','npcAufstellung','npcTierZug','NPC_TIERART','npcDienerTakt','npcSchritt','npcGeraetZug','npcBannerVon','npcViertel','npcGeraetVon','npcErreichbar','npcHindernis','gTer','gReach','hitEnemy','gCombat2Line','npcAbsicht','npcTon','npcHat','IT','mkEnemy','foeImg','startCombat','newGame']);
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
for(const [n,f] of [['Kommandant','Kommandant'],['Taktiker','Kommandant'],['Bannerträgerin','Bannerträger'],['Kerkermeister','Kerkermeister'],['Kampfkoch','Kampfkoch'],['Schmied','Schmied'],['Waffenschmied','Schmied']])A.equal(g.npcFamilieZu(n)?.f.n,f,n);
const einfach=(x,y)=>{const r=g.math.random;g.math.random=zufall;const m=g.mkEnemy({name:'Landstreicher',tier:'normal',level:5});Object.assign(m,{x,y,sz:1});g.C().en.push(m);g.math.random=r;return m};
{ // Kommandant: ankündigen, einen Zug später wirkt es; ein harter Treffer bricht den Befehl, ein leichter nicht
 const [c,e,z]=auf('NPC-054','ROTTE'),a=dazu('NPC-001','FAUST',4,4),m=einfach(4,3),db=m.db,vor=g.npcTon(c,a,null);g.npcPhase(c);A.equal(zug(e),true);A.match(g.npcAbsicht(e),/Befehl/);A.equal(g.npcTon(c,a,null).flat,vor.flat);e.hp-=1;nr();A.equal(zug(e),true);const nach=g.npcTon(c,a,null);A.deepEqual([nach.flat-vor.flat,nach.hit-vor.hit],[2,2]);A.equal(m.db,db+2);nr();nr();nr();A.equal(m.db,db);A.equal(g.npcTon(c,a,null).flat,vor.flat);
 const [c1,e1,z1]=auf('NPC-054','ROTTE');dazu('NPC-001','FAUST',4,4);g.npcPhase(c1);zug(e1);e1.hp-=g.npcViertel(e1);nr();A.ok(!z1.order);
 const [c2,e2]=auf('NPC-054','ORDONNANZ'),b=dazu('NPC-001','FAUST',4,4);g.npcPhase(c2);zug(e2);nr();zug(e2);A.ok(b.shield>0);
 const [c3,e3,z3]=auf('NPC-054','SIGNAL');g.npcPhase(c3);zug(e3);nr();g.math.random=()=>.5;zug(e3);A.equal(c3.en.length,2);A.equal(c3.en[1].name,'Soldat');A.equal(c3.en[1].summon,1);z3.cd={};nr();zug(e3);nr();zug(e3);A.equal(c3.en.length,2,'nur einmal');
 const [c4,e4]=auf('NPC-054','TAKTIKER');dazu('NPC-001','FAUST',1,1);g.math.random=()=>.95;g.npcPhase(c4);zug(e4);nr();const hp=g.H().hp;zug(e4);A.ok(g.H().hp<hp);
 const [c5,e5,z5]=auf('NPC-054','ROTTE');g.npcPhase(c5);zug(e5);A.ok(!z5.order,'allein gibt er keinen Befehl');
}
for(const v of ['MUT','SCHUTZ','STURM','TRAUER']){ // Banner: wirkt zwei Felder weit, lässt sich niederreißen und kommt nicht wieder
 const [c,e,z]=auf('NPC-055',v);g.npcPhase(c);A.equal(zug(e),true);const s=g.npcBannerVon(c,e);A.ok(s,v);A.ok(require('node:fs').existsSync(require('node:path').join(__dirname,'..',g.foeImg(s))));s.x=3;s.y=4;A.match(g.npcFeld(c,3,6),/npc-bannerfeld/);A.equal(g.npcFeld(c,0,4),'');A.equal(g.npcGeraetZug(c,s),true);
 const a=dazu('NPC-001','FAUST',4,4),f=dazu('NPC-001','FAUST',0,6);a.hp=5;f.hp=5;const w=()=>g.npcTon(c,a,null),w0=w(),f0=g.npcTon(c,f,null).flat;if(v==='TRAUER'){const t=dazu('NPC-001','DOLCH',5,5);t.hp=0}nr();
 if(v==='MUT'){A.equal(w().flat-w0.flat,2);A.equal(w().hit,w0.hit);A.equal(g.npcTon(c,f,null).flat,f0)}if(v==='STURM')A.deepEqual([w().flat-w0.flat,w().hit-w0.hit],[2,2]);if(v==='SCHUTZ'){A.ok(a.shield>0);A.ok(!(f.shield>0))}if(v==='TRAUER'){A.ok(a.hp>5);A.equal(f.hp,5);const h=a.hp;nr();A.equal(a.hp,h)}
 s.hp=0;nr();if(v==='MUT')A.equal(w().flat,w0.flat);zug(e);A.ok(!g.npcBannerVon(c,e));
}
{ // Kerkermeister: Ketten setzen fest und machen den Kettenwart stärker, Gitter lassen einen Weg frei
 const [c,e]=auf('NPC-056','KETTENWART');c.g.h=[2,2];g.math.random=()=>.05;g.npcPhase(c);A.equal(zug(e),true);A.ok(c.scRooted>0);A.deepEqual(plain(g.npcTon(c,e,null).plus2),[1,6]);delete c.scRooted;A.ok(!g.npcTon(c,e,null).plus2);
 const [c1,e1,z1]=auf('NPC-056','SCHLIESSER');c1.g.h=[2,2];for(let i=0;i<5;i++){z1.cd={festhaltegriff:99};g.npcPhase(c1);zug(e1);c1.round++;A.ok(g.npcErreichbar(c1,e1))}const n=Object.values(c1.g.t).filter(x=>x==='deckung').length;A.ok(n>=1&&n<=4);
}
{ // Kampfkoch: rührt einen Zug, dann essen Verwundete; jeder Schaden verschüttet das Essen
 const [c,e]=auf('NPC-057','VERSORGER'),a=dazu('NPC-001','FAUST',4,4);a.hp=5;a.cond.poisoned=2;g.npcPhase(c);A.equal(zug(e),true);A.match(g.npcAbsicht(e),/Kessel/);A.equal(a.hp,5);nr();zug(e);A.ok(a.hp>5);A.ok(!a.cond.poisoned);
 const [c1,e1,z1]=auf('NPC-057','KESSEL'),b=dazu('NPC-001','FAUST',4,4);b.hp=5;g.npcPhase(c1);zug(e1);e1.hp-=1;nr();A.ok(!z1.topf);zug(e1);A.equal(b.hp,5);
}
{ // Schmied: schärft, flickt, wirft Kohlen
 const [c,e]=auf('NPC-058','WAFFEN'),a=dazu('NPC-001','FAUST',4,4),f=g.npcTon(c,a,null).flat;g.npcPhase(c);A.equal(zug(e),true);A.equal(g.npcTon(c,a,null).flat,f+2);
 const [c1,e1]=auf('NPC-058','PANZER'),b=dazu('NPC-001','FAUST',4,4);b.hp=5;g.npcPhase(c1);zug(e1);A.ok(b.shield>0);
 const [c2,e2]=auf('NPC-058','GLUT');c2.g.h=[1,1];g.npcPhase(c2);A.equal(zug(e2),true);A.ok(g.npcFelder(c2,'brand').length>=2);const hp=g.H().hp;nr();A.ok(g.H().hp<hp);c2.g.h=[0,0];g.H().hc={};const h2=g.H().hp;c2.npcBoden=c2.npcBoden.filter(q=>q.x||q.y);nr();A.equal(g.H().hp,h2);
}
console.log('PASS Gruppe I · '+G.families.length+' Familien, Ingenieur, Sappeur, Kommandant, Bannerträger, Kerkermeister, Kampfkoch, Schmied');
