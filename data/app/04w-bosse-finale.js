/* ============ Bosse, Paket 1: die drei Finalkämpfe des dritten Akts ============
 * Rattenkönig (Gossenkind, HG24-S04), Oberhaupt des Verschwörerhauses (Knappe, HK24-S03), Kern der Anlage (Novize, HN24-S05).
 * Technik in 04v-bosse-eins.js, Regeln in integration/npc-encounter/bosse/PAKET-1.md, Test tests/boss-paket-finale.cjs.
 * Was die Geschichte vorher erledigt hat, steht beim Gegner in „erledigt“ und fehlt dann im Kampf. */
Object.assign(BOSSDEF,{
 ratten:{n:'Der Rattenkönig',rx:/\brattenkönig/i,needBoss:1,el:'phys'},
 haus:{n:'Oberhaupt des Verschwörerhauses',rx:/corvus morvaine|hedda ashgrove|balthas drakemoor|odilia vell/i,needBoss:1,el:'phys'},
 kern:{n:'Kern der Anlage',rx:/\bkern der anlage/i,needBoss:1,el:'arkan'}});
const BOSS_ERLEDIGT={ratten:['leibwache','netz'],kern:['rinnen','wurzeln','schild']};
const bossErledigt=(e,k)=>(e.erledigt||[]).includes(k);
/* Bilder der Bosse; die übrigen sind Platzhalter, bis das Bild des Autors da ist (Bildauftrag 31.12.2026). */
const BOSS_BILD=[[/rattenkönig/i,'img/gegner_der-rattenkoenig.webp'],[/corvus/i,'img/gegner_corvus-morvaine.webp'],[/hedda/i,'img/gegner_hedda-ashgrove.webp'],[/balthas/i,'img/npc/047/kassenwart_m1.webp'],[/odilia/i,'img/npc/048/hofspitzel_w1.webp'],[/kern der anlage/i,'img/npc/052/geraet_spule.webp'],[/ignaz kurbelkopf/i,'img/npc/052/geschuetzbauer_m1.webp']];
const bossBild=e=>e.bossBild||(bossNeu(e)?imgUrl('gegner_'+slug(e.name))||BOSS_BILD.find(([rx])=>rx.test(e.name))?.[1]||null:null);
/* Ein vollständig entkoppelter Kern ist kein Gegner mehr. */
function bossListe(l){return Array.isArray(l)?l.filter(x=>!(x?.tier==='boss'&&BOSSDEF.kern.rx.test(String(x.name||''))&&BOSS_ERLEDIGT.kern.every(k=>Array.isArray(x.erledigt)&&x.erledigt.includes(k)))):l}
function bossBeginn(c){for(const e of [...c.en]){const B=bossNeu(e);if(!B)continue;const b=bossZ(e);B.beginn?.(c,e,b)}}

