/* ============ NPC Encounter 2.0, Gruppe K: Wandler, Dämonen, Untote, Konstrukte und Getier (NPC-069 bis 080), dazu Traumweber (NPC-039) ============
 * Aufbau wie 04p. tot: gilt als untot, bau: gilt als Konstrukt, natur: natürliche Waffe für die Anzeige.
 * Werte wie in integration/npc-encounter/group-k/variants.json; tests/npc-gruppe-k.cjs vergleicht beide. */
Object.assign(NPC_FAM,{
'NPC-039':{n:'Traumweber',rx:/traumweber/i,st:[8,12,12,14,18,14],hp:14,mana:20,mv:3,min:4,zauber:'WEI',r:[[null,60],['flickenwams',40]],waffen:[['stab',60],['dolch',40]],kram:[['manatrank',15]],flucht:20,fest:{schatten:15},echo:['schatten','arkan'],orte:['hain','gosse'],v:[
 {k:'SCHLAF',n:'Schlafbringer',g:35,schlaf:3,a:['schlafstaub','fluchnadel']},
 {k:'ALB',n:'Albdrücker',g:25,schlaf:5,traum:'alb',a:['schlafstaub','fluchnadel']},
 {k:'FAENGER',n:'Traumfänger',g:20,schlaf:5,traum:'mana',a:['schlafstaub','fluchnadel']},
 {k:'NACHT',n:'Nachtwanderer',g:20,schlaf:5,traum:'weg',a:['schlafstaub','fluchnadel']}]},
'NPC-069':{n:'Gestaltwechsler',rx:/gestaltwechsl|wechselbalg/i,st:[13,16,12,14,12,16],hp:16,mana:0,mv:3,min:4,gew:2,r:[[null,50],['lederwams',50]],waffen:[['dolch',60],['kurzschwert',40]],kram:[],flucht:15,echo:['schatten'],orte:['kronhuegel','gosse'],v:[
 {k:'GESICHT',n:'Gesichtsdieb',g:35,doppel:1,a:['hinterhaeltiger_stich']},
 {k:'DOPPEL',n:'Doppelgänger',g:25,doppel:2,a:['finte']},
 {k:'HAUT',n:'Hautwandler',g:25,doppel:1,wild:70,wut:4,a:['zerreissender_hieb']},
 {k:'SPIEGEL',n:'Spiegelgast',g:15,doppel:1,scherben:1,a:['finte']}]},
'NPC-070':{n:'Dämon',rx:/\bd(?:ä|ae)mon(?:in)?\b/i,st:[16,14,14,12,12,16],hp:18,mana:0,mv:3,min:4,gew:2,natur:'Klauen',r:[[null,100]],waffen:[[null,100]],kram:[],flucht:0,echo:['feuer','schatten'],orte:['tiefe'],v:[
 {k:'IMP',n:'Glutimp',g:30,preis:'gold',fest:{feuer:50,licht:-25},a:['glutwurf']},
 {k:'KETTE',n:'Kettenknecht',g:30,preis:'blut',fest:{schatten:25,licht:-25},waffen:[['streitkolben',100]],a:['kettenzug','festhaltegriff']},
 {k:'ASCHE',n:'Aschefresser',g:20,preis:'mana',fest:{feuer:25,schatten:25,licht:-25},a:['aschehauch']},
 {k:'VERSUCHER',n:'Versucher',g:20,preis:'seele',heil:3,fest:{schatten:25,licht:-25},waffen:[['rapier',100]],a:['bezirzen','finte']}]},
'NPC-071':{n:'Leerenwesen',rx:/leerenwesen|leerenbrut/i,st:[15,14,16,12,14,12],hp:20,mana:0,mv:2,min:6,gew:2,natur:'Klauen',r:[[null,100]],waffen:[[null,100]],kram:[],flucht:0,fest:{schatten:50},echo:['leere'],orte:[],v:[
 {k:'LAEUFER',n:'Rissläufer',g:30,riss:'sprung',a:['zerreissender_hieb']},
 {k:'MAUL',n:'Schattenmaul',g:30,riss:'biss',a:['wuchtschlag']},
 {k:'FLUESTERER',n:'Flüsterer',g:20,riss:'stoert',genau:1,a:['fluestern']},
 {k:'ZEHRER',n:'Raumzehrer',g:20,riss:'loch',a:['wuchtschlag']}]},
'NPC-072':{n:'Skelett',tot:1,rx:/skelett|gerippe/i,st:[13,12,12,6,10,6],hp:12,mana:0,mv:2,min:1,gew:1,r:[[null,60],['kettenhemd',40]],waffen:[['kurzschwert',60],['langschwert',40]],kram:[],flucht:0,fest:{schatten:25,licht:-25},orte:['tiefe'],v:[
 {k:'SOLDAT',n:'Knochensoldat',g:35,schild:50,a:['schildstoss']},
 {k:'BOGNER',n:'Knochenbogner',g:25,waffen:[['kurzbogen',100]],extra:[['dolch',100]],a:['beinschuss']},
 {k:'BEIN',n:'Beinwerfer',g:25,waffen:[['holzknueppel',100]],a:['knochenwurf']},
 {k:'GRAB',n:'Grabwächter',g:15,auf:2,waffen:[['streitaxt',100]],a:['wuchtschlag']}]},
'NPC-073':{n:'Zombie',tot:1,rx:/zombie/i,st:[15,6,16,4,6,4],hp:16,mana:0,mv:2,min:1,gew:1,natur:'Fäuste',r:[[null,100]],waffen:[[null,100]],kram:[],flucht:0,fest:{schatten:25,licht:-25},orte:['tiefe','gosse'],v:[
 {k:'SCHLURFER',n:'Schlurfer',g:35,a:['festhaltegriff']},
 {k:'SEUCHE',n:'Seuchenträger',g:25,a:['seuchendunst']},
 {k:'AUFGEDUNSEN',n:'Aufgedunsener',g:20,platzt:1,a:['wuchtschlag']},
 {k:'GREIFER',n:'Greifer',g:20,kettenplus:1,a:['festhaltegriff']}]},
'NPC-074':{n:'Ghul',tot:1,rx:/ghul/i,st:[14,14,14,6,12,4],hp:14,mana:0,mv:3,min:2,natur:'Klauen',r:[[null,100]],waffen:[[null,100]],kram:[],flucht:0,fest:{schatten:25,licht:-25},orte:['tiefe'],v:[
 {k:'AAS',n:'Aasfresser',g:35,frisst:2,a:['zerreissender_hieb']},
 {k:'GRUFT',n:'Gruftkriecher',g:25,a:['tunnel','zerreissender_hieb']},
 {k:'SPRUNG',n:'Leichenspringer',g:25,a:['anspringen']},
 {k:'PEST',n:'Pestklaue',g:15,a:['pestklaue']}]},
'NPC-075':{n:'Wiedergänger',tot:1,rx:/wiederg(?:ä|ae)nger|rachegeist/i,st:[14,10,15,8,12,12],hp:12,mana:0,mv:2,min:4,gew:2,r:[['kettenhemd',60],['lederwams',40]],waffen:[['langschwert',60],['streitaxt',40]],kram:[],flucht:0,fest:{schatten:25,licht:-25},echo:['schatten'],orte:['tiefe'],v:[
 {k:'EIDLOS',n:'Eidloser',g:35,a:['wuchtschlag']},
 {k:'RACHE',n:'Rachegeist in Rüstung',g:25,rache:3,a:['schildwall'],schild:100},
 {k:'RUHELOS',n:'Ruheloser',g:25,zaeh:1,a:['sturmangriff']},
 {k:'FLUCH',n:'Fluchträger',g:15,a:['fluchhieb']}]},
'NPC-076':{n:'Geist',tot:1,rx:/\bgeist\b|gespenst/i,st:[13,14,12,12,14,16],hp:15,mana:0,mv:4,min:3,gew:2,natur:'eisige Berührung',r:[[null,100]],waffen:[[null,100]],kram:[],flucht:0,fest:{schatten:25},echo:['schatten'],orte:['tiefe','hain'],v:[
 {k:'IRRLICHT',n:'Irrlicht',g:30,a:['irrweg','huschhieb']},
 {k:'POLTER',n:'Poltergeist',g:30,a:['moebelwurf']},
 {k:'BANSHEE',n:'Banshee',g:20,a:['klageschrei']},
 {k:'KLAGE',n:'Klageseele',g:20,a:['kummer']}]},
'NPC-077':{n:'Konstrukt',bau:1,rx:/konstrukt|automat\b|\bgolem/i,st:[16,10,16,6,8,4],hp:17,mana:0,mv:2,min:3,gew:2,natur:'Metallfäuste',r:[[null,100]],waffen:[[null,100]],kram:[],flucht:0,fest:{natur:25},echo:['blitz'],orte:['messing','arkanum'],v:[
 {k:'UHRWERK',n:'Uhrwerkwächter',g:35,waffen:[['speer',100]],a:['waffenparade','gezielter_stoss']},
 {k:'DAMPF',n:'Dampfautomat',g:25,a:['dampfstoss']},
 {k:'KRISTALL',n:'Kristallgolem',g:20,fest:{arkan:50},splitter:[1,4],natur:'Kristallfäuste',a:['wuchtschlag']},
 {k:'LAEUFER',n:'Messingläufer',g:20,natur:'Messingklauen',a:['anspringen']}]},
'NPC-078':{n:'Ratte',rx:/ratte\b|ratten\b/i,st:[8,14,10,3,12,3],hp:6,mana:0,mv:4,min:1,gew:1,natur:'Zähne',r:[[null,100]],waffen:[[null,100]],kram:[],flucht:30,orte:['tiefe','gosse','hafen'],v:[
 {k:'KANAL',n:'Kanalratte',g:40,a:['huschhieb']},
 {k:'SEUCHE',n:'Seuchenratte',g:20,a:['seuchenbiss']},
 {k:'SCHWARM',n:'Schwarmratte',g:25,ruft:2,a:[]},
 {k:'RIESE',n:'Riesenratte',g:15,str:15,a:['anspringen']}]},
'NPC-079':{n:'Spinne',rx:/spinne\b|spinnen\b/i,st:[14,16,12,4,14,4],hp:13,mana:0,mv:3,min:2,natur:'Giftzähne',r:[[null,100]],waffen:[[null,100]],kram:[],flucht:10,fest:{feuer:-25},orte:['tiefe','hain'],v:[
 {k:'NETZ',n:'Netzspinnerin',g:35,a:['netz_spinnen','netzwurf']},
 {k:'SPRUNG',n:'Giftspringer',g:25,a:['anspringen','giftbiss']},
 {k:'LAUER',n:'Höhlenlauerer',g:25,a:['tunnel','netz_spinnen']},
 {k:'BRUT',n:'Brutträgerin',g:15,a:['gelege','giftbiss']}]},
'NPC-080':{n:'Schleim',rx:/schleim\b|gallerte?\b/i,st:[14,6,18,1,6,1],hp:18,mana:0,mv:2,min:2,gew:2,natur:'Scheinfüße',r:[[null,100]],waffen:[[null,100]],kram:[],flucht:0,fest:{phys:20},orte:['tiefe'],v:[
 {k:'SAEURE',n:'Säureschleim',g:35,a:['aetzen']},
 {k:'TEER',n:'Teerschleim',g:25,fest:{feuer:-25},a:['teeren']},
 {k:'GALLERT',n:'Gallertwürfel',g:25,a:['verschlingen']},
 {k:'SPLITTER',n:'Splitterschleim',g:15,splitter:[1,4],a:[]}]}
});
const npcFamTot=id=>!!NPC_FAM[id]?.tot,npcNatur=e=>npcV(e)?.natur||npcF(e)?.natur||'';
Object.assign(NPC_NACH,{fluch:(c,e)=>{const p=npcProbe('WEI',npcSG(e,'WEI'));if(p.ok)clog('Der Fluch gleitet ab ('+p.t+').');else npcZustand(e,'cursed',2)}});
Object.assign(NPC_K,{
 glutwurf:{name:'Glutwurf',cd:2,tu:(c,e)=>{const d=dHero(e);if(d<2||d>4||!npcRuhig(c)||gCombat2Line(e,c.g.h)?.blocked)return;npcSchlag(c,e,{name:'Glutwurf',fern:1,dice:[1,6],el:'feuer',nach:npcProz(35)?'brand':undefined});return'zug'}},
 aschehauch:{name:'Aschehauch',cd:4,tu:(c,e)=>{if(dHero(e)>2||!npcRuhig(c))return;const p=npcProbe('KON',npcSG(e,'KON')-1),n=dice(2,6),g=hurtHero(p.ok?Math.ceil(n/2):n,'feuer',e);npcSag(c,e,'Aschehauch');clog(`Heiße Asche hüllt dich ein: ${g} Feuer-Schaden (${p.t}).`);if(!p.ok&&H().hp>0)npcZustand(e,'blinded',1);return'zug'}},
 knochenwurf:{name:'Knochenwurf',cd:2,tu:(c,e)=>{const d=dHero(e);if(d<2||d>4||!npcRuhig(c)||gCombat2Line(e,c.g.h)?.blocked)return;npcSchlag(c,e,{name:'Knochenwurf',fern:1,dice:[1,6]});return'zug'}},
 pestklaue:npcS('Pestklaue',3,{nach:'gift'}),seuchenbiss:npcS('Seuchenbiss',3,{nach:'gift'}),giftbiss:npcS('Giftbiss',3,{nach:'gift'}),fluchhieb:npcS('Fluchhieb',3,{plus:[1,4],nach:'fluch'}),
 aetzen:npcS('Ätzen',2,{nach:'rost1'}),teeren:npcS('Teeren',2,{nach:'langsam'}),
 irrweg:{name:'Irrweg',cd:3,tu:(c,e)=>{const d=dHero(e);if(d<2||d>5||!npcRuhig(c))return;const p=npcProbe('WEI',npcSG(e,'CHA')-1);npcSag(c,e,'Irrweg');if(p.ok)clog(`Du folgst dem Licht nicht (${p.t}).`);else{clog(`Das Licht lockt dich zu sich (${p.t}).`);for(let i=0;i<2&&dHero(e)>1;i++)if(!npcStossHeld(e,true))break}return'zug'}},
 moebelwurf:{name:'Möbelwurf',cd:2,tu:(c,e)=>{const d=dHero(e);if(d<2||d>5||!npcRuhig(c)||gCombat2Line(e,c.g.h)?.blocked)return;npcSchlag(c,e,{name:'Möbelwurf',fern:1,dice:[1,8],nach:npcProz(40)?'stoss':undefined});return'zug'}},
 klageschrei:{name:'Klageschrei',cd:4,tu:(c,e)=>{if(dHero(e)>3||!npcRuhig(c))return;const p=npcProbe('WEI',npcSG(e,'CHA')-1),n=dice(1,8)+Math.floor(e.L/2),g=hurtHero(p.ok?Math.ceil(n/2):n,'schall',e);npcSag(c,e,'Klageschrei');clog(`${e.name} schreit: ${g} Schall-Schaden (${p.t}).`);if(!p.ok&&H().hp>0)npcZustand(e,'feared',2);return'zug'}},
 kummer:{name:'Kummer',cd:4,tu:(c,e)=>{if(dHero(e)>4||c.npcSpottBis>=c.round||!npcRuhig(c))return;const p=npcProbe('WEI',npcSG(e,'CHA')-2);npcSag(c,e,'Kummer');if(p.ok)clog(`Du verschließt dich ihrem Kummer (${p.t}).`);else{c.npcSpottBis=c.round+2;clog(`${e.name}s Kummer legt sich auf dich (${p.t}): −2 auf Angriffe für zwei Runden.`)}return'zug'}},
 dampfstoss:{name:'Dampfstoß',cd:3,tu:(c,e)=>{if(dHero(e)>2||!npcRuhig(c))return;const p=npcProbe('GES',npcSG(e,'KON')-2),n=dice(2,6)+Math.floor(e.L/3),g=hurtHero(p.ok?Math.ceil(n/2):n,'feuer',e);npcSag(c,e,'Dampfstoß');clog(`${e.name} lässt Dampf ab: ${g} Feuer-Schaden (${p.t}).`);return'zug'}},
 netz_spinnen:{name:'Netz spinnen',cd:2,tu:(c,e)=>npcFadenLege(c,e,'netz','spinnt ein Netz. Tritt nicht hinein, Feuer verbrennt es.')},
 gelege:{name:'Gelege',cd:5,tu:(c,e)=>{const wo=npcKreisFeld(c,e);if(!wo)return;const s=npcRufe(c,e,{name:'Gelege',el:'natur',hp:4+e.L,wo});if(!s)return;Object.assign(s,{npcGeraet:'gelege',npcSeit:c.round,npcBildPfad:'079/gelege.webp',npcAbgang:'vertrocknet'});clog(`${e.name} legt Eier ab (${s.max} LP). Zerstör sie, bevor etwas schlüpft!`);return'zug'}},
 verschlingen:{name:'Verschlingen',cd:4,tu:(c,e)=>{if(dHero(e)>1||c.scRooted>0||!npcRuhig(c))return;const p=npcProbe('GES',npcSG(e,'STR')-1);npcSag(c,e,'Verschlingen');if(p.ok)clog(`Du ziehst den Arm aus der Masse (${p.t}).`);else{const g=hurtHero(dice(1,8)+Math.floor(e.L/3),'natur',e);clog(`${e.name} schließt sich um dich: ${g} Natur-Schaden (${p.t}).`);if(H().hp>0)npcGearTrapRoot(c)}return'zug'}}
});
/* Sichtbare Fäden am Boden, für Kobold und Spinne: höchstens drei je Gegner, in Reichweite des Helden, auf blankem Boden. */
function npcFadenLege(c,e,art,text){if(npcFelder(c,art).filter(q=>q.von===e.id).length>=3||dHero(e)<2)return;const l=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++){const d=cheb(x,y,...c.g.h);if(gFree(x,y)&&!gTer(x,y)&&d>=1&&d<=2&&!(c.npcBoden||[]).some(q=>q.x===x&&q.y===y))l.push([x,y,gDistP(x,y,e)+d/10])}const p=l.sort((a,b)=>a[2]-b[2])[0];if(!p)return;npcFeldLege(c,e,art,[[p[0],p[1]]],99);npcSag(c,e,NPC_FADEN[art],'blocked');clog(`${e.name} ${text}`);return'zug'}
const NPC_FADEN={draht:'Draht',netz:'Netz'};
/* ============ NPC-069 Gestaltwechsler: nur einer ist echt ============
 * Zu Beginn der Gegnerphase stehen Kopien neben ihm, mit gleichem Bild und gleichen Werten. Sie tun niemandem weh und zerplatzen beim ersten Treffer. */
