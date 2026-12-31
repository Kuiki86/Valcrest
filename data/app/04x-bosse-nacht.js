/* ============ Bosse, Paket 2: Baronin, Der Vollendete, Rattenfänger, Kopfloser Reiter, Nachtfürst ============
 * Mechaniken vom Autor gewählt am 30.12.2026 (23:04, 23:09, 23:48), Regeln in integration/npc-encounter/bosse/PAKET-2.md, Test tests/boss-paket-zwei.cjs.
 * Technik in 04v-bosse-eins.js. Neu hier: Dinge auf dem Feld, die man angreifen kann (bossDing), und freie Knöpfe (taten). */
Object.assign(BOSSDEF,{
 baronin:{n:'Baronin Ysmeralda Nachtweih',rx:/ysmeralda|nachtweih/i,el:'schatten',ev:'vampire'},
 vollendet:{n:'Der Vollendete',rx:/\bder vollendete/i,el:'blitz',ev:'sekte'},
 faenger:{n:'Der Rattenfänger',rx:/\brattenfänger/i,el:'leere',ev:'ratte'},
 reiter:{n:'Kopfloser Reiter',rx:/kopflose[rn]? reiter|edric valt/i,el:'schatten',ev:'kopflos'},
 nacht:{n:'Der Nachtfürst',rx:/nachtfürst/i,el:'schatten',ev:'nachtfuerst'}});
/* Ein Ding auf dem Feld: Es steht da, handelt nicht und zählt nicht als Gefolge. */
function bossStell(c,e,name,x,y,hp,mehr={}){const s=mkEnemy({name,tier:'normal',element:'phys',level:Math.max(1,Math.ceil(e.L/2))});Object.assign(s,{x,y,sz:1,hp,max:hp,role:null,boss:null,sig:null,summon:1,bossVon:e.id,bossDing:1,npcAbgang:'zerbricht',construct:true},mehr);delete s.npcProfile;delete s.npcZ;delete s.npcGear;delete s.familyId;c.en.push(s);return s}
/* Treffer auf ein Ding, und Gefolge, das nach einem falschen Befehl nicht weiß, was es tun soll. */
function bossDingRein(c,s,n,el){const e=c.en.find(x=>x.id===s.bossVon),B=e&&bossNeu(e);return Math.max(s.bossSchemen?0:1,Math.round(B?.dingTreffer?.(c,e,bossZ(e),s,n,el)??n))}
function bossWirr(c,s){const e=c.en.find(x=>x.id===s.bossVon);if(e?.bz?.wirr!==c.round||s.npcTrug)return false;clog(`${s.name} sieht sich ratlos um.`);return true}
const bossDinge=(c,e,k)=>c.en.filter(x=>x.bossDing&&x.bossVon===e.id&&x.hp>0&&(!k||x.bossArt===k));
/* Ein Schritt nach Wahl: das beste freie Feld im Umkreis. */
function bossSchritt(c,e,wert,weit=2){if(e.scRooted||e.heldBy)return false;let best=[e.x,e.y],w=wert(e.x,e.y);for(let x=0;x<gW();x++)for(let y=0;y<gH();y++)if(cheb(x,y,e.x,e.y)<=weit&&gFree(x,y)){const v=wert(x,y)+Math.random()*.1;if(v>w+.1){w=v;best=[x,y]}}const neu=best[0]!==e.x||best[1]!==e.y;[e.x,e.y]=best;return neu}
/* Freier Knopf: B.taten[k]={knopf,kosten,wenn,tu,frei}. „frei“ kostet keine Runde. */
const bossTatListe=(c,e)=>Object.entries(bossNeu(e).taten||{}).filter(([,t])=>t.wenn(c,e,bossZ(e)));
const bossTatKnoepfe=(c,e)=>bossTatListe(c,e).map(([k,t])=>`<button class="bt-item" data-a="bossTat" data-v="${k}"><span>${esc(typeof t.knopf==='function'?t.knopf(c,e,bossZ(e)):t.knopf)}</span><span class="bt-cost">${esc(t.kosten)}</span></button>`).join('');
function bossTat(k){const c=C(),e=bossIm(c),t=e&&bossNeu(e).taten?.[k];if(!t||!t.wenn(c,e,bossZ(e)))return false;t.tu(c,e,bossZ(e));return true}
const bossTatFrei=k=>{const e=bossIm(C());return!!(e&&bossNeu(e).taten?.[k]?.frei)};
const bossReihe=(c,quer,i)=>{const z=[];for(let k=0;k<(quer?gW():gH());k++)z.push(quer?[k,i]:[i,k]);return z};
function bossTrink(c,e,g,was='Blut'){if(!(g>0)||e.hp<=0)return;const n=Math.min(e.max-e.hp,g);if(n<=0)return;e.hp+=n;gCombat2EnemyHighlight(c,e,'heal','power','blut',was,e.name);clog(`${e.name} heilt sich um ${n} LP.`)}
/* Wer nach einer Ansage noch danebensteht, bekommt trotzdem einen Hieb ab. */
function bossNach(c,e,o){if(dHero(e)<=(o.weit||1)&&H().hp>0)npcSchlag(c,e,o)}

