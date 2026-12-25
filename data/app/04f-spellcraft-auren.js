'use strict';
/* Spellcraft module: auras, material repair in the adventure, curse sight and
   tracking (decision 91, author 22.12.: four times „wie Vorschlag“). Loaded after
   04e. Engine fusion_effects: aura radius 1 + rank, strength rank, 2 + rank
   rounds, no concentration, for the hero and allies; signal_fusion_engine: trace
   minutes and bearing error of the perception rules.
   Author: one aura at a time; Autorität -rank on attacks of enemies in the radius,
   Vergeltung rank damage to melee attackers that hit, Läuterung 10 % per rank
   against conditions, Erneuerung rank HP a round, Entschlossenheit 15 % per rank
   against fear and madness; tracking is told by the DM.
   Self-decided: a new aura replaces the old one; Vergeltung is light damage; the
   Peilsender marks by touch, at most rank marks for rank days. */
const SPELLCRAFT_AURAS=Object.freeze({
 'pair:012:018:ALT-029':{effect:'presence',name:'Aura der Autorität',label:'Autorität: Gegner in der Nähe greifen schlechter an',quotes:[6,6,6,5]},
 'pair:arkanschild:segensklinge':{effect:'retaliation',name:'Aura der Vergeltung',label:'Vergeltung: Nahkämpfer, die treffen, leiden Schaden',quotes:[3,3,3,3]},
 'pair:004:019':{effect:'status',name:'Aura der Läuterung',label:'Läuterung: schützt vor Zuständen',quotes:[10,10,10,10]},
 'pair:019:natur_heilung':{effect:'healing',name:'Segen der Erneuerung',label:'Erneuerung: heilt jede Runde',quotes:[6,6,6,6]},
 'pair:019:verwirrung':{effect:'fear',name:'Segen der Entschlossenheit',label:'Entschlossenheit: schützt vor Furcht und Wahnsinn',quotes:[6,6,6,6]}});
/* Auras of the three dark ways (decision 143): same rules, one at a time, strength by the step of the way; a pact adds one. */
const WEG_AUREN=Object.freeze({
 shadow:{effect:'grab',name:'Aura des Grabes',school:'Nekromantie',el:'schatten',text:r=>`Gegner in der Nähe: jede Runde ${15*r} % Verflucht`},
 blood:{effect:'blut',name:'Aura des Blutdursts',school:'Blutmagie',el:'blut',text:r=>`Gegner in der Nähe verlieren jede Runde ${r} LP, du erhältst die Hälfte, höchstens ${2*r}`},
 void:{effect:'leere',name:'Aura der Leere',school:'Eldritch',el:'leere',text:r=>`Gegner in der Nähe: jede Runde ${10*r} % Wahnsinn`},
 // The three oaths of the way of light (decision 153).
 schutz:{effect:'schild',fx:'retaliation',name:'Aura des Schildes',school:'Lichtmagie',el:'licht',text:r=>`Gegner treffen dich und Verbündete in der Nähe schlechter (−${r})`},
 gerechtigkeit:{effect:'wahrheit',fx:'presence',name:'Aura der Wahrheit',school:'Lichtmagie',el:'licht',text:r=>`Gegner in der Nähe: jede Runde ${15*r} % Markiert`},
 gnade:{effect:'gnade',fx:'healing',name:'Aura der Gnade',school:'Lichtmagie',el:'licht',text:r=>`Du und Verbündete in der Nähe erhalten jede Runde ${r} LP`}});
const WEG_AURA_MANA=4,spellcraftAuraName=a=>(SPELLCRAFT_AURAS[a.effectId]||WEG_AUREN[String(a.effectId).slice(4)])?.name??'Aura';
function wegAuraCast(route,rank){const c=C(),q=WEG_AUREN[route];if(!c?.g||c.spellcraftForm||spellcraftInNullzone('hero')){clog(q.name+': Hier gelingt der Zauber nicht.');return false}
 const blut=wegBlutpreis(q.el);if(!payCost(blut?{mana:0,hpCost:2*WEG_AURA_MANA}:{mana:WEG_AURA_MANA,hpCost:0},null)){clog(`Nicht genug ${blut?'Lebenskraft':'Mana'}.`);return false}if(c.scAura)clog(`${spellcraftAuraName(c.scAura)} weicht der neuen Aura.`);
 c.scAura={discoveryId:null,effectId:'weg:'+route,effect:q.effect,rank,remaining:2+rank};fxOpen('a:'+(q.fx||q.effect),{self:1,r:rank+1,ids:[]});clog(`${q.name}: Die Aura umgibt dich (Radius ${rank+1}, ${2+rank} Runden).`);wegAuraWirkt(c);return true}