const npcTrugVon=(c,e)=>c.en.filter(x=>x.npcTrug&&x.npcHerr===e.id&&x.hp>0);
function npcDoppelTakt(c){for(const e of [...c.en]){if(e.familyId!=='NPC-069'||!npcAktiv(e)||npcStarr(e)||e.scRooted||e.heldBy)continue;const z=npcZ(e),v=npcV(e);if(z.cd.doppel>c.round||z.wandel||npcTrugVon(c,e).length||dHero(e)>6)continue;const neu=[];
  for(let i=0;i<v.doppel&&c.en.filter(npcAktiv).length<6;i++){const f=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++)if(gFree(x,y)&&gDistP(x,y,e)<=2)f.push([x,y]);if(!f.length)break;
   const s=mkEnemy({name:e.name,tier:e.tier,element:e.el,level:e.L});[s.x,s.y]=pick(f);Object.assign(s,{sz:1,sig:null,hp:e.hp,max:e.max,ac:e.ac,atk:e.atk,dmg:e.dmg,db:e.db,role:null,summon:1,npcHerr:e.id,npcTrug:1,npcSeit:c.round,npcBildPfad:foeImg(e).replace('img/npc/',''),npcAbgang:'löst sich auf'});
   c.en.push(s);neu.push(s)}
  if(!neu.length)continue;z.cd.doppel=c.round+5;z.doppelR=c.round;const alle=[e,...neu],t=pick(alle);[e.x,e.y,t.x,t.y]=[t.x,t.y,e.x,e.y];
  c.en=c.en.filter(x=>!alle.includes(x));const da=alle.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]);for(const [,x] of da)c.en.push(x);if(alle.some(x=>x.id===c.target))c.target=pick(alle).id;
  clog(`${e.name} flimmert, und plötzlich ${neu.length>1?'stehen da drei':'stehen da zwei'}. Nur einer ist echt: Kopien schlagen durch dich hindurch.`)}}