/* ============ Baronin Ysmeralda Nachtweih: Ball, Spiegel, Sarg ============ */
const baroninGast=(c,e,b)=>b.p===1?(b.schalter||[]).find(s=>s.k==='gast'&&!s.aus&&gDistP(s.x,s.y,e)<=1):null;
const baroninSpiegel=(c,b)=>(b.schalter||[]).some(s=>s.k==='spiegel'&&cheb(s.x,s.y,...c.g.h)<=1);
BOSSNEU.baronin={teile:[.65,.3],mensch:1,db:.55,namen:['','Der Ball','Die Spiegel','Der Sarg'],schalterSt:['WEI','CHA'],
 start:(c,e,b)=>{e.undead=true;const f=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++)if(gFree(x,y)&&cheb(x,y,...c.g.h)>1)f.push([x,y,Math.random()]);f.sort((a,q)=>a[2]-q[2]);b.schalter=[];for(const [x,y] of f)if(b.schalter.length<3&&!b.schalter.some(s=>cheb(s.x,s.y,x,y)<2))b.schalter.push({k:'gast',n:'Gebannter Gast',tun:'Den Gast wachrütteln',x,y})},
 beginn:()=>clog('Musik, die niemand spielt. Zwischen euch wiegen sich gebannte Gäste mit offenen Augen. Triff sie nicht!'),
 wechsel:(c,e,b)=>{if(b.p===2){const p=bossRandplaetze(c,e,2);b.schalter=p.map(([x,y])=>({k:'spiegel',n:'Hoher Spiegel',x,y,fest:1}));clog('Die Gäste sinken erlöst zu Boden und kriechen hinaus. Die Baronin zerfließt zu Nebel. Nur wer an einem der hohen Spiegel steht, sieht, wo sie wirklich ist.');return true}
  delete b.schalter;if(bossErledigt(e,'sarg')){clog('Sie weicht zur Wand, tastet nach etwas und findet es nicht. „Was habt Ihr mit meinem Sarg gemacht?“');return false}
  const p=bossRandplaetze(c,e,1)[0];if(p)bossStell(c,e,'Sarg der Baronin',p[0],p[1],Math.ceil((6+3*e.L)*.5),{bossArt:'sarg',bossBild:'img/gegner_sarg-der-baronin.webp',npcAbgang:'zerbirst'});clog('Hinter dem Vorhang steht ihr Sarg. Solange er heil ist, steht sie immer wieder auf. Du kannst ihn zerschlagen oder versuchen, ihn zu öffnen.');return false},
 zug:(c,e,b)=>{
  if(b.p===1){if(!(b.cd.biss>c.round)&&dHero(e)<=2&&npcRuhig(c)&&c.round>1){b.cd.biss=c.round+3;if(!(c.scRooted>0)){const f=gNb(...c.g.h).filter(q=>gFree(...q));if(f.length&&rc11ForcedHeroMove(...pick(f)))clog('„Darf ich bitten?“ Sie führt dich einen Schritt durch den Saal.')}bossDroht(c,e,'biss',bossKreuz(...c.g.h),'Biss','Sie neigt den Kopf zu deinem Hals. Weg von den leuchtenden Feldern!');return}
   bossSchlag(c,e,{name:'Krallen',el:'phys'});const g=(b.schalter||[]).filter(s=>!s.aus);if(g.length&&H().hp>0)bossSchritt(c,e,(x,y)=>-Math.min(...g.map(s=>cheb(s.x,s.y,x,y)))*3-Math.abs(cheb(x,y,...c.g.h)-1),2);return}
  if(!(b.cd.schwarm>c.round)&&npcRuhig(c)){b.cd.schwarm=c.round+3;const z=[[...c.g.h]],f=gNb(...c.g.h);while(z.length<4&&f.length)z.push(f.splice(rnd(f.length),1)[0]);bossDroht(c,e,'schwarm',z,'Fledermausschwarm','Aus ihrem Umhang lösen sich Fledermäuse. Gleich stürzen sie auf die leuchtenden Felder!');if(b.p===2)bossSchritt(c,e,(x,y)=>Math.random()*3-Math.abs(cheb(x,y,...c.g.h)-2),3);else bossNach(c,e,{name:'Krallen',el:'phys'});return}
  bossSchlag(c,e,{name:b.p===3?'Verzweifelte Krallen':'Krallen',el:'phys'})},
 loest:(c,e,b,d)=>{const lp=H().hp;if(d.art==='biss'){if(!bossIn(d.z,...c.g.h)){clog('Ihre Zähne schließen sich um nichts.');return}bossBereich(c,e,d.z,{name:'Biss',el:'phys',d:[2,8]});bossTrink(c,e,lp-H().hp,'Biss');return}bossBereich(c,e,d.z,{name:'Fledermausschwarm',el:'schatten',d:[2,6],leer:'Der Schwarm fegt durch leere Luft.'})},
 geschaltet:(c,e,b)=>clog(`Der Gast blinzelt, greift sich an den Hals und stolpert zur Tür.${(b.schalter||[]).some(s=>!s.aus)?'':' Jetzt kann sie sich hinter niemandem mehr verstecken.'}`),
 rein:(c,e,b,n,el)=>{const g=baroninGast(c,e,b);if(g){clog('Ein gebannter Gast steht im Weg. Du ziehst den Hieb zurück, um ihn nicht zu treffen.');return n*.4}
  if(b.p===2){if(el==='licht'){b.klar=c.round;return n}if(b.klar===c.round)return n;if(baroninSpiegel(c,b))return n*1.15;clog('Der Hieb geht fast ganz durch den Nebel. Such einen Spiegel!');return n*.3}return n},
 probe:(c,e,b)=>{if(e.hp>0||e.yielded||e.fled||b.p<3||b.aus)return;if(bossDinge(c,e,'sarg').length){b.auf=(b.auf||0)+1;e.hp=Math.ceil(e.max*Math.max(.12,.3-.06*b.auf));gCombat2EnemyHighlight(c,e,'heal','power','schatten','Auferstehung',e.name);clog('Sie zerfällt zu Asche. Der Sarg bebt, die Asche hebt sich, und sie steht wieder vor dir. Der Sarg muss weg!')}},
 taten:{sarg:{knopf:'Den Sarg öffnen',kosten:'Weisheit oder Charisma',wenn:(c,e)=>bossDinge(c,e,'sarg').some(s=>dHero(s)<=1),tu:(c,e,b)=>{const st=H().st.CHA>H().st.WEI?'CHA':'WEI',p=npcProbe(st,16+Math.floor(e.L/4)-2*(b.offen||0)-2*(b.auf||0));
  if(p.ok){b.aus='erloest';for(const s of bossDinge(c,e)){s.hp=0;s.fled=1}e.yielded=1;e.hp=0;clog(`Der Deckel gibt nach (${p.t}). Innen liegt nur alte, trockene Erde. Die Baronin sieht hinein, und zum ersten Mal seit sehr langer Zeit wird sie müde. „So klein“, sagt sie leise. Dann legt sie sich hin und wacht nicht mehr auf.`)}
  else{b.offen=(b.offen||0)+1;clog(`Der Deckel hebt sich einen Fingerbreit und fällt zurück (${p.t}). Sie hat aufgeschrien.`)}}}},
 absicht:(c,e,b)=>b.droht?(b.droht.art==='biss'?'beißt gleich zu':'schickt gleich Fledermäuse'):'',
 chips:(c,e,b)=>[baroninGast(c,e,b)?'hinter einem Gast':'',b.p===2?(b.klar===c.round||baroninSpiegel(c,b)?'im Spiegel zu sehen':'Nebel: kaum zu treffen'):'',b.p===3&&bossDinge(c,e,'sarg').length?'steht wieder auf':''],
 knoepfe:c=>bossSchalterKnopf(c),
 ausgaenge:{erloest:{log:'Die Baronin ist erlöst.',dm:'Der Held hat den Sarg der Baronin Ysmeralda Nachtweih geöffnet, statt ihn zu zerschlagen. Sie hat sich hingelegt und ist für immer eingeschlafen. Die Blutlinie ist gebrochen, die gebannten Gäste leben.'}}};

