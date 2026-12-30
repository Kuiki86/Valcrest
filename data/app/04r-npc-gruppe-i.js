/* ============ NPC Encounter 2.0, Gruppe I: Gilden und organisierte Truppen (ab NPC-052) ============
 * Aufbau wie 04p. Werte wie in integration/npc-encounter/group-i/variants.json; tests/npc-gruppe-i.cjs vergleicht beide. */
Object.assign(NPC_FAM,{
'NPC-052':{n:'Hextech-Ingenieur',rx:/hextech-?\s?(?:ingenieur|techniker)/i,st:[10,12,12,18,12,10],hp:14,mana:0,mv:2,min:4,gew:2,r:[['lederwams',60],[null,40]],waffen:[['streitkolben',60],['dolch',40]],kram:[['*hextech',30]],flucht:20,fest:{blitz:20},echo:['blitz'],orte:['messing','arkanum'],v:[
 {k:'GESCHUETZ',n:'Geschützbauer',g:35,geraet:'geschuetz',a:['geraet','defensive_haltung']},
 {k:'DROHNE',n:'Drohnenführer',g:25,geraet:'drohne',a:['geraet','rueckzug']},
 {k:'SPULE',n:'Spulenmeister',g:25,geraet:'spule',a:['geraet','schubser']},
 {k:'REPARATUR',n:'Reparateur',g:15,geraet:'geschuetz',a:['geraet','reparieren']}]},
'NPC-053':{n:'Sappeur',rx:/sappeur|mineur\b/i,st:[14,12,16,14,10,10],hp:16,mana:0,mv:2,min:3,r:[['lederwams',60],['kettenhemd',40]],waffen:[['hammer',50],['streitaxt',50]],kram:[],flucht:10,echo:['erde'],orte:['steinbezirk','tiefe','messing'],v:[
 {k:'TUNNEL',n:'Tunnelgräber',g:20,a:['tunnel','wuchtschlag']},
 {k:'BARRIKADE',n:'Barrikadenbauer',g:30,a:['barrikade','schubser']},
 {k:'MINE',n:'Minenleger',g:30,a:['mine','schubser']},
 {k:'MAUER',n:'Mauerbrecher',g:20,a:['mauerbruch','wuchtschlag']}]},
'NPC-054':{n:'Kommandant',rx:/kommandant|kommandeur/i,st:[14,12,14,14,12,16],hp:18,mana:0,mv:2,min:4,r:[['kettenhemd',60],['lederwams',40]],sch:40,waffen:[['langschwert',60],['saebel',40]],kram:[['heiltrank',10]],flucht:10,orte:['steinbezirk','kronhuegel'],v:[
 {k:'ROTTE',n:'Rottenführer',g:35,order:'angriff',a:['gezielter_angriff','waffenparade']},
 {k:'SIGNAL',n:'Signalgeber',g:25,order:'signal',a:['gezielter_angriff']},
 {k:'ORDONNANZ',n:'Ordonnanzoffizier',g:20,order:'deckung',a:['waffenparade','gezielter_angriff']},
 {k:'TAKTIKER',n:'Taktiker',g:20,order:'zange',a:['finte','waffenparade']}]},
'NPC-055':{n:'Bannerträger',rx:/bannertr(?:ä|ae)g|fahnentr(?:ä|ae)g|standartentr(?:ä|ae)g/i,st:[14,12,14,10,12,14],hp:15,mana:0,mv:2,min:2,gew:2,r:[['kettenhemd',50],['lederwams',50]],waffen:[['speer',60],['kurzschwert',40]],kram:[],flucht:5,orte:['steinbezirk','kronhuegel'],v:[
 {k:'MUT',n:'Mutbanner',g:30,banner:'mutbanner',a:['gezielter_stoss']},
 {k:'SCHUTZ',n:'Schutzbanner',g:30,banner:'schutzbanner',a:['gezielter_stoss']},
 {k:'STURM',n:'Sturmfahne',g:25,banner:'sturmfahne',a:['gezielter_stoss']},
 {k:'TRAUER',n:'Trauerflor',g:15,banner:'trauerflor',a:['gezielter_stoss']}]},
'NPC-056':{n:'Kerkermeister',rx:/kerkermeister|kerkerw(?:ä|ae)rt|gef(?:ä|ae)ngnisw(?:ä|ae)rt/i,st:[16,10,16,10,12,10],hp:18,mana:0,mv:2,min:3,r:[['lederwams',60],['kettenhemd',40]],waffen:[['streitkolben',60],['hammer',40]],kram:[],flucht:5,orte:['steinbezirk','tiefe'],v:[
 {k:'SCHLIESSER',n:'Schließer',g:30,a:['gitter','festhaltegriff']},
 {k:'KETTENWART',n:'Kettenwart',g:30,kettenplus:1,a:['ketten','wuchtschlag']},
 {k:'AUFSEHER',n:'Zellenaufseher',g:25,a:['erschuetterung','einschuechtern']},
 {k:'TRANSPORT',n:'Gefangenentransporteur',g:15,a:['kettenzug','festhaltegriff']}]},
'NPC-057':{n:'Kampfkoch',rx:/kampfkoch|schiffskoch|feldkoch/i,st:[14,12,14,12,14,12],hp:15,mana:0,mv:2,min:1,gew:1,r:[[null,70],['lederwams',30]],waffen:[['dolch',50],['schwerer_knueppel',50]],kram:[],flucht:20,orte:['hafen','gosse','gildenring'],v:[
 {k:'KESSEL',n:'Kesselschwinger',g:35,mahl:[1,8],waffen:[['schwerer_knueppel',100]],a:['kesselguss']},
 {k:'MESSER',n:'Messerkoch',g:25,mahl:[1,8],waffen:[['dolch',100]],a:['messerwurf','blutender_schnitt']},
 {k:'PFEFFER',n:'Pfefferwerfer',g:20,mahl:[1,6],a:['pfeffer','schubser']},
 {k:'VERSORGER',n:'Feldversorger',g:20,mahl:[2,8],rein:1,a:['schubser']}]},
'NPC-058':{n:'Schmied',rx:/\bschmied|grobschmied/i,st:[16,10,16,12,12,10],hp:16,mana:0,mv:2,min:3,r:[['lederwams',100]],waffen:[['hammer',100]],kram:[],flucht:10,fest:{feuer:20},echo:['feuer'],orte:['messing','gildenring','steinbezirk'],v:[
 {k:'HAMMER',n:'Hammerschmied',g:30,a:['gluthammer','wuchtschlag']},
 {k:'WAFFEN',n:'Waffenschmied',g:30,a:['schaerfen','gezielter_hieb']},
 {k:'PANZER',n:'Panzerschmied',g:25,a:['flicken','wuchtschlag']},
 {k:'GLUT',n:'Gluthüter',g:15,a:['kohlen','gluthammer']}]},
'NPC-059':{n:'Rebell',rx:/\brebell|aufst(?:ä|ae)ndisch/i,st:[13,14,12,12,12,14],hp:13,mana:0,mv:3,min:1,r:[[null,40],['flickenwams',60]],waffen:[['holzknueppel',60],['dolch',40]],kram:[],flucht:20,orte:['gosse','steinbezirk'],v:[
 {k:'LAEUFER',n:'Barrikadenläufer',g:35,a:['barrikade','schubser']},
 {k:'STEIN',n:'Steinwerfer',g:30,a:['steinwurf','schubser']},
 {k:'AUFWIEGLER',n:'Aufwiegler',g:20,rufe:2,a:['aufruf','einschuechtern']},
 {k:'KURIER',n:'Widerstandskurier',g:15,sicher:1,a:['rueckzug','sandwurf']}]},
'NPC-060':{n:'Kavallerist',rx:/kavaller|berittene/i,st:[15,14,14,10,12,12],hp:18,mana:0,mv:4,min:3,r:[['lederwams',50],['kettenhemd',50]],waffen:[['saebel',60],['langschwert',40]],kram:[],flucht:15,orte:['steinbezirk','kronhuegel'],v:[
 {k:'LEICHT',n:'Leichter Reiter',g:35,ansturm:2,a:['reiterhieb']},
 {k:'LANZE',n:'Lanzenreiter',g:30,ansturm:3,waffen:[['lanze',100]],a:['gezielter_stoss']},
 {k:'SCHUETZE',n:'Berittener Schütze',g:20,waffen:[['kurzbogen',100]],extra:[['dolch',100]],a:['rueckzug','beinschuss']},
 {k:'KURIER',n:'Kurierreiter',g:15,ansturm:2,haken:1,a:['reiterhieb']}]},
'NPC-061':{n:'Kriegsrichter',rx:/kriegsrichter|feldrichter/i,st:[14,12,14,14,16,16],hp:17,mana:0,mv:2,min:4,r:[['kettenhemd',60],['lederwams',40]],waffen:[['streitkolben',50],['langschwert',50]],kram:[],flucht:5,echo:['licht'],orte:['steinbezirk','kronhuegel','tempel'],v:[
 {k:'ANKLAEGER',n:'Ankläger',g:35,strafe:'marke',a:['gezielter_angriff']},
 {k:'URTEIL',n:'Urteilssprecher',g:25,strafe:'schwer',a:['waffenparade']},
 {k:'VOLLSTRECKER',n:'Vollstrecker',g:25,strafe:'hieb',waffen:[['streitaxt',100]],a:['wuchtschlag']},
 {k:'EID',n:'Eidprüfer',g:15,strafe:'mana',klug:1,a:['gezielter_angriff']}]}
});
/* ============ NPC-052 Hextech-Ingenieur: Geräte ============
 * Der Aufbau kostet einen Zug, höchstens ein Gerät zugleich und zwei je Kampf. Es lässt sich zerstören und verstummt mit seinem Erbauer. */
