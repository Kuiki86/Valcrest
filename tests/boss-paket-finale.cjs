'use strict';
// Bosse, Paket 1: die drei Finalkämpfe des dritten Akts. Was die Geschichte vorher erledigt hat, fehlt im Kampf.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const host=require('./helpers/host.cjs'),g=host.load(['C','H','STY','court','HOUSES','bossNeu','bossZ','newGame','startCombat','endCheck','hitEnemy','npcFeld','bossNeuZug','bossLeute','bossRede','bossSchalten','bossKnoepfe','bossChips','bossAbsicht','bossListe','bossFinaleDM','hausBlick','hausZahlen','gFree','gDistP','hurtHero','flee','foeImg','ECHO','BOSS_ECHOS','BOSSNEU','bossEchos','bossEchoWurf']);
host.combat(g);g.U().sim=false;const zufall=g.math.random,wurf=v=>{g.math.random=()=>v};
function auf(name,o={}){g.math.random=zufall;g.S().combat=null;Object.assign(g.H(),{hp:400,hc:{},level:12,echoes:[]});g.H().st={STR:14,GES:12,KON:12,INT:12,WEI:12,CHA:10};g.S().fruitDrop=[];g.startCombat([{name,tier:'boss',level:12,...o}]);const c=g.C(),e=c.en.find(x=>g.bossNeu(x));c.g.t={};delete c.g.combat2;delete c.g.z;delete c.g.cp;c.allies=[];c.npcBoden=[];c.scRooted=0;return neu(c,e,name,o)}
function neu(c,e){c.en=[e];c.g.h=[2,4];e.x=2;e.y=2;e.hp=e.max;delete e.bz;delete e.yielded;e.bc=0;e.cond={};e.shield=0;c.round=2;g.H().hp=400;g.H().hc={};c.log=[];return[c,e,g.bossZ(e)]}
const nr=()=>{g.C().round++},zug=e=>{g.H().hp=400;return g.bossNeuZug(g.C(),e)},hp=()=>g.H().hp;
const treff=(e,n,el='phys',kind='weapon')=>{const U=g.U(),l=e.hp,r=g.math.random;U.e2src={kind,manual:true,it:null};wurf(.99);g.hitEnemy(e,n,el,{});U.e2src=null;g.math.random=r;return l-e.hp};
{ // Rattenkönig: Leibwache und Netz fehlen, wenn sie vorher erledigt sind
 for(const[erl,n]of[[[],2],[['leibwache'],0],[['leibwache','netz','quatsch'],0]]){g.S().combat=null;g.H().hp=9999;g.startCombat([{name:'Der Rattenkönig',tier:'boss',level:12,erledigt:erl}]);const c=g.C(),e=c.en.find(x=>x.boss==='ratten');A.ok(e);A.equal(e.sz,1);A.equal(c.en.filter(s=>s.bossVon===e.id).length,n)}
 let[c,e,b]=auf('Der Rattenkönig');const w={...e,id:'w1',name:'Leibwächter',tier:'normal',boss:null,bz:null,bossVon:e.id,summon:1,x:3,y:2,hp:9,max:9};c.en.push(w);A.match(g.bossChips(e),/deckt ihn/);A.ok(treff(e,10)<=6);w.hp=0;A.equal(treff(e,10),10);
 const l=hp();g.hurtHero(10,'feuer',{...w});const voll=l-hp();c.en.push(w);A.ok(voll<=5,'Gefolge trifft halb so hart');
 [c,e,b]=auf('Der Rattenkönig');e.hp=Math.floor(e.max*.6);wurf(.05);zug(e);A.equal(b.schalter.length,2);A.equal(b.droht.art,'gitter');A.match(g.bossAbsicht(e),/Gitter/);nr();zug(e);A.ok(hp()<400);
 // Ein gekapptes Seil nimmt ihm auch den schon angesagten Zug
 [c,e,b]=auf('Der Rattenkönig');e.hp=Math.floor(e.max*.6);wurf(.05);zug(e);const s=b.schalter.find(s=>s.k==='gitter');const ort=[...c.g.h];c.g.h=[s.x,s.y];A.match(g.bossKnoepfe(c),/kappen/);wurf(.95);g.bossSchalten();A.ok(s.aus);c.g.h=ort;nr();zug(e);A.equal(hp(),400);
 [c,e,b]=auf('Der Rattenkönig',{erledigt:['netz']});e.erledigt=['netz'];e.hp=Math.floor(e.max*.6);wurf(.3);for(let i=0;i<5;i++){zug(e);A.ok(!b.droht&&!b.schalter);nr()}
 // Schulden: ein Drittel des eigenen Schadens, nie tödlich; Angebot ohne Probe
 [c,e,b]=auf('Der Rattenkönig');A.equal(g.bossRede(),false);e.hp=Math.floor(e.max*.29);wurf(.05);zug(e);A.equal(b.schuld,3);nr();g.H().hp=400;A.equal(treff(e,9),9);A.equal(hp(),397);g.H().hp=1;treff(e,9);A.equal(hp(),1);nr();g.H().hp=400;e.hp=9;treff(e,1);A.equal(hp(),400);
 A.match(g.bossKnoepfe(c),/Angebot/);wurf(.01);A.equal(g.bossRede(),true);g.S().log=[];A.equal(g.endCheck(),true);A.ok(g.S().log.some(x=>x.text==='Der Rattenkönig verhandelt.'))}
{ // Oberhaupt: Haltungen im Duell
 const N={morvaine:'Herzog Corvus Morvaine',ashgrove:'Markgräfin Hedda Ashgrove',drakemoor:'Fürst Balthas Drakemoor',vell:'Gräfin Odilia Vell'};for(const k in N)A.ok(g.HOUSES[k][2].startsWith(N[k]),k);
 let[c,e,b]=auf(N.vell);c.g.h=[2,3];A.equal(e.boss,'haus');b.halt='finte';b.haltR=2;A.equal(treff(e,10),14);b.halt='parade';g.H().hp=400;A.equal(treff(e,10),5);A.ok(hp()<400);g.H().hp=400;A.equal(treff(e,10,'phys','spell'),10);A.equal(hp(),400);
 c.g.h=[2,3];const haut=h=>{b.halt=h;b.haltR=c.round;wurf(.9);zug(e);return 400-hp()};const sch=haut('angriff');A.ok(sch>haut('finte')*2);A.ok(b.halt&&b.halt!=='finte','nie zweimal dieselbe Haltung');A.equal(b.haltR,c.round+1);
 // Corvus: zwei Hiebe, einer echt; der Blick kostet keine Runde und zeigt ihn
 const reihe=q=>q.map(String);[c,e,b]=auf(N.morvaine);e.hp=Math.floor(e.max*.5);wurf(.3);zug(e);A.ok(b.zwei);A.equal(b.droht.z.length,10);A.match(g.bossKnoepfe(c),/echten Hieb/);wurf(.95);A.equal(g.hausBlick(),true);A.equal(g.hausBlick(),false);A.equal(b.droht.z.length,5);const nurFalsch=b.zwei.falsch.find(p=>!reihe(b.zwei.echt).includes(String(p))&&g.gFree(...p));c.g.h=nurFalsch;wurf(.05);nr();zug(e);A.equal(hp(),400);
 // Hedda: Lanze mit Reichweite zwei. Balthas: zwei Söldner, zahlen oder kämpfen. Odilia: Gift.
 [c,e,b]=auf(N.ashgrove);b.p=2;b.cd.lanze=99;e.hp=Math.floor(e.max*.5);c.g.h=[2,4];A.equal(g.gDistP(2,4,e),2);wurf(.9);zug(e);A.ok(hp()<400);A.deepEqual([e.x,e.y],[2,2]);b.cd={};nr();wurf(.05);zug(e);A.equal(b.droht.art,'lanze');
 [c,e,b]=auf(N.drakemoor);e.hp=Math.floor(e.max*.5);wurf(.3);zug(e);A.equal(g.bossLeute(c,e).length,2);g.H().cu=0;A.match(g.bossKnoepfe(c),/disabled/);A.equal(g.hausZahlen(),false);g.H().cu=5000;A.equal(g.hausZahlen(),true);A.equal(g.H().cu,5000-120*12);A.equal(g.bossLeute(c,e).length,0);
 [c,e,b]=auf(N.vell);b.p=2;b.cd.pulver=99;e.hp=Math.floor(e.max*.5);c.g.h=[2,3];wurf(.9);zug(e);A.ok(g.H().hc.poisoned>0);
 // Ergebung wird angeboten, annehmen oder weiterkämpfen
 for(const an of[1,0]){[c,e,b]=auf(N.ashgrove);wurf(.05);e.hp=Math.floor(e.max*.2);zug(e);A.equal(hp(),400,'das Angebot ist kein Angriff');A.ok(c.log.some(x=>/ergebe mich/.test(x)));A.match(g.bossKnoepfe(c),/Ergebung/);g.S().log=[];if(an)g.bossRede();else e.hp=0;A.equal(g.endCheck(),true);A.equal(g.S().log.some(x=>x.text==='Das Oberhaupt hat sich ergeben.'),!!an)}}
{ // Kern: bewegt sich nicht, drei Systeme, früher Abgeschaltetes bleibt aus, ganz entkoppelt gibt es keinen Kampf
 let[c,e,b]=auf('Kern der Anlage');A.equal(b.schalter.length,3);A.equal(e.construct,true);const ort=[e.x,e.y];c.g.h=[0,0];wurf(.3);for(let i=0;i<6;i++){zug(e);nr()}A.deepEqual([e.x,e.y],ort);
 [c,e,b]=auf('Kern der Anlage');A.equal(treff(e,10),6);const aus=k=>{b.schalter.find(s=>s.k===k).aus=1};aus('schild');A.equal(treff(e,10),10);
 e.hp=e.max-30;b.cd.rinnen=99;wurf(.05);let l=e.hp;zug(e);const heil=e.hp-l;A.ok(heil>0);aus('rinnen');nr();c.g.h=[1,4];l=e.hp;zug(e);A.ok(e.hp-l>heil,'je weniger Systeme, desto stärker der Rest');aus('wurzeln');l=e.hp;nr();zug(e);A.equal(e.hp,l);
 [c,e,b]=auf('Kern der Anlage');b.cd.rinnen=99;wurf(.05);zug(e);A.ok(!g.H().hc.slowed);nr();zug(e);A.ok(g.H().hc.slowed>0,'wer stehen bleibt, wird festgehalten');
 [c,e,b]=auf('Kern der Anlage');wurf(.3);const el=e.el;zug(e);A.equal(b.droht.z.length,10);A.notEqual(e.el,el);A.match(g.bossAbsicht(e),/entladen/);
 [c,e,b]=auf('Kern der Anlage');wurf(.95);g.S().log=[];for(const s of[...b.schalter]){c.g.h=[s.x,s.y];A.equal(g.bossSchalten(),true)}A.equal(b.aus,'stabilisiert');A.equal(g.endCheck(),true);A.ok(g.S().log.some(x=>x.text==='Der Kern der Anlage ist stabilisiert.'));
 [c,e,b]=auf('Kern der Anlage');g.S().log=[];e.hp=0;g.endCheck();A.ok(g.S().log.some(x=>x.text==='Der Kern der Anlage ist zerstört.'));
 g.S().combat=null;g.H().hp=9999;g.startCombat([{name:'Kern der Anlage',tier:'boss',level:12,erledigt:['schild']}]);const k=g.C().en[0];A.ok(k.bz.schalter.find(s=>s.k==='schild').aus&&!k.bz.schalter.find(s=>s.k==='rinnen').aus);
 A.equal(g.bossListe([{name:'Kern der Anlage',tier:'boss',erledigt:['rinnen','wurzeln','schild']}]).length,0);A.equal(g.bossListe([{name:'Kern der Anlage',tier:'boss',erledigt:['rinnen','rinnen','schild']}]).length,1);A.equal(g.bossListe(null),null);g.S().combat=null}
{ // Spielleiter: Hinweis nur in der passenden Szene, das Haus nur nach der Enthüllung
 const S=g.S();S.srt={on:1,cur:'HG24-S03',done:[]};A.equal(g.bossFinaleDM(),'');S.srt.cur='HG24-S04';A.match(g.bossFinaleDM(),/Der Rattenkönig/);S.srt.cur='HN24-S05';A.match(g.bossFinaleDM(),/Kern der Anlage/);S.srt.cur='HK24-S03';const c=g.court();c.traitor='vell';c.traitorRevealed=false;const arc=g.STY().arc;if(!(arc.done||[]).includes('k3a'))A.equal(g.bossFinaleDM(),'');c.traitorRevealed=true;A.match(g.bossFinaleDM(),/„Gräfin Odilia Vell“/);delete S.srt}