/* ============ Der Vollendete: Arm, Auge, Herz und der Takt ============ */
const VOLL_TEILE={arm:'Hammerarm',auge:'Kristallauge',herz:'Herz'};
const vollTakt=c=>(c.round-1)%3+1,vollOffen=(c,b)=>vollTakt(c)===3||b.p===3&&vollTakt(c)===2;
BOSSNEU.vollendet={teile:[.65,.3],dmg:[1,10],db:1,namen:['','Fleisch ist schwach','Das Werk läuft heiß','Das Herz stolpert'],
 start:(c,e,b)=>{e.construct=true;const n=Math.ceil(e.max*.2);b.teil={arm:n,auge:n};b.ziel='arm'},
 beginn:()=>clog('Sein Herz schlägt hörbar: eins, zwei, drei. Beim dritten Schlag klaffen die Platten über seiner Brust auf. Unter Taktik wählst du, worauf du zielst.'),
 wechsel:(c,e,b)=>{clog(b.p===2?'Dampf schießt aus seinen Gelenken. „Schmerz ist nur ein Signal.“':'Das Herz stolpert. Jetzt klaffen die Platten schon beim zweiten Schlag.');return false},
 zug:(c,e,b)=>{
  if(vollTakt(c)===3&&npcRuhig(c)){const z=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++)if(gDistP(x,y,e)<=1)z.push([x,y]);bossDroht(c,e,'dampf',z,'Dampfstoß','Die Platten schließen sich, darunter staut sich der Dampf. Gleich entlädt er sich rund um ihn!');bossNach(c,e,{name:'Messingfaust',el:'phys',mul:b.teil.arm>0?1:.5});return}
  if(b.teil.arm>0&&!(b.cd.arm>c.round)&&dHero(e)<=3&&npcRuhig(c)){b.cd.arm=c.round+3;const quer=Math.random()<.5;bossDroht(c,e,'hammer',bossReihe(c,quer,quer?c.g.h[1]:c.g.h[0]),'Hammerschlag','Der Hammerarm fährt aus. Gleich trifft er die ganze leuchtende Reihe!');bossNach(c,e,{name:'Linke Faust',el:'phys',mul:.7});return}
  if(dHero(e)>1&&b.teil.auge>0&&npcRuhig(c)){npcSchlag(c,e,{name:'Kristallstrahl',fern:1,el:'arkan',dice:[1,8]});return}
  bossSchlag(c,e,{name:b.teil.arm>0?'Messingfaust':'Stumpf des Hammerarms',mv:1,el:'phys',mul:b.teil.arm>0?1:.5})},
 loest:(c,e,b,d)=>{if(d.art==='hammer'){if(!(b.teil.arm>0)){clog('Der zerschlagene Arm hebt sich halb und fällt zurück.');return}if(bossBereich(c,e,d.z,{name:'Hammerschlag',el:'phys',d:[2,10],leer:'Der Hammer schlägt eine Furche in den Boden.'}))npcStossHeld(e);return}bossBereich(c,e,d.z,{name:'Dampfstoß',el:'feuer',d:[2,6],leer:'Heißer Dampf zischt ins Leere.'})},
 rein:(c,e,b,n)=>{let k=b.ziel;if(k!=='herz'&&!(b.teil[k]>0))k=b.ziel=b.teil.arm>0?'arm':b.teil.auge>0?'auge':'herz';
  if(k==='herz'){if(vollOffen(c,b)){clog('Die Platten sind offen. Mitten ins Herz!');return n*1.8}clog('Der Treffer prallt an den geschlossenen Platten ab.');return n*.4}
  b.teil[k]-=n;if(b.teil[k]<=0)clog(k==='arm'?'Der Hammerarm reißt ab und kracht zu Boden.':'Das Kristallauge zerspringt. Er schießt nicht mehr.');return n*.7},
 taten:Object.fromEntries(Object.entries(VOLL_TEILE).map(([k,n])=>[k,{knopf:`Auf ${k==='arm'?'den Hammerarm':'das '+n} zielen`,kosten:'kostet keine Runde',frei:1,wenn:(c,e,b)=>b.ziel!==k&&(k==='herz'||b.teil[k]>0),tu:(c,e,b)=>{b.ziel=k}}])),
 absicht:(c,e,b)=>b.droht?(b.droht.art==='dampf'?'gleich entlädt sich Dampf':'schlägt gleich die Reihe entlang'):'',
 chips:(c,e,b)=>[`Herzschlag ${vollTakt(c)} von 3${vollOffen(c,b)?': offen!':''}`,'Ziel: '+VOLL_TEILE[b.ziel],b.teil.arm>0?'':'Arm zerstört',b.teil.auge>0?'':'Auge zerstört']};