const NPC_GERAETE={geschuetz:{n:'Hextech-Geschütz',was:'ein Hextech-Geschütz',b:'052/geraet_geschuetz.webp',hp:L=>10+L},drohne:{n:'Messingdrohne',was:'eine Messingdrohne',b:'052/geraet_drohne.webp',hp:L=>5+L,mv:4},spule:{n:'Blitzspule',was:'eine Blitzspule',b:'052/geraet_spule.webp',hp:L=>8+L}};
const npcGeraetVon=(c,e)=>c.en.find(x=>x.npcGeraet&&x.npcHerr===e.id&&x.hp>0);
function npcGeraetZug(c,s){if(s.npcBanner||s.npcGeraet==='anker')return true;if(s.npcGeraet==='gelege')return npcGelegeZug(c,s);const d=dHero(s),blind=!npcRuhig(c)||gCombat2Line(s,c.g.h)?.blocked;
 if(s.npcGeraet==='geschuetz'){if(d>5||blind){clog(`${s.name} schwenkt und sucht ein Ziel.`);return true}npcSchlag(c,s,{name:'Hextech-Schuss',fern:1,dice:[1,6],el:'blitz'});return true}
 if(s.npcGeraet==='drohne'){if(d>2&&!s.scRooted&&!s.heldBy)gMoveEnemyToward(s,NPC_GERAETE.drohne.mv,2);if(dHero(s)<=2&&!blind)npcSchlag(c,s,{name:'Funkenstoß',fern:1,dice:[1,6],el:'blitz'});else clog(`${s.name} schwirrt näher.`);return true}
 if(!s.npcLaedt){s.npcLaedt=c.round;clog(`${s.name} lädt sich knisternd auf. Bleib von den leuchtenden Feldern weg.`);return true}
 delete s.npcLaedt;if(d<=2){const p=npcProbe('GES',12+Math.floor(s.L/3)),n=dice(2,6)+Math.floor(s.L/3),g=hurtHero(p.ok?Math.ceil(n/2):n,'blitz',s);gCombat2EnemyHighlight(c,s,g>0?'hit':'blocked','power','blitz','Entladung');clog(`${s.name} entlädt sich: ${g} ${EL.blitz[0]}-Schaden (${p.t}).`)}else clog(`${s.name} entlädt sich ins Leere.`);
 for(const a of [...allyAll(c)])if(a.hp>0&&gDistP(a.x,a.y,s)<=2)allyHurt(c,a,dice(2,6),'blitz',{name:'Blitzspule'});return true}
