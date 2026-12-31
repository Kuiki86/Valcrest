/* ============ Elitegegner: Meistertechnik, Merkmal, Anführer, Erzfeind, besondere Beute ============
 * Bausteine vom Autor gewählt am 31.12.2026, 08:46. Regeln in integration/npc-encounter/ELITE.md, Test tests/elite-gegner.cjs.
 * Ein Elitegegner gehört zu einer der 80 Familien (04k) und benutzt deren Ausrüstung und Fähigkeiten. Was ihn heraushebt, steht in e.ez und ist reines JSON:
 * mt Meistertechnik, mk Merkmale, p Abschnitt, cd Pause, droht angesagter Angriff {art,z,r}, feind Erzfeind.
 * Duelle, Turniere, Bestiarium und erzählte Sondergegner (npc:false) bleiben, wie sie sind. */
const eliteIm=c=>(c?.en||[]).filter(e=>e.ez);

/* ---- Meistertechniken: d Würfel, z Felder, el Element, zauber braucht Stimme, held die Fassung, die der Held lernt ---- */
const eliteEl=e=>{const k=npcV(e)?.el||e.el;return k&&k!=='phys'&&EL[k]?k:'arkan'};
/* Alle Felder einer geraden Linie vom Gegner durch den Helden bis zum Rand. */
function eliteLinie(c,e){const m=blickMitte(e).map(Math.round),[hx,hy]=c.g.h,dx=hx-m[0],dy=hy-m[1],n=Math.max(Math.abs(dx),Math.abs(dy))||1,o=[];for(let i=1;i<=12;i++){const x=Math.round(m[0]+dx*i/n),y=Math.round(m[1]+dy*i/n);if(!inG(x,y))break;if(!bossIn(o,x,y))o.push([x,y])}return o}
const eliteUm=(x,y)=>[[x,y],...gNb(x,y)];
/* Ein Schritt muss immer reichen: Sind alle Nachbarfelder bedroht, bleibt eines frei. */
function eliteFrei(c,z){const f=gNb(...c.g.h).filter(p=>gFree(...p));if(f.length&&f.every(p=>bossIn(z,...p))){const q=pick(f);z=z.filter(p=>p[0]!==q[0]||p[1]!==q[1])}return z}
/* Wer in der Ecke steht und mit zwei Schritten nirgends hinkäme, wird nicht bedroht. */
const eliteAusweg=(c,z)=>Object.keys(gReach(...c.g.h,2,'hero')).some(k=>{const p=k.split(',').map(Number);return gFree(...p)&&!bossIn(z,...p)});
function eliteHin(c,e){if(e.scRooted||e.heldBy)return;const f=gNb(...c.g.h).filter(p=>gFree(...p,e)).sort((a,b)=>cheb(...a,e.x,e.y)-cheb(...b,e.x,e.y));if(f.length)[e.x,e.y]=f[0]}
const ELITE_MT={
 erde:{n:'Erderschütterer',weit:2,sagt:'holt weit aus. Gleich bebt der Boden auf den leuchtenden Feldern!',z:(c,e)=>bossKreuz(...c.g.h),el:()=>'phys',offen:1,leer:'Der Schlag reißt nur den Boden auf.',nach:(c,e)=>npcLangsam(e,1)},
 klingen:{n:'Klingenkreis',weit:1,sagt:'zieht die Klinge in einen weiten Kreis. Gleich ist jedes Feld ringsum tödlich!',z:(c,e)=>{const o=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++)if(gDistP(x,y,e)===1)o.push([x,y]);return o},el:()=>'phys',plus:2,offen:1,leer:'Die Klinge singt durch leere Luft.',nach:(c,e)=>npcZustand(e,'bleeding',2)},
 lauf:{n:'Sturmlauf',weit:6,sagt:'nimmt Maß und stemmt den Fuß in den Boden. Gleich bricht der Sturmlauf durch die leuchtende Linie!',z:eliteLinie,el:()=>'phys',offen:1,leer:'Der Sturmlauf donnert an dir vorbei.',vor:eliteHin,nach:(c,e)=>npcStossHeld(e)},
 schatten:{n:'Schemenstich',weit:6,sagt:'verschwindet aus deinem Blick. Gleich kommt der Stich, dort, wo du jetzt stehst!',z:(c,e)=>bossKreuz(...c.g.h),el:()=>'phys',plus:3,leer:'Der Stich trifft nur deinen Schatten.',vor:eliteHin,nach:(c,e)=>npcZustand(e,'bleeding',2)},
 hagel:{n:'Pfeilschauer',weit:9,sagt:'jagt eine Handvoll Pfeile in den Himmel. Gleich prasseln sie auf die leuchtenden Felder!',z:(c,e)=>{const f=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++)if(cheb(x,y,...c.g.h)<=2&&(x!==c.g.h[0]||y!==c.g.h[1]))f.push([x,y]);const z=[[...c.g.h]];while(z.length<7&&f.length)z.push(f.splice(rnd(f.length),1)[0]);return z},el:()=>'phys',leer:'Die Pfeile stecken zitternd im Boden.'},
 schuss:{n:'Kernschuss',weit:9,sagt:'hält den Atem an und zielt. Gleich geht der Schuss durch die ganze leuchtende Linie!',z:eliteLinie,el:e=>e.el,plus:3,leer:'Der Schuss pfeift an dir vorbei.'},
 macht:{n:'Machtausbruch',weit:9,zauber:1,sagt:'sammelt alle Kraft. Gleich bricht sie auf den leuchtenden Feldern aus! Ein harter Treffer stört die Sammlung.',z:(c,e)=>bossKreuz(...c.g.h),el:eliteEl,plus:2,leer:'Die Kraft verpufft im Boden.'},
 ramme:{n:'Schildramme',weit:2,sagt:'duckt sich hinter den Schild. Gleich fliegt auf der leuchtenden Linie alles beiseite!',z:(c,e)=>eliteLinie(c,e).slice(0,3),el:()=>'phys',offen:1,leer:'Die Ramme geht krachend ins Leere.',nach:(c,e)=>{npcStossHeld(e);npcLangsam(e,1)}},
 sprung:{n:'Raubtiersprung',weit:6,sagt:'kauert sich zusammen. Gleich landet der Sprung auf den leuchtenden Feldern!',z:(c,e)=>bossKreuz(...c.g.h),el:()=>'phys',offen:1,leer:'Der Sprung geht ins Leere.',vor:eliteHin,nach:(c,e)=>npcZustand(e,'bleeding',2)},
 wurf:{n:'Großer Wurf',weit:6,sagt:'holt zum großen Wurf aus. Runter von den leuchtenden Feldern!',z:(c,e)=>eliteFrei(c,eliteUm(...c.g.h)),el:e=>{const k=npcV(e)?.el||e.el;return k&&k!=='phys'?k:'feuer'},leer:'Es kracht, aber du bist längst woanders.'}};
