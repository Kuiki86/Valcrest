/* ============ Bosse, Paket 2: Wächter von Niewinter, General, Wurzelkönig, Glockenzehrer ============
 * Regeln in integration/npc-encounter/bosse/PAKET-2.md, Test tests/boss-paket-zwei.cjs, Technik in 04v und 04x.
 * Wurzelkönig (MON-02) und Glockenzehrer (MON-10) kommen über das Bestiarium in den Kampf (bestFight). */
Object.assign(BOSSDEF,{
 waechter:{n:'Wächter von Niewinter',rx:/wächter von niewinter/i,needBoss:1,el:'erde'},
 general:{n:'General der Verschwörer',rx:/general der verschwörer/i,needBoss:1,el:'phys'},
 wurzel:{n:'Wurzelkönig',rx:/wurzelkönig/i,needBoss:1,el:'natur'},
 glocke:{n:'Glockenzehrer',rx:/glockenzehrer/i,needBoss:1,el:'schall'}});
BOSS_ERLEDIGT.waechter=['losung'];BOSS_ERLEDIGT.general=['garde'];
BOSS_BILD.push([/wächter von niewinter/i,'img/gegner_waechter-von-niewinter.webp'],[/general der verschwörer/i,'img/gegner_general-der-verschwoerer.webp'],[/wurzelkönig/i,'img/gegner_wurzelkoenig.webp'],[/glockenzehrer/i,'img/gegner_glockenzehrer.webp']);
const MON_BOSS={'MON-02':'wurzel','MON-10':'glocke'};

/* ============ Der Wächter von Niewinter: toter Winkel, Losung, Wartungsnischen ============
 * Er dreht sich nur um ein Achtel je Runde. Er ist eine Maschine; ob er warnt oder angreift, liegt an seiner beschädigten Steuerung. */