for(const n of['Der Rattenkönig','Herzog Corvus Morvaine','Markgräfin Hedda Ashgrove','Fürst Balthas Drakemoor','Gräfin Odilia Vell','Kern der Anlage']){const[,e]=auf(n),b=g.foeImg(e);A.ok(!/typ_ratte|gegner_phys/.test(b),n);A.ok(fs.existsSync(path.join(__dirname,'..',b)),b)}
{ // Zwei feste Echos je Boss: zusammen 25 %, 18 zu 7, höchstens eines je Sieg, Bekanntes scheidet aus
 A.deepEqual(Object.keys(g.BOSS_ECHOS).sort(),['blob',...Object.keys(g.BOSSNEU)].sort());for(const l of Object.values(g.BOSS_ECHOS)){A.equal(new Set(l).size,2);for(const k of l)A.ok(g.ECHO[k],k)}
 const h=g.H();h.echoes=[];h.echoBook=[];const[x,y]=g.BOSS_ECHOS.orc,n={[x]:0,[y]:0,'':0};g.math.random=zufall;for(let i=0;i<40000;i++)n[g.bossEchoWurf(g.BOSS_ECHOS.orc)]++;A.ok(Math.abs(n[x]/40000-.18)<.012&&Math.abs(n[y]/40000-.07)<.01,JSON.stringify(n));
 h.echoBook=[x];wurf(.1);A.equal(g.bossEchoWurf(g.BOSS_ECHOS.orc),y);h.echoes=[y];A.equal(g.bossEchoWurf(g.BOSS_ECHOS.orc),'');
 // Im Sieg selbst: das eigene Echo statt des zufälligen; gewöhnliche Bosse behalten ihr zufälliges
 const[,e]=auf('Der Rattenkönig');h.echoBook=[];e.sig='goldnase';e.hp=0;wurf(.1);g.endCheck();A.deepEqual([...h.echoes],['giftzahn']);
 A.equal(g.bossEchos({tier:'boss',boss:null}),null);A.equal(g.bossEchos({tier:'elite',boss:'orc'}),null)}
console.log('PASS Bosse Paket 1 · Rattenkönig, Oberhaupt, Kern der Anlage');