function npcTrugZug(c,s){if(s.npcSeit===c.round||s.scRooted||s.heldBy)return true;if(dHero(s)>1)gMoveEnemyToward(s,3,1);if(dHero(s)<=1){s.npcEntlarvt=1;clog(`${s.name} schlägt zu, aber der Hieb geht durch dich hindurch. Ein Trugbild!`)}return true}
function npcTrugWeg(c){for(const s of c.en)if(s.npcTrug===2&&s.hp>0){s.hp=0;s.fled=1;clog('Die Kopie zerplatzt.');const e=c.en.find(x=>x.id===s.npcHerr);if(e&&npcAktiv(e)&&npcV(e)?.scherben&&dHero(s)<=1&&H().hp>0){const g=hurtHero(dice(1,6),'arkan',e);clog(`Spiegelscherben schneiden dich: ${g} Arkan-Schaden.`)}}}
/* ============ NPC-070 Dämon: der Pakt ============
 * Er bietet einmal je Kampf einen Pakt an: Heilung und drei Runden Frieden gegen einen Preis. Danach verschwindet er. Greift der Held ihn vorher an, straft er den Bruch. */
const NPC_PREIS={gold:'Gold',blut:'Blut',mana:'dein ganzes Mana',seele:'etwas Korruption'};
const npcPaktGeber=c=>c.en.find(e=>e.npcZ?.angebot&&npcAktiv(e));
function npcPaktAn(){const c=C(),e=npcPaktGeber(c);if(!e)return false;const z=npcZ(e);delete z.angebot;z.pakt=c.round+3;const vor=H().hp;healHero(dice(npcV(e).heil||2,8));clog(`Der Pakt gilt. Du heilst ${H().hp-vor} LP, und ${e.name} rührt dich nicht an. Greif ihn nicht an, bis er seinen Preis holt: ${NPC_PREIS[npcV(e).preis]}.`);return true}
function npcPaktPreis(c,e){const h=H(),p=npcV(e).preis;if(p==='gold'){const n=Math.min(h.cu,20+20*e.L);h.cu-=n;return n?`${fm(n)} aus deinem Beutel`:'nichts, dein Beutel ist leer'}if(p==='blut'){const n=Math.min(h.hp-1,dice(1,8)+Math.floor(e.L/2));h.hp-=n;return n+' LP'}if(p==='mana'){const n=h.mana;h.mana=0;return n+' Mana'}addKorr(3);return'einen Schatten auf deiner Seele (3 Korruption)'}
function npcDaemonPakt(c,e){const z=npcZ(e);if(z.bruch){delete z.bruch;z.zornig=1;const g=hurtHero(dice(2,6)+Math.floor(e.L/2),'schatten',e);clog(`„Wortbrecher!“ ${e.name} straft dich: ${g} Schatten-Schaden. Er kämpft jetzt zorniger.`);return true}
 if(z.pakt){if(c.round<z.pakt){clog(`${e.name} wartet und lächelt.`);return true}delete z.pakt;const was=npcPaktPreis(c,e);e.npcPaktEnde=1;e.fled=1;e.hp=0;clog(`${e.name} nimmt sich seinen Preis: ${was}. Dann ist er fort.`);return true}
 if(z.angebot){delete z.angebot;clog(`${e.name} zieht sein Angebot zurück.`);return false}
 if(z.geboten||!npcRuhig(c)||e.hp<e.max*.3)return false;z.geboten=1;z.angebot=1;npcSag(c,e,'Pakt','blocked');clog(`${e.name}: „Heilung und Frieden, für einen kleinen Preis.“ Er will ${NPC_PREIS[npcV(e).preis]}. Annehmen kannst du unter Taktik.`);return true}
