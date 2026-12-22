'use strict';
/* Spellcraft module: rituals and single spells (decision 90, author 22.12.: „Ja,
   das Spiel rechnet“, „Vorschlag“). Loaded after 04d.
   Engine treatment_engine: Heilritual 60/45/30/15 minutes, rank herbs, eases an
   injury by rank days or the disease by 1/2/3/5 stages; Fluchbrechung
   30/20/10/5 minutes, only known curses up to strength rank+1, after a failure 24
   hours closed for this curse; both roll against 12 + (injury days | disease stage
   | 2 x curse strength) with +rank-1. animal_speech: 5/10/20/30 minutes. optics:
   rank points, range 2+2 x rank. Author: Titanenhand gives the Ätherische Hand
   +rank on grip and damage; Gemeinschaft des Lebens sends part of the damage to a
   summoning or construct; Tiersprache and Lichtlenkung are told by the DM.
   Self-decided: checks Arkanes Wissen (curse) and Medizin (healing); curse
   strength from the item's rarity (uncommon 1, rare 2, epic and above 3); cursed
   gear the temple can cleanse is freed the same way; the Gemeinschaft takes
   20/30/40/50 % for 3/4/5/6 rounds. */
const SPELLCRAFT_RITUALS=Object.freeze({
 'pair:004:heiligeslicht':{type:'curse',label:'Fluchbrechung: löst einen bekannten Fluch',quotes:[10,10,10,10],minutes:[30,20,10,5]},
 'pair:heiligeslicht:natur_heilung':{type:'heal',label:'Heilritual: lindert Verletzung oder Krankheit',quotes:[4,4,4,4],minutes:[60,45,30,15],disease:[1,2,3,5]}});
const SPELLCRAFT_SINGLES=Object.freeze({
 'pair:006:012':{type:'titan',label:'Titanenhand: stärkt deine Ätherische Hand',quotes:[7,7,7,7]},
 'pair:019:lebensband':{type:'sharing',label:'Gemeinschaft des Lebens: teilt Schaden mit einem Verbündeten',quotes:[6,6,6,6],pct:[20,30,40,50],rounds:[3,4,5,6]},
 'pair:heiligeslicht:umlenkfeld':{type:'light',label:'Lichtlenkung: führt Licht über Spiegelpunkte',quotes:[5,5,5,4]}});