const npcSpuleLaedt=(c,x,y)=>c.en.some(s=>s.npcGeraet==='spule'&&s.npcLaedt&&s.hp>0&&gDistP(x,y,s)<=2);
/* Ein Hindernis auf ein Feld stellen. Es steht nur in diesem Kampf und wird nicht mit dem Ort gespeichert (Kennung npc:). Rückgabe: Rücknahme. */
function npcHindernis(c,x,y,was='fence',hp=5){const a=c.g.combat2,E=globalThis.ValcrestEnvironment;if(a&&E?.terrain){const o={instanceId:`npc:${x},${y}`,objectId:was,x,y,hp,state:'intact'};a.objects.push(o);a.terrain=E.terrain(a.objects);c.g.t=a.terrain;return()=>{a.objects=a.objects.filter(q=>q!==o);a.terrain=E.terrain(a.objects);c.g.t=a.terrain}}
 c.g.t[gk(x,y)]='deckung';return()=>{delete c.g.t[gk(x,y)]}}
const npcErreichbar=(c,e)=>{const r=gReach(...c.g.h,60,'hero');return dHero(e)<=1||Object.keys(r).some(k=>gDistP(...k.split(',').map(Number),e)<=1)};
Object.assign(NPC_NACH,{mauer:(c,e,got)=>{npcRost(c,1);npcStossHeld(e)}});
Object.assign(NPC_K,{
 geraet:{name:'Gerät aufbauen',cd:4,tu:(c,e,z)=>{if((z.gebaut||0)>=2||npcGeraetVon(c,e))return;const art=npcV(e).geraet,T=NPC_GERAETE[art],wo=npcKreisFeld(c,e);if(!wo)return;const s=npcRufe(c,e,{name:T.n,el:'blitz',hp:T.hp(e.L),dmg:[1,6],db:Math.floor(e.L/3),wo});if(!s)return;z.gebaut=(z.gebaut||0)+1;Object.assign(s,{npcGeraet:art,construct:true,npcBildPfad:T.b,npcAbgang:'verstummt',npcMv:T.mv||1});clog(`${e.name} baut ${T.was} auf (${s.max} LP).`);return'zug'}},
 reparieren:{name:'Reparieren',cd:1,tu:(c,e)=>{const s=npcGeraetVon(c,e);if(!s||s.hp>s.max*.7||gDistP(s.x,s.y,e)>3)return;npcHeile(e,s,dice(2,6),'Reparatur');return'zug'}},
/* ============ NPC-053 Sappeur ============ */
 barrikade:{name:'Barrikade',cd:3,tu:(c,e,z)=>{if((z.bauten||0)>=4||dHero(e)<2)return;const d=dHero(e),l=gNb(...c.g.h).filter(p=>gFree(...p)&&gDistP(...p,e)<d&&gDistP(...p,e)>=1).sort((a,b)=>gDistP(...a,e)-gDistP(...b,e));let n=0;for(const p of l){if(n>=2)break;const zurueck=npcHindernis(c,...p);if(npcErreichbar(c,e))n++;else zurueck()}if(!n)return;z.bauten=(z.bauten||0)+n;npcSag(c,e,'Barrikade','blocked');clog(`${e.name} rammt ${n===1?'eine Barrikade':'Barrikaden'} in den Weg.`);return'zug'}},
 mine:{name:'Mine legen',cd:2,tu:(c,e)=>{if(npcFelder(c,'mine').filter(q=>q.von===e.id).length>=3||dHero(e)<2||dHero(e)>5)return;const l=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++){const d=cheb(x,y,...c.g.h);if(gFree(x,y)&&!gTer(x,y)&&d>=1&&d<=2&&!(c.npcBoden||[]).some(q=>q.x===x&&q.y===y))l.push([x,y,gDistP(x,y,e)+d/10])}const p=l.sort((a,b)=>a[2]-b[2])[0];if(!p)return;npcFeldLege(c,e,'mine',[[p[0],p[1]]],99);npcSag(c,e,'Mine','blocked');clog(`${e.name} vergräbt eine Mine. Die Stelle ist markiert, tritt nicht darauf.`);return'zug'}},
 tunnel:{name:'Tunnel',cd:4,tu:(c,e)=>{if(dHero(e)<2||e.scRooted||e.heldBy||!npcRuhig(c))return;const f=gNb(...c.g.h).filter(p=>gFree(...p)&&!gTer(...p)).sort((a,b)=>gDistP(...b,e)-gDistP(...a,e))[0];if(!f)return;[e.x,e.y]=f;clog(`${e.name} verschwindet im Boden und bricht neben dir hervor!`);npcSchlag(c,e,{name:'Überfall aus der Tiefe',plus:[1,6]});return'zug'}},
 mauerbruch:npcS('Mauerbruch',4,{plus:[1,4],nach:'mauer'})
});
/* ============ Zeitweise Vorteile für Gefährten ============ Ausgerüstete Gegner führen taktBis (+2 Schaden) und marschBis (+2 Treffer, 1 Feld) selbst; einfache Mitläufer bekommen +2 Schaden, bis die Zeit um ist. */
function npcBonus(c,x,bis,treffer){if(x.npcProfile){x.taktBis=Math.max(x.taktBis||0,bis);if(treffer)x.marschBis=Math.max(x.marschBis||0,bis);return}if(!x.npcPlus){x.db=(x.db||0)+2;x.npcPlus=1}x.npcPlusBis=Math.max(x.npcPlusBis||0,bis)}
function npcBonusTakt(c){for(const x of c.en)if(x.npcPlus&&x.npcPlusBis<c.round){x.db-=2;delete x.npcPlus;delete x.npcPlusBis}}
/* ============ NPC-054 Kommandant: der Befehl ============
 * Er kündigt seinen Befehl an, in seinem nächsten Zug wird er ausgeführt. Verliert er vorher ein Viertel seiner LP oder ist er betäubt, bleibt der Befehl aus. Ohne Gefährten kämpft er selbst. */