/* ============ NPC-072, 073, 075: was nach dem Fall geschieht ============ Läuft vor jeder Prüfung, ob der Kampf zu Ende ist. */
function npcWiederkehr(c){npcTrugWeg(c);for(const e of [...c.en]){const z=e.npcZ;if(!z||e.fled||e.yielded)continue;const v=npcV(e);
 if(e.hp>0){if(z.teilen)npcSchleimTeilt(c,e,z);continue}
 if(e.familyId==='NPC-072'&&!z.haufen&&(z.aufN||0)<(v.auf||1)&&z.letzt!=='licht'){z.aufN=(z.aufN||0)+1;z.haufen=c.round;e.hp=Math.max(1,Math.ceil(e.max*.2));e.cond={};clog(`Die Knochen von ${e.name} liegen am Boden, aber sie zucken noch. Zerschlag den Haufen, bevor er sich zusammensetzt!`)}
 if(e.familyId==='NPC-073'&&!z.wolke){z.wolke=1;const l=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++)if(cheb(x,y,e.x,e.y)<=1&&!['deckung','fass'].includes(gTer(x,y)))l.push([x,y]);npcFeldLege(c,e,'giftwolke',l,2);clog(`Aus ${e.name} steigt eine giftige Wolke. Geh aus dem Dunst!`);
  if(v.platzt&&dHero(e)<=1&&H().hp>0){const p=npcProbe('GES',npcSG(e,'KON')-2),n=dice(2,6)+Math.floor(e.L/3),g=hurtHero(p.ok?Math.ceil(n/2):n,'natur',e);clog(`${e.name} platzt: ${g} Natur-Schaden (${p.t}).`)}}
 if(e.familyId==='NPC-075'&&!z.auferstanden){const s=npcAnkerVon(c,e);if(s){z.auferstanden=1;e.hp=Math.ceil(e.max*.6);e.cond={};s.hp=0;s.fled=1;clog(`Das Grablicht erlischt, und ${e.name} steht wieder auf!`)}}}}
