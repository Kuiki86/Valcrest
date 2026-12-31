'use strict';
// NPC-039 und 069 bis 080: Werte wie im Entwurf, Porträts vorhanden, Kopien, Pakt, Wiederkehr, Druck, Schwarm, Netze und Teilung halten ihre Regeln ein.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const host=require('./helpers/host.cjs'),g=host.load(['C','H','M','epGerufen','NPC_FAM','NPC_K','NPC_BILDNAME','npcZug','npcPhase','npcZ','npcAuftritt','npcGearValid','npcFamilieZu','npcFelder','npcFeld','npcTon','npcAbsicht','npcChips','npcMinenTritt','npcSchadenRein','npcTodesprobe','npcTrugVon','npcTrugZug','npcPaktAn','npcPaktGeber','npcAnkerVon','npcGeraetZug','npcSchwebt','npcFluchtText','isUndead','hitEnemy','newGame','mkEnemy','startCombat','foeImg','dHero','endCheck','alive','maxHp','hurtHero','heroTurnStart','npcRisse','npcLoch','gFree','gReach','npcErreichbar','npcFluesterStoert','npcTraumZug']);
host.combat(g);g.U().sim=false;
const pics=require('../integration/npc-encounter/group-g/portrait-manifest.json'),plain=x=>JSON.parse(JSON.stringify(x)),IDS=[39,69,70,71,72,73,74,75,76,77,78,79,80].map(n=>'NPC-0'+n);
const F=require('../integration/npc-encounter/group-k/variants.json').families;A.deepEqual(F.map(f=>f.id),IDS);
for(const f of F){const q=plain(g.NPC_FAM[f.id]);A.deepEqual([q.n,q.st,q.hp,q.mana,q.mv,q.min,q.fest,q.waffen,q.kram,q.orte,q.r],[f.name,['STR','GES','KON','INT','WEI','CHA'].map(k=>f.attributes[k]),f.hp,f.mana,f.move,f.minLevel,f.resist,f.weapons,f.carry,f.places,f.armor]);
 A.equal(q.v.length,4);A.deepEqual(q.v.map(v=>[v.k,v.n,v.g]),f.variants.map(v=>[v.key,v.name,v.weight]));A.equal(q.v.reduce((a,v)=>a+v.g,0),100);A.equal(q.r.reduce((a,w)=>a+w[1],0),100);
 for(const [i,v] of f.variants.entries()){const {k,n,g:w,waffen,a,...x}=q.v[i];A.deepEqual([waffen,a,x],[v.weapons,v.skills,v.special||{}],v.name);A.equal((waffen||q.waffen).reduce((s,w)=>s+w[1],0),100);for(const s of a)A.ok(g.NPC_K[s]||s==='riposte',s);for(const p of ['m1','w1'])A.ok(pics[`img/npc/${f.id.slice(4)}/${g.NPC_BILDNAME(v.name)}_${p}.webp`],v.name);A.equal(g.npcFamilieZu(v.name)?.v?.n,v.name)}}
for(const [n,f] of [['Skelettkrieger','Skelett'],['Untoter Ritter',null],['Zombie','Zombie'],['Ghul','Ghul'],['Wiedergänger','Wiedergänger'],['Geist','Geist'],['Geistlicher',null],['Geistermedium','Geistermedium'],['Golem','Konstrukt'],['Riesenspinne','Spinne'],['Ratten','Ratte'],['Rattenkönig',null],['Schleim','Schleim'],['Dämon','Dämon'],['Dämonenbeschwörer','Dämonenbeschwörer'],['Mumie',null],['Gestaltwandler','Druide'],['Traumweberin','Traumweber'],['Leerenpaktierer','Hexenmeister'],['Pferdeflüsterer',null],['Schattenwesen',null]])A.equal(g.npcFamilieZu(n)?.f.n||null,f,n);
const zufall=g.math.random;
const neu=(fam,v,L)=>{const e=g.mkEnemy({name:g.NPC_FAM[fam].n,tier:'normal',level:L});A.ok(g.npcAuftritt(e,{fam,var:v}),fam+v);A.ok(g.npcGearValid(e.npcGear));return e};
function auf(fam,v,L=5){g.math.random=zufall;g.S().combat=null;Object.assign(g.H(),{hp:200,mana:20,cu:1000,korr:0,hc:{},level:L});g.startCombat([{name:'Probe',tier:'normal',level:L}]);const c=g.C(),e=neu(fam,v,L);A.ok(pics[g.foeImg(e)]);
 c.en=[e];c.round=1;c.g.t={};delete c.g.combat2;delete c.g.z;c.g.h=[0,0];delete c.g.cp;c.allies=[];e.x=3;e.y=3;e.sz=1;c.target=e.id;g.math.random=()=>.6;return [c,e,g.npcZ(e)]}
