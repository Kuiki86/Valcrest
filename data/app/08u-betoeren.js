/* ============ Betören (Entscheidung 195) ============
 * Eine Fertigkeit auf Charisma mit drei Wirkungen: schneller Vertrauen gewinnen, ein Opfer vor dem Griff in die Tasche ablenken,
 * und beim Adel statt Überzeugen gelten. Gossenkind und Knappe auf dem Weg des Ritters sind darin von Anfang an geübt. */
const BET='Betören';
/** Geübt durch die Herkunft. Wie bei den Waffentechniken des Weges gilt der Knappe als Ritter, bis er Jagd oder Paladin wählt. */
const betHerkunft=()=>H().origin==='gosse'||H().origin==='knappe'&&wmWeg()==='ritter';
const geuebt=sk=>H().skills.includes(sk)||sk===BET&&betHerkunft();

/* ---- Kleidung: dieselbe Tabelle wie bei der Etikette ---- */
/** Welcher Anlass gilt, wo der Held gerade ist. Nennt der Spielleiter bei einer Probe einen eigenen (etwa einen Ball), geht der vor. */
const BET_ANLASS={kronhuegel:'court',hafen:'harbour',arkanum:'academy',tempel:'temple',gildenring:'guild',messing:'guild',steinbezirk:'folk',gosse:'folk',hain:'folk'};
/** Der Anlass, den der Spielleiter an einer Probe nennt. Er ging bisher beim Einlesen verloren, darum zählte Festkleidung nie. */
const garAnlass=c=>GARCTX.includes(c?.anlass)?{anlass:c.anlass,pref:clamp(Math.round(num(c.pref)),-1,1)}:{};
const garCtxAus=c=>c?.anlass?{a:c.anlass,p:c.pref|0,l:S.loc,d:S.day}:null;
const garMit=(c,f)=>{const alt=U.garCtx;U.garCtx=garCtxAus(c);try{return f()}finally{U.garCtx=alt}};
const garJetzt=()=>U.garCtx&&U.garCtx.l===S.loc&&U.garCtx.d===S.day?U.garCtx:null;
const betAnlass=()=>garJetzt()?.a||BET_ANLASS[S.loc];
/** Sichtbare Festkleidung zählt je nach Anlass von −2 bis +3. Eine Robe im Schleier-Schnitt bringt im 18+-Modus einen Punkt, zusammen höchstens 3. */
function betKleid(){const a=betAnlass();return Math.min(GARLIM[1],(a?garMod({a,p:garJetzt()?.p|0}):0)+(typeof schnittAn==='function'&&schnittAn(wornArmor())?1:0))}
const betWert=()=>chkKern(BET,'CHA',false).bonus;

/* ---- Im Gespräch: einmal am Tag je Person ---- */
const BET_FAMILIE=/\b(mutter|vater|bruder|schwester|tante|onkel|großmutter|großvater|cousin|cousine)\b/i,BET_STRENG=/richter|priester|inquisitor|hohepriester|bischof|abt\b|äbtissin|henker/i;
/** Nur Erwachsene, nie Familie. Wer als minderjährig gilt, entscheiden die vorhandenen Regeln. */
function betZiel(n){const v=S.npcs?.[n];if(!v||v.minor||fskMinor(n)||RX_MINOR.test([n,v.role,v.note].filter(Boolean).join(' '))||BET_FAMILIE.test(v.role||''))return false;return true}
/** Fest je Figur und Spiel: etwa jede vierte hat kein Interesse an mehr als Freundschaft. Wer schon in einer Romanze ist, hat es natürlich. */
const betInteresse=n=>!!S.npcs[n]?.rom||hashS(n+'|'+(S.persist?.run_id||''))%4!==0;
const betSG=n=>{const v=S.npcs[n],r=v.rel||0;return(r<0?17:r<15?14:r<40?13:12)+(BET_STRENG.test(v.role||'')?3:0)};
const betKnopf=()=>{const n=S.talk?.n;return n&&betZiel(n)?`<button class="sm" data-a="betoeren" ${S.npcs[n].bday===S.day||U.busy?'disabled':''}>${BET}</button>`:''};
function betoeren(){const n=S.talk?.n,v=n&&S.npcs[n];if(!v||!betZiel(n)||v.bday===S.day||U.busy||S.combat)return;v.bday=S.day;const r=check(BET,'CHA',betSG(n)),will=betInteresse(n),d=r.ok?will?r.n===20?8:5:2:-2;
 v.rel=clamp((v.rel||0)+d,-100,100);const reac=!r.ok?'der Versuch wirkt aufdringlich oder ungeschickt und kommt nicht an':!will?'fühlt sich geschmeichelt, macht aber freundlich klar, dass daraus nicht mehr als Freundschaft wird':S.mature?'ist angetan und lässt es den Helden spüren':'ist angetan; es bleibt bei zarten, jugendfreien Gefühlen';
 S.log.push({who:'roll',text:r.txt,ok:r.ok});if(r.ok){memAdd(n,will?'Der Held hat mir den Hof gemacht':'Der Held war sehr charmant');if(will)jealCheck(n)}save();
 dm({kind:'betoeren',say:`Ich lasse bei ${n} meinen Charme spielen.`,rollTxt:r.txt,rollOk:r.ok,reac:`${reac} (Beziehung ${sg(d)})`})}

/* ---- Taschendiebstahl: das Opfer vorher ablenken ---- */
const BET_TASCHE=[0,11,13,15];
/** 1: abgelenkt, das Opfer bleibt länger arglos. −1: misstrauisch von Anfang an. 0: ohne Ablenkung. */
function betAblenken(n){if(!U.betTasche)return 0;U.betTasche=0;const r=check(BET,'CHA',BET_TASCHE[n]);S.log.push({who:'roll',text:'Ablenken: '+r.txt,ok:r.ok});return r.ok?1:-1}
const betTascheKnopf=()=>`<button class="opt${U.betTasche?' on':''}" data-a="betTasche" aria-pressed="${!!U.betTasche}" ${U.betTasche?'style="border-color:var(--gold)"':''}><span><b>${U.betTasche?'✓ ':''}Vorher ablenken (${BET} ${sg(betWert())})</b><br><span class="small mute">Erfolg: ein Viertel länger arglos. Sonst ein Viertel kürzer.</span></span></button>`;

/* ---- Beim Adel zählt Charme so viel wie ein Argument ---- */
/** In Kronhügel und bei höfischen Anlässen anderswo, etwa einem Ball, darf Betören für Überzeugen einspringen, wenn es besser ist; nicht bei Strengen, nicht bei Kindern, nicht im Kampf. */
function betAdel(){if(S.combat||betAnlass()!=='court')return false;const n=S.talk?.n;return!n||betZiel(n)&&!BET_STRENG.test(S.npcs[n].role||'')}
function betBonus(skill,stat,consume,context){if(skill!=='Überzeugen'||stat&&stat!=='CHA'||!betAdel())return null;const a=chkKern(skill,stat,false,context),b=chkKern(BET,'CHA',false,context);return b.bonus>a.bonus?{...chkKern(BET,'CHA',consume,context),betoeren:1}:null}
