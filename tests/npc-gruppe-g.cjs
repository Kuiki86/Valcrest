'use strict';
// Gruppe G (ab NPC-032): Werte wie im Entwurf, alle Porträts vorhanden, der Dämonenbeschwörer hält seine Regeln ein.
const A=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const host=require('./helpers/host.cjs'),g=host.load(['C','H','NPC_FAM','NPC_K','NPC_BILDNAME','NPC_DAEMONEN','npcZug','npcPhase','npcZ','npcV','npcDaemonZug','npcDaemonVon','npcTorTritt','npcFeld','npcAuftritt','npcGearValid','npcFamilieZu','npcViertel','npcSchritt','npcGearClaimVictory','npcIstKult','npcEntladung','npcRuht','npcSchadenRein','npcHeldTrifft','npcEigenChips','hitEnemy','npcGeistWirt','rc11ForcedHeroMove','npcAbsicht','npcGewicht','npcTon','npcStarr','mkEnemy','foeImg','startCombat','newGame','enemyTurn']);
host.combat(g);
const G=require('../integration/npc-encounter/group-g/variants.json'),pics=require('../integration/npc-encounter/group-g/portrait-manifest.json'),wurzel=path.join(__dirname,'..'),plain=x=>JSON.parse(JSON.stringify(x));
A.equal(Object.keys(pics).length,392);for(const [f,h] of Object.entries(pics))A.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(wurzel,f))).digest('hex'),h,f);
for(const f of G.families){const q=plain(g.NPC_FAM[f.id]);
 A.deepEqual([q.n,q.st,q.hp,q.mana,q.mv,q.min,q.fest,q.waffen,q.kram,q.orte,f.armor?q.r:undefined],[f.name,['STR','GES','KON','INT','WEI','CHA'].map(k=>f.attributes[k]),f.hp,f.mana,f.move,f.minLevel,f.resist,f.weapons,f.carry,f.places,f.armor]);
 A.deepEqual(q.v.map(v=>[v.k,v.n,v.g]),f.variants.map(v=>[v.key,v.name,v.weight]));A.equal(q.v.reduce((a,v)=>a+v.g,0),100);A.equal(q.r.reduce((a,w)=>a+w[1],0),100);for(const v of q.v)A.equal((v.waffen||q.waffen).reduce((a,w)=>a+w[1],0),100,v.n);
 for(const v of f.variants)for(const p of ['m1','w1'])A.ok(pics[`img/npc/${f.id.slice(4)}/${g.NPC_BILDNAME(v.name)}_${p}.webp`],v.name);
 if(f.id!=='NPC-032'){for(const [i,v] of f.variants.entries()){const {k,n,g:w,waffen,a,...x}=q.v[i];A.deepEqual([waffen,a,x],[v.weapons,v.skills,v.special||{}],v.name);for(const s of a)A.ok(g.NPC_K[s],s)}continue}
 for(const [i,v] of f.variants.entries())A.deepEqual([q.v[i].daemon,q.v[i].ruf,q.v[i].blutruf,q.v[i].tor],[v.demon,v.mana,v.hpPct,v.gateRounds]);}
for(const k of Object.keys(g.NPC_DAEMONEN))for(const p of ['m1','w1'])A.ok(pics[`img/npc/070/${k}_${p}.webp`],k);
for(const [n,v] of [['Dämonenbeschwörer',null],['Eine Dämonenbeschwörerin',null],['Impmeister','IMPMEISTER'],['Portalknecht','PORTALKNECHT']]){const q=g.npcFamilieZu(n);A.equal(q.f.n,'Dämonenbeschwörer');A.equal(q.v?.k??null,v)}
const zufall=g.math.random;
function auf(v,L=5,fam='NPC-032'){g.math.random=zufall;g.S().combat=null;Object.assign(g.H(),{hp:200,hc:{},level:L});g.startCombat([{name:'Probe',tier:'normal',level:L}]);const c=g.C(),e=g.mkEnemy({name:g.NPC_FAM[fam].n,tier:'normal',element:'phys',level:L});A.ok(g.npcAuftritt(e,{fam,var:v}));A.ok(g.npcGearValid(e.npcGear));
 c.en=[e];c.round=2;c.g.t={};delete c.g.combat2;delete c.g.z;c.g.h=[0,0];delete c.g.cp;c.allies=[];e.x=4;e.y=4;e.sz=1;g.math.random=()=>.5;return [c,e,g.npcZ(e)]}
