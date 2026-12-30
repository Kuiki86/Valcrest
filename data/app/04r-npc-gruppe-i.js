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
 {k:'MAUER',n:'Mauerbrecher',g:20,a:['mauerbruch','wuchtschlag']}]}
});
/* ============ NPC-052 Hextech-Ingenieur: Geräte ============
 * Der Aufbau kostet einen Zug, höchstens ein Gerät zugleich und zwei je Kampf. Es lässt sich zerstören und verstummt mit seinem Erbauer. */
const NPC_GERAETE={geschuetz:{n:'Hextech-Geschütz',was:'ein Hextech-Geschütz',b:'052/geraet_geschuetz.webp',hp:L=>10+L},drohne:{n:'Messingdrohne',was:'eine Messingdrohne',b:'052/geraet_drohne.webp',hp:L=>5+L,mv:4},spule:{n:'Blitzspule',was:'eine Blitzspule',b:'052/geraet_spule.webp',hp:L=>8+L}};
const npcGeraetVon=(c,e)=>c.en.find(x=>x.npcGeraet&&x.npcHerr===e.id&&x.hp>0);
function npcGeraetZug(c,s){const d=dHero(s),blind=!npcRuhig(c)||gCombat2Line(s,c.g.h)?.blocked;
 if(s.npcGeraet==='geschuetz'){if(d>5||blind){clog(`${s.name} schwenkt und sucht ein Ziel.`);return true}npcSchlag(c,s,{name:'Hextech-Schuss',fern:1,dice:[1,6],el:'blitz'});return true}
 if(s.npcGeraet==='drohne'){if(d>2&&!s.scRooted&&!s.heldBy)gMoveEnemyToward(s,NPC_GERAETE.drohne.mv,2);if(dHero(s)<=2&&!blind)npcSchlag(c,s,{name:'Funkenstoß',fern:1,dice:[1,6],el:'blitz'});else clog(`${s.name} schwirrt näher.`);return true}
 if(!s.npcLaedt){s.npcLaedt=c.round;clog(`${s.name} lädt sich knisternd auf. Bleib von den leuchtenden Feldern weg.`);return true}
 delete s.npcLaedt;if(d<=2){const p=npcProbe('GES',12+Math.floor(s.L/3)),n=dice(2,6)+Math.floor(s.L/3),g=hurtHero(p.ok?Math.ceil(n/2):n,'blitz',s);gCombat2EnemyHighlight(c,s,g>0?'hit':'blocked','power','blitz','Entladung');clog(`${s.name} entlädt sich: ${g} ${EL.blitz[0]}-Schaden (${p.t}).`)}else clog(`${s.name} entlädt sich ins Leere.`);
 for(const a of [...allyAll(c)])if(a.hp>0&&gDistP(a.x,a.y,s)<=2)allyHurt(c,a,dice(2,6),'blitz',{name:'Blitzspule'});return true}
const npcSpuleLaedt=(c,x,y)=>c.en.some(s=>s.npcGeraet==='spule'&&s.npcLaedt&&s.hp>0&&gDistP(x,y,s)<=2);
/* Ein Hindernis auf ein Feld stellen. Es steht nur in diesem Kampf und wird nicht mit dem Ort gespeichert (Kennung npc:). Rückgabe: Rücknahme. */
function npcHindernis(c,x,y){const a=c.g.combat2,E=globalThis.ValcrestEnvironment;if(a&&E?.terrain){const o={instanceId:`npc:${x},${y}`,objectId:'fence',x,y,hp:5,state:'intact'};a.objects.push(o);a.terrain=E.terrain(a.objects);c.g.t=a.terrain;return()=>{a.objects=a.objects.filter(q=>q!==o);a.terrain=E.terrain(a.objects);c.g.t=a.terrain}}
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
