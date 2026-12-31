/* ============ Bosse, Paket 3: Naevyra, der Paradoxritter, das Gefäß des Dreizehnten ============
 * Mechaniken vom Autor gewählt am 31.12.2026, 07:23. Regeln in integration/npc-encounter/bosse/PAKET-3.md, Test tests/boss-paket-drei.cjs.
 * Technik in 04v und 04x. Wer oder was der Dreizehnte ist, wird hier nirgends erklärt. */
Object.assign(BOSSDEF,{
 naevyra:{n:'Naevyra',rx:/\bnaevyra/i,needBoss:1,el:'schatten'},
 paradox:{n:'Der Paradoxritter',rx:/\bparadoxritter/i,needBoss:1,el:'arkan'},
 gefaess:{n:'Gefäß des Dreizehnten',rx:/gefäß des dreizehnten/i,needBoss:1,el:'leere'}});
BOSS_BILD.push([/naevyra/i,'img/gegner_naevyra.webp'],[/paradoxritter/i,'img/gegner_der-paradoxritter.webp'],[/gefäß des dreizehnten/i,'img/gegner_gefaess-des-dreizehnten.webp']);
/* Erwachsene Bekannte des Helden, die noch da sind. Minderjährige kommen in diesen Kämpfen nie vor. */
function bossBekannte(){const weg=new Set(Object.entries(S.sq?.npc||{}).filter(([,v])=>v?.st&&!['lebt','verletzt'].includes(v.st)).map(([k])=>sqNpcN(k)));return Object.entries(S.npcs||{}).filter(([n,v])=>v&&!v.minor&&!fskMinor(n)&&!weg.has(n))}

/* ============ Naevyra: vertraute Gesichter, zerbrochene Herzen, goldene Ketten, wahre Gestalt, letzte Versuchung ============
 * Die fünf Phasen stehen in der Nebengeschichte M05. Nur Erwachsene, nichts Intimes. Die Erinnerungen stammen aus dem Spielstand, nichts ist erfunden. */
const naevyraErinnert=()=>bossBekannte().flatMap(([n,v])=>(v.mem||[]).map(t=>[n,String(t).replace(/ \(Tag \d+\)$/,'').replace(/^\w+: /,'').replace(/[.!]$/,'')])).filter(([,t])=>t.length>5);
function naevyraFrage(c,e,b){const l=naevyraErinnert(),wer=[...new Set(l.map(x=>x[0]))];b.frageR=c.round+1;
 if(wer.length<2){b.frage={art:'blick'};clog('Die Gestalt trägt ein Gesicht, das du kennst. Beinahe. Irgendetwas daran stimmt nicht.');return}
 const n=pick(wer),wahr=Math.random()<.5,t=pick(l.filter(x=>wahr?x[0]===n:x[0]!==n&&!l.some(y=>y[0]===n&&y[1]===x[1])));if(!t){b.frage={art:'blick'};return}
 b.frage={art:'wort',n,t:t[1],wahr:wahr?1:0};clog(`Sie trägt das Gesicht von ${n} und fragt: „Weißt du noch, das mit uns beiden? ${t[1]}.“ War das wirklich so?`)}