/* ============ Der Rattenkönig: Leibwache, das Netz, die Schulden ============ */
BOSSNEU.ratten={teile:[.65,.3],mensch:1,dmg:[1,6],db:.35,namen:['','Die Leibwache','Das Netz','Die Schulden'],schalterSt:['GES','STR'],gefolge:'Die Leibwache sieht ihn fallen und lässt die Waffen sinken.',
 beginn:(c,e)=>{if(bossErledigt(e,'leibwache'))return;let k=0;for(let i=0;i<2;i++)if(bossRuft(c,e,'Leibwächter',.15))k++;if(k)clog('Zwei Leibwächter treten aus den Nischen und stellen sich vor ihn.')},
 wechsel:(c,e,b)=>{if(b.p===2){if(bossErledigt(e,'netz')){clog('Er greift nach den Seilen und zieht ins Leere. Die Netzkammer ist gesichert. Zum ersten Mal wirkt er unruhig.');return false}
   const p=bossRandplaetze(c,e,2);b.schalter=[['gitter','Seil zum Fallgitter'],['flut','Seil zum Rattenkäfig']].slice(0,p.length).map(([k,n],i)=>({k,n,tun:n+' kappen',x:p[i][0],y:p[i][1]}));clog('Er pfeift. Über euch spannen sich Seile bis zum Rand des Saals. Kapp sie, sonst zieht er daran!');return false}
  delete b.schalter;clog('„Glaubst du, das kostet nichts?“ Er blättert in einem schmalen Buch. Er würde jetzt auch reden, wenn du ihn lässt.');return false},
 zug:(c,e,b)=>{
  if(b.p===1&&bossLeute(c,e).length&&e.bc%2){clog(`${e.name} bleibt hinter seiner Leibwache und sieht zu.`);return}
  if(b.p===2){const s=(b.schalter||[]).filter(s=>!s.aus);if(s.length&&!(b.cd.netz>c.round)&&npcRuhig(c)){b.cd.netz=c.round+3;const q=pick(s),[hx,hy]=c.g.h;
    if(q.k==='gitter')bossDroht(c,e,'gitter',bossKreuz(hx,hy),'Fallgitter','Er reißt an einem Seil. Über den leuchtenden Feldern knirscht ein Gitter!');
    else{const quer=Math.random()<.5,z=[];for(let i=0;i<(quer?gW():gH());i++)z.push(quer?[i,hy]:[hx,i]);bossDroht(c,e,'flut',z,'Rattenflut','Irgendwo springt ein Käfig auf. Gleich strömen Ratten durch die leuchtende Reihe!')}
    if(dHero(e)>1)return}}
  if(b.p===3&&!(b.cd.schuld>c.round)&&npcRuhig(c)){b.cd.schuld=c.round+2;b.schuld=c.round+1;npcSag(c,e,'Schuldschein','blocked');clog('⚠ Er zieht einen Schuldschein mit deinem Namen. In der nächsten Runde zahlst du ein Drittel deines Schadens selbst!')}
  const zieht=(b.schalter||[]).some(s=>!s.aus);if(b.p===2&&zieht&&dHero(e)>1){clog(`${e.name} hält die Seile in der Hand und rührt sich nicht vom Fleck.`);return}
  bossSchlag(c,e,{name:'Stockdegen',el:'phys',mul:b.p===2&&zieht?.5:1})},
 loest:(c,e,b,d)=>{if(!(b.schalter||[]).some(s=>s.k===d.art&&!s.aus)){clog('Das gekappte Seil peitscht durch die Luft. Nichts geschieht.');return}
  if(d.art==='gitter'){if(bossBereich(c,e,d.z,{name:'Fallgitter',el:'phys',d:[2,8],eigene:1,leer:'Das Gitter kracht auf leeren Stein.'}))npcLangsam(e,1)}
  else if(bossBereich(c,e,d.z,{name:'Rattenflut',el:'phys',d:[2,6],eigene:1,leer:'Die Ratten jagen an dir vorbei.'}))npcZustand(e,'poisoned',2)},
 geschaltet:(c,e,b,s)=>clog(`Das ${s.n} reißt. Daran zieht er nicht mehr.`),
 rein:(c,e,b,n,el,SR)=>{if(b.p===1&&bossLeute(c,e).some(s=>gDistP(s.x,s.y,e)<=1)){clog('Ein Leibwächter wirft sich dazwischen.');n*=.6}
  if(b.schuld===c.round&&SR?.manual&&H().hp>1){const g=Math.min(H().hp-1,Math.ceil(n/3));H().hp-=g;clog(`Der Schuldschein wird fällig: Du verlierst ${g} LP.`)}return n},
 absicht:(c,e,b)=>b.droht?(b.droht.art==='gitter'?'gleich fällt ein Gitter':'gleich kommen Ratten'):b.schuld===c.round?'dein Schaden fällt auf dich zurück':'',
 chips:(c,e,b)=>[b.p===1&&bossLeute(c,e).some(s=>gDistP(s.x,s.y,e)<=1)?'Leibwache deckt ihn':''],
 knoepfe:c=>bossSchalterKnopf(c),
 rede:(c,e,b)=>b.p===3?{knopf:'Auf sein Angebot eingehen',sicher:'er will reden',st:['CHA'],sagt:'Du lässt die Waffe sinken. „Dann rede.“',gut:'Der Rattenkönig klappt das Buch zu und setzt sich auf die Kante seines Throns aus Brettern. „Endlich jemand, der rechnen kann.“',aus:'verhandelt'}:null,
 ausgaenge:{verhandelt:{log:'Der Rattenkönig verhandelt.',dm:'Der Held hat das Angebot des angeschlagenen Rattenkönigs angenommen. Der Kampf ist vorbei, der Rattenkönig lebt und verhandelt. Urteil, Einigung, Nachfolge oder Flucht sind noch offen und entscheiden sich im Urteilshof.'}}};