/* Familie oder Variante bestimmt die Technik, sonst die Waffe in der Hand. */
const ELITE_FAM={'001':'erde','003':'schatten','007':'schatten','008':'erde','010':'ramme','017':'wurf','019':'macht','020':'macht','021':'macht','022':'macht','023':'macht','024':'macht','025':'macht','026':'macht','027':'macht','028':'macht','029':'macht','030':'wurf','031':'macht','032':'macht','034':'wurf','035':'sprung','036':'macht','037':'schatten','038':'macht','039':'macht','040':'macht','041':'macht','044':'ramme','048':'schatten','049':'erde','051':'wurf','052':'wurf','053':'wurf','057':'wurf','058':'erde','060':'lauf','062':'schatten','063':'sprung','066':'erde','068':'lauf','069':'schatten','070':'macht','071':'schatten','073':'sprung','074':'sprung','075':'klingen','076':'macht','077':'erde','078':'sprung','079':'sprung','080':'wurf'};
function eliteTechnik(e){const s=e.npcGear,id=e.familyId?.slice(4),w=s?.items.find(i=>i.uid===s.slots.main),d=w&&IT[w.def],off=s?.items.find(i=>i.uid===s.slots.off);
 if(d?.ammo)return w.def==='kurzbogen'?'hagel':'schuss';if(ELITE_FAM[id])return ELITE_FAM[id];if(off&&IT[off.def]?.k==='schild'&&npcProz(60))return'ramme';
 const t=d?.tags||[];if(t.includes('Stange'))return'lauf';if(t.includes('Wucht')||t.includes('Axt'))return'erde';if(d)return w.def==='dolch'?'schatten':'klingen';if(id)return'erde';
 // ohne Familie: nach Element, Fernkampf oder Name
 return e.el&&e.el!=='phys'?'macht':e.ranged?'hagel':/wolf|bestie|hund|katze|löw|bär|tier|echse|drach/i.test(e.name)?'sprung':'erde'}

/* ---- Merkmale: n Name, d was es tut, nicht wann es ausscheidet ---- */
const ELITE_MK={
 gepanzert:{n:'Gepanzert',d:'Waffen richten ein Viertel weniger aus. Zauber und Elemente gehen durch.'},
 magiefest:{n:'Magiefest',d:'Zauber und Elemente richten ein Viertel weniger aus. Blanker Stahl geht durch.'},
 blutruenstig:{n:'Blutrünstig',d:'Jeder Treffer gegen dich heilt die Hälfte des Schadens zurück. Ausweichen und Schilde helfen.',nicht:e=>e.construct||e.undead},
 flink:{n:'Flink',d:'Schwer zu treffen: +2 Rüstungsklasse. Festhalten oder Verlangsamen macht dem ein Ende.'},
 unbeugsam:{n:'Unbeugsam',d:'Weder zu betäuben noch einzufrieren oder einzuschüchtern.'},
 stachelig:{n:'Stachelig',d:'Nahkampftreffer verletzen auch dich. Abstand hilft.'},
 giftig:{n:'Giftig',d:'Treffer vergiften dich oft.',nicht:e=>e.construct},
 zaeh:{n:'Zäh',d:'Steht nach dem Fall einmal wieder auf.'},
 zaehlebig:{n:'Zählebig',d:'Heilt sich in jeder Runde ein wenig, außer er brennt oder ist vergiftet.'}};