function wegAuraWirkt(c){const a=c.scAura,q=Object.values(WEG_AUREN).find(x=>x.effect===a?.effect);if(!q||!spellcraftAuraOn(q.effect))return;const r=a.rank,l=alive().filter(e=>eCells(e).some(([x,y])=>spellcraftAuraOn(q.effect,x,y)));
 if(q.effect==='grab')for(const e of l)if(Math.random()*100<15*r){spellcraftEnemyWrite(e,'cursed','max',2);clog(`${q.name}: ${e.name} ist verflucht.`)}
 if(q.effect==='wahrheit')for(const e of l)if(Math.random()*100<15*r){spellcraftEnemyWrite(e,'marked','max',2);clog(`${q.name}: Du siehst, wo ${e.name} verwundbar ist.`)}
 if(q.effect==='gnade'){const k=heiligHeilung(r),v=H().hp;if(v<maxHp())healHero(k);if(H().hp>v)clog(`${q.name}: +${H().hp-v} LP.`);for(const u of allyAll(c))if(u.kind!=='barrier'&&u.hp!=null&&u.hp<u.max&&spellcraftAuraOn('gnade',u.x,u.y))u.hp=Math.min(u.max,u.hp+k)}
 if(q.effect==='leere')for(const e of l)if(Math.random()*100<10*r&&enemyApplyControlAware(e,'madness',1))clog(`${q.name}: ${e.name} sieht etwas, das nicht da ist.`);
 if(q.effect==='blut'&&l.length){const old=U.e2in;let n=0;U.e2in=1;try{for(const e of l){const b=e.hp;hitEnemy(e,r,'blut',{src:q.name});n+=Math.max(0,b-Math.max(0,e.hp))}}finally{U.e2in=old}const v=H().hp;if(n)healHero(Math.min(2*r,Math.ceil(n/2)));if(H().hp>v)clog(`${q.name}: +${H().hp-v} LP.`)}}
const spellcraftAuraOn=(effect,x,y)=>{const c=S?.combat,a=c?.scAura;return !!a&&a.effect===effect&&!!c.g&&H().hp>0&&!spellcraftInNullzone('hero')&&(x===undefined||cheb(...c.g.h,x,y)<=a.rank+1&&!spellcraftInNullzone({x,y}))?a.rank:0};
const spellcraftAuraMalus=e=>eCells(e).reduce((n,[x,y])=>Math.max(n,spellcraftAuraOn('presence',x,y)),0);
// Percent against a condition, for the hero (no unit) or an ally in the radius.
function spellcraftAuraResist(k,a=null){const at=a?[a.x,a.y]:[];return 10*spellcraftAuraOn('status',...at)+(['feared','madness'].includes(k)?15*spellcraftAuraOn('fear',...at):0)}
function spellcraftAuraRetaliate(e,a=null){const n=e.ranged||e.hp<=0?0:spellcraftAuraOn('retaliation',...(a?[a.x,a.y]:[]));if(n)hitEnemy(e,n,'licht',{src:'Aura der Vergeltung'})}
function spellcraftAuraCast(discoveryId,e,cost){const c=C(),q=SPELLCRAFT_AURAS[e.effectId];if(!c?.g||c.spellcraftForm||spellcraftInNullzone('hero')){clog(e.name+': Hier gelingt der Zauber nicht.');return false}
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}if(c.scAura)clog(`${spellcraftAuraName(c.scAura)} weicht der neuen Aura.`);
 c.scAura={discoveryId,effectId:e.effectId,effect:q.effect,rank:e.rank,remaining:2+e.rank};clog(`${e.name}: Die Aura umgibt dich (Radius ${e.rank+1}, ${2+e.rank} Runden).`);return true}
function spellcraftAuraTick(c){const a=c?.scAura;if(!a)return;if(a.remaining>1&&spellcraftAuraOn(a.effect))fxOpen('a:puls',{self:1,aura:Object.values(WEG_AUREN).find(q=>q.effect===a.effect)?.fx||a.effect,r:a.rank+1,ids:[]});wegAuraWirkt(c);const n=heiligHeilung(spellcraftAuraOn('healing'));
 if(n){if(H().hp<maxHp()){healHero(n);clog(`Segen der Erneuerung: Du erhältst ${n} LP.`)}for(const u of allyAll(c))if(u.kind!=='barrier'&&u.hp!=null&&u.hp<u.max&&spellcraftAuraOn('healing',u.x,u.y))u.hp=Math.min(u.max,u.hp+n)}
 if(--a.remaining<=0){delete c.scAura;clog(`${spellcraftAuraName(a)} verblasst.`)}}