function naevyraAntwort(c,e,b,richtig){delete b.frage;if(richtig){b.offen=c.round;gCombat2EnemyHighlight(c,e,'phase');clog('Du erinnerst dich genau. Das Gesicht bekommt Risse, und für einen Moment steht sie schutzlos da.')}else{const g=hurtHero(dice(1,8)+Math.floor(e.L/3),'schatten',e);clog(`Du bist nicht sicher, und genau davon lebt sie: ${g} Schaden.`);bossTrink(c,e,g,'Sehnsucht')}}
const naevyraKetten=b=>(b.schalter||[]).filter(s=>s.aus).length;
BOSSNEU.naevyra={teile:[.8,.6,.4,.15],mensch:1,dmg:[1,6],db:.3,namen:['','Vertraute Gesichter','Zerbrochene Herzen','Goldene Ketten','Wahre Gestalt','Letzte Versuchung'],schalterSt:['WEI','GES'],schalterHilfe:2,
 beginn:(c,e,b)=>naevyraFrage(c,e,b),
 wechsel:(c,e,b)=>{delete b.frage;if(b.p!==2)klingeWeg(c,e);
  if(b.p===2){clog('Das Gesicht zerspringt wie Glas. Aus jeder Scherbe steigt eine Gestalt, und alle sehen dich an.');klingeBilder(c,e,2);return true}
  if(b.p===3){b.schalter=bossRandplaetze(c,e,3).map(([x,y])=>({k:'kette',n:'Goldene Kette',tun:'Die Kette aus der Wand lösen',x,y}));clog('Goldene Ketten fahren aus den Wänden. Sie greifen nach dir, aber jede einzelne endet an ihrem eigenen Handgelenk. Sie ist selbst gefangen!');return true}
  if(b.p===4){clog('Kein Gesicht mehr, das du kennst. Nur sie selbst, uralt und zornig und müde.');return false}
  b.ruhe=c.round+2;b.lp=e.hp;clog(`Sie lässt die Hände sinken. „Bleib. Hier wird dich nie jemand verlassen.“ ${naevyraKetten(b)>=3?'Die Ketten hängen lose. Du könntest die letzte lösen.':'Solange die Ketten halten, kann sie nicht gehen, selbst wenn sie wollte.'}`);return true},
 zug:(c,e,b)=>{
  if(b.p===5&&c.round<=b.ruhe&&e.hp>=b.lp){clog('Sie wartet auf deine Antwort.');return}
  if(b.p===1&&(b.frageR||0)<c.round){naevyraFrage(c,e,b);if(dHero(e)>1)return}
  if(b.p>=3&&!(b.cd.kette>c.round)&&npcRuhig(c)){b.cd.kette=c.round+3;const quer=Math.random()<.5;bossDroht(c,e,'kette',bossReihe(c,quer,quer?c.g.h[1]:c.g.h[0]),'Goldene Ketten','Die Ketten spannen sich. Gleich fegen sie durch die leuchtende Reihe!');bossNach(c,e,{name:'Berührung',el:'schatten',mul:.7});return}
  bossSchlag(c,e,{name:b.p>=4?'Zorn der Verlassenen':'Berührung',el:'schatten',mul:(b.p>=4?1.15:1)*(1-.15*naevyraKetten(b))})},
 loest:(c,e,b,d)=>{if(bossBereich(c,e,d.z,{name:'Goldene Ketten',el:'phys',d:[2,8],leer:'Die Ketten peitschen durch leere Luft.'}))npcLangsam(e,1)},
 geschaltet:(c,e,b)=>clog(naevyraKetten(b)>=3?'Die dritte Kette fällt. Sie starrt auf ihre freien Hände, als gehörten sie jemand anderem.':'Gold klirrt auf Stein. Sie zuckt zusammen, und ihr nächster Griff ist schwächer.'),
 rein:(c,e,b,n,el)=>{if(el==='licht')bossLicht(c);return b.offen===c.round?n*1.5:b.p===1&&b.frage?n*.7:n},
 taten:{
  wahr:{knopf:'„Ja, genau so war es.“',kosten:'kostet keine Runde',frei:1,wenn:(c,e,b)=>b.frage?.art==='wort',tu:(c,e,b)=>naevyraAntwort(c,e,b,!!b.frage.wahr)},
  falsch:{knopf:'„Nein. Das warst nicht du.“',kosten:'kostet keine Runde',frei:1,wenn:(c,e,b)=>b.frage?.art==='wort',tu:(c,e,b)=>naevyraAntwort(c,e,b,!b.frage.wahr)},
  blick:{knopf:'Genau hinsehen',kosten:'Weisheit, kostet keine Runde',frei:1,wenn:(c,e,b)=>b.frage?.art==='blick',tu:(c,e,b)=>naevyraAntwort(c,e,b,npcProbe('WEI',bossSG(e)-2).ok)},
  frei:{knopf:'Die letzte Kette lösen',kosten:'lässt sie gehen',wenn:(c,e,b)=>b.p===5&&naevyraKetten(b)>=3,tu:(c,e,b)=>{b.aus='befreit';e.yielded=1;e.hp=0;clog('Die letzte Kette fällt. Sie macht einen Schritt über die Schwelle, den ersten seit Jahrhunderten. „Das also“, sagt sie, „ist es, wenn jemand loslässt.“ Dann ist der Raum nur noch ein Raum.')}},
  siegel:{knopf:'Den Raum versiegeln',kosten:'Weisheit oder Intelligenz',wenn:(c,e,b)=>b.p===5,tu:(c,e,b)=>{const p=npcProbe(H().st.INT>H().st.WEI?'INT':'WEI',bossSG(e)-2*(b.worte||0));if(!p.ok){b.worte=(b.worte||0)+1;clog(`Die Tür schließt sich halb und springt wieder auf (${p.t}).`);return}b.aus='versiegelt';e.yielded=1;e.hp=0;clog(`Du ziehst die Tür hinter dir zu und legst das Siegel darüber (${p.t}). Von innen kommt kein Laut. Nur ein Atem, der wartet.`)}}},
 absicht:(c,e,b)=>b.droht?'gleich schlagen die Ketten zu':b.p===5&&c.round<=b.ruhe&&e.hp>=b.lp?'wartet auf deine Antwort':'',
 chips:(c,e,b)=>[b.frage?.art==='wort'?`trägt das Gesicht von ${b.frage.n}`:'',b.offen===c.round?'durchschaut: mehr Schaden':'',naevyraKetten(b)?`Ketten gelöst: ${naevyraKetten(b)} von 3`:''],
 knoepfe:c=>bossSchalterKnopf(c),
 folge:(k,ch)=>{if(sqQ('M05')?.ph==='aktiv')sqFinish('M05',k||'vernichtet',ch)},
 ausgaenge:{befreit:{log:'Naevyra ist frei.',dm:'Der Held hat alle goldenen Ketten gelöst und Naevyra gehen lassen. Sie ist befreit, ihre erwachsenen Gefangenen sind freigegeben, der Raum ist still.'},versiegelt:{log:'Der Raum der Leidenschaft ist versiegelt.',dm:'Der Held hat den Raum versiegelt. Naevyra lebt und wartet dahinter; ihre erwachsenen Gefangenen sind draußen.'}}};