const eliteHat=(e,k)=>!!e?.ez?.mk?.includes(k);

/* ---- Auftritt ---- */
/* Mensch genug für einen Erzfeind: die Familien der Städter, Kämpfer und Zauberkundigen. */
const eliteMensch=e=>{const n=+(e.familyId||'').slice(4);return n>=1&&n<=61&&!e.undead&&!e.construct&&!e.npcTier};
const ELITE_WAFFE=L=>L>=12&&npcProz(20)?3:L>=8?2:1; // Güte der eigenen Waffe
function eliteAuftritt(c,liste){for(let i=0;i<liste.length;i++){const e=c.en[i];if(!e||e.tier!=='elite'||liste[i]?.npc===false||e.boss||e.mon||e.sh||e.krampus||e.ez)continue;const f=e.ezF;delete e.ezF;
  const M=Object.keys(ELITE_MK).filter(k=>!ELITE_MK[k].nicht?.(e)),mk=f?[...f.mk]:[pick(M)];if(f&&f.nr>=2&&mk.length<2)mk.push(pick(M.filter(k=>!mk.includes(k))));
  e.ez={mt:f?.mt||eliteTechnik(e),mk,p:1,cd:2};if(f)e.ez.feind=f;else eliteNeuerFeind(c,e);if(eliteHat(e,'flink'))e.ac+=2;if(!e.npcProfile){e.atk++;e.ez.ohne=1}else if(!e.npcGear.slots.main)e.ez.ohne=1}}
/* Nach der Aufstellung: Vorstellung und Gefolge. */
const ELITE_ANFUEHRER={'002':'Bandit','004':'Stadtwache','005':'Söldner','009':'Pirat','033':'Kultist','042':'Schmuggler','045':'Plünderer','054':'Speerkämpfer','055':'Speerkämpfer','056':'Stadtwache','059':'Rebell','064':'Ork','065':'Goblin','067':'Kobold'};
const eliteFolgt=(c,e)=>c.en.filter(x=>x!==e&&npcAktiv(x)&&!x.ez&&(x.bossVon===e.id||e.familyId&&ELITE_ANFUEHRER[e.familyId.slice(4)]&&!x.npcHerr&&(x.familyId||npcFamilieZu(x.name)?.id)===e.familyId));
const eliteNah=(c,s)=>{const e=c?.en?.find(x=>x.id===s.bossVon&&x.ez);return!!e&&npcAktiv(e)&&gDistP(s.x,s.y,e)<=2};
function eliteBeginn(c){for(const e of eliteIm(c)){const b=e.ez,f=b.feind;
  if(f?.nr)clog(`${f.n} steht vor dir, ${f.narbe}. ${f.stand==='gewonnen'?'„Letztes Mal hattest du Glück, dass ich weiterziehen musste.“':'„Hast du mich vergessen? Ich dich nicht.“'}`);
  else if(f)clog(`Das ist kein Namenloser. Man kennt ihn als ${f.n}.`.replace('kein Namenloser. Man kennt ihn',f.g==='w'?'keine Namenlose. Man kennt sie':'kein Namenloser. Man kennt ihn'));
  for(const k of b.mk)clog(`${e.name} ist ${ELITE_MK[k].n.toLowerCase()}: ${ELITE_MK[k].d}`);
  const n=ELITE_ANFUEHRER[e.familyId?.slice(4)];if(n&&!f&&c.en.filter(npcAktiv).length===1){let k=0;for(let i=0;i<(e.L>=8?2:1);i++)if(bossRuft(c,e,n,.3))k++;if(k)clog(`${e.name} ist nicht allein gekommen. Neben dem Anführer schlagen die anderen doppelt so hart zu.`)}}}