combatOn('roundStart',spellcraftAuraTick);
combatOn('roundStart',c=>{if(c.wegGestalt&&--c.wegGestalt.r<=0){clog((wegGestaltDaten(c.wegGestalt.route)?.name??'Die Gestalt')+' verblasst.');delete c.wegGestalt;U.mc=null}});
/* Tracking: told by the DM with the engine's limits. */
const SPELLCRAFT_LOCATE=Object.freeze({
 'pair:ERK-02:jaegermal':{type:'trail',label:'Spurensuche: magische Spuren der Szene',quotes:[4,4,4,4],text:'Er nimmt magische Spuren in der Szene wahr: ungefähres Alter und Richtung, nicht wessen Spur es ist, wenn er sie nicht kennt.'},
 'pair:ERK-02:ERK-03':{type:'compass',label:'Kompass: Richtung zu einer bekannten Signatur',quotes:[7,7,7,6],text:'Er spürt die Richtung zu einer magischen Signatur, die er bereits kennt; keine Entfernung, kein Ort.'},
 'pair:ERK-03:jaegermal':{type:'path',label:'Sphärenfährte: Weg eines bekannten Ziels',quotes:[5,5,5,5],text:'Er erkennt den Weg, den ein ihm bekanntes und markiertes Ziel hier genommen hat, samt ungefährem Alter.'},
 'pair:008:ERK-03':{type:'eye',label:'Auge des Suchenden: das Späherauge folgt einer Spur',quotes:[7,7,7,6],text:'Ein ätherisches Auge folgt der Spur eines bekannten Ziels und zeigt, was dort zu sehen ist; es durchdringt keine Wände und keine Schleier.'},
 'pair:011:ERK-03':{type:'cross',label:'Ortung über die Sphären hinweg',quotes:[10,10,10,10],text:'Er spürt, ob ein bekanntes Ziel in dieser oder einer anderen Sphäre weilt, und die grobe Richtung; welche Sphäre es ist, erst ab Rang III.'},
 'pair:ERK-01:ERK-03':{type:'artifact',label:'Artefaktresonanz: sucht Gegenstände, die zu deinem passen',quotes:[6,6,6,6]},
 'pair:009:ERK-03':{type:'tag',label:'Peilsender: markiert ein Ziel und findet es wieder',quotes:[7,7,7,6]}});
const spellcraftLocateRules=r=>Object.values(spellcraftCombatEngines().signal.profiles)[0].rules[r-1];
function spellcraftTags(){const now=gCombat2WorldMinute()??0,x=S?.spellcraft?.tags&&typeof S.spellcraft.tags==='object'?S.spellcraft.tags:{};for(const [k,v] of Object.entries(x))if(v.until<=now)delete x[k];return x}
function spellcraftLocateStory(e,cost,how,choice){const h=H(),q=SPELLCRAFT_LOCATE[e.effectId],v=spellcraftLocateRules(e.rank),R=['I','II','III','IV'][e.rank-1];let say=how||`Ich wirke ${e.name}.`,text=q.text;
 if(h.mana<cost){toast(`Nicht genug Mana für ${e.name}: braucht ${cost}, du hast ${h.mana}.`);return null}
 if(q.type==='artifact'){const it=S.inv.items.find(i=>'item:'+i.uid===choice);if(!it)return null;text=`Er nutzt „${itemName(it)}“ als Muster und spürt die Richtung zu Gegenständen, die nachweislich aus derselben Hand, demselben Satz oder derselben Quelle stammen. Gibt es in der Geschichte keinen solchen Gegenstand, bleibt die Resonanz stumm; erfinde keinen.`}
 if(q.type==='tag'){let x={};try{x=JSON.parse(choice)}catch{return null}const tags=spellcraftTags();
  if(x?.seek){const t=tags[x.seek];if(!t)return null;say=`Ich suche mein Peilzeichen auf ${t.name}.`;text=`Er spürt die Richtung zu seinem Peilzeichen auf „${t.name}“, gesetzt in ${DIST[t.district]?.n??t.district}. Wo sich das Ziel befindet, folgt aus der bisherigen Geschichte.`}
  else{const name=typeof x?.name==='string'?x.name.trim().slice(0,60):'';if(!name)return null;if(Object.keys(tags).length>=e.rank){toast(`Du hältst höchstens ${e.rank} ${e.rank===1?'Peilzeichen':'Peilzeichen'}.`);return null}
   const id='tag-'+uid(),now=gCombat2WorldMinute()??0;(S.spellcraft.tags??={})[id]={id,name,district:S.loc,at:now,until:now+1440*e.rank};say=`Ich setze ein Peilzeichen auf ${name}.`;text=`Er setzt durch Berührung ein unsichtbares Peilzeichen auf „${name}“; es hält ${e.rank} ${e.rank===1?'Tag':'Tage'}. Kann er das Ziel hier nicht wirklich berühren, haftet das Zeichen nicht; sag das in einem Satz.`}}
 h.mana-=cost;return {kind:'spellcraftStory',say,text:`${say} [Vom Spiel bestätigt: Der Held wirkt „${e.name}“ (Rang ${R}). ${text} Genauigkeit: Richtung auf etwa ${v.angle}° genau, Spuren höchstens ${v.traceMinutes} Minuten alt. Kosten bereits bezahlt: ${cost} Mana. SPOILER-GRENZE (verbindlich): ${SPELLCRAFT_STORY_GUARD}]`}}