/* ============ Der Paradoxritter: drei Schatten, das Echo, die Zuordnung ============
 * Drei Gestalten, eine davon passt zum Anker. Der Kampf und die Zuordnung sind gleichwertig, die Randnische bleibt als Rückzug offen. */
const PARA_RICHT={N:'Norden',O:'Osten',S:'Süden',W:'Westen'},PARA_GEGEN={N:'S',S:'N',O:'W',W:'O'};
const paraBilder=(c,e)=>c.en.filter(x=>x.bossSchemen&&x.bossVon===e.id&&x.hp>0);
function paraMischt(c,e,b){const l=[e,...paraBilder(c,e)],pl=l.map(x=>[x.x,x.y]);for(let i=pl.length-1;i>0;i--){const j=rnd(i+1);[pl[i],pl[j]]=[pl[j],pl[i]]}l.forEach((x,i)=>{[x.x,x.y]=pl[i]});
 b.anker=pick(Object.keys(PARA_RICHT).filter(k=>k!==b.anker));const andere=Object.keys(PARA_RICHT).filter(k=>k!==PARA_GEGEN[b.anker]);e.schatten=PARA_GEGEN[b.anker];paraBilder(c,e).forEach((x,i)=>{x.schatten=andere.splice(rnd(andere.length),1)[0]});
 for(let i=c.en.length-1;i>0;i--){const j=rnd(i+1);[c.en[i],c.en[j]]=[c.en[j],c.en[i]]}c.target=pick(l).id;b.gesagt=0;clog(`Die drei Gestalten verschwimmen und ordnen sich neu. Der Anker leuchtet jetzt im ${PARA_RICHT[b.anker]}. Sieh dir ihre Schatten an.`)}