const NPC_ORDER={angriff:'zum Angriff',signal:'nach Verstärkung',deckung:'in Deckung',zange:'in die Zange'};
const npcTruppe=e=>npcFreunde(e).filter(x=>!x.summon);
function npcKommandoZug(c,e){const z=npcZ(e),art=npcV(e).order;if(z.order){delete z.order;const l=npcTruppe(e);
  if(art==='signal'&&!z.signal&&c.en.filter(npcAktiv).length<5){z.signal=1;const x=mkEnemy({name:'Soldat',tier:'normal',element:'phys',level:Math.max(1,e.L-2)}),f=[];x.max=x.hp=Math.ceil(x.max*.6);for(let i=0;i<gW();i++)for(let j=0;j<gH();j++)if(gFree(i,j)&&cheb(i,j,...c.g.h)>1)f.push([i,j]);if(f.length){[x.x,x.y]=pick(f);x.sz=1;x.role=null;x.summon=1;c.en.push(x);gCombat2EnemyHighlight(c,e,'reinforce',null,'phys','Signal',x.name);clog(`Auf ${e.name}s Signal kommt ein Soldat dazu!`);return true}}
  if(!l.length)return false;npcSag(c,e,'Befehl','blocked');
  if(art==='deckung'){clog(`${e.name}: „Deckung!“`);for(const x of l)npcSchildAuf(e,x,dice(1,6)+Math.floor(e.L/3),'In Deckung');return true}
  if(art==='zange'){const nah=l.filter(x=>dHero(x)<=1&&!npcStarr(x)).slice(0,2);if(nah.length){clog(`${e.name}: „Jetzt!“`);for(const x of nah)if(H().hp>0)npcSchlag(c,x,{name:'Zangenangriff',mul:.6});return true}}
  clog(`${e.name}: „Angriff!“ ${l.map(x=>x.name).join(', ')} ${l.length>1?'schlagen':'schlägt'} härter zu.`);for(const x of l)npcBonus(c,x,c.round+2,true);return true}
 if(z.cd.order>c.round||!npcTruppe(e).length&&!(art==='signal'&&!z.signal))return false;z.cd.order=c.round+4;z.order=c.round;z.lpAlt=e.hp;npcSag(c,e,'Befehl','blocked');clog(`${e.name} hebt die Hand und ruft ${NPC_ORDER[art]}. Ein harter Treffer bringt ihn aus dem Takt.`);return true}