const SPELLCRAFT_SPEECH=Object.freeze({core:'tiersprache',mana:2,minutes:[5,10,20,30,60],requirements:[['tiergeist',2]]});
const spellcraftSingleType=e=>SPELLCRAFT_SINGLES[e?.effectId]?.type??null;
const spellcraftCurseStrength=it=>clamp((it.rar||2)-1,1,3);
// Only curses the hero knows; a hidden one is never revealed here.
function spellcraftRitualCurses(rank){const now=gCombat2WorldMinute()??0;return (S?.inv?.items??[]).filter(i=>IT[i.def]&&IT[i.def].k!=='quest'&&!IT[i.def].ua&&(i.curse?.known||IT[i.def].curse&&!i.pure)).map(i=>({it:i,strength:spellcraftCurseStrength(i),locked:(i.curseLock||0)>now})).map(x=>({...x,ok:!x.locked&&x.strength<=rank+1}))}
function spellcraftRitualAilments(){const h=H();return [...(h.disease>0?[{id:'disease',name:'Krankheit (Stufe '+h.disease+')',dc:12+h.disease}]:[]),...(h.inj||[]).map(x=>({id:'inj:'+x.k,name:INJ[x.k][0]+' (noch '+x.d+' Tage)',dc:12+INJ[x.k][2]}))]}
const spellcraftHerbs=()=>H().mats?.kraeuter||0;
function spellcraftRitualCast(e,cost,how,choice){const h=H(),q=SPELLCRAFT_RITUALS[e.effectId],i=e.rank-1,herbs=q.type==='heal'?e.rank:0,say=how||`Ich wirke ${e.name}.`;
 if(h.mana<cost){toast(`Nicht genug Mana für ${e.name}: braucht ${cost}, du hast ${h.mana}.`);return null}if(spellcraftHerbs()<herbs){toast(`${e.name} braucht ${herbs} Kräuter.`);return null}
 const curse=q.type==='curse'&&typeof choice==='string'&&choice.startsWith('curse:')?spellcraftRitualCurses(e.rank).find(x=>x.ok&&'curse:'+x.it.uid===choice):null,ail=q.type==='heal'?spellcraftRitualAilments().find(x=>x.id===choice):null;
 if(choice!=='other'&&!curse&&!ail)return null;
 h.mana-=cost;if(herbs)h.mats.kraeuter-=herbs;advMin(q.minutes[i]);const paid=`Kosten bereits bezahlt: ${cost} Mana${herbs?', '+herbs+' Kräuter':''}; ${q.minutes[i]} Minuten sind vergangen.`,R=['I','II','III','IV'][i];
 if(choice==='other')return {kind:'spellcraftStory',say,text:`${say} [Vom Spiel bestätigt: Der Held vollzieht „${e.name}“ (Rang ${R}) an einer anderen Person oder einem fremden Gegenstand. ${paid} VERBINDLICH: ${q.type==='curse'?`Nur ein erkannter, gewöhnlicher Fluch bis Stärke ${e.rank+1} von 5 lässt sich lösen; Flüche der Haupthandlung und von Bossen bleiben.`:'Das Ritual lindert Wunden und Krankheiten Lebender; es heilt nicht sofort alles und erweckt keine Toten.'} Der Erfolg folgt aus der Szene; fordere bei Zweifel eine passende Probe. Erfinde keine Spielwerte. Ziehe kein weiteres Mana ab.]`};
 const dc=(curse?12+2*curse.strength:ail.dc)-i,r=check(curse?'Arkanes Wissen':'Medizin',curse?'INT':'WEI',dc);let result;
 if(curse){const it=curse.it,n=itemName(it);if(r.ok){delete it.curse;delete it.curseLock;if(IT[it.def].curse)it.pure=1;result=`Der Fluch auf „${n}“ ist gelöst.`}else{it.curseLock=(gCombat2WorldMinute()??0)+1440;result=`Der Fluch auf „${n}“ hält stand; ein neuer Versuch ist erst in 24 Stunden möglich.`}}
 else if(!r.ok)result='Das Ritual bringt keine Linderung.';
 else if(ail.id==='disease'){const b=h.disease;h.disease=Math.max(0,b-q.disease[i]);result=h.disease?`Die Krankheit geht von Stufe ${b} auf ${h.disease} zurück.`:'Die Krankheit ist ausgeheilt.'}
 else{const x=h.inj.find(v=>'inj:'+v.k===ail.id);x.d-=e.rank;if(x.d<=0){h.inj=h.inj.filter(v=>v!==x);result=`${INJ[x.k][0]}: verheilt.`}else result=`${INJ[x.k][0]}: heilt ${e.rank} ${e.rank===1?'Tag':'Tage'} schneller (noch ${x.d}).`}
 toast(result);return {kind:'spellcraftStory',rollTxt:r.txt,rollOk:r.ok,say,text:`${say} [Vom Spiel bestätigt: Der Held vollzieht „${e.name}“ (Rang ${R}). ${paid} Probe: ${r.txt}. Ergebnis, verbindlich: ${result} Erzähle genau dieses Ergebnis; keine weiteren Folgen, kein weiteres Mana.]`}}