/* ---- Der Zug ---- */
function eliteZug(c,e,still){const b=e.ez;if(!b||!npcAktiv(e))return false;const T=ELITE_MT[b.mt];
 if(eliteHat(e,'zaehlebig')&&e.hp<e.max&&!e.cond.burning&&!e.cond.poisoned){const n=Math.max(1,Math.round(e.max*.04));e.hp=Math.min(e.max,e.hp+n);clog(`${e.name} ist zählebig: +${n} LP.`)}
 if(b.p===1&&e.hp<e.max/2)eliteWende(c,e,b);
 const d=b.droht;if(d){delete b.droht;if(d.r===c.round-1&&!(still&&T.zauber)){if(d.art==='flucht')return eliteFlieht(c,e,b);eliteLoest(c,e,b,T,d);return true}clog(`${e.name} verliert den Faden.`)}
 if(b.feind&&b.feind.nr<3&&!b.flucht&&e.hp<e.max*.25&&!e.scRooted&&!e.heldBy){b.flucht=1;b.droht={art:'flucht',z:[],r:c.round};clog(`⚠ ${e.name} sieht sich nach einem Ausweg um. Gleich ist ${b.feind.g==='w'?'sie':'er'} fort! Nur wer schnell ist oder ${b.feind.g==='w'?'sie':'ihn'} festhält, verhindert das.`);return true}
 if(b.cd>c.round||!npcRuhig(c)||still&&T.zauber||e.npcZ?.wolf||e.npcZ?.haufen||dHero(e)>T.weit||e.cond.blinded)return false;
 const z=T.z(c,e);if(!z.length||!eliteAusweg(c,z))return false;b.cd=c.round+(b.p===2?3:4);b.droht={art:b.mt,z,r:c.round};npcSag(c,e,T.n,'blocked');clog(`⚠ ${T.n}: ${e.name} ${T.sagt}`);return true}
function eliteLoest(c,e,b,T,d){const drin=bossIn(d.z,...c.g.h),L=e.L;T.vor?.(c,e);
 const voll=bossBereich(c,e,d.z,{name:T.n,el:T.el(e),d:L<5?[2,6]:L<14?[2,8]:[3,8],plus:T.plus||0,leer:T.leer});
 if(!drin){eliteAusgewichen(b);if(T.offen){b.offen=c.round+1;clog(`${e.name} braucht einen Augenblick, um wieder Stand zu finden. Jetzt!`)}}
 else if(voll&&H().hp>0)T.nach?.(c,e)}
/* Bei halbem Leben ändert er einmal seine Kampfweise. */
const eliteArt=e=>{const f=npcF(e),s=e.npcGear;if(npcGearRangedWeapon(e)||!f&&e.ranged)return'fern';if(f?.zauber&&f.n!=='Paladin'||!f&&e.ez.mt==='macht')return'zauber';const off=s?.items.find(i=>i.uid===s.slots.off);return off&&IT[off.def]?.k==='schild'?'schutz':'nah'};
function eliteWende(c,e,b){b.p=2;b.cd=Math.min(b.cd,c.round+1);gCombat2EnemyHighlight(c,e,'phase');const a=b.art=eliteArt(e);
 if(a==='fern'){npcWeg(e,2);e.atk+=1;clog(`${e.name} springt zurück und schießt jetzt nur noch auf Lücken. Rück nach!`)}
 else if(a==='zauber'){const n=5+e.L;npcSchildAuf(e,e,n,'Schutzkreis');if(e.npcProfile)e.npcProfile.mana=Math.min(e.npcProfile.manaMax,e.npcProfile.mana+Math.ceil(e.npcProfile.manaMax/2));clog(`${e.name} zieht einen Schutzkreis und holt neue Kraft.`)}
 else if(a==='schutz'){e.ac+=1;npcSchildAuf(e,e,4+Math.ceil(e.L/2),'Deckung');clog(`${e.name} geht hinter dem Schild in Deckung und lauert.`)}
 else{e.db+=1+Math.floor(e.L/4);b.wild=1;clog(`${e.name} setzt alles auf eine Karte: härtere Schläge, aber kaum noch Deckung.`)}}

/* ---- Schaden und Zustände ---- */
function eliteRein(c,e,n,el,SR,notes){const b=e.ez,phys=!el||el==='phys';let f=1;
 if(phys&&eliteHat(e,'gepanzert')||!phys&&eliteHat(e,'magiefest')){f*=.75;notes.push(phys?'gepanzert':'magiefest')}
 if(b.offen>=c.round)f*=1.3;if(b.wild)f*=1.1;n=Math.max(1,Math.round(n*f));
 if(b.droht&&ELITE_MT[b.droht.art]?.zauber&&n>=e.max*.2){delete b.droht;notes.push('die Sammlung bricht ab')}
 if(eliteHat(e,'stachelig')&&SR?.manual&&SR.kind==='weapon'&&dHero(e)<=1)b.stich=1;b.letzt=el||'phys';return n}
function eliteTraf(c,e,n){if(!e.ez||e.hp<=0)return;if(eliteHat(e,'blutruenstig')&&e.hp<e.max){const k=Math.min(e.max-e.hp,Math.ceil(n/2));e.hp+=k;clog(`${e.name} ist blutrünstig: +${k} LP.`)}
 if(eliteHat(e,'giftig')&&H().hp>0&&Math.random()<.35)npcZustand(e,'poisoned',2)}