function npcSkelettZug(c,e){const z=npcZ(e);if(!z.haufen)return false;if(c.round<=z.haufen)return true;delete z.haufen;e.hp=Math.max(e.hp,Math.ceil(e.max*.5));clog(`${e.name} setzt sich wieder zusammen.`);return true}
const npcAnkerVon=(c,e)=>c.en.find(x=>x.npcGeraet==='anker'&&x.npcHerr===e.id&&x.hp>0);
function npcAnkerZug(c,e){const z=npcZ(e);if(z.anker)return false;const wo=npcKreisFeld(c,e);if(!wo)return false;const n=6+e.L,s=npcRufe(c,e,{name:'Grablicht',el:'schatten',hp:npcV(e).zaeh?n*2:n,wo});if(!s)return false;z.anker=1;Object.assign(s,{npcGeraet:'anker',construct:true,npcBildPfad:'075/anker.webp',npcAbgang:'erlischt'});clog(`${e.name} stellt sein Grablicht ab. Solange es brennt, bleibt er nicht liegen.`);return true}
/* Giftwolke: Wer nach einem eigenen Zug noch darin steht, wird vergiftet. */
function npcWolkenTakt(c){if(npcFelder(c,'giftwolke').some(q=>q.r<c.round&&q.x===c.g.h[0]&&q.y===c.g.h[1])&&!H().hc?.poisoned){clog('Du atmest den Dunst ein.');npcZustand(c.en.find(npcAktiv)||c.en[0],'poisoned',2)}}
/* ============ NPC-074 Ghul: frisst an Gefallenen ============ */
const npcLeichen=c=>c.en.filter(x=>x.hp<=0&&!x.fled&&!x.yielded&&!x.summon&&!x.undead&&!x.construct&&!x.npcErhoben&&x.x!=null);
function npcGhulZug(c,e){if(e.hp>e.max*.8)return false;const l=npcLeichen(c).sort((a,b)=>gDistP(a.x,a.y,e)-gDistP(b.x,b.y,e))[0];if(!l)return false;if(gDistP(l.x,l.y,e)<=1){l.npcErhoben=1;npcHeile(e,e,dice(npcV(e).frisst||1,8)+Math.floor(e.L/2),'Aas');return true}
 if(gDistP(l.x,l.y,e)>4||e.scRooted||e.heldBy||!npcZuFreund(e,l,npcSchritt(e)))return false;clog(`${e.name} kriecht zu ${l.name} hinüber. Stell dich dazwischen!`);return true}
