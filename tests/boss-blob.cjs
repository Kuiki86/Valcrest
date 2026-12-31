'use strict';
// Boss Der Blob: jede Phase hat eine Antwort, die Erlösung ist ein eigenes Ende mit gleicher Belohnung.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const host=require('./helpers/host.cjs'),g=host.load(['C','H','EVS','EVQ','BLOB','newGame','startCombat','endCheck','hitEnemy','npcFelder','npcFeld','npcFeldLege','npcPhase','blobZug','blobStand','blobSatt','blobTeile','blobTeilZug','blobRuf','blobRufbar','blobBefreien','blobChips','blobAbsicht','blobKnoepfe','blobErloest','foeImg','dHero','gFree','rc11MoveBudget','eCells','gDistP','maxHp','flee']);
host.combat(g);g.U().sim=false;const zufall=g.math.random;
function auf(L=6){g.math.random=zufall;g.S().combat=null;Object.assign(g.H(),{hp:300,hc:{},level:L,echoes:[]});g.H().st={STR:14,GES:12,KON:12,INT:10,WEI:12,CHA:10};g.S().fruitDrop=[];g.S().inv.items=g.S().inv.items.filter(i=>!/^frucht_/.test(i.def));g.startCombat([{name:'Der Blob',tier:'boss',level:L}]);const c=g.C(),e=c.en[0];
 c.g.t={};delete c.g.combat2;delete c.g.z;delete c.g.cp;c.allies=[];c.npcBoden=[];c.g.h=[2,4];e.x=2;e.y=2;e.sz=2;e.hp=e.max;delete e.blob;e.cond={};c.round=2;c.acid=0;g.H().hp=300;g.H().hc={};return [c,e,g.blobStand(e)]}