function paraSchritt(c,e,b){bossSchlag(c,e,{name:'Klinge aus drei Winkeln',el:'arkan',mul:b.p===3?1.2:1});if(H().hp<=0)return;paraMischt(c,e,b);const s=b.echo;delete b.echo;if(s?.n>0){b.droht={art:'echo',z:[[s.x,s.y]],r:c.round,n:s.n};clog('⚠ Dein letzter Schlag hallt nach. Gleich kehrt er auf das leuchtende Feld zurück!')}}
BOSSNEU.paradox={teile:[.65,.3],mensch:1,dmg:[1,6],db:.12,namen:['','Drei Silhouetten','Das Echo','Der Bruch'],
 beginn:(c,e,b)=>{const f=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++)if(gFree(x,y)&&cheb(x,y,...c.g.h)>=1&&cheb(x,y,...c.g.h)<=2)f.push([x,y,Math.random()]);f.sort((a,q)=>a[2]-q[2]);for(const[x,y]of f.slice(0,2)){const s=bossStell(c,e,e.name,x,y,e.hp,{bossSchemen:1,tier:'boss',mensch:1,max:e.max,ac:e.ac,L:e.L,el:e.el,construct:e.construct,npcAbgang:'löst sich auf'});s.bossBild=foeImg(e)}paraMischt(c,e,b);clog('Ein Schatten fällt immer vom Licht weg. Nur bei einer Gestalt stimmt das.')},
 wechsel:(c,e,b)=>{clog(b.p===2?'Er bewegt sich genau wie du, nur einen Augenblick später.':'Die Umrisse reißen auseinander und finden sich wieder. Lange hält er diese drei nicht mehr zusammen.');return false},
 zug:(c,e,b)=>paraSchritt(c,e,b),
 /* Das Echo: Was du ihm angetan hast, kommt eine Runde später auf dein altes Feld zurück. Er folgt deiner Spur. */
 loest:(c,e,b,d)=>{const[x,y]=d.z[0],weg=c.g.h[0]!==x||c.g.h[1]!==y,n=Math.max(3,Math.ceil(d.n*.6));
  if(!weg){const g=hurtHero(n,'arkan',e);gCombat2EnemyHighlight(c,e,'hit','power','arkan','Echo');clog(`Dein eigener Schlag kommt zurück und trifft dich: ${g} Schaden. Bleib nach einem Treffer nicht stehen!`)}
  else{if(gFree(x,y)&&!e.scRooted&&!e.heldBy)[e.x,e.y]=[x,y];const m=Math.min(e.hp-1,n);if(e.x===x&&e.y===y&&m>0){e.hp-=m;gCombat2EnemyHighlight(c,e,'hit','power','arkan','Echo');clog(`Er folgt deiner Spur, genau in deinen eigenen Schlag hinein. Das Echo trifft ihn: ${m} Schaden!`)}else clog('Dein Schlag hallt dort nach, wo du eben noch gestanden hast.')}
  if(H().hp>0)paraSchritt(c,e,b)},
 dingTreffer:(c,e,b,s)=>{if(!s.bossSchemen)return 1;clog('Dein Treffer geht durch einen Umriss, der nicht hierher passt.');return 0},
 rein:(c,e,b,n,el,SR)=>{if(SR?.manual)b.echo={x:c.g.h[0],y:c.g.h[1],n:(b.echo?.n||0)+n};return n},
 probe:(c,e)=>{for(const s of paraBilder(c,e)){s.hp=Math.max(1,e.hp);s.max=e.max}},
 taten:{zuordnen:{knopf:(c,e,b)=>`Die gewählte Gestalt dem Anker zuordnen (${b.zu||0} von 3)`,kosten:'statt anzugreifen',wenn:c=>!!c.en.find(x=>x.id===c.target&&x.hp>0),tu:(c,e,b)=>{if(c.target===e.id){b.zu=(b.zu||0)+1;if(b.zu>=3){b.aus='zugeordnet';e.yielded=1;e.hp=0;clog('Zum dritten Mal passt alles zusammen. Drei Umrisse werden einer. Der Ritter senkt die Klinge, tritt zur Seite und gibt den Durchgang frei.')}else clog('Es passt. Für einen Augenblick ist er nur einer.')}else{b.zu=Math.max(0,(b.zu||0)-1);clog('Diese Gestalt gehört nicht hierher. Die Umrisse zucken auseinander.')}}}},
 absicht:(c,e,b)=>b.droht?'dein letzter Schlag kehrt gleich zurück':'',
 chips:(c,e,b,q)=>[`Anker im ${PARA_RICHT[b.anker]}`,`Schatten nach ${PARA_RICHT[(q||e).schatten]}`,b.zu?`zugeordnet: ${b.zu} von 3`:''],
 ausgaenge:{zugeordnet:{log:'Der Durchgang ist stabil.',dm:'Der Held hat den Paradoxritter dreimal richtig dem Anker zugeordnet. Der Ritter ist zur Ruhe gekommen und gibt den Durchgang frei; niemand musste ihn besiegen.'}}};