const WACHT_RUND=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
function wachtDreh(c,e){const zu=blickZu(blickMitte(e),c.g.h);if(!zu)return;if(!blickOk(e.f)){e.f=zu;return}const i=WACHT_RUND.findIndex(q=>q[0]===e.f[0]&&q[1]===e.f[1]),j=WACHT_RUND.findIndex(q=>q[0]===zu[0]&&q[1]===zu[1]);if(i<0||j<0||i===j)return;const d=(j-i+8)%8;e.f=[...WACHT_RUND[(i+(d<=4?1:7))%8]]}
const wachtHinten=(c,e,x,y)=>{if(!blickOk(e.f))return false;const m=blickMitte(e),dx=x-m[0],dy=y-m[1],n=Math.hypot(dx,dy)*Math.hypot(...e.f);return n>0&&(dx*e.f[0]+dy*e.f[1])/n<-.3};
const wachtVorn=(c,e,x,y)=>{if(!blickOk(e.f))return true;const m=blickMitte(e),dx=x-m[0],dy=y-m[1],n=Math.hypot(dx,dy)*Math.hypot(...e.f);return n>0&&(dx*e.f[0]+dy*e.f[1])/n>.3};
BOSSNEU.waechter={teile:[.65,.3],dmg:[1,10],db:.8,starr:1,namen:['','Die Prüfung','Die Störung','Der Leerlauf'],schalterSt:['INT','GES'],schalterHilfe:3,
 start:(c,e,b)=>{e.construct=true;e.f=blickZu(blickMitte(e),c.g.h)||[0,1];b.schalter=bossRandplaetze(c,e,2).map(([x,y])=>({k:'nische',n:'Wartungsnische',tun:'Die Steuerung reparieren',x,y}))},
 beginn:()=>clog('In den Gelenken knirscht es ungleichmäßig. Die Konstruktion dreht sich nur langsam. Hinter ihrem Rücken bist du sicher.'),
 wechsel:(c,e,b)=>{clog(b.p===2?'Ein Zahnkranz springt. Jetzt reißt die Konstruktion Steine aus dem Boden und wirft.':'Die Bewegungen werden ruckartig. Etwas in der Steuerung schlägt gegen das Gehäuse.');return false},
 zug:(c,e,b)=>{
  if(b.haltR===c.round){clog('Der Wächter steht still und wartet. Jetzt kommst du an die Wartungsnischen.');return}
  const vorn=wachtVorn(c,e,...c.g.h);
  if(vorn&&!(b.cd.faust>c.round)&&dHero(e)<=2&&npcRuhig(c)){b.cd.faust=c.round+3;const z=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++)if(gDistP(x,y,e)<=2&&gDistP(x,y,e)>0&&wachtVorn(c,e,x,y))z.push([x,y]);bossDroht(c,e,'faust',z,'Steinfaust','Beide Fäuste heben sich. Alles vor ihm wird gleich zermalmt. Seitlich oder hinter ihm bist du sicher!');return}
  if(b.p>1&&!(b.cd.wurf>c.round)&&dHero(e)>1&&npcRuhig(c)){b.cd.wurf=c.round+3;b.ziel=[...c.g.h];bossDroht(c,e,'wurf',bossKreuz(...c.g.h),'Trümmerwurf','Er reißt einen Block aus dem Boden und zielt auf die leuchtenden Felder!');return}
  if(dHero(e)<=1&&vorn)npcSchlag(c,e,{name:'Steinhieb',el:'phys'});else if(dHero(e)>1&&vorn){gMoveEnemyToward(e,1,1);clog(`${e.name} stampft näher.`)}else clog('Es knirscht. Der Wächter dreht sich schwerfällig zu dir um.');
  wachtDreh(c,e)},
 loest:(c,e,b,d)=>{if(d.art==='faust'){bossBereich(c,e,d.z,{name:'Steinfaust',el:'phys',d:[3,8],leer:'Die Fäuste reißen einen Krater in den Boden.'});wachtDreh(c,e);return}
  bossBereich(c,e,d.z,{name:'Trümmerwurf',el:'phys',d:[2,8],leer:'Der Block zerschellt neben dir.'});const[x,y]=b.ziel||[];if(x!=null&&gFree(x,y)&&!gTer(x,y)&&(b.bloecke||0)<3){b.bloecke=(b.bloecke||0)+1;npcHindernis(c,x,y,'fence',8);clog('Ein Trümmerstück bleibt liegen. Es taugt als Deckung.')}wachtDreh(c,e)},
 schaltbar:(c,e,b)=>b.haltR>=c.round,gesperrt:'solange er sich bewegt, kommst du nicht heran',
 geschaltet:(c,e,b)=>{if((b.schalter||[]).every(s=>s.aus)){b.aus='repariert';e.yielded=1;e.hp=0;clog('Das Knirschen hört auf. Der Wächter richtet sich gerade auf, dreht sich zur Tür und bleibt dort stehen, wie er es wohl immer tun sollte.')}else clog('Ein Zahnrad greift wieder. Eine Nische fehlt noch.')},
 rein:(c,e,b,n)=>wachtHinten(c,e,...c.g.h)?n*1.4:n*.9,
 taten:{losung:{knopf:'Die alte Losung sprechen',kosten:'Intelligenz oder Weisheit',wenn:(c,e,b)=>!(b.cd.losung>c.round)&&!(b.haltR>=c.round),tu:(c,e,b)=>{const st=H().st.WEI>H().st.INT?'WEI':'INT',p=bossErledigt(e,'losung')?{ok:true,t:'du kennst sie aus der Ausgrabung'}:npcProbe(st,15+Math.floor(e.L/4)-3*(b.worte||0));
  if(p.ok){b.haltR=c.round+1;b.stockt=c.round;delete b.droht;b.cd.losung=c.round+5;clog(`Die Silben sind alt und passen genau (${p.t}). Der Wächter hält mitten in der Bewegung an.`)}else{b.worte=(b.worte||0)+1;clog(`Fast. Der Kopf der Konstruktion ruckt, dann dreht sie weiter (${p.t}).`)}}}},
 stockt:'Der Wächter hält still.',
 absicht:(c,e,b)=>b.droht?(b.droht.art==='faust'?'zermalmt gleich alles vor sich':'wirft gleich Trümmer'):b.haltR>=c.round?'hält still':'',
 chips:(c,e,b)=>[wachtHinten(c,e,...c.g.h)?'du stehst im toten Winkel: mehr Schaden':'',(b.schalter||[]).some(s=>s.aus)?'eine Nische repariert':''],
 knoepfe:c=>bossSchalterKnopf(c),
 ausgaenge:{repariert:{log:'Der Wächter von Niewinter ist repariert.',dm:'Der Held hat die beschädigte Steuerung des Wächters von Niewinter repariert, statt ihn zu zerstören. Er steht wieder an seinem Platz und lässt den Helden durch.'},zerstoert:{log:'Der Wächter von Niewinter ist zerstört.',dm:'Der Wächter von Niewinter ist im Kampf zerstört worden.'}},
 probe:(c,e,b)=>{if(e.hp<=0&&!e.fled&&!e.yielded&&!b.aus)b.aus='zerstoert'}};