/* Angekündigte Dinge brechen: Befehl ab einem Viertel der LP, Mahlzeit bei jedem Schaden. */
function npcTruppenTakt(c){npcBonusTakt(c);for(const e of c.en){if(!['NPC-054','NPC-057','NPC-059'].includes(e.familyId)||!e.npcZ)continue;const z=e.npcZ,n=npcVerlust(e);if(!npcAktiv(e))continue;if(z.order&&(n>=npcViertel(e)||npcStarr(e))){delete z.order;clog(`${e.name} kommt aus dem Takt. Der Befehl bleibt aus.`)}if(z.topf&&(n>0||npcStarr(e))){delete z.topf;clog(`${e.name} verschüttet das Essen.`)}if(z.signal&&!npcV(e).sicher&&(n>0||npcStarr(e))){delete z.signal;clog(`${e.name}s Signal ist unterbrochen.`)}}npcBannerTakt(c);npcRichterTakt(c)}
/* ============ NPC-055 Bannerträger: das Banner ============
 * Er rammt es im ersten Zug in den Boden. Es wirkt zwei Felder weit auf seine Seite, lässt sich niederreißen und fällt mit ihm. */
const NPC_BANNER={mutbanner:'+2 Schaden, keine Furcht',schutzbanner:'jede Runde ein kleiner Schild',sturmfahne:'+2 Treffer und Schaden, ein Feld Bewegung',trauerflor:'für jeden Gefallenen heilen die Übrigen'};
const npcBannerVon=(c,e)=>c.en.find(x=>x.npcBanner&&x.npcHerr===e.id&&x.hp>0);
function npcBannerZug(c,e){const z=npcZ(e),art=npcV(e).banner;if(z.banner)return false;const wo=npcKreisFeld(c,e);if(!wo)return false;const s=npcRufe(c,e,{name:npcV(e).n,el:'phys',hp:8+e.L,wo});if(!s)return false;z.banner=1;Object.assign(s,{npcBanner:art,npcGeraet:'banner',construct:true,npcBildPfad:`055/banner_${art}.webp`,npcAbgang:'fällt',npcTote:0});clog(`${e.name} rammt das Banner in den Boden: ${NPC_BANNER[art]}. Lock die Gegner fort oder reiß es nieder.`);return true}
function npcBannerTakt(c){for(const s of c.en){if(!s.npcBanner||s.hp<=0)continue;const l=c.en.filter(x=>x!==s&&npcAktiv(x)&&!x.npcGeraet&&!x.npcTotem&&gDistP(x.x,x.y,s)<=2);
 if(s.npcBanner==='mutbanner')for(const x of l){npcBonus(c,x,c.round);if(x.cond.feared)spellcraftEnemyWrite(x,'feared','clear')}
 if(s.npcBanner==='sturmfahne')for(const x of l)npcBonus(c,x,c.round,true);
 if(s.npcBanner==='schutzbanner'){const o=l.filter(x=>!(x.shield>0));for(const x of o)x.shield=dice(1,4)+1;if(o.length)clog(`Das Schutzbanner deckt ${o.map(x=>x.name).join(', ')}.`)}
 if(s.npcBanner==='trauerflor'){const t=c.en.filter(x=>x.hp<=0&&!x.fled&&!x.yielded&&!x.summon).length;if(t>(s.npcTote||0)){s.npcTote=t;for(const x of l)x.hp=Math.min(x.max,x.hp+dice(1,8));if(l.length)clog(`Der Trauerflor weht und gibt neue Kraft: ${l.map(x=>x.name).join(', ')}.`)}else s.npcTote=t}}}