/* ============ Das Gefäß des Dreizehnten: Risse, der Mensch darin, deine Geschichte ============
 * Wer die Macht aufgenommen hat, entscheidet die Geschichte. Der Kampf nennt keinen Namen und erklärt nichts. */
const gefaessTafel=()=>!!(meta().tafel||novize()&&myst().tafel>=5);
const FREUND_ART=r=>/heil|priest|schwester|bruder|kräuter|ärzt|arzt|medic/i.test(r)?'heilt':/magi|zauber|gelehrt|rektor|runen|alchem|archiv/i.test(r)?'schirmt':/wache|ritter|haupt|soldat|krieg|kämpf|knappe|söldner|jäger|schmied/i.test(r)?'schlägt':'lenkt';
function gefaessFreunde(){const t=typeof gefTrupp==='function'?gefTrupp():null;if(t)return t.map(x=>({n:x.n,a:x.a}));const l=(S.bossFreunde||[]).map(n=>({n,a:'lenkt'}));for(const[n,v]of bossBekannte().filter(([n,v])=>num(v.rel)>=40&&!v.rival&&!l.some(x=>x.n===n)).sort((a,b)=>b[1].rel-a[1].rel))l.push({n,a:FREUND_ART(String(v.role||''))});return l.slice(0,3)}
function freundHilft(c,e,b,i){const f=b.freunde[i];if(!f||f.weg||b.hilfR===c.round)return;f.weg=1;b.hilfR=c.round;
 if(f.a==='heilt'){const n=Math.min(maxHp()-H().hp,Math.ceil(maxHp()*.35));H().hp+=n;clog(`${f.n} ist plötzlich neben dir, eine Hand auf deiner Schulter. Du heilst ${n} LP.`)}
 else if(f.a==='schirmt'){delete b.droht;const n=8+e.L;spellcraftShieldAdd(c,n);clog(`${f.n} reißt die Arme hoch. Der angekündigte Riss schließt sich, und ein Schild von ${n} legt sich um dich.`)}
 else if(f.a==='schlägt'){const n=Math.min(e.hp-1,Math.ceil(e.max*.09));e.hp-=Math.max(0,n);gCombat2EnemyHighlight(c,e,'hit','power','phys',f.n);clog(`„Jetzt!“ ${f.n} trifft das Gefäß mit voller Wucht: ${Math.max(0,n)} Schaden.`)}
 else{b.stockt=c.round;delete b.droht;clog(`${f.n} stellt sich dem Gefäß in den Weg und ruft es an. Einen Augenblick lang sieht es nicht dich an.`)}}