/* ============ Das Oberhaupt des Verschwörerhauses: Haltungen, gebrochene Regeln, Verzweiflung ============ */
const hausVon=e=>/corvus/i.test(e.name)?'morvaine':/hedda/i.test(e.name)?'ashgrove':/balthas/i.test(e.name)?'drakemoor':'vell';
const hausWeit=(e,b)=>b.p>1&&hausVon(e)==='ashgrove'?2:1;
const HAUS_HALT={angriff:'holt zum schweren Hieb aus',parade:'steht in der Parade',finte:'täuscht nur an'};
function hausHaltung(c,e,b){const l=Object.keys(HAUS_HALT).filter(k=>k!==b.halt);b.halt=pick(l);b.haltR=c.round+1;clog({angriff:'⚠ Die Klinge geht hoch über die Schulter. Der nächste Hieb wird schwer: Geh auf Abstand oder schütz dich.',parade:'⚠ Die Klinge steht quer vor der Brust. Wer jetzt mit der Waffe zuschlägt, bekommt die Antwort. Zauber und Schritte gehen.',finte:'⚠ Der Blick geht nach links, der Fuß nach rechts. Eine Finte. Jetzt steht die Deckung offen!'}[b.halt])}
const hausSold=e=>120*e.L;
BOSSNEU.haus={teile:[.6,.25],mensch:1,dmg:[1,10],db:.45,namen:['','Das Duell','Die gebrochene Regel','Die Verzweiflung'],gefolge:'Die Söldner sehen sich an und gehen. Von Toten kommt kein Sold.',
 beginn:(c,e,b)=>{hausHaltung(c,e,b);b.haltR=c.round},
 wechsel:(c,e,b)=>{const h=hausVon(e);delete b.halt;
  if(b.p===3){clog(`${e.name} blutet und weicht zurück. „Genug. Ich ergebe mich.“ Du kannst die Ergebung annehmen. Schlägst du weiter zu, wird mit letzter Kraft gekämpft.`);return true}
  clog({morvaine:'„Regeln sind für Leute ohne Fantasie.“ Zwei Klingen blitzen auf, und nur eine davon ist ernst gemeint.',ashgrove:'Ein Knappe wirft ihr die Lanze zu. „Verzeiht. Ich verliere nicht gern.“',drakemoor:'Er schnippt mit den Fingern. Zwei Söldner treten aus dem Tor. „Ich habe nie gesagt, dass ich allein komme.“',vell:'Sie zieht die Klinge durch ein feuchtes Tuch und lächelt. „Nur ein Kratzer, mein Lieber.“'}[h]);
  if(h==='drakemoor'){let k=0;for(let i=0;i<2;i++){const s=bossRuft(c,e,'Söldner',.13);if(s){s.bossSold=1;k++}}return!!k}return false},
 zug:(c,e,b)=>{const h=hausVon(e),wild=b.p===3?1.2:1;
  if(bossLeute(c,e).some(s=>s.bossSold)&&e.bc%2){clog(`${e.name} tritt zurück. Dafür bezahlt er ja andere.`);return}
  if(b.p===2&&h==='morvaine'&&!(b.cd.doppel>c.round)&&npcRuhig(c)){b.cd.doppel=c.round+3;const[hx,hy]=c.g.h,A=[],Z=[];for(let i=0;i<gW();i++)A.push([i,hy]);for(let i=0;i<gH();i++)Z.push([hx,i]);const echt=Math.random()<.5?A:Z;b.zwei={echt,falsch:echt===A?Z:A,r:c.round};bossDroht(c,e,'doppel',[...A,...Z],'Doppelte Klinge','Zwei Hiebe kündigen sich an, längs und quer. Nur einer ist echt!');return}
  if(b.p===2&&h==='ashgrove'&&!(b.cd.lanze>c.round)&&npcRuhig(c)){b.cd.lanze=c.round+3;bossDroht(c,e,'lanze',bossKreuz(...c.g.h),'Lanzenstoß','Sie senkt die Lanze auf deine Brust. Runter von den leuchtenden Feldern!');return}
  if(b.p===2&&h==='vell'&&!(b.cd.pulver>c.round)&&dHero(e)<=1&&npcRuhig(c)&&!H().hc?.blinded){b.cd.pulver=c.round+4;const p=npcProbe('KON',bossSG(e)-1);npcSag(c,e,'Blendpulver');if(p.ok)clog(`Sie bläst dir Pulver entgegen. Du drehst den Kopf weg (${p.t}).`);else{clog(`Weißes Pulver brennt in deinen Augen (${p.t}).`);npcZustand(e,'blinded',1)}return}
  const halt=b.p===1&&b.haltR===c.round?b.halt:null,vor=H().hp;
  bossSchlag(c,e,{name:halt==='angriff'?'Schwerer Hieb':h==='ashgrove'&&b.p>1?'Lanze':'Klinge',el:'phys',weit:hausWeit(e,b),mv:halt==='angriff'?1:2,mul:(halt==='angriff'?1.7:halt==='finte'?.5:halt==='parade'?.7:1)*wild});
  if(b.p===2&&h==='vell'&&H().hp>0&&H().hp<vor&&!(H().hc?.poisoned>0))npcZustand(e,'poisoned',2);
  if(b.p===1&&H().hp>0)hausHaltung(c,e,b)},
 loest:(c,e,b,d)=>{if(d.art==='doppel'){const q=b.zwei;delete b.zwei;if(q)bossBereich(c,e,q.echt,{name:'Der echte Hieb',el:'phys',d:[2,10],leer:'Der echte Hieb schneidet nur Luft.'});return}bossBereich(c,e,d.z,{name:'Lanzenstoß',el:'phys',d:[3,6],leer:'Die Lanze bohrt sich in den Kies.'})},
 rein:(c,e,b,n,el,SR)=>{const halt=b.p===1&&b.haltR===c.round?b.halt:null;
  if(halt==='finte')return n*1.4;
  if(halt==='parade'&&SR?.manual&&SR.kind!=='spell'){n*=.5;if(dHero(e)<=1&&H().hp>1){const g=Math.min(H().hp-1,dice(1,6)+Math.floor(e.L/3));H().hp-=g;clog(`Pariert! Die Antwort kostet dich ${g} LP.`)}return n}
  return b.p===3?n*1.25:n},
 absicht:(c,e,b)=>b.droht?(b.droht.art==='doppel'?'zwei Hiebe, einer ist echt':'stößt gleich mit der Lanze zu'):b.p===1&&b.haltR===c.round&&b.halt?HAUS_HALT[b.halt]:'',
 chips:(c,e,b)=>[b.p===3?'ohne Deckung: mehr Schaden':'',hausWeit(e,b)>1?'Reichweite 2':''],
 knoepfe:(c,e,b)=>(b.zwei&&b.droht?`<button class="bt-item" data-a="hausBlick"><span>Den echten Hieb erkennen</span><span class="bt-cost">Weisheit, kostet keine Runde</span></button>`:'')+(bossLeute(c,e).some(s=>s.bossSold)?`<button class="bt-item" data-a="hausSold" ${H().cu<hausSold(e)?'disabled':''}><span>Die Söldner auszahlen</span><span class="bt-cost">${fm(hausSold(e))}</span></button>`:''),
 rede:(c,e,b)=>b.p===3?{knopf:'Die Ergebung annehmen',sicher:'beendet den Kampf',st:['CHA'],sagt:'Du senkst die Klinge. „Angenommen.“',gut:`${e.name} legt die Waffe auf den Boden und tritt einen Schritt zurück.`,aus:'ergeben'}:null,
 ausgaenge:{ergeben:{log:'Das Oberhaupt hat sich ergeben.',dm:'Das Oberhaupt des Verschwörerhauses hat sich im Duell ergeben, und der Held hat es angenommen. Es lebt. Die Familie und die Erben werden nicht für die Tat bestraft; das Wappen bleibt.'}}};
