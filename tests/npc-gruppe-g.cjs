'use strict';
// Gruppe G (ab NPC-032): Werte wie im Entwurf, alle Porträts vorhanden, der Dämonenbeschwörer hält seine Regeln ein.
const A=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const host=require('./helpers/host.cjs'),g=host.load(['C','H','NPC_FAM','NPC_K','NPC_BILDNAME','NPC_DAEMONEN','npcZug','npcPhase','npcZ','npcV','npcDaemonZug','npcDaemonVon','npcTorTritt','npcFeld','npcAuftritt','npcGearValid','npcFamilieZu','npcViertel','npcSchritt','npcGearClaimVictory','mkEnemy','foeImg','startCombat','newGame','enemyTurn']);
host.combat(g);
const G=require('../integration/npc-encounter/group-g/variants.json'),pics=require('../integration/npc-encounter/group-g/portrait-manifest.json'),wurzel=path.join(__dirname,'..'),plain=x=>JSON.parse(JSON.stringify(x));
A.equal(Object.keys(pics).length,392);for(const [f,h] of Object.entries(pics))A.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(wurzel,f))).digest('hex'),h,f);
for(const f of G.families){const q=plain(g.NPC_FAM[f.id]);
 A.deepEqual([q.n,q.st,q.hp,q.mana,q.mv,q.min,q.fest,q.waffen,q.kram,q.orte],[f.name,['STR','GES','KON','INT','WEI','CHA'].map(k=>f.attributes[k]),f.hp,f.mana,f.move,f.minLevel,f.resist,f.weapons,f.carry,f.places]);
 A.deepEqual(q.v.map(v=>[v.k,v.n,v.g]),f.variants.map(v=>[v.key,v.name,v.weight]));A.equal(q.v.reduce((a,v)=>a+v.g,0),100);A.equal(q.waffen.reduce((a,w)=>a+w[1],0),100);
 for(const v of f.variants)for(const p of ['m1','w1'])A.ok(pics[`img/npc/${f.id.slice(4)}/${g.NPC_BILDNAME(v.name)}_${p}.webp`],v.name);
 for(const [i,v] of f.variants.entries())A.deepEqual([q.v[i].daemon,q.v[i].ruf,q.v[i].blutruf,q.v[i].tor],[v.demon,v.mana,v.hpPct,v.gateRounds]);}
for(const k of Object.keys(g.NPC_DAEMONEN))for(const p of ['m1','w1'])A.ok(pics[`img/npc/070/${k}_${p}.webp`],k);
for(const [n,v] of [['Dämonenbeschwörer',null],['Eine Dämonenbeschwörerin',null],['Impmeister','IMPMEISTER'],['Portalknecht','PORTALKNECHT']]){const q=g.npcFamilieZu(n);A.equal(q.f.n,'Dämonenbeschwörer');A.equal(q.v?.k??null,v)}
const zufall=g.math.random;
function auf(v,L=5){g.math.random=zufall;g.S().combat=null;Object.assign(g.H(),{hp:200,hc:{},level:L});g.startCombat([{name:'Probe',tier:'normal',level:L}]);const c=g.C(),e=g.mkEnemy({name:'Dämonenbeschwörer',tier:'normal',element:'phys',level:L});A.ok(g.npcAuftritt(e,{fam:'NPC-032',var:v}));A.ok(g.npcGearValid(e.npcGear));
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
console.log('PASS Gruppe G · '+G.families.length+' Familie(n), 392 Porträts, Bannkreis, Bindung, Opfer, Tor');
