/* ============ Festnahme, Bestechung und heiße Pistolen (Entscheidung 194) ============ */
/* ---- Strafe und Festnahme ---- */
/** Strafe in Silber je Schwere: Zehn Punkte Fahndung sind ein Vergehen der Stufe 1. Ab 5 Silber; oben so teuer wie bisher. */
const STRAFE=[5,15,30,50,75,100,125,150,175,200],KERKER_KU=20;
const strafe=w=>50*STRAFE[clamp(Math.ceil((w||0)/10),1,10)-1];
const kerkerGeld=tage=>{const h=H(),n=Math.min(h.cu,KERKER_KU*tage);h.cu-=n;return n};
const istWache=e=>npcF(e)?.n==='Stadtwache'||/stadtwache|torwache|stadtstreife|wachhauptmann|wachschütze/i.test(e.name||'');
const nurWachen=c=>{const l=(c?.en||[]).filter(e=>e.hp>0&&!e.fled&&!e.yielded&&!e.summon);return l.length>0&&l.every(istWache)&&!c.duel};
/** Die Wache nimmt den Helden mit, statt ihn zu töten oder auszurauben. Danach bleiben Strafe oder Kerker. */
function festnahme(besiegt){const c=C(),h=H();if(!c)return;gCombat2Remember(c);krEnd(c);shEnd(c);S.combat=null;h.hp=Math.max(h.hp,Math.ceil(maxHp()/4));npcHeldRein();S.wanted=Math.max(S.wanted||0,10);S.flags.festnahme=1;
 S.log.push({who:'sys',text:besiegt?'Du gehst zu Boden. Als du zu dir kommst, trägst du Fesseln: Die Stadtwache hat dich festgenommen.':'Du legst die Waffe nieder. Die Stadtwache nimmt dich fest.'});save();render();modal(arrestModal())}
/** Ein Tag im Kerker: zwanzig Kupfer, ein verlorener Tag, dann ist die Sache erledigt. */
function kerker(){const h=H(),n=kerkerGeld(1);S.day++;S.min=420;S.time=0;S.awake=0;S.wanted=0;h.hp=maxHp();npcChangeDistrict('steinbezirk');
 dm({kind:'free',say:'Ich gehe in den Kerker.',text:`Der Held sitzt einen Tag im Kerker und zahlt ${fm(n)} für Kost und Stroh. Die Zeit ist vergangen (jetzt ${dateTxt()}), die Fahndung ist erledigt, seine Ausrüstung bekommt er zurück. Erzähle knapp den Tag in der Zelle (Mitgefangene, Gerüchte) und die Entlassung.`})}

/* ---- Bestechung im Kampf ---- */
const kaeuflich=e=>['Bandit','Söldner','Pirat'].includes(npcF(e)?.n)||!npcF(e)&&/bandit|wegelagerer|räuber|söldner|pirat/i.test(e.name||'');
const bestechlich=c=>{const l=alive();return!!c&&!c.duel&&!c.schleich&&l.length>0&&l.every(e=>e.tier!=='boss'&&!e.undead&&!e.construct&&(kaeuflich(e)||istWache(e)))};
/** Preis für alle, die noch stehen: steigt mit der Stufe, Wachen kosten das Doppelte, Elite das Dreifache. */
const bestechPreis=()=>alive().reduce((a,e)=>a+(40+30*e.L)*(istWache(e)?2:1)*(e.tier==='elite'?3:1),0);
const BESTECH_WACHE=35; // so viele von hundert Streifen nehmen Geld an
function bestechen(){const c=C(),h=H();if(!bestechlich(c)||c.bestochen)return false;const al=alive(),preis=bestechPreis();if(h.cu<preis){toast('Dafür reicht dein Geld nicht.');return false}c.bestochen=1;
 if(al.some(istWache)&&!npcProz(BESTECH_WACHE)){S.wanted=clamp((S.wanted||0)+10,0,100);clog('„Du willst die Wache kaufen?“ Sie nehmen dein Geld nicht. Fahndung +10.');return true}
 const r=check('Überzeugen','CHA',10+Math.floor(Math.max(...al.map(e=>e.L))/2)),n=r.ok?Math.round(preis*.7):preis;h.cu-=n;const names=al.map(e=>e.name).join(', '),xp=Math.round(al.reduce((a,e)=>a+(15+e.L*5)*(e.tier==='elite'?4:1),0)*.25);
 gCombat2Remember(c);krEnd(c);shEnd(c);S.combat=null;const chips=[];S.log.push({who:'sys',text:`Bestochen: ${names} nehmen ${fm(n)} und ziehen ab. Überzeugen: ${r.txt}${r.ok?', du handelst den Preis herunter':''}.`,chips});gainXP(xp,chips);save();dm({kind:'parley',combatFinale:gCombat2Finale(c),text:`${names} (der Held hat sie mit ${fm(n)} bestochen, sie nehmen das Geld und ziehen ab)`});return'fled'}

/* ---- Hextech-Pistolen werden heiß ---- */
const HITZE_WAFFEN=['pistole','revolver'],HITZE={schuss:20,ruhe:40,warm:50,heiss:75,zu:100};
const hitzeVon=(it,c=C())=>c?.hitze?.[it.uid]||null;
const hitzeZu=it=>!!hitzeVon(it)?.zu;
const hitzeMinus=it=>{const h=hitzeVon(it)?.h||0;return h>=HITZE.heiss?2:h>=HITZE.warm?1:0};
/** Nach jedem eigenen Schuss. Der fünfte in Folge sperrt die Waffe, bis sie unter die Warngrenze abgekühlt ist. */
function hitzeSchuss(it){const c=C();if(!c||!HITZE_WAFFEN.includes(it.def))return;const q=(c.hitze??={})[it.uid]??={h:0,r:0};q.h=Math.min(HITZE.zu,q.h+HITZE.schuss);q.r=c.round;if(q.h>=HITZE.zu){q.zu=1;clog(`${itemName(it)} ist überhitzt: Sie muss zwei Runden abkühlen.`)}else if(q.h===HITZE.warm+10)clog(`${itemName(it)} wird heiß.`)}
/** Zu Beginn der eigenen Runde: Wer nicht geschossen hat, dessen Waffe kühlt ab. */
function hitzeRuhe(c){for(const q of Object.values(c.hitze||{}))if(q.r<c.round-1){q.h=Math.max(0,q.h-HITZE.ruhe);if(q.h<HITZE.warm)delete q.zu}}
const hitzeText=it=>hitzeZu(it)?' – überhitzt':hitzeMinus(it)?` – heiß (−${hitzeMinus(it)} Treffer)`:'';