/* Ein Blick, kein Zug: einmal je Ansage. */
function hausBlick(){const c=C(),e=bossIm(c,'haus'),b=e&&bossZ(e);if(!b?.zwei||!b.droht||b.zwei.blick)return false;b.zwei.blick=1;const p=npcProbe('WEI',bossSG(e)-1);if(p.ok){b.droht.z=b.zwei.echt;clog(`Du siehst auf die Füße, nicht auf die Klingen (${p.t}). Jetzt leuchtet nur noch der echte Hieb.`)}else clog(`Beide Klingen sehen gleich gefährlich aus (${p.t}).`);return true}
function hausZahlen(){const c=C(),e=bossIm(c,'haus'),l=e?bossLeute(c,e).filter(s=>s.bossSold):[];if(!l.length||H().cu<hausSold(e))return false;H().cu-=hausSold(e);for(const s of l){s.hp=0;s.fled=1}clog(`Du wirfst ihnen einen Beutel zu: ${fm(hausSold(e))}. Die Söldner zählen kurz nach und gehen.`);return true}

/* ============ Der Kern der Anlage: drei Systeme, kein Lebewesen ============
 * „Er ist keine Bestie. Er ist unser Fehler.“ Er bewegt sich nicht. Jedes abgeschaltete System lädt die übrigen stärker auf. */