const nr=()=>{const c=g.C();c.round++;g.npcPhase(c)},zug=e=>g.npcZug(g.C(),e,false),hp=()=>g.H().hp;
const dazu=(fam,v,x,y,L=5)=>{const r=g.math.random;g.math.random=zufall;const e=neu(fam,v,L);Object.assign(e,{x,y,sz:1});g.C().en.push(e);g.math.random=r;return e};
const bild=s=>A.ok(fs.existsSync(path.join(__dirname,'..',g.foeImg(s))),g.foeImg(s));
{ // Gestaltwechsler: Kopie sieht gleich aus, tut nichts, zerplatzt ohne Sieg; der Echte bleibt
 for(const [v,n] of [['GESICHT',1],['DOPPEL',2],['HAUT',1],['SPIEGEL',1]]){const [c,e,z]=auf('NPC-069',v);g.math.random=zufall;g.npcPhase(c);const k=g.npcTrugVon(c,e);A.equal(k.length,n,v);A.equal(zug(e),true);for(const s of k){bild(s);A.equal(g.foeImg(s),g.foeImg(e));A.deepEqual([s.name,s.hp,s.max,s.L],[e.name,e.hp,e.max,e.L]);A.equal(g.npcChips(s),g.npcChips(e))}
  const h=hp();c.g.h=[k[0].x>2?k[0].x-1:k[0].x+1,k[0].y];g.npcTrugZug(c,k[0]);A.ok(!/Trugbild/.test(g.npcChips(k[0])),'verrät sich nicht sofort');c.round++;g.npcTrugZug(c,k[0]);A.equal(hp(),h);A.match(g.npcChips(k[0]),/Trugbild/);const eh=e.hp;for(const s of k)A.equal(g.hitEnemy(s,30,'phys',{}),0);A.equal(g.endCheck(),false);A.equal(g.npcTrugVon(c,e).length,0);A.equal(e.hp,eh);if(v!=='SPIEGEL')A.equal(hp(),h);else A.ok(hp()<h);nr();A.equal(g.npcTrugVon(c,e).length,0,'erst nach fünf Runden wieder')}
}
{ // Dämon: Angebot, Annahme heilt und bringt Frieden, am Ende der Preis; Bruch wird bestraft; Ausschlagen kostet nichts
 for(const v of ['IMP','KETTE','ASCHE','VERSUCHER']){const [c,e,z]=auf('NPC-070',v);g.H().hp=10;c.g.h=[2,2];g.npcPhase(c);A.equal(zug(e),true);A.equal(g.npcPaktGeber(c),e);A.equal(g.npcPaktAn(),true);A.ok(hp()>10);const h=hp();let n=0;while(e.hp>0&&n++<9){nr();A.equal(zug(e),true)}A.equal(n,3);A.equal(e.fled,1);const H=g.H();A.ok({IMP:H.cu===880,KETTE:hp()<h&&hp()>0,ASCHE:H.mana===0,VERSUCHER:H.korr===3}[v],v);if(v!=='KETTE')A.equal(hp(),h);A.match(g.npcFluchtText(c),/Pakt/)}
 const [c,e,z]=auf('NPC-070','IMP');g.npcPhase(c);zug(e);nr();e.x=6;e.y=6;c.g.h=[0,0];zug(e);A.ok(!g.npcPaktGeber(c));A.equal(g.npcPaktAn(),false);A.equal(g.H().cu,1000);
 const [c1,e1,z1]=auf('NPC-070','IMP');g.npcPhase(c1);zug(e1);g.npcPaktAn();const h=hp();const U=g.U();U.e2src={kind:'weapon',manual:true};g.hitEnemy(e1,3,'phys',{});U.e2src=null;A.ok(z1.bruch&&!z1.pakt);nr();zug(e1);A.ok(hp()<h);A.ok(z1.zornig);A.equal(g.H().cu,1000);
}
{ // Skelett: Haufen, setzt sich nach einem Zug zusammen; zerschlagen oder Licht beendet es
 const [c,e,z]=auf('NPC-072','SOLDAT');g.hitEnemy(e,99,'phys',{});A.equal(g.endCheck(),false);A.ok(z.haufen&&e.hp>0);A.match(g.npcChips(e),/Knochenhaufen/);g.npcPhase(c);A.equal(zug(e),true);A.ok(z.haufen);nr();zug(e);A.ok(!z.haufen);A.equal(e.hp,Math.ceil(e.max*.5));g.hitEnemy(e,99,'phys',{});g.npcTodesprobe(c);A.equal(e.hp,0);
 const [c1,e1,z1]=auf('NPC-072','GRAB');for(let i=0;i<2;i++){g.hitEnemy(e1,99,'phys',{});g.npcTodesprobe(c1);A.ok(z1.haufen);nr();zug(e1);A.ok(!z1.haufen)}g.hitEnemy(e1,99,'phys',{});g.npcTodesprobe(c1);A.equal(e1.hp,0);
 const [c2,e2]=auf('NPC-072','SOLDAT');g.hitEnemy(e2,99,'licht',{});g.npcTodesprobe(c2);A.equal(e2.hp,0);
 const [c3,e3]=auf('NPC-072','GRAB');g.hitEnemy(e3,99,'phys',{});g.npcTodesprobe(c3);g.hitEnemy(e3,99,'phys',{});g.npcTodesprobe(c3);A.equal(e3.hp,0,'zerschlagener Haufen');
}
{ // Zombie: Wolke wirkt erst nach einem eigenen Zug, der Aufgedunsene platzt nur in der Nähe
 const [c,e]=auf('NPC-073','SCHLURFER');dazu('NPC-073','GREIFER',6,6);c.g.h=[2,3];g.hitEnemy(e,99,'phys',{});g.npcTodesprobe(c);A.equal(e.hp,0);A.match(g.npcFeld(c,2,3),/giftwolke/);A.equal(hp(),200);g.npcPhase(c);A.ok(!g.H().hc.poisoned);nr();A.ok(g.H().hc.poisoned);nr();nr();A.equal(g.npcFelder(c,'giftwolke').length,0);
 for(const [h,t] of [[[2,3],true],[[0,0],false]]){const [c1,e1]=auf('NPC-073','AUFGEDUNSEN');dazu('NPC-073','GREIFER',6,6);c1.g.h=h;g.hitEnemy(e1,99,'phys',{});g.npcTodesprobe(c1);A.equal(hp()<200,t)}
}
{ // Ghul: frisst nur, wenn ein Gefallener da ist, und jeden nur einmal
 const [c,e]=auf('NPC-074','AAS'),l=dazu('NPC-001','FAUST',4,4);e.hp=5;g.npcPhase(c);l.hp=0;A.equal(zug(e),true);const h=e.hp;A.ok(h>5);e.hp=5;nr();c.g.h=[0,0];g.npcZ(e).cd={zerreissender_hieb:9};zug(e);A.equal(e.hp,5);g.H().hc.bleeding=2;A.deepEqual(plain(g.npcTon(c,e,null).plus2),[1,4]);
}
{ // Wiedergänger: steht einmal auf, solange das Grablicht brennt
 const [c,e,z]=auf('NPC-075','RACHE');g.npcPhase(c);A.equal(zug(e),true);const s=g.npcAnkerVon(c,e);bild(s);A.equal(g.npcGeraetZug(c,s),true);const f=g.npcTon(c,e,null).flat;g.hitEnemy(e,99,'phys',{});A.equal(g.endCheck(),false);A.equal(e.hp,Math.ceil(e.max*.6));A.equal(s.hp,0);A.equal(g.npcTon(c,e,null).flat,f+3);g.hitEnemy(e,99,'phys',{});g.npcTodesprobe(c);A.equal(e.hp,0);
 const [c1,e1]=auf('NPC-075','EIDLOS');g.npcPhase(c1);zug(e1);g.npcAnkerVon(c1,e1).hp=0;g.hitEnemy(e1,99,'phys',{});g.npcTodesprobe(c1);A.equal(e1.hp,0);
}
{ // Geist: jede zweite Runde greifbar, Zauber wirken immer; Untote zählen als untot, Konstrukte als Konstrukt
 const [c,e]=auf('NPC-076','POLTER');A.equal(g.isUndead(e),true);const m=()=>[g.npcSchwebt(c,e),g.npcSchadenRein(e,20,'phys'),g.npcSchadenRein(e,20,'arkan')],r=[m()];c.round++;r.push(m());c.round++;r.push(m());A.deepEqual(r.filter(x=>x[0])[0].slice(1),[5,20]);A.deepEqual(r.filter(x=>!x[0])[0].slice(1),[20,20]);A.notEqual(r[0][0],r[1][0]);A.equal(r[0][0],r[2][0]);
 A.equal(auf('NPC-077','UHRWERK')[1].construct,true);
}
{ // Konstrukt: zwei Züge Arbeit, dann Stillstand mit offener Flanke; Blitz beschleunigt das
 const [c,e,z]=auf('NPC-077','KRISTALL');c.g.h=[2,2];z.cd.wuchtschlag=99;const r=[];for(let i=0;i<6;i++){nr();r.push(zug(e))}A.deepEqual(r,[false,false,true,false,false,true]);A.equal(g.npcSchadenRein(e,10,'phys'),15);A.match(g.npcAbsicht(e),/überhitzt/);
 const [c1,e1,z1]=auf('NPC-077','LAEUFER');g.npcSchadenRein(e1,5,'blitz');g.npcSchadenRein(e1,5,'blitz');nr();A.equal(zug(e1),true);A.ok(z1.heiss);
}
{ // Ratte: Schwarm höchstens +2, ruft höchstens zwei
 const [c,e]=auf('NPC-078','KANAL');c.g.h=[2,2];const f=()=>g.npcTon(c,e,null).flat,f0=f();dazu('NPC-078','KANAL',2,3);A.equal(f(),f0+1);dazu('NPC-078','KANAL',3,2);dazu('NPC-078','KANAL',1,2);A.equal(f(),f0+2);
 const [c1,e1,z1]=auf('NPC-078','SCHWARM');for(let i=0;i<9;i++){nr();zug(e1);for(const s of c1.en)if(s.summon){bild(s);s.hp=0}}A.equal(z1.gerufen,2);
}
for(const L of [5,10]){ // Geisterrufer (Gruppe C, Entscheidung 249): schwacher Geist, der weiter den halben Schaden trägt
 const [c]=auf('NPC-070','IMP',L);g.math.random=zufall;const e=neu('NPC-025','GEISTERRUFER',L);g.math.random=()=>.6;c.en=[e];e.x=3;e.y=3;e.npcProfile.mana=20;g.NPC_K.geisterbegleiter.tu(c,e);const w=c.en.find(x=>x.npcHerr===e.id);A.equal(w.max,3+L);const vor=w.hp;A.equal(g.npcSchadenRein(e,8,'phys'),4);A.equal(vor-w.hp,4)}
{ // Spinne: Netz hält fest, Feuer verbrennt es; Gelege schlüpft nach zwei Runden, zerstört nicht
 const [c,e,z]=auf('NPC-079','NETZ');c.g.h=[1,1];e.x=5;e.y=5;g.npcPhase(c);A.equal(zug(e),true);const n=g.npcFelder(c,'netz');A.equal(n.length,1);g.npcMinenTritt(c,[[n[0].x,n[0].y]]);A.ok(c.scRooted>0);delete c.scRooted;z.cd={netzwurf:9};nr();zug(e);A.ok(g.npcFelder(c,'netz').length);g.hitEnemy(e,3,'feuer',{});A.equal(g.npcFelder(c,'netz').length,0);
 for(const kaputt of [false,true]){const [c1,e1]=auf('NPC-079','BRUT');g.npcPhase(c1);A.equal(zug(e1),true);const s=c1.en.find(x=>x.npcGeraet==='gelege');bild(s);if(kaputt)s.hp=0;for(let i=0;i<2;i++){nr();if(s.hp>0)g.npcGeraetZug(c1,s)}const k=c1.en.find(x=>x.name==='Spinnling');A.equal(!!k,!kaputt);if(k){bild(k);A.equal(g.epGerufen(c1),0);k.hp=0;A.equal(g.epGerufen(c1),1);k.fled=1;A.equal(g.epGerufen(c1),0,'wer sich verkriecht, zählt nicht')}}
}
{ // Schleim: teilt sich bei harten Treffern höchstens zweimal, bei Feuer und leichten Treffern nicht; zusammen bleiben die LP gleich
 const [c,e,z]=auf('NPC-080','TEER',8);const hart=()=>{e.hp=e.max;g.hitEnemy(e,Math.ceil(e.max*.6),'phys',{});const h=e.hp;g.npcTodesprobe(c);return h};let h=hart();A.equal(c.en.length,2);bild(c.en[1]);A.equal(e.hp+c.en[1].hp,h);hart();hart();A.equal(c.en.length,3);A.equal(z.teilN,2);
 const [c1,e1]=auf('NPC-080','SAEURE',8);g.hitEnemy(e1,Math.ceil(e1.max/2),'feuer',{});g.npcTodesprobe(c1);g.hitEnemy(e1,2,'phys',{});g.npcTodesprobe(c1);A.equal(c1.en.length,1);
}
{ // Traumweber: müde, dann Schlaf; Treffer oder Abstand verhindern ihn, jeder andere Schmerz weckt
 const muede=v=>{const [c,e,z]=auf('NPC-039',v);c.g.h=[2,2];g.math.random=()=>.05;g.npcPhase(c);A.equal(zug(e),true);A.ok(c.npcMuede,v);A.match(g.npcChips(e),/müde/);A.ok(!g.H().hc.stunned);return [c,e,z]};
 for(const v of ['SCHLAF','ALB','FAENGER','NACHT']){const [c,e]=muede(v);e.hp-=5;c.npcMuede.lp=e.hp;const h=hp(),m=g.H().mana,ort=plain(c.g.h),le=e.hp;nr();A.ok(c.npcSchlaf&&g.H().hc.stunned);A.equal(zug(e),true);A.ok(g.H().hc.stunned,'der Traum selbst weckt nicht');
  A.ok({SCHLAF:e.hp>le,ALB:hp()<h,FAENGER:g.H().mana<m&&e.shield>0,NACHT:plain(c.g.h).join()!==ort.join()}[v],v);g.hurtHero(3,'phys',e);A.ok(!g.H().hc.stunned&&!c.npcSchlaf,'Schmerz weckt')}
 {const [c,e]=muede('ALB');e.hp-=1;nr();A.ok(!c.npcSchlaf&&!g.H().hc.stunned&&!c.npcMuede)}{const [c,e]=muede('ALB');e.x=6;e.y=6;c.g.h=[0,0];nr();A.ok(!c.npcSchlaf)}
}
{ // Leerenwesen: Risse nie neben dem Helden, höchstens zwei; wer daneben steht, schließt sie; sie vergehen mit ihm
 for(const v of ['LAEUFER','MAUL','FLUESTERER','ZEHRER']){const [c,e,z]=auf('NPC-071',v,8);c.g.h=[1,1];g.npcPhase(c);A.equal(zug(e),true);let r=g.npcRisse(c,e);A.equal(r.length,1,v);const d=Math.max(Math.abs(r[0].x-1),Math.abs(r[0].y-1));A.ok(d>=2);A.match(g.npcFeld(c,r[0].x,r[0].y),/npc-rune/);const f=g.npcTon(c,e,null).flat;
  for(let i=0;i<8;i++){z.cd.riss=0;nr();zug(e);A.ok(g.npcRisse(c,e).length<=2)}r=g.npcRisse(c,e);A.ok(r.length>=1);
  z.cd={riss:99,kraft:99};const lp=e.hp;c.g.h=[r[0].x,r[0].y];nr();A.ok(g.npcRisse(c,e).length<r.length);A.ok(e.hp<lp&&e.hp>0);z.cd={};nr();c.g.h=[0,0];zug(e);e.hp=0;nr();A.equal(g.npcRisse(c,e).length,0);A.equal(g.npcFelder(c,'loch').length,0)}
 {const [c,e,z]=auf('NPC-071','LAEUFER',8);e.x=6;e.y=6;c.g.h=[1,1];c.npcBoden=[{x:3,y:1,art:'riss',r:1,bis:99,von:e.id},{x:2,y:3,art:'riss',r:1,bis:99,von:e.id}];z.cd.riss=99;c.npcBoden[0].x=2;c.npcBoden[0].y=1;c.npcBoden[0].r=c.round;A.equal(zug(e),true);A.equal(g.dHero(e),1);A.equal(g.npcTon(c,e,null).flat-(c.npcBoden=[],g.npcTon(c,e,null).flat),4)}
 {const [c,e,z]=auf('NPC-071','MAUL',8);e.x=6;e.y=6;c.g.h=[1,1];c.npcBoden=[{x:3,y:1,art:'riss',r:1,bis:99,von:e.id}];z.cd.riss=99;g.math.random=()=>.95;zug(e);A.ok(hp()<200);const h=hp();c.npcBoden[0].x=6;z.cd={riss:99,wuchtschlag:99};nr();zug(e);A.equal(hp(),h)}
 {const [c,e]=auf('NPC-071','FLUESTERER',8);g.math.random=()=>.1;A.equal(g.npcFluesterStoert(c),false);c.npcBoden=[{x:3,y:1,art:'riss',r:1,bis:99,von:e.id}];A.equal(g.npcFluesterStoert(c),true);g.math.random=()=>.6;A.equal(g.npcFluesterStoert(c),false)}
 {const [c,e,z]=auf('NPC-071','ZEHRER',8);c.g.h=[2,2];e.x=5;e.y=5;c.npcBoden=[{x:4,y:2,art:'riss',r:1,bis:99,von:e.id}];z.cd.riss=99;g.math.random=zufall;A.equal(zug(e),true);const l=g.npcFelder(c,'loch');A.ok(l.length>=1&&l.length<=2);A.ok(!g.gFree(l[0].x,l[0].y));A.ok(g.gReach(2,2,9,'hero')[l[0].x+','+l[0].y]==null);A.ok(g.npcErreichbar(c,e));for(let i=0;i<4;i++)nr();A.ok(g.gFree(l[0].x,l[0].y))}
}
// Kein Text dieser beiden Familien deutet auf Geheimnisse der Geschichte.
{const q=fs.readFileSync(path.join(__dirname,'../data/app/04t-npc-gruppe-k.js'),'utf8'),teil=q.slice(q.indexOf('NPC-039 Traumweber: der Schlaf'),q.indexOf('const NPC_GERAET_TEXT'));A.doesNotMatch(teil,/schläfer|dreizehn|siegel|zeichen der|gott|götter|zwölf/i);A.deepEqual(plain(g.NPC_FAM['NPC-071'].orte),[])}
console.log('PASS Gruppe K · 13 Familien: Traumweber, Gestaltwechsler, Dämon, Leerenwesen, Skelett, Zombie, Ghul, Wiedergänger, Geist, Konstrukt, Ratte, Spinne, Schleim');