function spellcraftSingleStory(e,cost,how,x){const h=H(),say=how||`Ich wirke ${e.name}.`,R=['I','II','III','IV','V'][e.rank-1];if(h.mana<cost){toast(`Nicht genug Mana für ${e.name}: braucht ${cost}, du hast ${h.mana}.`);return null}h.mana-=cost;
 if(e.family==='speech'){spellcraftCoreUse(x);return {kind:'spellcraftStory',say,text:`${say} [Vom Spiel bestätigt: Der Held wirkt „${e.name}“ (Rang ${R}) und kann etwa ${SPELLCRAFT_SPEECH.minutes[e.rank-1]} Minuten lang mit gewöhnlichen Tieren${e.rank>=5?' und mit magischen Tierwesen':''} in Hörweite sprechen. Kosten bereits bezahlt: ${cost} Mana. VERBINDLICH: Tiere antworten mit tierischem Verstand und nur über das, was sie selbst wahrgenommen haben; keine Namen, keine Pläne, keine Deutung. Der Zauber gibt keine Kontrolle und keinen Gehorsam. ${SPELLCRAFT_STORY_GUARD}]`}}
 return {kind:'spellcraftStory',say,text:`${say} [Vom Spiel bestätigt: Der Held wirkt „${e.name}“ (Rang ${R}): Er lenkt vorhandenes Licht über bis zu ${e.rank} ${e.rank===1?'Spiegelpunkt':'Spiegelpunkte'} höchstens ${2*(2+2*e.rank)} Meter weit um Ecken und auf ein sichtbares Ziel${e.rank>=2?', kann es teilen':''}${e.rank>=3?' oder bündeln':''}. Kosten bereits bezahlt: ${cost} Mana. VERBINDLICH: Es entsteht kein neues Licht; der Strahl durchdringt nichts Undurchsichtiges und verursacht keinen Schaden. ${SPELLCRAFT_STORY_GUARD}]`}}
const spellcraftSharingPartner=c=>[spellcraftSummonActive(c)?spellcraftSummonUnit(c):null,spellcraftConstructActive(c)?spellcraftConstructUnit(c):null].find(a=>a?.hp>0)??null;
const spellcraftTitan=(c,u)=>u&&[c?.scConstruct?.allyId,c?.scConstruct?.second?.allyId].includes(u.id)?c.scConstruct.titan||0:0;
function spellcraftSingleCast(discoveryId,e,cost){const c=C(),type=spellcraftSingleType(e),q=SPELLCRAFT_SINGLES[e.effectId];
 if(type==='titan'){const k=c.scConstruct;if(k?.base!=='006'||!spellcraftConstructActive(c)){clog(e.name+': Du brauchst eine wirkende Ätherische Hand.');return false}if((k.titan||0)>=e.rank){clog(e.name+': Die Hand ist schon so stark.');return false}
  if(!payCost({mana:cost,hpCost:0},null))return false;k.titan=e.rank;clog(`${e.name}: Die Hand wächst; Griff und Schaden +${e.rank}.`);return true}
 if(type==='sharing'){if(spellcraftInNullzone('hero'))return false;const a=spellcraftSharingPartner(c);if(!a){clog(e.name+': Du brauchst eine Beschwörung oder die Ätherische Hand an deiner Seite.');return false}
  if(!payCost({mana:cost,hpCost:0},null))return false;c.scSharing={rank:e.rank,pct:q.pct[e.rank-1],remaining:q.rounds[e.rank-1]};clog(`${e.name}: ${a.name} trägt ${c.scSharing.pct} % deines Schadens (${c.scSharing.remaining} Runden).`);return true}
 return false}
// Before every shield: the partner's share, never redirected again.
function spellcraftSharingAbsorb(c,n){const s=c?.scSharing;if(!s||n<=1||spellcraftInNullzone('hero'))return n;const a=spellcraftSharingPartner(c),part=Math.floor(n*s.pct/100);if(!a||part<1)return n;allyLose(c,a,part,`Gemeinschaft des Lebens: ${a.name} trägt ${part} Schaden`);return n-part}
combatOn('roundStart',c=>{if(c.scSharing&&--c.scSharing.remaining<=0){delete c.scSharing;clog('Die Gemeinschaft des Lebens löst sich.')}});