const KERN_EL=['feuer','frost','blitz','erde'],KERN_SYS=[['rinnen','Regler der Rinnen','Rinnen abregeln'],['wurzeln','Umleitung der Wurzeln','Wurzeln umleiten'],['schild','Zufuhr des Schilds','Schildzufuhr trennen']];
const kernAn=(b,k)=>!!b.schalter?.some(s=>s.k===k&&!s.aus),kernAus=b=>(b.schalter||[]).filter(s=>s.aus).length,kernLast=b=>1+.12*kernAus(b);
BOSSNEU.kern={teile:[.65,.3],dmg:[1,10],db:.95,schalterHilfe:2,stockt:'Der Kern stottert. Für einen Augenblick geschieht nichts.',namen:['','Die Anlage läuft','Überlast','Kurz vor dem Bruch'],schalterSt:['INT','GES'],
 start:(c,e,b)=>{const p=bossRandplaetze(c,e,3);b.schalter=KERN_SYS.slice(0,p.length).map(([k,n,tun],i)=>({k,n,tun,x:p[i][0],y:p[i][1],...(bossErledigt(e,k)?{aus:1}:{})}));b.el=0;e.el=KERN_EL[0];e.construct=true;e.role=null},
 wechsel:(c,e,b)=>{clog(b.p===2?'Der Kern dreht schneller. Das Licht in den Rinnen flackert zwischen den Farben.':'Risse laufen durch das Gehäuse. Lange hält er nicht mehr.');return false},
 zug:(c,e,b)=>{
  if(kernAn(b,'wurzeln')){if(e.hp<e.max){const n=Math.min(e.max-e.hp,Math.round((1+e.L/6)*kernLast(b)));e.hp+=n;gCombat2EnemyHighlight(c,e,'heal','power','natur','Wurzeln',e.name);clog(`Die Wurzeln speisen den Kern: +${n} LP.`)}
   const h=c.g.h.join(',');if(b.stand===h&&npcRuhig(c)&&!(c.scRooted>0)){clog('Du stehst schon zu lange hier. Wurzeln schließen sich um deine Beine.');npcLangsam(e,1);b.stand=null}else b.stand=h}
  if(kernAn(b,'rinnen')&&!(b.cd.rinnen>c.round)&&npcRuhig(c)){b.cd.rinnen=c.round+(b.p===3?2:3);b.el=(b.el+1)%KERN_EL.length;e.el=KERN_EL[b.el];const[hx,hy]=c.g.h,z=[],quer=Math.random()<.5,m=quer?gH():gW(),o=(quer?hy:hx)+(Math.random()<.5?2:-2),w=o<0||o>=m?((quer?hy:hx)+3)%m:o;for(const i of [quer?hy:hx,w])for(let k=0;k<(quer?gW():gH());k++)z.push(quer?[k,i]:[i,k]);bossDroht(c,e,'rinnen',z,'Elementarrinnen',`Zwei Rinnen glühen auf: ${EL[e.el][0]}. Gleich entladen sie sich!`);return}
  if(dHero(e)<=2)npcSchlag(c,e,{name:'Energiestoß',fern:dHero(e)>1,el:'arkan',mul:1-.2*kernAus(b)});else clog('Der Kern summt. So weit reicht er nicht.')},
 loest:(c,e,b,d)=>{if(!kernAn(b,'rinnen')){clog('Die Rinnen verglimmen. Nichts entlädt sich.');return}bossBereich(c,e,d.z,{name:'Entladung',el:e.el,d:[2,8],plus:Math.round((kernLast(b)-1)*10),leer:'Die Rinnen entladen sich neben dir.'})},
 geschaltet:(c,e,b,s)=>{if(s.k==='rinnen'&&b.droht)delete b.droht;if(kernAus(b)>=3){b.aus='stabilisiert';e.yielded=1;e.hp=0;clog('Das letzte System verstummt. Der Kern wird langsamer, dunkler, still. Er steht noch, aber er tut niemandem mehr weh.');return}
  clog({rinnen:'Die Rinnen erkalten.',wurzeln:'Die Wurzeln sinken zurück ins Wasser.',schild:'Die blauen Segmente erlöschen.'}[s.k]+' Die übrigen Systeme heulen lauter auf.')},
 rein:(c,e,b,n)=>kernAn(b,'schild')?n*Math.max(.3,.6-.08*kernAus(b)):n,
 probe:(c,e,b)=>{if(e.hp<=0&&!e.fled&&!e.yielded&&!b.aus)b.aus='zerstoert'},
 absicht:(c,e,b)=>b.droht?`Rinnen entladen ${EL[e.el][0]}`:'',
 chips:(c,e,b)=>[kernAn(b,'schild')?'Schild an':'',kernAn(b,'wurzeln')?'Wurzeln heilen':'',kernAn(b,'rinnen')?'Rinnen: '+EL[e.el][0]:''],
 knoepfe:c=>bossSchalterKnopf(c),
 ausgaenge:{stabilisiert:{log:'Der Kern der Anlage ist stabilisiert.',dm:'Alle drei Systeme sind abgeschaltet. Der Kern der Anlage ist stabilisiert und steht noch; niemand hat ihn zerstört.'},zerstoert:{log:'Der Kern der Anlage ist zerstört.',dm:'Der Kern der Anlage ist im Kampf zerstört worden. Die Anlage ist verloren, die Gefahr ist gebannt.'}}};