/* ============ Der Rattenfänger: drei Melodien und der Mann darunter ============
 * Kinder kommen im Kampf nicht vor. Der Dämon steckt im Gaukler Tamberlin, und der wehrt sich. */
const LIEDER={lockruf:['Lockruf','die Töne ziehen dich an. Stell dich mit dem Rücken an den Rand oder an ein Hindernis'],schrill:['Schriller Ton','er holt tief Luft. Verlass die leuchtende Reihe'],reigen:['Rattenreigen','Ratten wuseln um deine Füße. Bleib in Bewegung']};
const faengerHalt=c=>{const[x,y]=c.g.h;return!x||!y||x===gW()-1||y===gH()-1||gNb(x,y).some(([a,q])=>['deckung','fass'].includes(gTer(a,q)))};
BOSSNEU.faenger={teile:[.65,.3],mensch:1,db:.7,namen:['','Das Lied beginnt','Ein Mann schreit','Der letzte Ton'],
 beginn:(c,e,b)=>faengerLied(c,e,b),
 wechsel:(c,e,b)=>{clog(b.p===2?'Die Flöte verrutscht, und für einen Atemzug ist es eine andere Stimme: „Hilf mir!“ Das war Tamberlin. Du kannst ihn beim Namen rufen.':'Der bunte Mantel reißt. Zwei Gesichter streiten um denselben Mund.');return false},
 zug:(c,e,b)=>{const h=c.g.h.join(',');
  if(b.lied==='lockruf'){if(faengerHalt(c))clog('Du stemmst dich gegen die Töne. Das Lied findet keinen Griff.');else if(!(c.scRooted>0)&&dHero(e)>1)npcStossHeld(e,true);bossSchlag(c,e,{name:'Knochenflöte',el:'phys',mul:faengerHalt(c)?.6:1.2})}
  else if(b.lied==='reigen'){if(b.stand===h){const g=hurtHero(dice(2,6)+Math.floor(e.L/3),'phys',e);clog(`Du bist stehen geblieben. Die Ratten beißen zu: ${g} Schaden.`);if(H().hp>0)npcLangsam(e,1)}else clog('Die Ratten schnappen dir hinterher und verfehlen dich.');if(H().hp>0&&dHero(e)<=1)bossSchlag(c,e,{name:'Knochenflöte',el:'phys',mul:.8})}
  else{const quer=Math.random()<.5;bossDroht(c,e,'schrill',bossReihe(c,quer,quer?c.g.h[1]:c.g.h[0]),'Schriller Ton','Er holt tief Luft. Gleich zerreißt ein Ton die leuchtende Reihe!');bossNach(c,e,{name:'Knochenflöte',el:'phys',mul:.8})}
  b.stand=h;if(H().hp>0&&b.lied!=='schrill'&&c.round>=b.bis)faengerLied(c,e,b)},
 loest:(c,e,b,d)=>{if(bossBereich(c,e,d.z,{name:'Schriller Ton',el:'schall',d:[2,8],leer:'Der Ton lässt nur die Scheiben klirren.'})&&!H().hc?.stunned)npcLangsam(e,1);b.stand=c.g.h.join(',');if(H().hp>0)faengerLied(c,e,b)},
 taten:{tamberlin:{knopf:(c,e,b)=>b.p===3&&(b.tamb||0)>=2?'„Tamberlin, wirf sie weg!“':'Tamberlin beim Namen rufen',kosten:'Charisma oder Weisheit',wenn:(c,e,b)=>b.p>1&&dHero(e)<=4&&!(b.cd.tamb>c.round),tu:(c,e,b)=>{const st=H().st.CHA>H().st.WEI?'CHA':'WEI',p=npcProbe(st,15+Math.floor(e.L/4)-2*(b.worte||0)-(b.p===3?2:0));
  if(!p.ok){b.worte=(b.worte||0)+1;clog(`Der Dämon lacht mit Tamberlins Mund (${p.t}). Aber die Finger an der Flöte haben gezittert.`);return}
  if(b.p===3&&(b.tamb||0)>=2){b.aus='gerettet';e.yielded=1;e.hp=0;clog(`Tamberlins Hand reißt die Knochenflöte vom Mund und schmettert sie auf den Stein (${p.t}). Etwas Graues fährt kreischend heraus und vergeht. Der Gaukler sitzt da, die Schellenkappe schief, und weint vor Erleichterung.`);return}
  b.tamb=(b.tamb||0)+1;b.cd.tamb=c.round+3;b.stockt=c.round;delete b.droht;clog(`„Ich … bin … noch da!“ Tamberlin krallt sich in die eigene Hand (${p.t}). Der Dämon verliert den Faden.${b.tamb>=2?' Noch einmal, wenn er schwach ist, und er kann die Flöte wegwerfen!':''}`)}}},
 stockt:'Der Rattenfänger ringt mit sich selbst und tut nichts.',
 absicht:(c,e,b)=>b.droht?'gleich kommt ein schriller Ton':LIEDER[b.lied]?.[0]||'',
 chips:(c,e,b)=>[b.lied==='lockruf'?(faengerHalt(c)?'du hast Halt':'such Halt am Rand'):b.lied==='reigen'?'nicht stehen bleiben':'',b.tamb?`Tamberlin wehrt sich ${b.tamb} von 2`:''],
 ausgaenge:{gerettet:{log:'Der Dämon ist fort, Tamberlin lebt.',dm:'Der Held hat den Gaukler Tamberlin im Rattenfänger erreicht. Tamberlin hat die Knochenflöte selbst zerschmettert, der Dämon ist vergangen. Tamberlin lebt und ist frei; die Seelen aus der Flöte kehren heim.'}}};
