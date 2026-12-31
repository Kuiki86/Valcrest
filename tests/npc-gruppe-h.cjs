'use strict';
// Gruppe H (ab NPC-042): Werte wie im Entwurf, Porträts vorhanden, Schmuggler und Matrose halten ihre Regeln ein.
const A=require('node:assert/strict');
const host=require('./helpers/host.cjs'),g=host.load(['C','H','NPC_FAM','NPC_K','NPC_BILDNAME','npcZug','npcPhase','npcZ','npcAuftritt','npcGearValid','npcFamilieZu','npcGefallen','npcGearClaimVictory','npcProfileCombatStats','npcForderung','npcZahlen','npcFluchtText','npcAlarmDazu','npcAuftritte','npcEigenChips','npcNach','npcFeld','npcFelder','npcMinenTritt','npcAufstellung','npcTierZug','NPC_TIERART','npcDienerTakt','npcSchritt','hitEnemy','gCombat2Line','npcAbsicht','npcTon','npcHat','IT','mkEnemy','foeImg','startCombat','newGame']);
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
const dazu=(fam,v,x,y,L=5)=>{const r=g.math.random;g.math.random=zufall;const e=g.mkEnemy({name:g.NPC_FAM[fam].n,tier:'normal',level:L});A.ok(g.npcAuftritt(e,{fam,var:v}));Object.assign(e,{x,y,sz:1});g.C().en.push(e);g.math.random=r;return e};
// Der längste Variantenname zählt; neue Namen finden ihre Familie, alte bleiben
for(const [n,f] of [['Leibwächter','Leibwächter'],['Plünderer','Plünderer'],['Kopfgeldjäger','Kopfgeldjäger'],['Kopfgeldschütze','Kopfgeldjäger'],['Geldeintreiber','Geldeintreiber'],['Spion','Spion'],['Kurier','Spion'],['Jäger','Jäger'],['Bandit','Bandit'],['Stadtwache','Stadtwache']])A.equal(g.npcFamilieZu(n)?.f.n,f,n);
{ // Leibwächter: fängt je Runde einen Treffer ab, solange er neben dem Schützling steht
 const [c,e,z]=auf('NPC-044','GEGEN'),t=dazu('NPC-023','FLUCHWIRKER',4,4);dazu('NPC-001','FAUST',6,6);g.npcPhase(c);A.equal(z.schuetzling,t.id,'am liebsten einen Zauberkundigen');const hp=t.hp;g.hitEnemy(t,6,'arkan',{});A.equal(t.hp,hp);A.equal(e.hp<e.max,true);const w=e.hp;g.hitEnemy(t,6,'arkan',{});A.ok(t.hp<hp);A.equal(e.hp,w);
 nr();e.x=0;e.y=4;const h2=t.hp;g.hitEnemy(t,4,'arkan',{});A.ok(t.hp<h2,'weggelockt');A.equal(zug(e),true);A.ok(Math.max(Math.abs(e.x-t.x),Math.abs(e.y-t.y))<4,'er kehrt zurück');
 const [c1,e1]=auf('NPC-044','ABFANG'),t1=dazu('NPC-001','FAUST',4,4);g.npcPhase(c1);for(let i=0;i<2;i++)g.hitEnemy(t1,3,'arkan',{});A.equal(t1.hp,t1.max);g.hitEnemy(t1,3,'arkan',{});A.ok(t1.hp<t1.max);
 const [c2,e2]=auf('NPC-044','SCHILD'),t2=dazu('NPC-001','FAUST',4,4);g.npcPhase(c2);g.hitEnemy(t2,8,'arkan',{});A.equal(e2.max-e2.hp,Math.ceil((8)/2));
 const [c3,e3]=auf('NPC-044','ABFANG');g.npcPhase(c3);A.equal(zug(e3),false,'allein kämpft er wie jeder andere');A.equal(c3.npcWacht,1);e3.hp=0;g.npcPhase(c3);A.ok(!c3.npcWacht);
 const [c4,e4]=auf('NPC-044','EVAK'),t4=dazu('NPC-001','FAUST',1,1);t4.hp=2;g.npcPhase(c4);zug(e4);A.ok(Math.max(t4.x,t4.y)>1,'er bringt ihn weg');
}
{ // Plünderer: nimmt die bessere Waffe eines Gefallenen, ohne sie zu verdoppeln; besiegt gehört sie dem Helden
 g.S().inv.items=[]; // earlier items were made with a fixed die and share one uid
 const dolch=q=>{q.npcGear.items.find(i=>i.uid===q.npcGear.slots.main).def='dolch'};const [c,e,z]=auf('NPC-045','FLEDDER'),t=dazu('NPC-005','SCHWER',4,4);dolch(e);const w=t.npcGear.items.find(i=>i.uid===t.npcGear.slots.main);e.hp-=4;const hp=e.hp;t.hp=0;g.npcPhase(c);A.equal(zug(e),true);A.equal(z.raub,w.uid);A.equal(e.npcGear.slots.main,w.uid);A.ok(g.npcGearValid(e.npcGear)&&g.npcGearValid(t.npcGear));A.ok(!t.npcGear.items.some(i=>i.uid===w.uid));A.ok(e.hp>hp);A.ok(g.npcProfileCombatStats(e));A.ok(g.npcProfileCombatStats(t));
 A.ok(g.npcEigenChips(c,e,z).includes('mit geplünderter Waffe'));e.hp=0;const n=()=>g.S().inv.items.filter(i=>i.uid===w.uid).length;if(!n())g.npcPhase(c);A.equal(n(),1);const q=g.npcGearClaimVictory(c);A.equal(q.ok,true);A.equal(n(),1);A.equal(new Set(g.S().inv.items.map(i=>i.uid)).size,g.S().inv.items.length);
 { // auch wenn der letzte Schlag den Kampf beendet und die Beute zuerst verteilt wird
  const [c1,e1,z1]=auf('NPC-045','RUINEN'),t1=dazu('NPC-005','SCHWER',4,4);dolch(e1);t1.hp=0;g.npcPhase(c1);zug(e1);const u=z1.raub;A.ok(u);e1.hp=0;g.math.random=()=>.01;A.equal(g.npcGearClaimVictory(c1).ok,true);e1.npcAbgerechnet=1;g.npcGefallen(c1,e1);A.equal(g.S().inv.items.filter(i=>i.uid===u).length,1)}
 const [c2,e2,z2]=auf('NPC-045','RUINEN'),t2=dazu('NPC-003','UNBEWAFFNET',4,4);t2.hp=0;g.npcPhase(c2);zug(e2);A.ok(!z2.raub,'nichts Besseres da');
}
{ // Kopfgeldjäger: markiert, trifft härter, Abstand oder Tod lösen die Markierung
 const [c,e]=auf('NPC-046','NETZ');c.g.h=[1,1];g.npcPhase(c);zug(e);A.equal(c.npcSteckbrief,e.id);A.ok(g.H().hc.marked);A.deepEqual(plain(g.npcTon(c,e,null).plus2),[1,6]);for(let i=0;i<4;i++)nr();A.ok(g.H().hc.marked,'bleibt, solange er ihn sieht');
 e.x=6;e.y=6;nr();A.ok(!g.H().hc.marked);A.ok(!c.npcSteckbrief);A.ok(!g.npcTon(c,e,null).plus2);const [c1,e1]=auf('NPC-046','NETZ');c1.g.h=[1,1];g.npcPhase(c1);zug(e1);e1.hp=0;nr();A.ok(!g.H().hc.marked);
}
{ // Geldeintreiber: fordert, wartet, geht nach der Zahlung; sonst schlägt er zu
 const [c,e,z]=auf('NPC-047','PFAND');g.H().cu=1000;g.npcPhase(c);A.equal(zug(e),true);A.equal(g.npcForderung(c),250);nr();A.equal(zug(e),true);A.match(g.npcAbsicht(e),/fordert/);A.equal(g.npcZahlen(),true);A.equal(g.H().cu,750);A.equal(e.fled,1);A.equal(g.npcFluchtText(c),'Du hast bezahlt, und sie ziehen ab.');A.equal(g.npcZahlen(),false);
 const [c1,e1,z1]=auf('NPC-047','ZINS');g.H().cu=1000;g.npcPhase(c1);zug(e1);e1.hp-=1;nr();A.ok(!z1.fordert&&z1.wut);A.equal(g.npcForderung(c1),0);nr();nr();A.equal(g.npcTon(c1,e1,null).flat>=2,true);A.equal(g.H().cu,1000);
 const [c2,e2,z2]=auf('NPC-047','PFAND');g.H().cu=1000;g.npcPhase(c2);zug(e2);nr();zug(e2);nr();zug(e2);A.ok(z2.wut,'die Frist ist um');
 const [c3,e3,z3]=auf('NPC-047','PFAND');g.H().cu=5;g.npcPhase(c3);A.equal(zug(e3)===true&&!!z3.fordert,false,'bei leerem Beutel wird nicht gefordert');
 const [c4,e4]=auf('NPC-047','KASSE');const vor=g.H().cu;e4.hp=0;g.npcPhase(c4);A.equal(g.H().cu,vor+130);
 const [c5,e5,z5]=auf('NPC-047','KNECHT');z5.wut=1;e5.hp=5;g.npcPhase(c5);zug(e5);A.equal(e5.yielded,1);
}
{ // Spion: entkommt er, ist der nächste gewöhnliche Kampf im Bezirk um einen größer, danach nicht mehr
 const [c,e]=auf('NPC-048','HOF');c.round=3;for(let i=0;i<7&&!e.fled;i++){g.npcPhase(c);zug(e);c.round++}A.equal(e.fled,1);A.deepEqual(plain(g.S().flags.npcAlarm),{loc:g.S().loc,day:g.S().day});A.equal(g.npcFluchtText(c),'Alle Gegner sind entkommen.');
 g.math.random=zufall;const start=()=>{g.S().combat=null;g.H().hp=200;g.startCombat([{name:'Bandit',tier:'normal',level:5}],null,{npc:true});return g.C().en.filter(x=>!x.summon).length};g.S().loc='woanders';A.equal(start(),1);g.S().loc=g.S().flags.npcAlarm.loc;A.equal(start(),2);A.ok(!g.S().flags.npcAlarm);A.equal(start(),1);
 g.S().flags.npcAlarm={loc:g.S().loc,day:g.S().day-4};A.equal(start(),1);A.ok(!g.S().flags.npcAlarm);
}
{ // Grubenkämpfer: schleudert, am Rand tut es zusätzlich weh; der Star wird mit jedem Treffer stärker; die Kette zieht heran
 const wurf=(hx,ex)=>{const [c,e]=auf('NPC-049','RINGER');c.g.h=[hx,2];e.x=ex;e.y=2;g.math.random=()=>.3;g.npcPhase(c);const hp=g.H().hp;A.equal(zug(e),true);return[hp-g.H().hp,plain(c.g.h)]};const [frei,p]=wurf(2,3),[rand,q]=wurf(0,1);A.deepEqual(p,[0,2]);A.deepEqual(q,[0,2]);A.ok(rand>frei);
 const [c1,e1,z1]=auf('NPC-049','STAR');for(let i=0;i<6;i++)g.npcNach(c1,e1,{},3,false);A.equal(z1.jubel,4);A.equal(g.npcTon(c1,e1,null).flat>=4,true);
 const [c2,e2]=auf('NPC-049','KETTE');e2.x=4;c2.g.h=[1,3];g.math.random=()=>.05;g.npcPhase(c2);zug(e2);A.deepEqual(plain(c2.g.h),[3,3]);A.deepEqual(plain(g.npcTon(c2,auf('NPC-049','FAUST')[1],null).plus2),[1,4]);
}
for(const v of ['HUND','FALKE','RATTE','SCHLANGE']){ // Tierbändiger: das Tier ist von Anfang an da, der Befehl macht es schneller, ohne Bändiger läuft es davon
 const [c,e]=auf('NPC-050',v);g.math.random=zufall;g.npcAufstellung(c);const s=c.en.find(x=>x.npcTier);A.ok(s,v);A.equal(s.npcHerr,e.id);A.ok(require('node:fs').existsSync(require('node:path').join(__dirname,'..',g.foeImg(s))),g.foeImg(s));
 g.math.random=()=>.6;c.round=1;e.x=6;e.y=6;s.x=5;s.y=5;c.g.h=[0,0];g.npcPhase(c);A.equal(zug(e),true);A.equal(s.npcBefehl,1);const T=g.NPC_TIERART[s.npcTier];g.npcTierZug(c,s);const mit=Math.max(s.x,s.y);s.x=5;s.y=5;c.round=2;g.npcTierZug(c,s);A.ok(Math.max(s.x,s.y)>=mit);A.equal(Math.max(s.x,s.y),Math.max(1,5-T.mv));
 s.x=1;s.y=1;c.round=3;const hp=g.H().hp;g.math.random=()=>.95;g.npcTierZug(c,s);A.ok(g.H().hp<hp);e.hp=0;g.npcPhase(c);A.equal(s.hp,0);A.equal(s.fled,1);
}
{ // Brandstifter: erst Öl, einen Zug später Feuer; wer weggeht, bleibt heil; ohne ihn bleibt das Öl liegen
 for(const weg of [false,true]){const [c,e]=auf('NPC-051','FACKEL');c.g.h=[2,2];g.npcPhase(c);const hp=g.H().hp;A.equal(zug(e),true);A.equal(g.npcFelder(c,'oel').length,5);A.match(g.npcFeld(c,2,1),/data-art="oel"/);A.match(g.npcAbsicht(e),/zündet/);A.equal(g.npcFeld(c,3,3),'');A.equal(g.H().hp,hp);if(weg)c.g.h=[0,0];nr();A.equal(zug(e),true);A.equal(g.H().hp<hp,!weg);A.equal(!!g.H().hc.burning,!weg);A.equal(g.npcFelder(c,'brand').length,5);const h2=g.H().hp;g.H().hc={};nr();A.equal(g.H().hp<h2,!weg);nr();A.equal((c.npcBoden||[]).length,0)}
 const [c1,e1]=auf('NPC-051','OEL');c1.g.h=[3,1];g.npcPhase(c1);zug(e1);A.equal(g.npcFelder(c1,'oel').length>=8,true);const hp=g.H().hp;e1.hp=0;nr();nr();A.equal(g.H().hp,hp);
 const lunte=weg=>{const [c2,e2]=auf('NPC-051','LUNTE');c2.g.h=[2,2];const h=g.H().hp;g.npcPhase(c2);zug(e2);e2.x=6;e2.y=6;A.match(g.npcFeld(c2,3,3),/data-art="lunte"/);nr();A.equal(g.H().hp,h);if(weg)c2.g.h=[4,4];nr();A.equal((c2.npcBoden||[]).length,0);return h-g.H().hp};A.ok(lunte(false)>0);A.equal(lunte(true),0);
}
console.log('PASS Gruppe H · '+G.families.length+' Familien, Schmuggler, Matrose, Leibwächter, Plünderer, Kopfgeldjäger, Geldeintreiber, Spion, Grubenkämpfer, Tierbändiger, Brandstifter');