/* ============ NPC-076 Geist: jede zweite Runde greifbar ============ */
const npcSchwebt=(c,e)=>e.familyId==='NPC-076'&&(c.round+(e.npcZ?.phase||0))%2===0;
/* ============ NPC-077 Konstrukt: Druck ============ Zwei Züge arbeitet es und wird stärker, im dritten steht es still. Blitz heizt es zusätzlich auf. */
function npcDruckZug(c,e){const z=npcZ(e);if(z.heiss){delete z.heiss;z.druck=0;clog(`${e.name} ist abgekühlt und setzt sich wieder in Gang.`)}else if((z.druck||0)>=2){z.heiss=1;clog(`${e.name} ist überhitzt und steht zischend still. Jetzt trifft ihn alles härter!`);return true}if(dHero(e)<=3)z.druck=(z.druck||0)+1;return false}
/* ============ NPC-078 Ratte: der Schwarm ============ */
function npcRattenZug(c,e){const z=npcZ(e),v=npcV(e);if(!v.ruft||(z.gerufen||0)>=v.ruft||z.cd.ruf>c.round)return false;const s=npcRufe(c,e,{name:'Ratte',el:'phys',hp:3+e.L,dmg:[1,4],db:Math.floor(e.L/4)});if(!s)return false;z.gerufen=(z.gerufen||0)+1;z.cd.ruf=c.round+3;Object.assign(s,{npcBildPfad:'078/kanalratte_m1.webp',npcAbgang:'huscht davon',npcMv:4,epEins:1});clog('Aus einer Ritze quillt noch eine Ratte.');return true}
/* ============ NPC-079 Spinne: Netze und Eier ============ */
function npcGelegeZug(c,s){if(c.round<s.npcSeit+2)return true;const e=c.en.find(x=>x.id===s.npcHerr);s.hp=0;s.fled=1;if(!e||!npcAktiv(e))return true;const k=npcRufe(c,e,{name:'Spinnling',el:'natur',hp:4+e.L,dmg:[1,4],db:Math.floor(e.L/3),wo:[s.x,s.y]});if(k){Object.assign(k,{npcBildPfad:'079/giftspringer_m1.webp',npcAbgang:'verkriecht sich',npcMv:3,epEins:1});clog('Das Gelege reißt auf, ein Spinnling schlüpft!')}return true}
function npcNetzBrennt(c,e){const n=npcFelder(c,'netz').filter(q=>q.von===e.id).length;if(!n)return;c.npcBoden=c.npcBoden.filter(q=>!(q.art==='netz'&&q.von===e.id));clog('Das Feuer frisst sich durch ihre Netze.')}
/* ============ NPC-080 Schleim: teilt sich ============ Bei einem Treffer ab einem Viertel seiner LP, höchstens zweimal. Feuer verödet die Wunde. */
function npcSchleimTeilt(c,e,z){delete z.teilen;if((z.teilN||0)>=2||e.hp<4||c.en.filter(npcAktiv).length>=6)return;const f=gNb(e.x,e.y).filter(p=>gFree(...p));if(!f.length)return;z.teilN=(z.teilN||0)+1;const s=mkEnemy({name:'Schleimbrocken',tier:'normal',element:e.el,level:Math.max(1,e.L-1)}),n=Math.floor(e.hp/2);e.hp-=n;[s.x,s.y]=pick(f);Object.assign(s,{sz:1,hp:n,max:n,dmg:[1,4],role:null,summon:1,npcMv:2,npcBildPfad:foeImg(e).replace('img/npc/','')});c.en.push(s);clog(`${e.name} teilt sich: Ein Brocken kriecht davon.`)}
/* ============ Gemeinsame Vorteile ============ */
function npcTonK(c,e,f,z,v,o){if(z.zornig)o.flat+=2;if(z.auferstanden)o.flat+=v.rache||0;if(f.n==='Ghul'&&H().hc?.bleeding)o.plus2=[1,4];if(f.n==='Geist'&&npcSchwebt(c,e))o.mul*=.75;if(f.n==='Konstrukt'&&z.druck>=2)o.flat+=2;if(f.n==='Ratte')o.flat+=Math.min(2,npcRudel(c,e,'NPC-078'));if(f.n==='Spinne'&&c.scRooted>0)o.plus2=[1,4];if(f.n==='Leerenwesen')o.flat+=2*npcRisse(c,e).length}
function npcSchadenK(c,e,z,n,el){z.letzt=el||'phys';if((z.pakt||z.angebot)&&U.e2src?.manual){if(z.pakt)z.bruch=1;delete z.pakt;delete z.angebot}
 if(e.familyId==='NPC-076'&&npcSchwebt(c,e)&&['phys','schall'].includes(z.letzt)){n=Math.max(1,Math.ceil(n/4));clog(`Der Schlag geht fast ganz durch ${e.name} hindurch.`)}
 if(e.familyId==='NPC-077'){if(z.heiss)n=Math.ceil(n*1.5);else if(el==='blitz'){z.druck=(z.druck||0)+1;clog(`Der Blitz heizt ${e.name} auf.`)}}
 if(e.familyId==='NPC-079'&&el==='feuer')npcNetzBrennt(c,e);if(e.familyId==='NPC-080'&&el!=='feuer'&&n>=npcViertel(e))z.teilen=1;return n}