function faengerLied(c,e,b){const k=pick(Object.keys(LIEDER).filter(x=>x!==b.lied));b.lied=k;b.bis=c.round+2;npcSag(c,e,LIEDER[k][0],'blocked');clog(`♪ ${LIEDER[k][0]}: ${LIEDER[k][1]}!`)}

/* ============ Der Kopflose Reiter: das Ross und der Name ============ */
function reiterFaellt(c,e,b,text){b.ab=1;b.liegt=c.round+1;delete b.droht;e.sz=1;e.mensch=1;if(!gFree(e.x,e.y,e)){const f=gNb(e.x,e.y).find(q=>gFree(...q,e));if(f)[e.x,e.y]=f}gCombat2EnemyHighlight(c,e,'eject','power',e.el,'Sturz vom Ross',e.name);clog(text+' Der Reiter liegt am Boden. Jetzt!')}
BOSSNEU.reiter={teile:[.65,.3],dmg:[1,10],db:.65,namen:['','Hoch zu Ross','Das Richtschwert','Das Urteil'],
 start:(c,e)=>{e.undead=true},
 beginn:()=>clog('Das schwarze Ross scharrt, aus den Nüstern glüht es. Solange er oben sitzt, triffst du ihn kaum. Lass ihn ins Leere reiten!'),
 wechsel:(c,e,b)=>{if(!b.ab){reiterFaellt(c,e,b,'Das Ross bäumt sich auf, zerfließt zu Rauch und wirft ihn ab.');return true}clog(b.p===2?'Er hebt das Richtschwert mit beiden Händen.':'Er steht still. Das Schwert zeigt auf dich wie ein Finger.');return false},
 zug:(c,e,b)=>{
  if(b.liegt===c.round){clog('Der Reiter stemmt sich auf sein Schwert und kommt wieder hoch.');return}
  if(!b.ab){if(!(b.cd.ritt>c.round)&&npcRuhig(c)){b.cd.ritt=c.round+2;const quer=Math.random()<.5;b.quer=quer?1:0;bossDroht(c,e,'ritt',bossReihe(c,quer,quer?c.g.h[1]:c.g.h[0]),'Sturmritt','Das Ross senkt den Schädel und scharrt. Gleich donnert er die leuchtende Reihe entlang!');bossNach(c,e,{name:'Hieb vom Sattel',el:'phys',mul:.8});return}bossSchlag(c,e,{name:'Hieb vom Sattel',el:'phys',mv:2});return}
  if(b.p===3&&!(b.cd.urteil>c.round)&&dHero(e)<=2&&npcRuhig(c)){b.cd.urteil=c.round+3;bossDroht(c,e,'urteil',bossKreuz(...c.g.h),'Urteil','Das Richtschwert steigt über den leeren Kragen. Runter von den leuchtenden Feldern!');bossNach(c,e,{name:'Tritt',el:'phys',mul:.5});return}
  if(dHero(e)>1&&!(b.cd.wurf>c.round)&&npcRuhig(c)){b.cd.wurf=c.round+3;npcSchlag(c,e,{name:'Geworfenes Richtschwert',fern:1,el:'phys',dice:[1,10]});return}
  bossSchlag(c,e,{name:'Richtschwert',el:'phys'})},
 loest:(c,e,b,d)=>{if(d.art==='urteil'){bossBereich(c,e,d.z,{name:'Urteil',el:'phys',d:[3,8],leer:'Das Schwert spaltet das Pflaster.'});return}
  const drin=bossIn(d.z,...c.g.h),hart=d.z.some(([x,y])=>['deckung','fass'].includes(gTer(x,y)));if(hart&&!drin){reiterFaellt(c,e,b,'Das Ross prallt in vollem Lauf gegen das Hindernis.');return}
  if(drin){bossBereich(c,e,d.z,{name:'Sturmritt',el:'phys',d:[3,8]});return}b.leer=(b.leer||0)+1;clog('Hufe donnern an dir vorbei.');if(b.leer>=2)reiterFaellt(c,e,b,'Du packst im Vorbeireiten den Zügel. Das Ross reißt herum.')},
 rein:(c,e,b,n)=>!b.ab?n*.5:b.liegt>=c.round?n*1.4:n,
 taten:{name:{knopf:'„Ser Edric Valt!“',kosten:'ihn beim Namen nennen',wenn:(c,e,b)=>bossErledigt(e,'name')&&dHero(e)<=4&&!(b.cd.name>c.round),tu:(c,e,b)=>{
  if(bossErledigt(e,'wahrheit')){b.aus='wahrheit';e.yielded=1;e.hp=0;clog('Du sagst ihm, was du herausgefunden hast, jeden Namen, laut und vor Zeugen. Das Richtschwert sinkt. Ser Edric Valt kniet nieder, legt es vor dich hin, und mit dem ersten Wind ist nur noch der Mantel da.');return}
  b.cd.name=c.round+4;b.stockt=c.round;delete b.droht;clog('Das Schwert verharrt in der Luft. Er hat seinen Namen lange nicht gehört. Aber er wartet auf mehr als einen Namen.')}}},
 stockt:'Der Reiter steht still, als lausche er.',
 absicht:(c,e,b)=>b.droht?(b.droht.art==='ritt'?'reitet gleich die Reihe entlang':'fällt gleich das Urteil'):b.liegt===c.round?'liegt am Boden':'',
 chips:(c,e,b)=>[b.ab?'':'zu Pferd: halber Schaden',b.ab||!b.leer?'':'einmal ins Leere geritten',b.liegt>=c.round?'am Boden: mehr Schaden':''],
 ausgaenge:{wahrheit:{log:'Ser Edric Valt hat Ruhe gefunden.',dm:'Der Held hat den Kopflosen Reiter als Ser Edric Valt angesprochen und die Wahrheit ausgesprochen, für die er hingerichtet wurde. Der Reiter hat das Schwert niedergelegt und Ruhe gefunden. Was nun mit den Schuldigen in der Kirche geschieht, ist offen.'}}};