/* ============ Der General der Verschwörer: Befehle und Loyalität ============ */
const GENERAL_BEFEHL={vor:'„Garde, vor!“',reihe:'„Reihe schließen!“',salve:'„Salve, auf mein Zeichen!“'};
const generalGarde=(c,e)=>bossLeute(c,e);
BOSSNEU.general={teile:[.6,.3],mensch:1,db:.15,namen:['','Die Befehlskette','Die Reihe wankt','Allein auf der Treppe'],gefolge:'Als der General fällt, legen die Gardisten die Waffen nieder.',
 beginn:(c,e)=>{if(bossErledigt(e,'garde')){clog('Der General steht allein auf der Treppe. Niemand kommt auf seinen Ruf.');return}let k=0;for(let i=0;i<3;i++)if(bossRuft(c,e,'Leibgardist',.13))k++;if(k)clog('Die Leibgarde stellt sich vor die Treppe. Nicht jeder von ihnen sieht überzeugt aus.')},
 wechsel:(c,e,b)=>{clog(b.p===2?'„Haltet die Reihe! Das ist ein Befehl!“ Zwei der Gardisten sehen sich an.':'Der General steht mit dem Rücken zur Tür. „Wer übernimmt die Verantwortung für die Männer, die mir gefolgt sind?“ Er würde jetzt aufgeben.');return false},
 zug:(c,e,b)=>{const g=generalGarde(c,e);delete b.reihe;
  if(g.length&&!(b.cd.befehl>c.round)&&npcRuhig(c)){b.cd.befehl=c.round+2;const l=Object.keys(GENERAL_BEFEHL).filter(k=>k!==b.letzter);b.letzter=b.befehl=pick(l);b.befehlR=c.round;const z=[];if(b.befehl==='salve'){z.push([...c.g.h]);const f=gNb(...c.g.h);while(z.length<4&&f.length)z.push(f.splice(rnd(f.length),1)[0])}
   bossDroht(c,e,b.befehl,z,'Befehl',`${GENERAL_BEFEHL[b.befehl]} ${b.befehl==='vor'?'Gleich stürmt die Garde auf dich ein.':b.befehl==='reihe'?'Gleich decken sie ihn mit ihren Schilden.':'Gleich hagelt es Bolzen auf die leuchtenden Felder.'} Fall ihm ins Wort, dann verstehen sie es falsch!`);return}
  if(g.length&&e.bc%2){clog(`${e.name} bleibt hinter seiner Garde und gibt Zeichen.`);return}
  bossSchlag(c,e,{name:'Offizierssäbel',el:'phys',mul:b.p===3?1.15:1})},
 loest:(c,e,b,d)=>{const g=generalGarde(c,e);delete b.befehl;if(!g.length){clog('Der Befehl verhallt. Es ist niemand mehr da, der ihn ausführt.');return}
  if(d.art==='salve'){bossBereich(c,e,d.z,{name:'Bolzensalve',el:'phys',d:[2,6],leer:'Die Bolzen splittern auf dem Pflaster.'});return}
  if(d.art==='reihe'){b.reihe=c.round+1;clog('Schilde schließen sich vor dem General. In der nächsten Runde triffst du ihn kaum.');return}
  clog('Die Garde stürmt vor!');for(const s of g){if(H().hp<=0)break;if(dHero(s)>1)gMoveEnemyToward(s,3,1);if(dHero(s)<=1){const got=hurtHero(dice(1,8)+Math.floor(e.L/4),'phys',s);clog(`${s.name} rempelt dich um: ${got} Schaden.`)}}},
 rein:(c,e,b,n)=>b.reihe>=c.round&&generalGarde(c,e).length?n*.35:n,
 taten:{
  ruf:{knopf:'Dem General ins Wort fallen',kosten:'einmal je Befehl, kostet keine Runde',frei:1,wenn:(c,e,b)=>!!b.befehl&&!!b.droht&&b.rief!==c.round&&generalGarde(c,e).length>0,tu:(c,e,b)=>{b.rief=c.round;const st=H().st.INT>H().st.CHA?'INT':'CHA',p=npcProbe(st,bossSG(e)-3);if(!p.ok){clog(`Deine Stimme geht im Lärm unter (${p.t}).`);return}
   delete b.droht;delete b.befehl;b.wirr=c.round;b.zweifel=(b.zweifel||0)+1;clog(`„Kehrt!“, rufst du im selben Ton. Die Garde stockt, zwei drehen sich um, einer lässt den Schild fallen (${p.t}).`)}},
  garde:{knopf:(c,e)=>'Einen Gardisten überzeugen',kosten:'Charisma oder Weisheit',wenn:(c,e)=>generalGarde(c,e).some(s=>dHero(s)<=2),tu:(c,e,b)=>{const s=generalGarde(c,e).sort((x,y)=>dHero(x)-dHero(y))[0],st=H().st.WEI>H().st.CHA?'WEI':'CHA',p=npcProbe(st,bossSG(e)-2-2*(b.zweifel||0));
   if(p.ok){s.hp=0;s.yielded=1;b.zweifel=(b.zweifel||0)+1;clog(pick(['„Meine Schwester wohnt in der Straße, die er anzünden ließ.“','„Ich habe einen Eid auf die Krone geschworen, nicht auf ihn.“','„Es hieß, wir schützen jemanden.“'])+` Der Gardist legt die Waffe ab und geht (${p.t}).`)}else{b.zweifel=(b.zweifel||0)+1;clog(`Der Gardist schüttelt den Kopf, aber er sieht dabei nicht dich an (${p.t}).`)}}}},
 absicht:(c,e,b)=>b.droht&&b.befehl?{vor:'lässt gleich stürmen',reihe:'lässt gleich die Reihe schließen',salve:'lässt gleich schießen'}[b.befehl]:'',
 chips:(c,e,b)=>[b.reihe>=c.round?'hinter Schilden':'',generalGarde(c,e).length?`Garde: ${generalGarde(c,e).length}`:'allein'],
 rede:(c,e,b)=>b.p===3||!generalGarde(c,e).length?{knopf:'Kapitulation anbieten',st:['CHA','WEI'],sg:15+Math.floor(e.L/4)-(generalGarde(c,e).length?0:3)-(b.p===3?3:0),sagt:'Du sagst: „Legt den Säbel hin. Eure Leute gehen heim.“',gut:'Der General sieht die leeren Plätze neben sich. Er löst das Wehrgehänge und reicht dir den Säbel, mit dem Griff voran.',schlecht:'„Ich habe nie kapituliert.“ Aber er schaut zur Tür.',aus:'kapituliert'}:null,
 ausgaenge:{kapituliert:{log:'Der General hat kapituliert.',dm:'Der General der Verschwörer hat kapituliert und seinen Säbel übergeben. Er lebt und wird festgenommen; die Leibgarde ist entlassen.'}}};