/* Hinweis an den Spielleiter, nur in der passenden Szene. */
function bossFinaleDM(){const q=S?.srt?.on?S.srt.cur:'';
 if(q==='HG24-S04')return`\nFINALE DIESER SZENE: Nur falls es wirklich zum Kampf kommt, heißt der Gegner genau „Der Rattenkönig“ mit "tier":"boss". Er ist ein Mensch. Seine Leibwache und seine Fallen bringt das Spiel selbst mit, nenne sie nicht als Gegner. Setze bei ihm "erledigt":[] und trage nur ein, was tatsächlich geschehen ist: "leibwache", wenn sie umgangen, überzeugt oder besiegt ist; "netz", wenn die Netzkammer gesichert ist.`;
 if(q==='HN24-S05')return`\nFINALE DIESER SZENE: Nur falls es wirklich zum Kampf kommt, heißt der Gegner genau „Kern der Anlage“ mit "tier":"boss" und "konstrukt":true. Er ist kein Lebewesen. Setze bei ihm "erledigt":[] und trage nur Systeme ein, die in früheren Szenen tatsächlich abgeschaltet wurden: "rinnen", "wurzeln", "schild". Sind alle drei abgeschaltet, gibt es keinen Kampf.`;
 if(q==='HK24-S03'){const c=court(),h=courtTraitorNameDM(c,STY().arc);if(!h)return'';const n=HOUSES[c.traitor][2].split(';')[0];return`\nFINALE DIESER SZENE: Nur falls es wirklich zum Duell kommt, heißt der Gegner genau „${n}“ mit "tier":"boss", allein und ohne weitere Gegner. Verhandlung und Ergebung bleiben ohne Kampf möglich. Die Erben kämpfen nicht.`}
 if(q==='HN16-S02')return`\nWÄCHTER DIESER SZENE: Nur falls es wirklich zum Kampf kommt, heißt der Gegner genau „Wächter von Niewinter“ mit "tier":"boss" und "konstrukt":true, allein. Er ist eine Maschine ohne Gefühle. Setze "erledigt":["losung"] nur, wenn der Held die alte Losung in der Ausgrabung tatsächlich gefunden hat, sonst "erledigt":[]. Reparatur und Erklärung bleiben ohne Kampf möglich.`;
 if(q==='HK22-S03')return`\nGENERAL DIESER SZENE: Nur falls es wirklich zum Kampf kommt, heißt der Gegner genau „General der Verschwörer“ mit "tier":"boss". Seine Leibgarde bringt das Spiel selbst mit, nenne sie nicht als Gegner. Setze "erledigt":["garde"] nur, wenn die Leibgarde schon fort, überzeugt oder besiegt ist, sonst "erledigt":[]. Kapitulation und Festnahme bleiben ohne Kampf möglich.`;
 return''}