function npcSplittert(c,e,z,v){if(!v.splitter||z.splitR===c.round)return;z.splitR=c.round;const g=hurtHero(dice(...v.splitter),'arkan',e);clog(`Splitter springen ab: Du erleidest ${g} Arkan-Schaden.`)}
const npcChipsK=(c,e,z)=>[z.haufen?'Knochenhaufen':'',z.zornig?'zornig':'',z.pakt?'im Pakt mit dir':'',e.familyId==='NPC-075'&&npcAnkerVon(c,e)?'sein Grablicht brennt':'',e.familyId==='NPC-076'?npcSchwebt(c,e)?'körperlos, Waffen gehen hindurch':'greifbar':'',e.familyId==='NPC-077'&&!z.heiss?`Druck ${Math.min(2,z.druck||0)} von 2`:'',npcV(e).platzt?'platzt, wenn er fällt':'',c.npcMuede?.von===e.id?'du wirst müde':'',e.familyId==='NPC-071'&&npcRisse(c,e).length?`${npcRisse(c,e).length===1?'ein Riss':'zwei Risse'} offen`:'',npcV(e).riss==='stoert'&&npcRisse(c,e).length?'stört Zauber (25 %)':''];
const npcAbsichtK=z=>z.haufen?'⚠ setzt sich zusammen':z.angebot?'bietet einen Pakt an':z.pakt?'wartet ab':z.heiss?'überhitzt':'';
/* ============ NPC-039 Traumweber: der Schlaf ============
 * Schlafstaub macht müde. Wer ihn danach nicht trifft und nicht aus seiner Nähe geht, schläft im nächsten Gegnerzug ein und verliert einen Zug. Jeder Schaden weckt, nur der Traum selbst nicht. */
const NPC_MUEDE=4;
Object.assign(NPC_K,{schlafstaub:{name:'Schlafstaub',cd:3,tu:(c,e,z)=>{if(c.npcMuede||c.npcSchlaf||z.cd.staub>c.round||dHero(e)>NPC_MUEDE||!npcRuhig(c)||!npcManaDa(e,3))return;e.npcProfile.mana-=3;z.cd.staub=c.round+npcV(e).schlaf;if(npcZauberStoert(c,e,'Schlafstaub'))return'zug';const p=npcProbe('WEI',npcSG(e,'WEI')-1);npcSag(c,e,'Schlafstaub');if(p.ok)clog(`Der Staub kitzelt nur in der Nase (${p.t}).`);else{c.npcMuede={von:e.id,r:c.round,lp:e.hp};clog(`Deine Lider werden schwer (${p.t}). Triff ${e.name} oder geh mehr als ${NPC_MUEDE} Felder weg, sonst schläfst du ein!`)}return'zug'}},
 fluestern:{name:'Flüstern',cd:4,tu:(c,e)=>{if(dHero(e)>4||c.npcSpottBis>=c.round||!npcRuhig(c))return;const p=npcProbe('WEI',npcSG(e,'WEI')-1);npcSag(c,e,'Flüstern');if(p.ok)clog(`Du hörst nicht hin (${p.t}).`);else{c.npcSpottBis=c.round+2;clog(`Es flüstert dicht an deinem Ohr, ohne ein verständliches Wort (${p.t}): −2 auf Angriffe für zwei Runden.`)}return'zug'}}});
function npcSchlafTakt(c){const q=c.npcMuede;if(q&&q.r<c.round){const e=c.en.find(x=>x.id===q.von);delete c.npcMuede;if(!e||!npcAktiv(e)||npcStarr(e))clog('Die Müdigkeit verfliegt.');else if(e.hp<q.lp)clog(`Dein Treffer reißt dich aus der Müdigkeit.`);else if(dHero(e)>NPC_MUEDE)clog('Mit jedem Schritt wird dein Kopf klarer.');else if(heroCond('stunned',1,e)){c.npcSchlaf={von:e.id,r:c.round};clog('Du schläfst im Stehen ein. Erst ein Schmerz weckt dich wieder.')}else clog('Du kämpfst den Schlaf nieder.')}
 if(c.npcSchlaf&&(c.npcSchlaf.r<c.round||!H().hc?.stunned))delete c.npcSchlaf}
function npcAufwachen(c,n){if(!c?.npcSchlaf||c.npcTraum||n<=0||H().hp<=0)return;delete c.npcSchlaf;if(H().hc?.stunned)spellcraftHeroStatusWrite('stunned','clear');clog('Der Schmerz weckt dich!')}
function npcTraumZug(c,e){const q=c.npcSchlaf;if(!q||q.von!==e.id)return false;const t=npcV(e).traum;c.npcTraum=1;try{
 if(t==='alb'){const g=hurtHero(dice(2,6)+Math.floor(e.L/3),'schatten',e);clog(`Ein Albtraum drückt dir die Luft ab: ${g} Schatten-Schaden.`)}
 else if(t==='mana'){const n=Math.min(H().mana,dice(1,6)+1);H().mana-=n;npcSchildAuf(e,e,n+Math.floor(e.L/2),'Gefangener Traum');if(n)clog(`${e.name} fängt deinen Traum ein: −${n} Mana.`)}
 else if(t==='weg'){const l=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++){const d=cheb(x,y,...c.g.h);if(d>0&&d<=3&&gFree(x,y)&&!gTer(x,y))l.push([x,y,gDistP(x,y,e)])}const p=l.sort((a,b)=>b[2]-a[2])[0];if(p){c.g.h=[p[0],p[1]];clog('Du wandelst im Schlaf davon und stehst plötzlich woanders.')}}
 else npcHeile(e,e,dice(1,8)+Math.floor(e.L/2),'Ruhe')}finally{delete c.npcTraum}return true}