/* ============ Der Nachtfürst: die Versuchung und das Morgengrauen ============ */
const NACHT_LANG=6,nachtNoch=(c,b)=>Math.max(0,(b.morgen??NACHT_LANG)-c.round);
const nachtWer=e=>/fürstin|gräfin/i.test(e.name);
BOSSNEU.nacht={teile:[.65,.3],mensch:1,dmg:[1,10],db:1,namen:['','Die Einladung','Der Hunger','Der letzte Tanz'],ende:'gepfaehlt',
 start:(c,e,b)=>{e.undead=true;b.morgen=c.round+NACHT_LANG;b.kraft=0},
 beginn:()=>clog('Die Vorhänge sind geschlossen, aber irgendwo hinter ihnen wird es Morgen. Halte durch, dann schwindet diese Kraft.'),
 wechsel:(c,e,b)=>{clog(b.p===2?'Das Lächeln verschwindet. „Ihr seid zäher, als Ihr ausseht.“':`${e.name} stützt sich auf einen Stuhl. „Lasst mich gehen, und ich vergesse Euer Gesicht nicht. Das ist mehr, als ich den meisten verspreche.“`);return false},
 zug:(c,e,b)=>{
  if(nachtNoch(c,b)<=0){if(!b.hell){b.hell=1;clog('Ein schmaler Streifen Sonne fällt durch den Vorhang. Zum ersten Mal weicht die uralte Gestalt zurück.')}const n=Math.max(1,Math.ceil(e.max*.07));e.hp=Math.max(0,e.hp-n);clog(`Das Licht brennt: ${e.name} verliert ${n} LP.`);if(e.hp<=0)return}
  if(!(b.cd.angebot>c.round)&&H().hp<maxHp()*.6&&H().hp>0){b.cd.angebot=c.round+4;b.angebot=c.round+1;clog(`„Ihr blutet. Lasst mich das heilen.“ ${nachtWer(e)?'Sie':'Er'} reicht dir einen Kelch. Du kannst ihn annehmen, unter Taktik. Aber nichts davon ist geschenkt.`);if(dHero(e)>1)return}
  if(!(b.cd.schritt>c.round)&&npcRuhig(c)&&c.round>1){b.cd.schritt=c.round+3;b.ziel=[...c.g.h];bossDroht(c,e,'schritt',bossKreuz(...c.g.h),'Nachtschritt','Die Gestalt verschwimmt. Gleich steht sie genau dort, wo du jetzt bist!');bossNach(c,e,{name:'Hieb',el:'phys',mul:.8*nachtMul(c,b)});return}
  if(dHero(e)<=2&&!(b.cd.blick>c.round)&&!H().hc?.slowed){b.cd.blick=c.round+5;const p=npcProbe('WEI',bossSG(e)-1);npcSag(c,e,'Blick');if(p.ok)clog(`Der Blick streift dich, aber du hältst stand (${p.t}).`);else{clog(`Der Blick hält dich fest wie eine Hand (${p.t}).`);npcLangsam(e,1)}return}
  bossSchlag(c,e,{name:'Hieb',el:'phys',mv:3,mul:nachtMul(c,b)})},
 loest:(c,e,b,d)=>{const[x,y]=b.ziel||c.g.h,f=[[x,y],...gNb(x,y)].filter(q=>gFree(...q,e)),lp=H().hp;if(f.length&&!e.scRooted&&!e.heldBy)[e.x,e.y]=f[0];if(!bossIn(d.z,...c.g.h)){clog('Eine kalte Hand greift dorthin, wo du eben noch standest.');return}bossBereich(c,e,d.z,{name:'Biss',el:'phys',d:[2,8],plus:3*b.kraft});bossTrink(c,e,Math.ceil((lp-H().hp)/2),'Biss')},
 rein:(c,e,b,n)=>b.hell?n*1.3:n*.7,
 taten:{kelch:{knopf:'Den Kelch annehmen',kosten:'heilt dich, stärkt ihn',wenn:(c,e,b)=>b.angebot===c.round,tu:(c,e,b)=>{delete b.angebot;b.kraft++;b.morgen+=2;const n=Math.min(maxHp()-H().hp,Math.ceil(maxHp()*.35));H().hp+=n;clog(`Süß und kalt. Du heilst ${n} LP. Draußen wird es wieder dunkler, und die uralte Gestalt richtet sich auf.`)}}},
 absicht:(c,e,b)=>b.droht?'steht gleich dort, wo du bist':'',
 chips:(c,e,b)=>[nachtNoch(c,b)>0?`Morgen in ${nachtNoch(c,b)} ${nachtNoch(c,b)===1?'Runde':'Runden'}, bis dahin zäh`:'Sonnenlicht: verliert LP, mehr Schaden',b.kraft?`durch dich gestärkt ×${b.kraft}`:'',b.angebot===c.round?'bietet dir Heilung an':''],
 rede:(c,e,b)=>b.p===3?{knopf:nachtWer(e)?'Sie ziehen lassen':'Ihn ziehen lassen',sicher:'beendet den Kampf',st:['CHA'],sagt:'Du trittst zur Seite und machst den Weg zur Tür frei.',gut:'Eine tiefe Verbeugung. „Das hat lange niemand getan.“ Dann ist der Salon leer.',aus:'widerstanden'}:null,
 ausgaenge:{widerstanden:{log:'Der Nachtfürst ist gegangen.',dm:'Der Held hat dem Angebot der uralten Vampirgestalt widerstanden, sie im Kampf geschlagen und ziehen lassen. Sie lebt und respektiert ihn. Kein Blutbund wurde geschlossen.'}}};
const nachtMul=(c,b)=>(1+.15*b.kraft)*(b.hell?.7:1);