/* Vor jeder Prüfung auf das Kampfende: Stacheln, Aufstehen, führungsloses Gefolge. */
function eliteProbe(c){for(const e of eliteIm(c)){const b=e.ez;if(b.stich){delete b.stich;if(H().hp>0){const g=hurtHero(dice(1,4)+Math.floor(e.L/4),'phys',e);clog(`Stachelig: Du verletzt dich an ${e.name} (${g}).`)}}
  if(eliteHat(e,'flink')&&!b.lahm&&(e.scRooted||e.heldBy||e.cond.slowed)){b.lahm=1;e.ac-=2;if(Number.isFinite(e.ac0))e.ac0-=2;clog(`${e.name} ist nicht mehr flink.`)}
  if(npcAktiv(e))continue;
  if(e.hp<=0&&!e.fled&&!e.yielded&&eliteHat(e,'zaeh')&&!b.auf){b.auf=1;e.hp=Math.max(1,Math.ceil(e.max*.2));e.cond={};delete b.droht;clog(`${e.name} ist zäh und kommt noch einmal auf die Beine!`);continue}
  if(b.fort)continue;b.fort=1;let k=0;for(const s of eliteFolgt(c,e)){s.hp=0;if(s.summon||k%2===0)s.fled=1;else s.yielded=1;k++}if(k)clog(k>1?'Ohne Anführer verlässt die anderen der Mut. Sie fliehen oder geben auf.':'Ohne Anführer verlässt den anderen der Mut.')}}
const eliteFeld=(c,x,y)=>eliteIm(c).some(e=>npcAktiv(e)&&e.ez.droht&&bossIn(e.ez.droht.z,x,y));
/* Eine Kopie zeigt dasselbe wie ihr Vorbild, sonst verriete sie sich. */
const eliteHerr=e=>e.npcTrug&&C().en.find(x=>x.id===e.npcHerr)||e;
const eliteAbsicht=q=>{const e=eliteHerr(q),d=e.ez?.droht;return d?`<span class="chip" title="Absicht">⚠ ${d.art==='flucht'?'will fliehen':'gleich: '+esc(ELITE_MT[d.art].n)}</span>`:e.ez?.offen>=C().round?'<span class="chip" title="Absicht">aus dem Stand: mehr Schaden</span>':''};
const eliteChips=q=>{const e=eliteHerr(q);return e.ez?[...(e.ez.feind?.nr?['Erzfeind']:[]),...e.ez.mk.map(k=>ELITE_MK[k].n),...(e.ez.p===2?[{fern:'auf Abstand',zauber:'im Schutzkreis',schutz:'in Deckung',nah:'setzt alles auf eine Karte'}[e.ez.art]]:[])].map(x=>`<span class="chip">${esc(x)}</span>`).join(''):eliteNah(C(),e)?'<span class="chip">neben dem Anführer stärker</span>':''};

/* ---- Erzfeind: ein Mensch mit Namen, der sich erinnert. Selten, höchstens einer zur gleichen Zeit ---- */
const FEIND_NAMEN={m:['Wulf','Hagen','Korvin','Arnulf','Gerold','Tassilo'],w:['Alrun','Gesche','Sigrun','Silja','Ylva','Thilda']},FEIND_BEI=['Krähenfuß','Dornblick','Scherbenhand','Kaltenbrand','Wolfsgrau','Nagelfaust'];
const FEIND_NARBE={phys:'mit einer Narbe quer über der Wange',feuer:'mit einer Brandnarbe bis zum Hals',frost:'mit zwei erfrorenen Fingern',blitz:'mit einer verästelten Narbe auf dem Arm',licht:'mit einem geblendeten Auge',natur:'mit fahler, vernarbter Haut',schatten:'mit einem grauen Schleier über einem Auge',blut:'mit einem Verband, der nie ganz trocken wird',leere:'mit einer Stelle an der Schläfe, die kein Licht nimmt',arkan:'mit einem schwach glimmenden Mal auf der Stirn',erde:'mit einem steifen Bein',wind:'mit feinen Schnitten im ganzen Gesicht',schall:'taub auf einem Ohr'};
const feindFrei=()=>(S.feinde||[]).find(f=>f.st==='frei');
/* Wer im Text der laufenden Szene steht, gehört der Geschichte und wird kein Erzfeind. */
const eliteVorlage=n=>!!S.srt?.on&&String(U.srtTxt?.[S.srt.cur]||'').toLowerCase().includes(String(n).toLowerCase());
function eliteNeuerFeind(c,e){if(!eliteMensch(e)||H().level<3||c.en.length>1||eliteVorlage(e.name)||feindFrei()||Object.hasOwn(S.npcs||{},e.name)||S.rival?.name===e.name||(S.day||1)-(S.feindTag??-9)<5||!npcProz(15))return;
 const g=e.npcZ?.portrait?.[0]==='w'||FOEFRAU.test(e.name)?'w':'m',alt=(S.feinde||[]).map(f=>f.n),l=FEIND_NAMEN[g].flatMap(a=>FEIND_BEI.map(b=>a+' '+b)).filter(n=>!alt.includes(n));if(!l.length)return;
 S.feindTag=S.day||1;const f={n:pick(l),g,art:e.name,fam:e.familyId,var:e.npcProfile.variante,bild:e.npcZ?.portrait||null,mt:e.ez.mt,mk:[...e.ez.mk],nr:0,st:'neu'};e.ez.feind=f;e.name=f.n}