BOSSNEU.gefaess={teile:[.7,.35],mensch:1,dmg:[1,10],db:1.05,namen:['','Das Gefäß hält','Die Risse','Es läuft über'],
 beginn:(c,e,b)=>{e.max=Math.ceil(e.max*1.25);e.hp=e.max;b.freunde=gefaessFreunde();clog('Die Luft steht still. In der Gestalt vor dir ist etwas, das viel zu groß für sie ist.');if(gefaessTafel())clog('Du erkennst die Linien von der Tafel wieder. Du weißt, wo es brechen wird.');if(b.freunde.length)clog(`Du bist nicht allein: ${b.freunde.map(f=>f.n).join(', ')}.`)},
 wechsel:(c,e,b)=>{clog(b.p===2?'Ein Riss läuft über die Brust des Gefäßes, dann ein zweiter. Dahinter ist nichts. „Bitte“, sagt eine ganz andere, menschliche Stimme.':'Es läuft über. Die Risse stehen offen, und die Leere drängt heraus.');return b.p===2},
 zug:(c,e,b)=>{
  if(!(b.cd.riss>c.round)&&npcRuhig(c)){b.cd.riss=c.round+2;const z=[],k=new Set();for(let i=0;i<b.p;i++){const quer=Math.random()<.5,l=i?rnd(quer?gH():gW()):quer?c.g.h[1]:c.g.h[0],id=quer+':'+l;if(k.has(id))continue;k.add(id);for(const p of bossReihe(c,quer,l))if(!bossIn(z,...p))z.push(p)}
   /* Ein Feld in Reichweite bleibt immer frei. */
   if(![...gNb(...c.g.h)].some(p=>!bossIn(z,...p)&&gFree(...p))){const f=gNb(...c.g.h).filter(p=>gFree(...p));if(f.length){const q=pick(f);z.splice(z.findIndex(p=>p[0]===q[0]&&p[1]===q[1]),1)}}
   bossDroht(c,e,'riss',z,'Riss in der Leere',b.p>1?'Die Risse glimmen auf. Gleich schlägt Leere über die leuchtenden Felder!':'Das Gefäß zittert. Gleich schlägt Leere aus ihm heraus!');bossNach(c,e,{name:'Griff ins Nichts',el:'leere',mul:.6});return}
  bossSchlag(c,e,{name:'Griff ins Nichts',el:'leere',mul:b.p===3?1.15:1})},
 loest:(c,e,b,d)=>{bossBereich(c,e,d.z,{name:'Schlag der Leere',el:'leere',d:[2,8],plus:2*(b.p-1),leer:'Wo die Leere einschlägt, fehlt für einen Augenblick der Boden.'})},
 rein:(c,e,b,n)=>n*(1+.1*(b.p-1))*(b.stelle===c.round?1.6:1),
 taten:{
  stelle:{knopf:'Die Schwachstelle der Tafel suchen',kosten:'kostet keine Runde',frei:1,wenn:(c,e,b)=>gefaessTafel()&&!(b.cd.stelle>c.round),tu:(c,e,b)=>{b.cd.stelle=c.round+4;b.stelle=c.round;clog('Dort, wo die Linien sich kreuzen. Jetzt trifft jeder Schlag viel härter.')}},
  ...Object.fromEntries([0,1,2].map(i=>['freund'+i,{knopf:(c,e,b)=>`${b.freunde[i].n} um Hilfe rufen`,kosten:'einmal, kostet keine Runde',frei:1,wenn:(c,e,b)=>!!b.freunde?.[i]&&!b.freunde[i].weg&&b.hilfR!==c.round,tu:(c,e,b)=>freundHilft(c,e,b,i)}])),
  mensch:{knopf:(c,e,b)=>b.p===3&&(b.mensch||0)>=2?'„Lass los!“':'Den Menschen darin ansprechen',kosten:'Charisma oder Weisheit',wenn:(c,e,b)=>b.p>1&&dHero(e)<=4&&!(b.cd.mensch>c.round),tu:(c,e,b)=>{const p=npcProbe(H().st.CHA>H().st.WEI?'CHA':'WEI',16+Math.floor(e.L/4)-2*(b.worte||0)-(b.p===3?2:0));
   if(!p.ok){b.worte=(b.worte||0)+1;clog(`Die Augen finden dich und verlieren dich wieder (${p.t}).`);return}
   if(b.p===3&&(b.mensch||0)>=2){b.aus='gerettet';e.yielded=1;e.hp=0;clog(`Die Hände öffnen sich, Finger für Finger (${p.t}). Was darin war, stürzt zurück durch das Tor. Übrig bleibt ein Mensch auf den Knien, der atmet.`);return}
   b.mensch=(b.mensch||0)+1;b.cd.mensch=c.round+3;b.stockt=c.round;delete b.droht;clog(`„Ich halte es … nicht mehr lange.“ Die Gestalt krümmt sich und hält sich selbst fest (${p.t}).${b.mensch>=2?' Noch einmal, wenn das Gefäß überläuft, dann kann der Mensch loslassen!':''}`)}}},
 stockt:'Das Gefäß krümmt sich und greift nicht an.',
 absicht:(c,e,b)=>b.droht?'gleich schlägt Leere heraus':'',
 chips:(c,e,b)=>[b.p>1?`Risse: ${b.p-1}, mehr Schaden`:'',b.stelle===c.round?'Schwachstelle offen':'',b.mensch?`der Mensch wehrt sich ${b.mensch} von 2`:''],
 folge:(k,ch)=>{if(k==='gerettet')S.flags.gefaessMensch=1;if(S.flags.portal==='kanalisiert')novizeApply({portal:'besiegt'},ch)},
 ausgaenge:{gerettet:{log:'Der Mensch im Gefäß lebt.',dm:'Der Held hat den Menschen im Gefäß erreicht. Die Macht ist durch das Tor zurückgestürzt, der Mensch hat überlebt und ist wieder er selbst. Das Gefäß ist besiegt. Erkläre nicht, wer oder was der Dreizehnte ist.'}}};