/* ============ NPC-071 Leerenwesen: Risse ============
 * Es reißt bis zu zwei Risse auf, nie neben dem Helden. Wer einen eigenen Zug neben einem Riss beendet, schließt ihn und schadet dem Wesen. Jeder offene Riss macht es stärker.
 * Die Texte beschreiben nur, was man sieht. */
const npcRisse=(c,e)=>npcFelder(c,'riss').filter(q=>q.von===e.id);
const npcLoch=(x,y)=>!!C()?.npcBoden?.some(q=>q.art==='loch'&&q.x===x&&q.y===y);
function npcRissTakt(c){if(!c.npcBoden?.length)return;for(const q of [...npcFelder(c,'riss')]){const e=c.en.find(x=>x.id===q.von);if(!e||!npcAktiv(e)){c.npcBoden=c.npcBoden.filter(z=>z!==q);continue}if(q.r>=c.round||cheb(q.x,q.y,...c.g.h)>1)continue;c.npcBoden=c.npcBoden.filter(z=>z!==q);const n=Math.min(e.hp-1,dice(1,6));e.hp-=n;clog(`Du drückst den Riss zu. ${e.name} zuckt zusammen${n>0?`: ${n} Schaden`:''}.`)}
 if(npcFelder(c,'loch').some(q=>{const e=c.en.find(x=>x.id===q.von);return!e||!npcAktiv(e)}))c.npcBoden=c.npcBoden.filter(q=>q.art!=='loch'||c.en.some(x=>x.id===q.von&&npcAktiv(x)))}
function npcRissZug(c,e){const z=npcZ(e),v=npcV(e),r=npcRisse(c,e);
 if(r.length<2&&!(z.cd.riss>c.round)&&dHero(e)<=6){const l=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++){const d=cheb(x,y,...c.g.h);if(d>=2&&d<=4&&gFree(x,y)&&!gTer(x,y)&&!(c.npcBoden||[]).some(q=>q.x===x&&q.y===y))l.push([x,y,Math.abs(d-2)*2+gDistP(x,y,e)/3+Math.random()])}const p=l.sort((a,b)=>a[2]-b[2])[0];if(p){z.cd.riss=c.round+3;npcFeldLege(c,e,'riss',[[p[0],p[1]]],99);npcSag(c,e,'Riss','blocked');clog('Die Luft reißt auf. Stell dich an den Riss, um ihn zu schließen.');if(!r.length)return true}}
 if(!r.length||z.cd.kraft>c.round||!npcRuhig(c))return false;
 if(v.riss==='sprung'&&dHero(e)>1&&!e.scRooted&&!e.heldBy){const f=[];for(const q of r)for(const p of [[q.x,q.y],...gNb(q.x,q.y)])if(gFree(...p,e)&&cheb(...p,...c.g.h)<=1)f.push(p);if(f.length){z.cd.kraft=c.round+2;[e.x,e.y]=pick(f);clog(`${e.name} verschwindet im Riss und steht plötzlich neben dir.`);npcSchlag(c,e,{name:'Klauen aus dem Riss',plus:[1,4]});return true}}
 if(v.riss==='biss'&&dHero(e)>1&&r.some(q=>cheb(q.x,q.y,...c.g.h)<=2)){z.cd.kraft=c.round+2;npcSchlag(c,e,{name:'Biss aus dem Riss',fern:1,dice:[1,8],el:'schatten'});return true}
 if(v.riss==='loch'){z.cd.kraft=c.round+3;let n=0;const l=gNb(...c.g.h).filter(p=>gFree(...p)&&!gTer(...p)&&!(c.npcBoden||[]).some(q=>q.x===p[0]&&q.y===p[1])).sort(()=>Math.random()-.5);for(const p of l){if(n>=2)break;npcFeldLege(c,e,'loch',[p],3);if(npcErreichbar(c,e))n++;else c.npcBoden=c.npcBoden.filter(q=>!(q.art==='loch'&&q.x===p[0]&&q.y===p[1]))}if(n){npcSag(c,e,'Loch','blocked');clog(`Neben dir ${n>1?'fehlen auf einmal zwei Stücke':'fehlt auf einmal ein Stück'} vom Boden. Dort kann niemand stehen.`);return true}}
 return false}
/* Der Flüsterer stört Zauber, solange einer seiner Risse offen ist und der Held in der Nähe steht. */
function npcFluesterStoert(c){const e=c.en.find(e=>npcV(e)?.riss==='stoert'&&npcAktiv(e)&&!npcStarr(e)&&dHero(e)<=5&&npcRisse(c,e).length);if(!e||!npcProz(25))return false;clog('Das Flüstern bringt dich aus dem Takt, der Zauber zerfällt.');return true}
const NPC_GERAET_TEXT={anker:'brennt still',gelege:'⚠ etwas schlüpft bald'};
Object.assign(NPC_EIGEN,{'NPC-039':npcTraumZug,'NPC-071':npcRissZug,'NPC-069':(c,e)=>npcZ(e).doppelR===c.round||!!npcV(e).wild&&npcWolfZug(c,e),'NPC-070':npcDaemonPakt,'NPC-072':npcSkelettZug,'NPC-074':npcGhulZug,'NPC-075':npcAnkerZug,'NPC-077':npcDruckZug,'NPC-078':npcRattenZug});