/* Laufende Ereignisse mit Boss: genauer Name und was der Held vorher herausgefunden hat. */
const BOSS_EREIGNIS={
 vampire:'Die Baronin heißt im Kampf genau „Baronin Ysmeralda Nachtweih“ ("tier":"boss"). Setze "erledigt":["sarg"] nur, wenn der Held ihren Sarg vorher gefunden und zerstört hat.',
 sekte:'Der Anführer heißt im Kampf genau „Der Vollendete“ ("tier":"boss","konstrukt":true).',
 ratte:'Der Dämon heißt im Kampf genau „Der Rattenfänger“ ("tier":"boss"). Er hat Tamberlins Körper genommen; der Gaukler steckt noch darin. Kinder sind im Kampf nie dabei.',
 kopflos:'Der Reiter heißt im Kampf genau „Kopfloser Reiter“ ("tier":"boss"). Setze bei ihm "erledigt": "name", wenn der Held weiß, dass er Ser Edric Valt war; dazu "wahrheit", wenn der Held die Taten der Priester belegt hat.',
 nachtfuerst:'Falls es zum Kampf kommt, heißt der Gegner genau „Der Nachtfürst“ oder „Die Nachtfürstin“ ("tier":"boss"). Er bringt keine weiteren Gegner mit.'};
function bossEreignisDM(){const l=Object.keys(BOSS_EREIGNIS).filter(k=>EVS()?.[k]?.st==='aktiv').map(k=>BOSS_EREIGNIS[k]);return l.length?`\nBOSS IM LAUFENDEN EREIGNIS: ${l.join(' ')} Sonst "erledigt":[].`:''}