/* Der Spielleiter ruft ihn beim Namen, das Spiel bringt ihn so zurück, wie er war. */
function eliteFeindRein(c){const f=feindFrei();if(!f)return;const e=c.en.find(x=>x.tier!=='boss'&&String(x.name).toLowerCase().includes(f.n.toLowerCase()));if(!e)return;const m=mkEnemy({name:f.n,tier:'elite',element:'phys',level:H().level+1});m.L=H().level+(f.nr>=2?2:1);m.ezF=JSON.parse(JSON.stringify(f));c.en[c.en.indexOf(e)]=m}
function eliteFlieht(c,e,b){if(e.scRooted||e.heldBy){clog(`${e.name} kommt nicht los.`);return true}e.fled=1;e.hp=0;gCombat2EnemyHighlight(c,e,'escape',null,e.el,'Flucht',e.name);clog(`💨 ${e.name} ist fort. „Wir sehen uns wieder.“`);return true}
/* Nach dem Kampf: wer lebt und frei ist, kommt wieder. */
function eliteFeindEnde(c,sieg,ch){for(const e of eliteIm(c)){const f=e.ez.feind;if(!f)continue;const alt=(S.feinde||=[]).findIndex(x=>x.n===f.n),frei=!sieg||e.fled;
  if(!frei&&alt<0)continue;const g={...f,st:frei?'frei':e.yielded?'gefasst':'tot'};if(frei){g.nr=Math.min(3,f.nr+1);g.stand=sieg?'verloren':'gewonnen';g.tag=(S.day||1)+2+rnd(3);if(e.ez.letzt||!g.narbe)g.narbe=FEIND_NARBE[e.ez.letzt]||FEIND_NARBE.phys}
  if(alt<0)S.feinde.push(g);else S.feinde[alt]=g;if(ch)ch.push([frei?`${g.n} ist entkommen`:`Erzfeind ${g.st==='tot'?'besiegt':'gefasst'}: ${g.n}`,frei?0:1])}
 if(S.feinde?.length>6)S.feinde=S.feinde.filter(f=>f.st==='frei').concat(S.feinde.filter(f=>f.st!=='frei').slice(-5))}
const eliteWer=c=>eliteIm(c).filter(e=>e.ez.feind&&!e.ez.feind.nr).map(e=>` ${e.name} ist der Name des Gegners, der in der Szene „${e.ez.feind.art}“ hieß.`).join('');
function elitePrompt(){const f=feindFrei();if(!f)return'';const er=f.g==='w'?'Sie':'Er';if((S.day||1)<f.tag)return`\nERZFEIND ${f.n} (${f.art}) ist entkommen, lebt und taucht noch nicht wieder auf. Höchstens ein Gerücht.`;
 return`\nERZFEIND ${f.n} (${f.art}), ${f.narbe}, sucht den Helden. ${er} kann in dieser oder einer der nächsten Szenen wieder auftauchen, wenn es zum Ort passt und keine wichtige Szene stört, als glaubwürdiger Hinterhalt oder offene Forderung. ${er} erinnert sich an den letzten Kampf, den ${f.stand==='gewonnen'?(f.g==='w'?'sie':'er')+' gewonnen hat':'der Held gewonnen hat'}. Kommt es zum Kampf, dann allein und genau mit dem Namen „${f.n}“ und "tier":"elite". Erfinde keine weitere Vorgeschichte.`}
function feindCard(){const l=S.feinde||[];return l.length?`<div class="card"><h3>Erzfeinde</h3>${l.map(f=>`<p class="small${f.st==='frei'?'':' mute'}" style="margin:4px 0 0"><b>${esc(f.n)}</b>, ${esc(f.narbe||f.art)} · ${f.st==='frei'?(f.nr===1?'einmal':f.nr+'-mal')+' entkommen':f.st==='tot'?'besiegt':'gefasst'}</p>`).join('')}</div>`:''}