/* ============ Der Wurzelkönig: Anker, Holzfäller, Frieden ============ */
const wurzelFreund=()=>istJaeger()||S.spells?.some(s=>CORES[s.core]?.el==='natur');
BOSSNEU.wurzel={teile:[.65,.3],dmg:[1,8],db:.6,namen:['','Der Wald rückt näher','Der Zorn der Wurzeln','Das alte Herz'],schalterSt:['STR','GES'],schalterHilfe:3,
 beginn:(c,e,b)=>{for(const[x,y]of bossRandplaetze(c,e,3))bossStell(c,e,'Wurzelanker',x,y,5+Math.floor(e.L*.9),{bossArt:'anker',bossBild:'img/gegner_wurzelanker.webp',npcAbgang:'verdorrt'});
  const f=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++)if(gFree(x,y)&&cheb(x,y,...c.g.h)>1)f.push([x,y,Math.random()]);f.sort((a,q)=>a[2]-q[2]);b.schalter=f.slice(0,2).map(([x,y])=>({k:'mann',n:'Holzfäller in den Wurzeln',tun:'Den Holzfäller befreien',x,y}));clog('Drei Wurzelanker graben sich in den Boden. Zwischen den Wurzeln stöhnt jemand: Die verschwundenen Holzfäller leben!')},
 wechsel:(c,e,b)=>{clog(b.p===2?'Der Boden hebt sich. Aus der Krone rieseln Blätter wie Asche.':'Unter der Rinde schimmert etwas Altes. Es zittert. Vielleicht hört es jetzt zu.');return false},
 zug:(c,e,b)=>{const an=bossDinge(c,e,'anker');
  if(b.helfer&&an.length){const s=an.sort((x,y)=>x.hp-y.hp)[0],n=b.helfer*(2+Math.floor(e.L/4));s.hp=Math.max(0,s.hp-n);clog(`${b.helfer>1?'Die Holzfäller hacken':'Der Holzfäller hackt'} auf einen Wurzelanker ein: ${n} Schaden.${s.hp<=0?' Er verdorrt.':''}`)}
  const da=bossDinge(c,e,'anker');if(da.length&&e.hp<e.max){const n=Math.min(e.max-e.hp,da.length*(1+Math.floor(e.L/6)));e.hp+=n;gCombat2EnemyHighlight(c,e,'heal','power','natur','Wurzelanker',e.name);clog(`${da.length>1?da.length+' Anker nähren':'Ein Anker nährt'} ${e.name}: +${n} LP.`)}
  if(!(b.cd.stoss>c.round)&&npcRuhig(c)){b.cd.stoss=c.round+3;const z=[[...c.g.h]],f=gNb(...c.g.h);while(z.length<(b.p>1?5:4)&&f.length)z.push(f.splice(rnd(f.length),1)[0]);bossDroht(c,e,'stoss',z,'Wurzelstoß','Der Boden wölbt sich. Gleich brechen Wurzeln aus den leuchtenden Feldern!');bossNach(c,e,{name:'Asthieb',el:'phys',mul:.7});return}
  if(dHero(e)>1&&dHero(e)<=4&&!(c.scRooted>0)&&npcStossHeld(e,true)){if(dHero(e)<=1)bossSchlag(c,e,{name:'Rankenhieb',el:'phys',mv:0,mul:(1+.15*(b.wut||0))*.7});return}
  bossSchlag(c,e,{name:'Asthieb',el:'phys',mv:1,mul:1+.15*(b.wut||0)})},
 loest:(c,e,b,d)=>{if(bossBereich(c,e,d.z,{name:'Wurzelstoß',el:'natur',d:[2,8],plus:2*(b.wut||0),leer:'Wurzeln schießen aus dem leeren Boden und sinken zurück.'}))npcLangsam(e,1)},
 geschaltet:(c,e,b)=>{b.helfer=(b.helfer||0)+1;clog('Der Mann fällt keuchend aus den Wurzeln, greift seine Axt und nickt dir zu. „Die Anker! Die nehmen wir!“')},
 dingTreffer:(c,e,b,s,n,el)=>{if(el!=='feuer'||s.bossArt!=='anker')return n;if(!b.brand){b.brand=1;clog('Die Wurzeln brennen wie Zunder, und der Wurzelkönig schreit auf. Feuer hilft, aber es macht ihn wütend.')}b.wut=Math.min(3,(b.wut||0)+1);return n*2},
 rede:(c,e,b)=>b.p>1&&dHero(e)<=4?{knopf:'Den Wurzelkönig beruhigen',st:['WEI','CHA'],sg:18+Math.floor(e.L/4)-2*(b.helfer||0)-(wurzelFreund()?3:0)+(b.brand?3:0)-(b.p===3?2:0),sagt:'Du legst die Waffe ab und die flache Hand auf die Erde. „Der Kahlschlag hört auf. Lass die Männer gehen.“',gut:'Das Knarren wird leiser. Die Wurzeln lösen sich, erst von den Bäumen, dann von den Menschen. Wo eben noch ein König stand, steht nur noch eine alte Eiche.',schlecht:'Ein Zweig streift dein Gesicht, fast vorsichtig. Dann peitscht er zurück.',aus:'beruhigt'}:null,
 absicht:(c,e,b)=>b.droht?'gleich brechen Wurzeln hervor':'',
 chips:(c,e,b)=>[bossDinge(c,e,'anker').length?`Anker: ${bossDinge(c,e,'anker').length}`:'heilt sich nicht mehr',b.helfer?`Helfer: ${b.helfer}`:'',b.wut?'wütend':''],
 knoepfe:c=>bossSchalterKnopf(c),
 ausgaenge:{beruhigt:{friedlich:1,log:'Der Wurzelkönig ist zur Ruhe gekommen.',dm:'Der Held hat den Wurzelkönig beruhigt, statt ihn zu töten. Er ist wieder eine alte Eiche. Die verschwundenen Holzfäller sind frei. Der Hain erwartet, dass der Kahlschlag aufhört.'}}};