/* Sichere Fluchanalyse: shows a curse of the own equipment, also a hidden one, without waking it. */
const SPELLCRAFT_CURSE_SIGHT=Object.freeze({id:'pair:004:ERK-01:ALT-071',quotes:[10,10,10,10],minutes:10});
function spellcraftCurseSight(e,cost,choice){const h=H(),it=S.inv.items.find(i=>i.uid===choice&&!IT[i.def].ua);if(!it)return null;if(h.mana<cost){toast(`Nicht genug Mana für ${e.name}: braucht ${cost}, du hast ${h.mana}.`);return null}
 h.mana-=cost;advMin(SPELLCRAFT_CURSE_SIGHT.minutes);const d=IT[it.def],lines=[];if(it.curse){curseReveal(it.uid);lines.push(`Fluch: ${CURSES.find(c=>c[0]===it.curse.id)?.[1]??'unbekannter Art'}`,`Stärke ${spellcraftCurseStrength(it)}. Eine Fluchbrechung kann ihn lösen.`)}
 if(d.curse&&!it.pure)lines.push(d.pd??'Der Gegenstand ist verflucht.');if(!lines.length)lines.push('Auf diesem Gegenstand liegt kein Fluch.');return {kind:'analysis',title:e.name,item:it.uid,lines}}
/* Material fusions of 016 and Arkane Präzision in the adventure. */
function spellcraftMendStory(e,cost,how,choice){const h=H(),f=SPELLCRAFT_STRUCTURE_FUSIONS[e.effectId],q=spellcraftCombatEngines().structure.cores['016'].rules[e.rank-1],say=how||`Ich wirke ${e.name}.`,R=['I','II','III','IV'][e.rank-1];if(h.mana<cost){toast(`Nicht genug Mana für ${e.name}: braucht ${cost}, du hast ${h.mana}.`);return null}
 if(f.effect==='rune'&&choice!=='scene'){const sl=spellcraftSeals()[String(choice??'').replace(/^seal:/,'')];if(!sl||sl.rank>=e.rank)return null;h.mana-=cost;sl.rank=e.rank;return {kind:'repair',text:`Dein Siegel auf „${sl.target.name}“ ist aufgefrischt (Rang ${R}).`}}
 if(typeof choice==='string'&&choice.startsWith('item:')){const it=f.armour&&spellcraftRepairItems().find(i=>'item:'+i.uid===choice);if(!it)return null;h.mana-=cost;const b=it.dur;it.dur=Math.min(100,b+dice(q.dice,q.sides)+f.bonus*e.rank);if(it.dur>=100)delete it.dur;return {kind:'repair',item:it.uid,text:`${IT[it.def].n}: ${(it.dur??100)-b} Haltbarkeit zurück (${it.dur??100}/100).`}}
 h.mana-=cost;const what=f.effect==='precision'?'löst ein einzelnes, sichtbares Bauteil eines unbelebten Gegenstands heraus, ohne den Rest zu beschädigen; Siegel und Mechanismen der Haupthandlung widerstehen':`setzt einen beschädigten Gegenstand der Szene instand (${f.story}); fehlende Teile entstehen nicht neu, Lebendiges wird nicht geheilt`;
 return {kind:'free',_sbr:{kind:'cast',resource:'mana',cost},say,text:`${say} [Vom Spiel bestätigt: Der Held wirkt „${e.name}“ (Rang ${R}) und ${what}. Kosten bereits bezahlt: ${cost} Mana. Erfinde keine Spielwerte. Ziehe kein weiteres Mana ab.]`}}