/* ---- Beute und Lernen ---- */
/* Dreimal ausgewichen und den Kampf gewonnen: Dann beherrscht der Held die Meistertechnik. */
const ELITE_LERN=3;
function eliteAusgewichen(b){b.aus=(b.aus||0)+1}
function eliteSieg(c,ch){eliteFeindEnde(c,true,ch);for(const e of eliteIm(c)){const id='m_'+e.ez.mt,x=TECH[id];if(!e.ez.aus||techKann(id))continue;const T=H().tech??={},m=T.meister??={};m[id]=Math.min(ELITE_LERN,(m[id]||0)+e.ez.aus);if(m[id]>=ELITE_LERN)techLernen(id);else ch.push([`${x.n} durchschaut: ${m[id]} von ${ELITE_LERN}`,1])}}
/* Was der Held daraus macht. Alle kosten die Aktion und brauchen danach eine lange Pause. */
function eliteHeran(it,t,weit){const c=C();if(!c?.g||dHero(t)<=techWeite(it))return null;const R=c.scRooted>0||c.npcTrapProne?{}:gReach(c.g.h[0],c.g.h[1],H().hc?.slowed?1:weit,'hero');let b=null,bk=99;for(const k in R){const[x,y]=k.split(',').map(Number);if(gDistP(x,y,t)<=techWeite(it)&&R[k]>0&&R[k]<bk){bk=R[k];b=[x,y]}}return b}
function eliteStuerm(it,t,mult,nach){const z=eliteHeran(it,t,3);if(z&&!techSchritt(...z))return false;if(!C()||H().hp<=0||t.hp<=0||dHero(t)>techWeite(it))return true;return attack(it,{mult,onHit:nach})!==false||true}
const eliteBei=t=>alive().filter(o=>o!==t&&(!C().g||eCells(o).some(([x,y])=>gDistP(x,y,t)<=1)));
const eliteGeist=()=>Math.max(...['INT','WEI','CHA'].map(k=>md(rc11EffectiveStat(H(),k))),0);
Object.assign(TECH_WEG,{meister:'Einem Elitegegner abgetrotzt'});
Object.assign(TECH,{
 m_erde:TT('Erderschütterer','meister',5,'Angriff mit fünf Vierteln des Schadens; Gegner neben dem Ziel erleiden die Hälfte davon',(it,t)=>attack(it,{mult:1.25,onHit:(t,n)=>{for(const o of eliteBei(t))e2x(o,Math.max(1,Math.round(n/2)),'phys','Erderschütterer')}}),{wc:()=>['wucht']}),
 m_klingen:TT('Klingenkreis','meister',5,'Angriff; jeder andere Gegner neben dir erleidet drei Viertel davon',(it,t)=>attack(it,{onHit:(t,n)=>{for(const o of wmOther(t,1))e2x(o,Math.max(1,Math.round(n*.75)),'phys','Klingenkreis')}}),{wc:()=>['klinge']}),
 m_lauf:TT('Sturmlauf','meister',5,'Bis zu drei Felder an das Ziel heran, dann ein Angriff mit fünf Vierteln des Schadens, der es zurückstößt',(it,t)=>eliteStuerm(it,t,1.25,t=>{if(t.hp>0&&t.tier!=='boss')gPush(t,1,'Sturmlauf')}),{wc:()=>['stange','wucht'],pos:1,req:'das Ziel ist mit drei Schritten zu erreichen',legal:(it,t)=>dHero(t)<=techWeite(it)||!!eliteHeran(it,t,3)}),
 m_schatten:TT('Schemenstich','meister',5,'Angriff mit anderthalbfachem Schaden; Treffer: 50 % Geblendet, außer bei Bossen',(it,t)=>attack(it,{mult:1.5,onHit:t=>{if(t.hp>0&&t.tier!=='boss')techBlende(t,.5,'Schemenstich')}}),{wc:()=>['klinge']}),
 m_hagel:TT('Pfeilschauer','meister',5,'Angriff mit drei Vierteln des Schadens; zwei weitere Gegner erleiden dasselbe',(it,t)=>attack(it,{mult:.75,onHit:(t,n)=>{for(const o of alive().filter(o=>o!==t).slice(0,2))e2x(o,Math.max(1,n),'phys','Pfeilschauer')}}),{wc:()=>['fern']}),
 m_schuss:TT('Kernschuss','meister',5,'Angriff mit fünf Dritteln des Schadens',(it,t)=>attack(it,{mult:5/3}),{wc:()=>['fern','feuer'],req:'du hast dich in dieser Runde nicht bewegt',legal:()=>!C().moved}),
 m_macht:TT('Machtausbruch','meister',5,'Statt Angriff: 2W6 Arkan-Schaden plus Geisteskraft am Ziel und an allen Gegnern daneben',(it,t)=>{const n=dice(2,6)+eliteGeist()+Math.floor(H().level/3),l=[t,...eliteBei(t)];for(const o of l)e2x(o,n,'arkan','Machtausbruch');return true},{frei:1,stance:1,req:'du beherrschst einen Zauber',legal:()=>S.spells.length>0}),
 m_ramme:TT('Schildramme','meister',5,'Statt Angriff: 1W8 plus Stärke, stößt das Ziel ein Feld zurück, 50 % Betäubt',(it,t)=>{e2x(t,Math.max(1,dice(1,8)+md(rc11EffectiveStat(H(),'STR'))+Math.floor(H().level/3)),'phys','Schildramme');if(t.hp>0&&t.tier!=='boss'){gPush(t,1,'Schildramme');e2cond(t,'stunned',.5,'Schildramme')}return true},{wc:()=>['schild'],stance:1,pos:1,req:'das Ziel steht neben dir',legal:(it,t)=>dHero(t)<=1}),
 m_sprung:TT('Raubtiersprung','meister',5,'Bis zu drei Felder an das Ziel heran, dann ein Angriff: 75 % Blutend',(it,t)=>eliteStuerm(it,t,1,t=>{if(t.hp>0)e2cond(t,'bleeding',.75,'Raubtiersprung')}),{wc:techNah,pos:1,req:'das Ziel ist mit drei Schritten zu erreichen',legal:(it,t)=>dHero(t)<=techWeite(it)||!!eliteHeran(it,t,3)}),
 m_wurf:TT('Großer Wurf','meister',5,'Statt Angriff: 2W8 Feuer-Schaden am Ziel, die Hälfte an allen Gegnern daneben',(it,t)=>{const n=dice(2,8);e2x(t,n,'feuer','Großer Wurf');for(const o of eliteBei(t))e2x(o,Math.ceil(n/2),'feuer','Großer Wurf');return true},{frei:1,stance:1})});