/* ============ Der Glockenzehrer: Stille und Resonanz ============ */
const GLOCKEN=['tief','mittel','hell'];
/* Laut ist, was knallt oder gesprochen wird: Zauber, Feuerwaffen und Schall. */
const glockeLaut=(el,SR)=>el==='schall'||SR?.kind==='spell'||!!SR?.it&&!!IT[SR.it.def]?.tags?.includes('Feuerwaffe');
function glockeFolge(b){const l=[...GLOCKEN];b.folge=[];while(l.length)b.folge.push(l.splice(rnd(l.length),1)[0]);b.schritt=0}
BOSSNEU.glocke={teile:[.65,.3],dmg:[1,8],db:.55,namen:['','Er lauscht','Er schluckt','Der leere Turm'],schalterSt:['WEI','GES'],
 start:(c,e,b)=>{b.laerm=0;const p=bossRandplaetze(c,e,3);b.schalter=GLOCKEN.slice(0,p.length).map((k,i)=>({k,n:`Kleine Glocke (${k})`,tun:`Die Glocke anschlagen (${k})`,x:p[i][0],y:p[i][1]}));glockeFolge(b)},
 beginn:()=>clog('Eine Glocke tönt, ohne sich zu bewegen. Das Wesen dreht den Kopf nach jedem Geräusch. Lautes macht es stärker, Leises schwächer. Am Rand hängen drei kleine Glocken.'),
 wechsel:(c,e,b)=>{clog(b.p===2?'Es reißt das Maul auf, und für einen Herzschlag hörst du gar nichts mehr.':'Durch die dünne Haut sieht man die verschluckten Klänge zittern.');return false},
 zug:(c,e,b)=>{
  if(!(b.cd.ring>c.round)&&npcRuhig(c)){b.cd.ring=c.round+2;const d=Math.max(1,dHero(e)),z=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++){const q=gDistP(x,y,e);if(q>0&&q%2===d%2)z.push([x,y])}bossDroht(c,e,'ring',z,'Schallring','Die Luft wellt sich in Ringen. Stell dich in die Lücke dazwischen!');bossNach(c,e,{name:'Verschluckter Schlag',el:'phys',mul:.8+.1*b.laerm});return}
  if(dHero(e)<=1){bossSchlag(c,e,{name:'Verschluckter Schlag',el:'phys',mul:1+.1*b.laerm});return}gMoveEnemyToward(e,1,1);clog(`${e.name} kriecht dem Geräusch entgegen.`)},
 loest:(c,e,b,d)=>{if(bossBereich(c,e,d.z,{name:'Schallring',el:'schall',d:[2,8],plus:b.laerm,leer:'Der Ring rauscht links und rechts an dir vorbei.'})&&(b.betaeubt||0)<c.round-3){b.betaeubt=c.round;npcZustand(e,'stunned',1)}if(H().hp>0)bossSchlag(c,e,{name:'Nachhall',el:'phys',mv:2,mul:.5+.1*b.laerm})},
 schalte:(c,e,b,s)=>{if(b.taub===c.round){clog('Die Glocke schwingt noch nach.');return}b.taub=c.round;
  if(s.k===b.folge[b.schritt]){b.schritt++;s.aus=1;clog(`Die ${s.k}e Glocke klingt. ${b.schritt<3?'Das Wesen zuckt zusammen. Richtig!':''}`.replace('mittele','mittlere'));if(b.schritt>=3){const n=Math.ceil(e.max*.3);for(const q of b.schalter)delete q.aus;glockeFolge(b);b.laerm=0;delete b.droht;b.stockt=c.round;e.hp=Math.max(0,e.hp-n);gCombat2EnemyHighlight(c,e,'hit','power','schall','Resonanz',e.name);clog(`Drei Töne, ein Klang. ${e.name} zerreißt es fast: ${n} Schaden!${e.hp<=0?' Dann ist es still.':''}`)}}
  else{for(const q of b.schalter)delete q.aus;b.schritt=0;b.laerm=Math.min(5,b.laerm+2);clog('Der falsche Ton. Das Wesen schluckt ihn gierig hinunter und wird größer. Hör genau hin, was es summt.')}},
 stockt:'Der Glockenzehrer krümmt sich und tut nichts.',
 rein:(c,e,b,n,el,SR)=>{if(!SR?.manual)return n;if(glockeLaut(el,SR)){b.laerm=Math.min(5,b.laerm+1);clog('Zu laut! Es frisst den Klang.');return n*(el==='schall'?.2:.65)}if(b.laerm)b.laerm--;return n*1.1},
 absicht:(c,e,b)=>b.droht?'gleich kommen Schallringe':'',
 chips:(c,e,b)=>[`summt: ${b.folge[b.schritt]}`,b.laerm?`Lärm ${b.laerm}: stärker`:'still'],
 knoepfe:c=>bossSchalterKnopf(c)};