const npcBannerFeld=(c,x,y)=>c.en.some(s=>s.npcBanner&&s.hp>0&&gDistP(x,y,s)<=2);
/* ============ NPC-057 Kampfkoch: die Mahlzeit ============
 * Er rührt einen Zug lang, danach essen bis zu drei Verwundete in der Nähe. Jeder Schaden an ihm verschüttet das Essen. */
function npcKochZug(c,e){const z=npcZ(e),v=npcV(e),wund=()=>[e,...npcTruppe(e)].filter(x=>x.hp<x.max&&!x.undead&&!x.construct&&gDistP(x.x,x.y,e)<=4).sort((a,b)=>a.hp/a.max-b.hp/b.max).slice(0,3);
 if(z.topf){delete z.topf;const l=wund();clog(`${e.name} teilt aus.`);for(const x of l){npcHeile(e,x,dice(...v.mahl)+Math.floor(e.L/3),'Mahlzeit');if(v.rein&&x.cond.poisoned)spellcraftEnemyWrite(x,'poisoned','clear')}return true}
 if(z.cd.topf>c.round||!wund().some(x=>x.hp<=x.max*.7))return false;z.cd.topf=c.round+4;z.topf=c.round;z.lpAlt=e.hp;npcSag(c,e,'Kochen','blocked');clog(`${e.name} rührt im Kessel. Triff ihn, bevor er austeilt.`);return true}
Object.assign(NPC_NACH,{glut:(c,e)=>{const g=hurtHero(dice(1,4),'feuer',e);clog(`Der glühende Hammer: ${g} Feuer-Schaden.`);if(H().hp>0&&npcProz(50))npcZustand(e,'burning',2)}});
/* Ein Schmied geht zu dem, dem er hilft. */
function npcSchmiedHilfe(c,e,wahl,tu){const t=npcTruppe(e).filter(wahl).sort((a,b)=>gDistP(a.x,a.y,e)-gDistP(b.x,b.y,e))[0];if(!t)return;if(gDistP(t.x,t.y,e)>1){if(dHero(e)<=1)return;npcZuFreund(e,t,npcSchritt(e));if(gDistP(t.x,t.y,e)>1){clog(`${e.name} geht zu ${t.name}.`);return'zug'}}tu(t);return'zug'}
Object.assign(NPC_K,{
/* NPC-056 Kerkermeister */
 gitter:{name:'Gitter',cd:3,tu:(c,e,z)=>{if((z.bauten||0)>=4||dHero(e)>3)return;const l=gNb(...c.g.h).filter(p=>gFree(...p)).sort((a,b)=>gDistP(...b,e)-gDistP(...a,e));let n=0;for(const p of l){if(n>=2)break;const zurueck=npcHindernis(c,...p,'grate',12);if(npcErreichbar(c,e))n++;else zurueck()}if(!n)return;z.bauten=(z.bauten||0)+n;npcSag(c,e,'Gitter','blocked');clog(`${e.name} lässt ${n===1?'ein Gitter':'Gitter'} hinter dir herunter.`);return'zug'}},
 ketten:{name:'In Ketten legen',cd:4,tu:(c,e)=>{if(dHero(e)>2||c.scRooted>0||!npcRuhig(c))return;const p=npcProbe('STR',npcSG(e,'STR'));npcSag(c,e,'Ketten');if(p.ok)clog(`Du sprengst ${e.name}s Ketten (${p.t}).`);else{clog(`${e.name} legt dich in Ketten (${p.t}).`);npcGearTrapRoot(c)}return'zug'}},
/* NPC-057 Kampfkoch */
 kesselguss:{name:'Kesselguss',cd:4,tu:(c,e)=>{if(dHero(e)>1||!npcRuhig(c))return;const p=npcProbe('GES',npcSG(e,'STR')),n=dice(2,4)+Math.floor(e.L/3),g=hurtHero(p.ok?Math.ceil(n/2):n,'feuer',e);npcSag(c,e,'Kesselguss');clog(`${e.name} kippt kochende Suppe über dich: ${g} Feuer-Schaden (${p.t}).`);return'zug'}},
 messerwurf:{name:'Messerwurf',cd:2,tu:(c,e)=>{const d=dHero(e);if(d<2||d>4||!npcRuhig(c)||gCombat2Line(e,c.g.h)?.blocked)return;npcSchlag(c,e,{name:'Messerwurf',fern:1,dice:[1,6]});return'zug'}},
 pfeffer:{name:'Pfeffer',cd:4,tu:(c,e)=>{if(dHero(e)>2||H().hc?.blinded||!npcRuhig(c))return;const p=npcProbe('KON',npcSG(e,'GES'));npcSag(c,e,'Pfeffer');if(p.ok)clog(`Du niest nur (${p.t}).`);else npcZustand(e,'blinded',1);return'zug'}},
/* NPC-058 Schmied */
 gluthammer:npcS('Gluthammer',3,{nach:'glut'}),
 schaerfen:{name:'Klinge schärfen',cd:3,tu:(c,e)=>npcSchmiedHilfe(c,e,x=>!(x.taktBis>=c.round)&&!x.npcPlus&&!npcF(x)?.zauber,t=>{npcBonus(c,t,c.round+2);npcSag(c,e,'Schärfen','blocked');clog(`${e.name} zieht ${t.name}s Waffe ab: +2 Schaden für zwei Runden.`)})},
 flicken:{name:'Rüstung flicken',cd:3,tu:(c,e)=>npcSchmiedHilfe(c,e,x=>x.hp<x.max*.8&&!(x.shield>0),t=>npcSchildAuf(e,t,dice(1,8)+Math.floor(e.L/3),'Geflickte Rüstung'))},
 kohlen:{name:'Kohlen schleudern',cd:4,tu:(c,e)=>{if(dHero(e)>3||!npcRuhig(c)||gCombat2Line(e,c.g.h)?.blocked)return;const l=[[...c.g.h],...gNb(...c.g.h).filter(p=>!['deckung','fass','wasser'].includes(gTer(...p))&&gDistP(...p,e)<=dHero(e)&&!(p[0]===e.x&&p[1]===e.y)).slice(0,3)];npcFeldLege(c,e,'brand',l,2);npcSag(c,e,'Kohlen');clog(`${e.name} schleudert glühende Kohlen vor deine Füße. Geh aus der Glut!`);return'zug'}}
});
Object.assign(NPC_EIGEN,{'NPC-054':npcKommandoZug,'NPC-055':npcBannerZug,'NPC-057':npcKochZug});
/* ============ NPC-059 Rebell: das Signal ============
 * Einmal je Kampf, der Aufwiegler zweimal: Er gibt ein Signal, einen Zug später kommt ein Mitstreiter. Jeder Schaden unterbricht ihn, außer beim Kurier. */
