'use strict';
// Bosse, Paket 1: Eisenbart, Kurbelkopf, Gorrak, Stille Klinge. Jeder schwere Angriff wird angesagt, und jede Ansage hat eine Antwort.
const A=require('node:assert/strict');
const host=require('./helpers/host.cjs'),g=host.load(['C','H','EVS','EVQ','BOSSNEU','bossNeu','bossZ','newGame','startCombat','endCheck','hitEnemy','npcFeld','npcAktiv','bossNeuZug','bossLeute','bossRede','bossSchalten','bossZweikampf','bossKnoepfe','bossChips','bossAbsicht','bossAus','bossProbe','bossIm','gFree','gDistP','dHero','maxHp','flee','npcTrugZug','heroAct']);
host.combat(g);g.U().sim=false;const zufall=g.math.random;
const NAME={pirat:'Käpt’n Eisenbart Vorn',mech:'Professor Kurbelkopf im Hextech-Mech',orc:'Kriegshäuptling Gorrak Schädelspalter',klinge:'Meisterin Sorrow'};
function auf(k,L=9,name=NAME[k]){g.math.random=zufall;g.S().combat=null;Object.assign(g.H(),{hp:400,hc:{},level:L,echoes:[]});g.H().st={STR:14,GES:12,KON:12,INT:10,WEI:12,CHA:10};g.S().fruitDrop=[];g.S().inv.items=g.S().inv.items.filter(i=>!/^frucht_/.test(i.def));g.startCombat([{name,tier:'boss',level:L}]);const c=g.C(),e=c.en.find(x=>x.boss);
 c.en=[e];c.g.t={};delete c.g.combat2;delete c.g.z;delete c.g.cp;c.allies=[];c.npcBoden=[];c.g.h=[2,4];e.x=2;e.y=2;e.hp=e.max;delete e.bz;e.cond={};c.round=2;c.scRooted=0;g.H().hp=400;g.H().hc={};return[c,e,g.bossZ(e)]}