const nr=()=>{g.C().round++},zug=e=>g.blobZug(g.C(),e),hp=()=>g.H().hp,wurf=v=>{g.math.random=()=>v};
{ // Phase 1: Schwall wird angekündigt, trifft nur die leuchtenden Felder und hinterlässt Schleim
 let [c,e,b]=auf();wurf(.3);A.equal(zug(e),true);A.ok(b.spuck);A.match(g.blobAbsicht(e),/Säure/);A.match(g.npcFeld(c,2,4),/npc-wucht/);A.ok(!/npc-wucht/.test(g.npcFeld(c,1,3)),'ein Schritt schräg genügt');const h=hp();c.g.h=[0,4];nr();zug(e);A.equal(hp(),h);A.ok(g.npcFelder(c,'schleim').length>4);
 [c,e,b]=auf();wurf(.3);zug(e);const h2=hp();nr();zug(e);A.ok(hp()<h2);A.equal(c.acid,1);
 [c,e,b]=auf();wurf(.3);zug(e);const h3=hp();c.round+=2;b.cd.spuck=99;e.x=0;e.y=0;c.g.h=[4,4];zug(e);A.equal(hp(),h3,'betäubt verfällt der Schwall')}
{ // Heilung nur auf Schleim; ein Schritt fort, Feuer oder Brennen verhindern sie; Feuer räumt Schleim ab
 let [c,e,b]=auf();b.cd.spuck=99;wurf(.3);e.hp=e.max-10;zug(e);A.equal(e.hp,e.max-10);nr();A.ok(g.blobSatt(c,e));A.match(g.blobChips(e),/heilt sich/);zug(e);A.equal(e.hp,e.max-6);c.g.h=[2,5].map((v,i)=>i?4:0);e.x=2;nr();c.npcBoden=c.npcBoden.filter(q=>q.x===3);A.ok(!g.blobSatt(c,e));const a=e.hp;zug(e);A.equal(e.hp,a);
 [c,e,b]=auf();b.cd.spuck=99;wurf(.3);zug(e);nr();e.hp=e.max-12;wurf(.99);g.hitEnemy(e,2,'feuer',{});e.cond={};A.equal(g.npcFelder(c,'schleim').length,0);const l=e.hp;wurf(.3);zug(e);A.equal(e.hp,l)}
{ // Waffen versinken, Frost macht ihn hart
 const [c,e]=auf();wurf(.99);e.max=e.hp=200;let a=e.hp;g.hitEnemy(e,20,'phys',{});A.equal(a-e.hp,18);g.hitEnemy(e,1,'frost',{});e.cond={};a=e.hp;g.hitEnemy(e,20,'phys',{});A.equal(a-e.hp,25);c.round+=2;e.hp=e.max;a=e.hp;g.hitEnemy(e,10,'phys',{});A.equal(a-e.hp,9);A.equal(e.phase,1,'keine gewöhnliche Raserei')}
{ // Phase 2: Brocken kommen weit weg an, kriechen zurück und heilen genau um ihre LP; höchstens zwei Wellen
 const [c,e,b]=auf(8);wurf(.4);e.hp=Math.floor(e.max*.6);zug(e);A.equal(b.p,2);const t=g.blobTeile(c,e);A.equal(t.length,2);for(const s of t){A.ok(g.gDistP(s.x,s.y,e)>=1);A.equal(s.summon,1);A.ok(fs.existsSync(path.join(__dirname,'..',g.foeImg(s))))}
 const s=t[0];s.x=0;s.y=0;let n=0;while(s.hp>0&&n++<9){const vor=e.hp,lp=s.hp;g.blobTeilZug(c,s);if(!s.hp)A.equal(e.hp,Math.min(e.max,vor+lp))}A.ok(n>=2&&n<9);t[1].hp=0;for(let i=0;i<14;i++){nr();zug(e);for(const q of g.blobTeile(c,e))q.hp=0;g.H().hp=300}A.equal(b.wellen,2)}
{ // Brocken lassen sich versperren
 const [c,e,b]=auf(8);wurf(.4);e.x=0;e.y=0;e.hp=Math.floor(e.max*.6);zug(e);const s=g.blobTeile(c,e)[0];for(const q of g.blobTeile(c,e))if(q!==s)q.hp=0;s.x=4;s.y=4;for(let x=0;x<5;x++)for(let y=0;y<5;y++)if(Math.max(Math.abs(x-4),Math.abs(y-4))===1)c.g.t[x+','+y]='deckung';const ort=[s.x,s.y];g.blobTeilZug(c,s);A.deepEqual([s.x,s.y],ort)}
{ // Phase 3: Verschlingen mit Ansage; weggehen hilft; drinnen Schaden, doppelte Treffer, Befreien, Ausspeien
 const start=()=>{const x=auf(6);wurf(.05);x[1].hp=Math.floor(x[1].max*.29);zug(x[1]);A.equal(x[2].p,3);nr();zug(x[1]);A.ok(x[2].schlund);A.match(g.blobAbsicht(x[1]),/verschlingen/);return x};
 let [c,e]=start();c.g.h=[0,0];e.x=3;e.y=3;const h=hp();nr();zug(e);A.ok(!c.blobDrin);A.equal(hp(),h);
 [c,e]=start();nr();zug(e);A.ok(c.blobDrin);A.equal(g.rc11MoveBudget(),0);A.match(g.blobKnoepfe(c),/befreien/i);A.equal(g.flee(),false);const h2=hp();nr();zug(e);A.ok(hp()<h2);
 e.max=e.hp=200;c.blobDrin.lp=200;g.blobStand(e).p=3;const U=g.U();U.e2src={kind:'weapon',manual:true,it:null};wurf(.99);g.hitEnemy(e,10,'phys',{});U.e2src=null;A.equal(200-e.hp,18);wurf(.95);A.equal(g.blobBefreien(),true);A.ok(!c.blobDrin&&!c.scRooted);
 [c,e]=start();nr();zug(e);e.max=100;c.blobDrin.lp=60;e.hp=39;nr();zug(e);A.ok(!c.blobDrin,'ein Fünftel Schaden von innen');
 [c,e]=start();nr();zug(e);e.max=1000;e.hp=c.blobDrin.lp=290;for(let i=0;i<3;i++){nr();g.H().hp=300;zug(e)}A.ok(!c.blobDrin,'nach drei Runden');
 [c,e]=start();nr();zug(e);e.hp=0;const vor=c;g.endCheck();A.ok(!vor.blobDrin&&!vor.scRooted)}
{ // Erlösung: erst in Phase 3, jeder Versuch macht es leichter, Misserfolg lässt ihn zögern; Ende, Frucht und Ruf wie beim Sieg
 for(const art of ['erloest','besiegt']){const [c,e,b]=auf(6);g.EVS().blob={st:'aktiv',notes:[],day:1};const S=g.S();S.rep=S.rep||{};A.equal(g.blobRufbar(c),null);A.equal(g.blobRuf(),false);wurf(.05);e.hp=Math.floor(e.max*.29);zug(e);A.match(g.blobKnoepfe(c),/Wim beim Namen/);const lp=e.hp;A.equal(g.blobRuf(),true);A.equal(e.hp,lp);A.equal(b.ruf,1);nr();c.round--;const h=hp();
  const ruf0=S.rep['Bürgerschaft']||0;wurf(.95);if(art==='erloest'){A.equal(g.blobRuf(),true);A.equal(e.hp,0);A.ok(g.blobErloest(c))}else e.hp=0;A.equal(g.endCheck(),true);A.equal(S.combat,null);A.equal(g.EVS().blob.st,'ende');A.equal(g.EVS().blob.end,art);A.equal((S.rep['Bürgerschaft']||0)-ruf0,10);A.ok(S.inv.items.some(i=>i.def==='frucht_schleim'));A.equal(S.log.some(x=>x.text==='Der alte Wim ist erlöst.'),art==='erloest');S.log=[]}}
{ // Kein Treffer überspringt eine Phase: höchstens knapp unter die Grenze, dann hält er bis zum Ende der Runde
 const [c,e,b]=auf(7);wurf(.4);e.ac=0;const lp=[],p=[];for(let i=0;i<3;i++){g.hitEnemy(e,500,'arkan',{});const eins=e.hp;g.hitEnemy(e,500,'arkan',{});A.equal(e.hp,eins,'zweites Geschoss derselben Runde');lp.push(e.hp);if(e.hp>0)zug(e);p.push(b.p);for(const q of g.blobTeile(c,e))q.hp=0;g.H().hp=300;nr()}
 A.deepEqual(lp,[Math.ceil(e.max*.65)-1,Math.ceil(e.max*.3)-1,0]);A.deepEqual(p,[2,3,3]);
 // Geheilt über die Grenze zurück: kein zweiter Halt an derselben Stelle
 const [c2,e2]=auf(7);wurf(.4);g.hitEnemy(e2,500,'arkan',{});nr();e2.hp=e2.max;g.hitEnemy(e2,500,'arkan',{});A.equal(e2.hp,Math.ceil(e2.max*.3)-1);
 // Gewöhnlicher Boss hält bei der Hälfte und gerät in Raserei, normale Gegner fallen wie bisher
 g.S().combat=null;g.startCombat([{name:'Türwächter',tier:'boss',level:12},{name:'Türsteher',tier:'normal',level:12}]);const [t,k]=g.C().en;t.shield=0;wurf(.4);g.hitEnemy(t,999,'arkan',{});A.equal(t.hp,Math.ceil(t.max/2)-1);A.equal(t.phase,2);nr();g.hitEnemy(t,999,'arkan',{});A.equal(t.hp,0);k.shield=0;g.hitEnemy(k,999,'arkan',{});A.equal(k.hp,0)}
{ // Spielstand mitten im Kampf bleibt lesbar, alte Stände ohne blob-Feld auch
 const [c,e]=auf();zug(e);const s=JSON.stringify(c);A.equal(JSON.stringify(JSON.parse(s)),s);delete e.blob;e.split=1;e.phase=2;A.equal(zug(e),true)}
console.log('PASS Der Blob · Säureschwall, Schleim, Feuer, Frost, Brocken, Verschlingen, Befreien, Erlösung');