/* Wer in einem früheren Bosskampf gerettet wurde und kommen würde. */
const BOSS_DANKBAR={faenger:{gerettet:'Tamberlin'},klinge:{erinnert:'Kesh Rabenfeder'},wurzel:{beruhigt:'Der Wurzelkönig'}};
/* Folgen eines Siegs, die das Spiel selbst kennt. Läuft genau einmal beim Sieg. */
function bossFolge(c,ch){for(const e of c.en){const B=bossNeu(e);if(!B||e.fled)continue;const n=BOSS_DANKBAR[e.boss]?.[e.bz?.aus];if(n){S.bossFreunde=S.bossFreunde||[];if(!S.bossFreunde.includes(n))S.bossFreunde.push(n)}B.folge?.(e.bz?.aus,ch)}if(typeof beatNach==='function')beatNach(ch)}
function bossEndeDM(){let t='';if(sqQ('M05')?.ph==='aktiv'&&sqCurSt('M05')?.id==='M05.11')t+='\nBOSS DIESER STUFE: Kommt es zum Kampf, heißt die Gegnerin genau „Naevyra“ mit "tier":"boss", allein. Trugbilder und Ketten bringt das Spiel selbst mit. Nur Erwachsene, nichts Intimes. Den Ausgang trägt das Spiel ein.';
 if(S?.srt?.on&&S.srt.cur==='H32-S05')t+='\nRITTER DIESER SZENE: Nur falls es wirklich zum Kampf kommt, heißt der Gegner genau „Der Paradoxritter“ mit "tier":"boss", allein; die drei Gestalten bringt das Spiel mit. Zuordnung und Rückzug bleiben ohne Kampf möglich.';
 if(inPortal()&&S.flags.portal==='kanalisiert')t+='\nENDKAMPF: Der Gegner heißt genau „Gefäß des Dreizehnten“ mit "tier":"boss", allein. Verbündete bringt das Spiel selbst mit. "portal":"besiegt" setzt das Spiel nach dem Sieg.';return t}