const nr=()=>{g.C().round++},zug=e=>{g.H().hp=400;return g.bossNeuZug(g.C(),e)},hp=()=>g.H().hp,wurf=v=>{g.math.random=()=>v};
const marke=(x,y)=>/npc-wucht/.test(g.npcFeld(g.C(),x,y));
const an=(c,e,x,y)=>{c.g.h=[x,y];e.x=x;e.y=y-1};
{ // Eisenbart: Mannschaft mit Obergrenze, stärker neben seinem Mann
 const[c,e,b]=auf('pirat');A.equal(e.sz,1);wurf(.4);zug(e);A.equal(g.bossLeute(c,e).length,1);A.match(g.bossChips(e),/Mannschaft/);for(let i=0;i<20;i++){nr();zug(e);for(const s of g.bossLeute(c,e))if(i%3===2)s.hp=0}A.equal(b.ruf,3);A.ok(g.bossLeute(c,e).length<=2);
 // Gewitter: drei Felder, Ansage, im Wasser betäubt es, trifft auch eigene Leute
 const auf2=()=>{const[c,e,b]=auf('pirat');e.hp=Math.floor(e.max*.6);wurf(.05);zug(e);A.equal(b.p,2);A.equal(b.droht.z.length,3);A.ok(marke(...c.g.h));A.match(g.bossAbsicht(e),/Blitze/);return[c,e,b]};
 {const[c,e,b]=auf2(),z=b.droht.z;const f=[];for(let x=0;x<5;x++)for(let y=0;y<5;y++)if(!z.some(p=>p[0]===x&&p[1]===y)&&g.gFree(x,y))f.push([x,y]);c.g.h=f[0];nr();zug(e);A.equal(hp(),400,'wer weggeht, bleibt heil')}
 {const[c,e]=auf2();c.g.t[c.g.h.join(',')]='wasser';nr();zug(e);A.ok(hp()<400);A.ok(g.H().hc.stunned>0)}
 {const[c,e]=auf2();c.round+=2;c.log=[];zug(e);A.ok(!c.log.some(x=>/Blitzschlag/.test(x)),'betäubt verpufft die Ansage');A.ok(c.log.some(x=>/verpufft/.test(x)))}
 // Sprung: danach außer Atem, eineinhalbfacher Schaden, eine Runde Pause
 {const[c,e,b]=auf('pirat');e.hp=Math.floor(e.max*.29);wurf(.05);zug(e);A.equal(b.p,3);A.equal(b.droht.art,'sprung');c.g.h=[0,0];nr();zug(e);A.equal(hp(),400);A.deepEqual([e.x,e.y],[2,4]);nr();A.match(g.bossChips(e),/außer Atem/);wurf(.99);const l=e.hp;g.hitEnemy(e,10,'phys',{});A.equal(l-e.hp,15);g.C().g.h=[2,3];wurf(.5);zug(e);A.equal(hp(),400,'er holt Luft')}
 // Aufgeben erst im letzten Abschnitt, eigenes Ende mit gleicher Belohnung
 for(const art of['festgenommen','besiegt']){const[c,e,b]=auf('pirat');g.EVS().piraten={st:'aktiv',notes:[],day:1};const S=g.S();S.rep=S.rep||{};A.equal(g.bossRede(),false);A.equal(g.bossKnoepfe(c),'');wurf(.05);e.hp=Math.floor(e.max*.29);zug(e);A.match(g.bossKnoepfe(c),/Aufgabe/);A.equal(g.bossRede(),true);A.equal(b.worte,1);const r0=S.rep['Händlerbund']||0;wurf(.95);if(art==='festgenommen')A.equal(g.bossRede(),true);else e.hp=0;A.equal(g.endCheck(),true);A.equal(S.combat,null);A.equal(g.EVS().piraten.end,art);A.equal(S.rep['Händlerbund']-r0,10);A.ok(S.inv.items.some(i=>i.def==='frucht_sturm'));A.equal(S.log.some(x=>x.text==='Eisenbart hat sich ergeben.'),art==='festgenommen');S.log=[]}
 // Ohne Käpt’n läuft die Mannschaft davon
 {const[c,e]=auf('pirat');wurf(.4);zug(e);A.equal(g.bossLeute(c,e).length,1);e.hp=0;A.equal(g.endCheck(),true)}
 // Auch mitten im Zug: Gibt der Käpt’n auf, schlägt kein Pirat mehr zu
 {const[c,e,b]=auf('pirat');wurf(.4);zug(e);const m=g.bossLeute(c,e)[0];c.g.h=[2,4];m.x=1;m.y=4;b.p=3;e.hp=9;g.H().hp=400;wurf(.95);g.U().sim=true;g.heroAct(()=>g.bossRede());g.U().sim=false;A.equal(g.S().combat,null);A.ok(hp()>=400,'niemand schlägt nach')}}
{ // Mech: Panzer, Kanone auf eine ganze Reihe, drei Schalter
 let[c,e,b]=auf('mech');A.equal(e.sz,2);A.equal(b.schalter.length,3);for(const s of b.schalter){A.ok(!s.x||!s.y||s.x===4||s.y===4);A.match(g.npcFeld(c,s.x,s.y),/boss-schalter/)}
 wurf(.99);let l=e.hp;g.hitEnemy(e,10,'phys',{});A.equal(l-e.hp,7);const sch=k=>{const s=b.schalter.find(s=>s.k===k);c.g.h=[s.x,s.y];return s};
 A.ok(sch('panzer'));A.match(g.bossKnoepfe(c),/Stromkreis/);wurf(.05);A.equal(g.bossSchalten(),true);A.ok(!sch('panzer').aus);A.equal(sch('panzer').v,1);wurf(.95);g.bossSchalten();A.ok(sch('panzer').aus);A.equal(g.bossSchalten(),false);b.droht=null;delete b.droht;zug(e);A.equal(hp(),400,'ein gelungener Schalter kostet ihn den Zug');wurf(.99);l=e.hp;g.hitEnemy(e,10,'phys',{});A.equal(l-e.hp,13);
 [c,e,b]=auf('mech');wurf(.3);zug(e);A.equal(b.droht.art,'kanone');A.equal(b.droht.z.length,5);A.ok(marke(0,4)&&marke(4,4));c.g.h=[1,1];nr();zug(e);A.equal(hp(),400);
 [c,e,b]=auf('mech');wurf(.3);zug(e);nr();zug(e);A.ok(hp()<400);
 // Hebel: steht fest. Druckventil: keine Kanone, kein Überdruck
 [c,e,b]=auf('mech');b.schalter.find(s=>s.k==='beine').aus=1;b.cd.kanone=99;e.x=0;e.y=0;c.g.h=[4,4];zug(e);A.deepEqual([e.x,e.y],[0,0]);
 [c,e,b]=auf('mech');e.hp=Math.floor(e.max*.45);b.cd.kanone=99;wurf(.3);zug(e);A.equal(b.druck,2);A.match(g.bossAbsicht(e),/fliegt in 2 Runden/);const v=b.schalter.find(s=>s.k==='kanone');c.g.h=[v.x,v.y];wurf(.95);g.bossSchalten();A.equal(b.druck,undefined);for(let i=0;i<5;i++){nr();zug(e)}A.ok(!b.prof);
 // Explosion mit Abstand zwei, danach steigt der Professor aus; auch ein vernichtender Treffer holt ihn heraus
 for(const nah of[1,0]){[c,e,b]=auf('mech');e.x=0;e.y=0;e.hp=Math.floor(e.max*.45);b.cd.kanone=99;b.schalter.find(s=>s.k==='beine').aus=1;wurf(.3);c.g.h=nah?[2,2]:[4,4];zug(e);nr();zug(e);nr();zug(e);A.equal(hp()<400,!!nah);A.ok(b.prof);A.equal(e.sz,1);A.equal(e.name,'Professor Ignaz Kurbelkopf');A.equal(b.schalter,undefined)}
 [c,e,b]=auf('mech');wurf(.5);g.hitEnemy(e,999,'erde',{});A.equal(g.endCheck(),false);A.ok(!b.prof);A.equal(e.hp,Math.ceil(e.max/2)-1,'hält an der Phasengrenze (Entscheidung 241)');nr();g.hitEnemy(e,999,'erde',{});A.equal(g.endCheck(),false);A.ok(b.prof&&e.hp>0&&e.hp===e.max);g.EVS().mech={st:'aktiv',notes:[],day:1};A.match(g.bossKnoepfe(c),/überreden/);c.g.h=[2,3];wurf(.95);g.bossRede();A.equal(g.endCheck(),true);A.equal(g.EVS().mech.end,'ueberredet');A.equal(g.S().flags.kurbelkopf,1)}
{ // Gorrak: Wut wächst, Axt steckt fest, Horn und Zweikampf, Blutrausch
 let[c,e,b]=auf('orc');b.cd.axt=99;wurf(.3);zug(e);nr();zug(e);A.equal(b.wut,2);e.cond.slowed=2;nr();zug(e);A.equal(b.wut,2,'festgehalten wächst die Wut nicht');
 [c,e,b]=auf('orc');wurf(.3);zug(e);A.equal(b.droht.art,'axt');c.g.h=[0,1];nr();zug(e);A.equal(hp(),400);A.equal(b.wut,0);nr();wurf(.99);const l=e.hp;g.hitEnemy(e,10,'phys',{});A.equal(l-e.hp,14);wurf(.3);zug(e);A.equal(hp(),400);
 [c,e,b]=auf('orc');b.cd.axt=99;e.hp=Math.floor(e.max*.6);wurf(.3);zug(e);A.equal(g.bossLeute(c,e).length,2);
 [c,e,b]=auf('orc');b.cd.axt=99;A.match(g.bossKnoepfe(c),/Zweikampf/);A.equal(g.bossZweikampf(),true);A.equal(g.bossZweikampf(),false);e.hp=Math.floor(e.max*.6);wurf(.3);zug(e);A.equal(g.bossLeute(c,e).length,0);c.round=5;A.equal(g.bossKnoepfe(c),'');
 [c,e,b]=auf('orc');b.cd.axt=99;e.hp=Math.floor(e.max*.29);wurf(.95);const a=e.hp;zug(e);A.ok(e.hp>a&&hp()<400);A.equal(e.hp-a,Math.ceil((400-hp())/2));
 g.EVS().belagerung={st:'aktiv',notes:[],day:1};e.hp=0;A.equal(g.endCheck(),true);A.equal(g.EVS().belagerung.end,'zurueckgeschlagen')}
{ // Stille Klinge: zwei Schatten, Licht zeigt den richtigen, kräftiger Treffer vereitelt den Stich
 const bilder=(c,e)=>c.en.filter(x=>x.npcTrug&&x.bossVon===e.id&&x.hp>0),start=()=>{const x=auf('klinge');wurf(.4);zug(x[1]);A.equal(bilder(x[0],x[1]).length,1);return x};
 let[c,e,b]=start();{const ziele=new Set();for(let i=0;i<30;i++){const x=auf('klinge');x[0].target=x[1].id;zug(x[1]);ziele.add(x[0].target===x[1].id)}A.equal(ziele.size,2,'der Zielring verrät die echte Gestalt nicht')}[c,e,b]=start();const s=bilder(c,e)[0];A.equal(s.name,e.name);A.equal(g.bossChips(s),g.bossChips(e),'gleiche Anzeige');A.equal(g.bossAbsicht(s),g.bossAbsicht(e));A.equal(s.tier,'boss');nr();wurf(.05);zug(e);A.ok(hp()<400);A.equal(bilder(c,e).length,0);
 [c,e,b]=start();g.hitEnemy(e,Math.ceil(e.max*.1),'phys',{});nr();wurf(.05);c.g.h=[0,0];e.x=4;e.y=4;zug(e);A.equal(hp(),400);
 [c,e,b]=start();wurf(.5);g.hitEnemy(bilder(c,e)[0],5,'phys',{});A.equal(g.endCheck(),false);A.equal(bilder(c,e).length,0);
 [c,e,b]=start();g.hitEnemy(e,1,'licht',{});g.bossProbe(c);g.endCheck();A.equal(bilder(c,e).length,0);A.equal(b.gesehen,c.round);
 [c,e,b]=auf('klinge');e.hp=Math.floor(e.max*.6);wurf(.4);zug(e);A.equal(bilder(c,e).length,2);for(const q of bilder(c,e)){q.npcSeit=0;c.g.h=[2,4];g.H().hp=400;g.npcTrugZug(c,q);A.equal(hp(),400)}
 // Todesstoß: zwei Runden, genug Schaden bricht ihn ab
 for(const genug of[1,0]){[c,e,b]=auf('klinge');e.hp=Math.floor(e.max*.29);wurf(.05);c.g.h=[2,3];zug(e);A.ok(b.stoss);A.match(g.bossAbsicht(e),/Todesstoß/);A.match(g.bossChips(e),/zum Abbrechen/);nr();zug(e);A.equal(hp(),400);if(genug)e.hp-=Math.ceil(e.max*.12);nr();zug(e);A.equal(hp()<400,!genug);if(genug)A.equal(b.offen,c.round+1)}
 // Sorrow wird verhaftet, nicht getötet. Kesh erinnert sich nur an einen echten Freund.
 [c,e]=auf('klinge');e.hp=0;A.equal(g.endCheck(),true);A.ok(e.yielded);
 const S=g.S(),h=g.H(),o=h.origin;for(const[origin,flag,darf]of[['gosse','macht',1],['gosse','verraten',0],['knappe','macht',0]]){h.origin=origin;S.flags.kesh=flag;[c,e,b]=auf('klinge',9,'Kesh Rabenfeder');e.hp=Math.floor(e.max*.6);b.p=2;A.equal(/erinnern/.test(g.bossKnoepfe(c)),!!darf);if(darf){wurf(.95);S.log=[];g.bossRede();A.equal(g.endCheck(),true);A.ok(S.log.some(x=>x.text==='Kesh hat den Dolch fallen lassen.'))}}h.origin=o;delete S.flags.kesh}
{ // Spielstand mitten im Kampf bleibt lesbar; alte Stände ohne neue Felder auch
 for(const k of['pirat','mech','orc','klinge']){const[c,e]=auf(k);wurf(.4);zug(e);nr();zug(e);const s=JSON.stringify(c);A.equal(JSON.stringify(JSON.parse(s)),s);delete e.bz;Object.assign(e,{phase:2,rage:3,ambush:1,sum:2,eject:1,bc:7});A.equal(zug(e),true)}}
console.log('PASS Bosse Paket 1 · Eisenbart, Kurbelkopf, Gorrak, Stille Klinge');