function npcVerstaerkung(c,e,name,anteil=.6){if(c.en.filter(npcAktiv).length>=5)return null;const f=[];for(let i=0;i<gW();i++)for(let j=0;j<gH();j++)if(gFree(i,j)&&cheb(i,j,...c.g.h)>1)f.push([i,j]);if(!f.length)return null;const x=mkEnemy({name,tier:'normal',element:'phys',level:Math.max(1,e.L-2)});x.max=x.hp=Math.ceil(x.max*anteil);[x.x,x.y]=pick(f);x.sz=1;x.role=null;x.summon=1;c.en.push(x);gCombat2EnemyHighlight(c,e,'reinforce',null,'phys','Verstärkung',x.name);return x}
function npcRebellZug(c,e){const z=npcZ(e),v=npcV(e);if(z.signal){delete z.signal;const x=npcVerstaerkung(c,e,'Mitstreiter');if(x)clog('Ein Mitstreiter hat das Signal gesehen und kommt dazu!');return!!x}
 if((c.npcSignale||0)>=(v.rufe||1)||z.cd.signal>c.round||c.round<2||c.en.filter(npcAktiv).length>=4)return false;c.npcSignale=(c.npcSignale||0)+1;z.cd.signal=c.round+4;z.signal=c.round;z.lpAlt=e.hp;npcSag(c,e,'Signal','blocked');clog(`${e.name} gibt ein Signal.${v.sicher?'':' Triff ihn, bevor es jemand sieht.'}`);return true}
/* ============ NPC-060 Kavallerist: der Ansturm ============
 * Er nimmt sichtbar Anlauf, im nächsten Zug reitet er die leuchtende Bahn entlang. Steht dort ein Hindernis, stürzt er und ist betäubt. */