/* ---- Artefakt und Echo (Autor 31.12.2026, 09:37): 3 % und 10 % je besiegtem Elitegegner ---- */
const ELITE_ARTEFAKT=.03,ELITE_ECHO=.1;
/* Nur Artefakte, die auch sonst zu finden sind. Questgegenstände und solche, die der Held schon besitzt, nie. */
function eliteArtefakte(){const rc=globalThis.VC_RC11,da=new Set(S.inv.items.map(i=>i.def));return rc?Object.keys(IT).filter(k=>IT[k].rc11&&IT[k].tags?.includes('Artefakt')&&rc.canAcquire(k)&&!rc.isQuestExclusive(k)&&!da.has(k)):[]}
/* Echos nach Art des Gegners oder nach Ort: Schlagworte aus ECHO, mit s_ eine Fertigkeit (Gabe und Instinkt). */
const ELITE_ECHO_ART={erde:['erde','c_wucht'],klingen:['c_klinge'],lauf:['c_stange','s_athletik'],schatten:['schatten','s_heimlichkeit'],hagel:['c_fern','s_wahrnehmung'],schuss:['s_wahrnehmung'],macht:['magie'],ramme:['c_schild','schutz'],sprung:['natur','s_überleben'],wurf:['feuer','s_fingerfertigkeit']};
const ELITE_ECHO_ORT={kronhuegel:['c_klinge','c_schild','s_etikette','s_überzeugen'],arkanum:['arkan','magie','s_arkaneswissen'],gildenring:['glueck','s_überzeugen','s_nachforschung'],messing:['blitz','c_feuer'],hafen:['wind','frost','s_akrobatik'],gosse:['glueck','s_gassenwissen','s_heimlichkeit','s_täuschung'],tiefe:['schatten','erde','leere'],hain:['natur','s_natur','s_tierkunde','s_überleben'],steinbezirk:['schutz','s_geschichte','s_einschüchtern'],tempel:['licht','leben','s_religion','s_medizin']};
function eliteEchos(marken){return Object.keys(ECHO).filter(k=>!ECHO_VERBORGEN.includes(k)&&ECHO[k][4]!=='L'&&!echoOwned(k)&&marken.some(m=>m.startsWith('s_')?k==='gabe_'+m.slice(2)||k==='inst_'+m.slice(2):(ECHO[k][3]||[]).includes(m)))}
function eliteEchoArt(e){const f=npcF(e),w=e.npcGear?.items.find(i=>i.uid===e.npcGear.slots.main),el=[npcV(e)?.el,...(f?.echo||[]),e.el].filter(k=>k&&k!=='phys'&&EL[k]);return[...new Set([...el,...(w&&wclass(w.def)?['c_'+wclass(w.def)]:[]),...(ELITE_ECHO_ART[e.ez?.mt]||[])])]}
function eliteFund(c,ch,loot){for(const e of c.en){if(e.tier!=='elite'||e.fled||e.summon)continue;
  if(Math.random()<ELITE_ARTEFAKT){const l=eliteArtefakte();if(l.length){const it=makeItem(pick(l));S.inv.items.push(it);loot.push(it);ch.push(['Artefakt: '+itemName(it),1]);toast('Artefakt gefunden: '+itemName(it))}}
  if(!U.echoOffer&&Math.random()<ELITE_ECHO*M().echo){const p=[eliteEchos(eliteEchoArt(e)),eliteEchos(ELITE_ECHO_ORT[S.loc]||[])].filter(l=>l.length);if(p.length)offerEcho(pick(pick(p)),e.name)}}}