const nr=()=>{const c=g.C();c.round++;g.npcPhase(c)},zug=e=>g.npcZug(g.C(),e,false);
{ // Kreis: ein ganzer Zug, sichtbar, der Dämon erst im nächsten
 const [c,e,z]=auf('IMPMEISTER'),m=e.npcProfile.mana;g.npcPhase(c);A.equal(zug(e),true);A.equal(c.en.length,1);A.equal(e.npcProfile.mana,m-3);A.match(g.npcFeld(c,...z.bund.wo),/npc-rune/);
 g.S().combat=plain(c);const c2=g.C(),e2=c2.en[0];nr();zug(e2);const s=g.npcDaemonVon(c2,e2);A.equal(s.name,'Glutimp');A.equal(s.summon,1);A.equal(s.max,14);A.equal(g.npcSchritt(s),4);A.equal(s.res.licht,-25);A.ok(pics[g.foeImg(s)]);A.ok(pics[g.foeImg(e2)]);
 A.equal(g.NPC_K.daemonenruf.tu(c2,e2,g.npcZ(e2)),undefined,'höchstens ein Dämon');
}
for(const wie of ['schlag','betäubt']){ // ein Viertel der LP oder Betäubung bricht das Ritual, das Mana ist weg
 const [c,e,z]=auf('HOELLENBINDER');g.npcPhase(c);zug(e);A.ok(z.bund);const m=e.npcProfile.mana;if(wie==='schlag')e.hp-=g.npcViertel(e);else e.cond.stunned=1;nr();A.ok(!z.bund);A.equal(e.npcProfile.mana,m);A.equal(c.en.length,1);
 const [c1,e1,z1]=auf('HOELLENBINDER');g.npcPhase(c1);zug(e1);e1.hp-=g.npcViertel(e1)-1;nr();A.ok(z1.bund,'ein leichter Treffer bricht es nicht');
}
const mitDaemon=(v,L)=>{const [c,e,z]=auf(v,L);g.npcPhase(c);zug(e);nr();zug(e);const s=g.npcDaemonVon(c,e);A.ok(s,v);return [c,e,z,s]};
{ // harter Schlag gegen den Beschwörer: der Dämon zögert genau einen Zug
 const [c,e,,s]=mitDaemon('HOELLENBINDER');s.x=1;s.y=1;e.hp-=g.npcViertel(e);nr();A.equal(g.npcDaemonZug(c,s,false),true);A.ok(!(c.scRooted>0));
 nr();g.math.random=()=>0;A.equal(g.npcDaemonZug(c,s,false),true);A.ok(c.scRooted>0,'Ketten halten fest');nr();delete c.scRooted;A.equal(g.npcDaemonZug(c,s,false),false,'Ketten nur alle drei Runden');
}
{ // stirbt der Beschwörer, ist der Dämon eine Gegnerphase frei und fällt über den Nächsten her, auch über Verbündete
 const [c,e,,s]=mitDaemon('IMPMEISTER'),x=g.mkEnemy({name:'Kumpan',tier:'normal',level:5});Object.assign(x,{x:5,y:5,sz:1});c.en.push(x);s.x=6;s.y=6;const hp=g.H().hp;e.hp=0;nr();A.ok(s.hp>0);A.equal(g.npcDaemonZug(c,s,false),true);A.ok(x.hp<x.max);A.equal(g.H().hp,hp);nr();A.equal(s.hp,0);
 for(const wie of ['fled','yielded']){const [c1,e1,,s1]=mitDaemon('IMPMEISTER');e1.hp=0;e1[wie]=1;nr();A.equal(s1.hp,0,'bei Flucht oder Aufgabe vergeht er sofort')}
}
{ // Paktopferer: zahlt mit LP statt Mana, opfert den Dämon unter der Hälfte
 const [c,e,z]=auf('PAKTOPFERER'),m=e.npcProfile.mana,hp=e.hp;g.npcPhase(c);zug(e);A.equal(e.npcProfile.mana,m);A.equal(e.hp,hp-Math.ceil(e.max*.2));nr();A.ok(z.bund,'der eigene Preis bricht das Ritual nicht');zug(e);const s=g.npcDaemonVon(c,e);A.equal(s.name,'Aschefresser');
 e.hp=Math.floor(e.max/2);const n=Math.ceil(s.hp/2),vor=e.hp;z.cd={};A.equal(g.NPC_K.daemonenopfer.tu(c,e,z),'zug');A.equal(s.hp,0);A.equal(e.hp,Math.min(e.max,vor+n));
}
{ // Portalknecht: Das Tor bringt nacheinander Imps, bis man hineintritt oder es zerfällt
 const [c,e,z,s]=mitDaemon('PORTALKNECHT');A.ok(z.tor);A.match(g.npcFeld(c,z.tor.x,z.tor.y),/npc-rune/);s.hp=0;nr();zug(e);const s2=g.npcDaemonVon(c,e);A.ok(s2&&s2!==s);
 c.g.h=[z.tor.x,z.tor.y];g.npcTorTritt(c);A.ok(!z.tor);A.equal(g.npcDaemonZug(c,s2,false),true,'zögert');s2.hp=0;nr();A.equal(g.npcDaemonVon(c,e),undefined);
 const [c1,e1,z1]=mitDaemon('PORTALKNECHT');for(let i=0;i<3;i++){nr();zug(e1)}A.ok(!z1.tor);
}
{ // keine Beute vom Dämon
 const [c,e,,s]=mitDaemon('IMPMEISTER');e.fled=1;e.hp=0;s.hp=0;A.equal(g.npcGearClaimVictory(c).items.length,0);
}
/* ---- weitere Gegner auf dasselbe Feld ---- */
const dazu=(fam,v,x,y,L=5)=>{g.math.random=zufall;const e=g.mkEnemy({name:g.NPC_FAM[fam].n,tier:'normal',level:L});A.ok(g.npcAuftritt(e,{fam,var:v}));Object.assign(e,{x,y,sz:1});g.C().en.push(e);g.math.random=()=>.5;return e};
for(const [n,f,v] of [['Kultist','Kultist',null],['Eine Kultistin','Kultist',null],['Hextech-Psycho','Hextech-Psycho',null],['Überladener','Hextech-Psycho','UEBERLADENER'],['Mönch','Mönch',null],['Nonne','Nonne',null],['Feldscher','Feldscher',null],['Seuchenarzt','Feldscher','SEUCHEN']]){const q=g.npcFamilieZu(n);A.equal(q?.f.n,f,n);A.equal(q.v?.k??null,v,n)}
{ // Kultist: allein kein Gesang; zu zweit zwei Runden, dann +2 Schaden; Sänger greifen nicht an
 const [c,a]=auf('AKOLYTH',5,'NPC-033');g.npcPhase(c);zug(a);A.ok(!c.npcGesang);
 const b=dazu('NPC-033','OPFERTRAEGER',5,3);nr();A.equal(zug(a),true);A.equal(zug(b),true);A.deepEqual(plain(c.npcGesang.von),[a.id,b.id]);nr();A.ok(c.npcGesang);A.equal(zug(a),true);nr();A.ok(!c.npcGesang);A.equal(g.npcZ(a).segen,1);A.equal(g.npcZ(b).segen,1);
 nr();zug(a);A.ok(!c.npcGesang,'nur einmal je Kampf');A.ok(g.npcTon(c,a,null).flat>=2);
}
{ // ein Treffer bricht den Gesang, neben dem Sektenwächter erst ein Viertel der LP; Mitläufer zählen mit
 const [c,a]=auf('AKOLYTH',5,'NPC-033'),b=dazu('NPC-033','OPFERTRAEGER',6,6);g.npcPhase(c);zug(a);b.hp-=1;nr();A.ok(c.npcGesang,'nur Sänger zählen');zug(b);b.hp-=1;nr();A.ok(!c.npcGesang);A.equal(g.npcZug(c,a,true),false);zug(a);A.ok(!c.npcGesang,'drei Runden Pause');
 const [c1,a1]=auf('AKOLYTH',5,'NPC-033');dazu('NPC-033','SEKTENWAECHTER',5,4);g.npcPhase(c1);zug(a1);a1.hp-=1;nr();A.ok(c1.npcGesang);a1.hp-=g.npcViertel(a1);nr();A.ok(!c1.npcGesang);
 const [c2,a2]=auf('AKOLYTH',5,'NPC-033'),m=(g.math.random=zufall,g.mkEnemy)({name:'Kultist',tier:'normal',level:5});Object.assign(m,{x:6,y:6,sz:1});c2.en.push(m);g.math.random=()=>.5;A.ok(g.npcIstKult(m));const db=m.db;g.npcPhase(c2);zug(a2);nr();zug(a2);nr();A.equal(m.db,db+2);
 const [c3,a3]=auf('MASKENPREDIGER',5,'NPC-033');dazu('NPC-001','FAUST',5,5);g.npcPhase(c3);zug(a3);A.ok(c3.npcGesang,'dem Prediger reicht ein Gefährte')
}
{ // Psycho: lädt sich auf, kündigt an, entlädt sich; wer weggeht, bekommt nichts ab; danach erschöpft
 for(const nah of [true,false]){const [c,e,z]=auf('KRISTALLRASER',5,'NPC-034');e.x=3;e.y=3;c.g.h=[6,6];const hp=g.H().hp;for(let i=1;i<=3;i++){nr();zug(e);A.equal(z.ladung,i)}nr();e.x=3;e.y=3;A.equal(zug(e),true);A.ok(z.entl);A.match(g.npcFeld(c,4,4),/npc-entladung/);A.equal(g.npcFeld(c,5,5),'');A.equal(g.H().hp,hp);
  c.g.h=nah?[4,4]:[5,5];const vor=e.hp;nr();A.equal(zug(e),true);A.equal(g.H().hp<hp,nah);A.equal(e.hp,vor-g.npcViertel(e));A.equal(z.ladung,0);nr();A.equal(zug(e),true,'erschöpft');nr();zug(e);A.equal(z.ladung,1)}
 const [c,e]=auf('UEBERLADENER',5,'NPC-034');nr();zug(e);nr();zug(e);A.ok(g.npcZ(e).entl);A.match(g.npcFeld(c,e.x-2,e.y),/npc-entladung/);
}
{ // Mönch: wechselt alle zwei Züge; Stein mindert, Welle kontert einmal je Runde
 const [c,e,z]=auf('FAUST',5,'NPC-035');e.x=1;e.y=0;const folge=[];for(let i=0;i<6;i++){nr();zug(e);folge.push(z.haltung)}A.equal(new Set(folge).size,2);A.equal(folge[0],folge[1]);A.notEqual(folge[1],folge[2]);A.equal(folge[2],folge[3]);
 z.haltung='stein';A.equal(g.npcSchadenRein(e,10),6);z.haltung='welle';A.equal(g.npcSchadenRein(e,10),10);const hp=g.H().hp;g.math.random=()=>.95;g.npcHeldTrifft(c,e);const eins=g.H().hp;A.ok(eins<hp);g.npcHeldTrifft(c,e);A.equal(g.H().hp,eins);z.haltung='stein';c.round++;g.npcHeldTrifft(c,e);A.equal(g.H().hp,eins);
}
{ // Nonne: je Zug ein Gebet, abwechselnd, sichtbar angekündigt
 const [c,e,z]=auf('HOSPIZ',5,'NPC-036'),x=dazu('NPC-001','FAUST',5,5);x.hp=4;const m=e.npcProfile.mana;nr();A.equal(zug(e),true);A.ok(x.shield>0);A.equal(x.hp,4);A.equal(e.npcProfile.mana,m-3);A.ok(g.npcEigenChips(c,e,z).includes('als Nächstes: Heilgebet'));const s=x.shield;nr();zug(e);A.ok(x.hp>4);A.equal(x.shield,s);
 const [c1,e1]=auf('GLOCKEN',5,'NPC-036'),p=dazu('NPC-001','FAUST',5,5),q=dazu('NPC-001','DOLCH',5,3);g.npcPhase(c1);zug(e1);A.ok(p.shield>0&&q.shield>0);
 const [c2,e2,z2]=auf('ORDEN',5,'NPC-036'),k=dazu('NPC-001','FAUST',5,5);k.cond.poisoned=2;k.hp=5;z2.gebet='heilung';g.npcPhase(c2);zug(e2);A.ok(!k.cond.poisoned);
 const [c3,e3]=auf('BUSS',5,'NPC-036');dazu('NPC-001','FAUST',5,5);const h=e3.hp;g.npcPhase(c3);zug(e3);A.equal(e3.hp,h-2);
 const [c4,e4]=auf('HOSPIZ',5,'NPC-036');g.npcPhase(c4);const v=e4.npcProfile.mana;zug(e4);A.equal(e4.npcProfile.mana,v,'allein und unverletzt betet sie nicht');
}
{ // Feldscher: geht hin, versorgt über zwei Runden, der Verwundete hält still, ein Treffer bricht ab
 const start=v=>{const [c,e,z]=auf(v,5,'NPC-037'),x=dazu('NPC-001','FAUST',5,5);x.hp=5;g.npcPhase(c);return[c,e,z,x]};
 {const [c,e,z,x]=start('WUNDARZT');A.equal(zug(e),true);A.equal(x.hp,5);A.equal(x.npcPflege,e.id);A.equal(g.npcRuht(c,x),true);nr();A.equal(zug(e),true);A.ok(x.hp>5);A.ok(!x.npcPflege);A.equal(g.npcRuht(c,{...x,npcPflege:e.id}),false)}
 {const [c,e,z,x]=start('WUNDARZT');zug(e);e.hp-=1;nr();A.ok(!z.pflege);A.ok(!x.npcPflege);A.equal(x.hp,5);const vor=x.hp;zug(e);A.equal(x.hp,vor)}
 {const [c,e,,x]=start('AMPUTATION');zug(e);A.ok(x.hp>5)}
 {const [c,e,,x]=start('SCHIENEN');x.cond.slowed=2;zug(e);nr();zug(e);A.ok(x.shield>0&&!x.cond.slowed)}
 {const [c,e]=auf('WUNDARZT',5,'NPC-037'),x=dazu('NPC-001','FAUST',0,5);x.hp=5;e.x=5;e.y=5;const d=Math.max(Math.abs(e.x-x.x),Math.abs(e.y-x.y));g.npcPhase(c);zug(e);A.ok(Math.max(Math.abs(e.x-x.x),Math.abs(e.y-x.y))<d,'er geht zum Verwundeten')}
}
{ // Absicht und Bilder: Sänger zeigen, dass sie singen; Mitläufer tragen ein festes Bild ihrer Familie; die Nonne zählt in der Gruppe einfach
 const [c,a]=auf('AKOLYTH',5,'NPC-033');dazu('NPC-033','OPFERTRAEGER',5,3);g.npcPhase(c);zug(a);A.match(g.npcAbsicht(a),/singt/);
 g.math.random=zufall;for(const n of ['Kultist','Nonne','Wundarzt','Mönch','Kultistin']){const m=g.mkEnemy({name:n,tier:'normal',level:5}),b=g.foeImg(m);A.ok(pics[b],n);A.equal(g.foeImg(m),b);if(n==='Kultistin')A.match(b,/_w1/);if(n==='Wundarzt')A.match(b,/wundarzt/)}
 A.ok(!pics[g.foeImg(g.mkEnemy({name:'Bandit',tier:'normal',level:5}))]);A.equal(g.npcGewicht(g.NPC_FAM['NPC-036'],12),1);A.equal(g.npcGewicht(g.NPC_FAM['NPC-032'],12),3);
}
{ // Geistermedium: der Geist stärkt einen Wirt, wechselt bei dessen Tod, Licht und der Tod des Mediums vertreiben ihn
 const [c,e,z]=auf('AHNEN',5,'NPC-038'),a=dazu('NPC-001','FAUST',5,5),b=dazu('NPC-001','DOLCH',5,3);b.hp=6;g.npcPhase(c);const m=e.npcProfile.mana;A.equal(zug(e),true);A.equal(e.npcProfile.mana,m-4);A.equal(a.npcGeist,e.id);const mit=g.npcTon(c,a,null).flat;A.ok(g.npcEigenChips(c,a,g.npcZ(a)).includes('besessen'));
 a.hp-=5;const h=a.hp;nr();A.ok(a.hp>h,'der Ahne nährt den Wirt');a.hp=0;nr();A.equal(b.npcGeist,e.id);A.ok(!a.npcGeist);A.equal(g.npcTon(c,b,null).flat>=2,true);A.ok(mit>=2);
 g.hitEnemy(b,1,'phys',{});A.ok(b.npcGeist);b.hp=9;g.hitEnemy(b,1,'licht',{});A.ok(!b.npcGeist);A.equal(z.geist,null);nr();A.equal(z.cd.geist>c.round,true);
 for(const [v,bleibt] of [['SPUK',false],['ANKER',true]]){const [c1,e1]=auf(v,5,'NPC-038'),w=dazu('NPC-001','FAUST',5,5);g.npcPhase(c1);zug(e1);A.ok(w.npcGeist);A.equal(w.shield>0,bleibt);e1.hp=0;nr();A.equal(!!w.npcGeist,bleibt,v)}
 const [c2,e2]=auf('TOTEN',5,'NPC-038'),w2=dazu('NPC-001','FAUST',5,5),t2=dazu('NPC-001','FAUST',5,3);t2.hp=0;g.npcPhase(c2);zug(e2);A.equal(w2.npcGeistP,3);
 const [c3,e3]=auf('AHNEN',5,'NPC-038');g.npcPhase(c3);zug(e3);A.equal(e3.npcGeist,e3.id,'allein nimmt es ihn selbst auf');
 const [c4,e4]=auf('AHNEN',5,'NPC-038'),m4=(g.math.random=zufall,g.mkEnemy)({name:'Bandit',tier:'normal',level:5});Object.assign(m4,{x:5,y:5,sz:1});c4.en.push(m4);g.math.random=()=>.5;const db=m4.db;g.npcPhase(c4);zug(e4);A.equal(m4.db,db+2);e4.hp=0;nr();A.equal(m4.db,db);
}
{ // Zeitwirker: markiert, trifft erst in der nächsten Gegnerphase, Weggehen genügt
 for(const weg of [false,true]){const [c,e]=auf('TAKT',5,'NPC-040');c.g.h=[2,2];const hp=g.H().hp;g.npcPhase(c);A.equal(zug(e),true);A.equal(g.H().hp,hp);A.match(g.npcFeld(c,2,3),/npc-zeitfeld/);A.equal(g.npcFeld(c,3,3),'');if(weg)c.g.h=[3,3];nr();A.equal(g.H().hp<hp,!weg);A.equal((c.npcZeit||[]).length,0);A.equal(!!g.H().hc.slowed,!weg)}
 const [c,e]=auf('NACHHALL',5,'NPC-040');c.g.h=[2,2];g.npcPhase(c);zug(e);nr();const hp=g.H().hp;A.equal(c.npcZeit.length,1);nr();A.ok(g.H().hp<hp);A.equal(c.npcZeit.length,0);
 const [c1,e1]=auf('AUGENBLICK',5,'NPC-040');g.npcPhase(c1);zug(e1);nr();A.ok(c1.npcTechnikSperre>c1.round);
 const [c2,e2,z2]=auf('SANDUHR',5,'NPC-040');g.npcPhase(c2);c2.g.h=[0,0];zug(e2);nr();zug(e2);const voll=e2.max;e2.hp=4;nr();zug(e2);A.equal(e2.hp,voll);e2.hp=4;nr();zug(e2);A.equal(e2.hp,4,'nur einmal')
}
{ // Gravitationswirker: zieht heran, stößt weg, an der Wand gibt es Schaden obendrauf
 const [c,e]=auf('SCHWEBER',5,'NPC-041');g.math.random=()=>.05;c.g.h=[0,4];let hp=g.H().hp;g.npcPhase(c);A.equal(zug(e),true);A.ok(g.H().hp<hp);A.deepEqual(plain(c.g.h),[2,4]);
 const [c1,e1]=auf('SCHWEBER',5,'NPC-041');g.math.random=()=>.05;c1.g.h=[3,4];g.npcPhase(c1);zug(e1);A.deepEqual(plain(c1.g.h),[1,4]);
 const lauf=v=>{const [c2,e2]=auf(v,5,'NPC-041');g.math.random=()=>.05;e2.x=1;e2.y=4;c2.g.h=[0,4];const vor=g.H().hp;g.npcPhase(c2);zug(e2);return[vor-g.H().hp,!!c2.npcTrapProne]};const [n,liegt]=lauf('FALL');A.ok(n>=4);A.equal(liegt,true);A.equal(lauf('SCHWEBER')[1],false);
}
console.log('PASS Gruppe G · '+G.families.length+' Familien, 392 Porträts, Dämonenbeschwörer, Kultist, Psycho, Mönch, Nonne, Feldscher, Medium, Zeitwirker, Gravitationswirker');