function npcReiterZug(c,e){const z=npcZ(e),v=npcV(e);if(!v.ansturm)return false;
 if(z.bahn){const b=z.bahn;delete z.bahn;if(e.scRooted||e.heldBy)return false;let getroffen=false;clog(`${e.name} stürmt los!`);
  for(const [x,y] of b){const wer=x===c.g.h[0]&&y===c.g.h[1]||c.en.some(q=>q!==e&&q.hp>0&&eCells(q).some(([k,l])=>k===x&&l===y))||allyAll(c).some(a=>a.hp>0&&a.x===x&&a.y===y);if(!wer&&!gFree(x,y,e)){const n=dice(2,6);e.hp=Math.max(0,e.hp-n);if(e.hp>0)spellcraftEnemyWrite(e,'stunned','set',1);clog(`${e.name} reitet in ein Hindernis: ${n} Schaden.${e.hp>0?' Er ist betäubt.':' '+e.name+' fällt!'}`);return true}
   if(x===c.g.h[0]&&y===c.g.h[1]){getroffen=true;const n=dice(v.ansturm,6)+Math.max(0,npcMod(e,'STR')),g=hurtHero(n,'phys',e);gCombat2EnemyHighlight(c,e,g>0?'critical':'blocked','power','phys','Ansturm');clog(`Der Ansturm trifft dich: ${g} Schaden.`);if(H().hp>0)npcStossHeld(e);break}
   if(!gFree(x,y,e))break;e.x=x;e.y=y}
  if(!getroffen)clog(`${e.name} reitet an dir vorbei.`);return true}
 const d=dHero(e);if(d<2||z.cd.bahn>c.round||e.scRooted||e.heldBy||!npcRuhig(c))return false;const b=fusWeg([e.x,e.y],[...c.g.h],2);if(b.slice(0,d-1).some(([x,y])=>!gFree(x,y,e)))return false;z.cd.bahn=c.round+3;z.bahn=b;npcSag(c,e,'Anlauf','blocked');clog(`${e.name} nimmt Anlauf. Geh aus der Bahn oder stell etwas dazwischen!`);return true}
/* ============ NPC-061 Kriegsrichter: das Verbot ============
 * Er verbietet für deinen nächsten Zug eines von dreien: Waffen, Zauber oder Schritte. Wer sich nicht daran hält, wird sofort bestraft. */
const NPC_VERBOT={waffe:'Waffenangriffe',zauber:'Zauber',schritt:'Schritte'};
function npcRichterZug(c,e){const z=npcZ(e),v=npcV(e);if(c.npcVerbot||z.cd.verbot>c.round||dHero(e)>5)return false;const l=['waffe','schritt'];if((S.spells||[]).length&&H().mana>=1)l.push('zauber');const art=v.klug&&l.includes(c.npcTat)?c.npcTat:pick(l);z.cd.verbot=c.round+2;c.npcVerbot={art,von:e.id,bis:c.round+1};npcSag(c,e,'Verbot','blocked');clog(`${e.name}: „Im Namen des Gesetzes, keine ${NPC_VERBOT[art]}!“ Das gilt für deinen nächsten Zug.`);return true}
function npcVerstoss(art){const c=S?.combat;if(!c||U.sim&&!c.npcVerbot)return;c.npcTat=art;const q=c.npcVerbot;if(!q||q.art!==art||H().hp<=0)return;const e=c.en.find(x=>x.id===q.von);delete c.npcVerbot;if(!e||!npcAktiv(e)||npcStarr(e))return;const v=npcV(e);clog(`${e.name}: „Schuldig!“`);
 if(v.strafe==='hieb'&&dHero(e)<=npcReach(e)){npcSchlag(c,e,{name:'Vollstreckung',plus:[1,6]});return}
 const n=dice(v.strafe==='schwer'?2:1,8)+Math.floor(e.L/2),g=hurtHero(n,'licht',e);clog(`Das Urteil trifft dich: ${g} Licht-Schaden.`);if(H().hp<=0)return;if(v.strafe==='marke')npcZustand(e,'marked',2);if(v.strafe==='mana'&&H().mana>0){const m=Math.min(3,H().mana);H().mana-=m;clog(`Dein Eid wiegt schwer: −${m} Mana.`)}}
function npcRichterTakt(c){const q=c.npcVerbot;if(q&&(c.round>=q.bis||!c.en.some(e=>e.id===q.von&&npcAktiv(e)))){delete c.npcVerbot;clog('Das Verbot ist verstrichen.')}}
Object.assign(NPC_K,{
 steinwurf:{name:'Steinwurf',cd:2,tu:(c,e)=>{const d=dHero(e);if(d<2||d>4||!npcRuhig(c)||gCombat2Line(e,c.g.h)?.blocked)return;npcSchlag(c,e,{name:'Steinwurf',fern:1,dice:[1,6],nach:npcProz(15)?'betaeubt':undefined});return'zug'}},
 aufruf:{name:'Aufruf',cd:4,tu:(c,e)=>{const l=npcFreunde(e).filter(x=>!x.npcGeraet);if(!l.length)return;for(const x of l)npcBonus(c,x,c.round+2);npcSag(c,e,'Aufruf','blocked');clog(`${e.name}: „Auf sie!“ ${l.map(x=>x.name).join(', ')}: +2 Schaden für zwei Runden.`);return'zug'}},
 reiterhieb:npcS('Reiterhieb',2,{plus:[1,4],nach:'schritt'})
});
Object.assign(NPC_EIGEN,{'NPC-059':npcRebellZug,'NPC-060':npcReiterZug,'NPC-061':npcRichterZug});
