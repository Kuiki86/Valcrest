// The ranger's companion (decision 147) on top of wild-companions: a real bond, no summoning. It never dies and never leaves unasked.
import {companions} from './wild-companions.mjs';
const F=Object.freeze;
export const ARTEN=F({
 wolf:F({name:'Wolf',rolle:'kämpft an deiner Seite',befehl:'attack',vorschlag:'Grau',sk:'Überleben',text:'Er greift an, was du angreifst, und ist schnell.',
  stufen:F(['Beißt für dich','Findet mit dir den Weg: Überleben +1','Heult: +2 auf seine Angriffe','Sein Biss lässt bluten · Überleben +2'])}),
 baer:F({name:'Bär',rolle:'stellt sich vor dich',befehl:'protect',vorschlag:'Borke',sk:'Einschüchtern',text:'Er hält viel aus. Steht er neben dir, trifft man dich schwerer.',
  stufen:F(['Neben dir: Rüstung +1','Man überlegt es sich zweimal: Einschüchtern +1','Seine Pranke wirft Gegner um','Neben dir: Rüstung +2 · Einschüchtern +2'])}),
 falke:F({name:'Falke',rolle:'sieht, was du nicht siehst',befehl:'attack',vorschlag:'Sturm',sk:'Wahrnehmung',text:'Kein Gegner erreicht ihn. Er durchschaut Schleier und zeigt dir die Schwachstelle.',
  stufen:F(['Markiert in jeder dritten Runde dein Ziel','Späht voraus: Wahrnehmung +1','Markiert in jeder zweiten Runde','Greift nach den Augen: Gegner werden geblendet · Wahrnehmung +2'])})});
export const BEFEHLE=F({attack:'Angreifen',protect:'Schützen',follow:'Folgen',hold:'Halten'}),PLAN=F({attack:'assist',protect:'guard',follow:'follow',hold:'wait'});
export const START=10,PRUEFUNG=3,RUHE=7,PFLEGE=F([5,4]),KAMPF=2;
// Values of the falcon; wolf and bear use those of the summoned animals (decision 77/78). The bear strikes softer, because it guards.
export const FALKE=F({hp:10,dice:F([1,4]),movement:6}),BAER_WURF=F([2,6]);
const ganz=n=>Number.isSafeInteger(n)&&n>=0;
export const taufe=s=>String(s??'').replace(/[^\p{L}\p{M}' -]+/gu,'').replace(/\s+/g,' ').trim().slice(0,20);
export function stand(o){if(!o||!Object.prototype.hasOwnProperty.call(ARTEN,o.art)||!taufe(o.name))return null;return {art:o.art,name:taufe(o.name),bindung:ganz(o.bindung)?Math.min(100,o.bindung):START,seit:ganz(o.seit)?o.seit:0,befehl:Object.prototype.hasOwnProperty.call(BEFEHLE,o.befehl)?o.befehl:ARTEN[o.art].befehl,id:typeof o.id==='string'?o.id:'tier'}}
/** I to V in steps of 25; the percentages are those of a summoned animal of the same rank. */
export const rang=o=>1+Math.floor((stand(o)?.bindung??0)/25),prozent=o=>50+10*rang(o);
/** Skill bonus outside a fight. */
export const hilfe=o=>{const s=stand(o),r=rang(o);return s&&r>=2?{sk:ARTEN[s.art].sk,n:r>=4?2:1}:null};
export const schutz=o=>stand(o)?.art==='baer'?rang(o)>=4?2:1:0;
export const markiert=(o,runde)=>stand(o)?.art==='falke'&&runde%(rang(o)>=3?2:3)===1;
export const bereit=e=>e.waldlaeufer===true&&e.stufen>=PRUEFUNG&&!stand(e.tier)&&!(ganz(e.frei)&&e.tag-e.frei<RUHE);
/** The bond itself: the passed examination is the confirmed animal handling, the animal comes of its own will. */
export function binde(e){
 const name=taufe(e.name);if(!bereit(e)||!Object.prototype.hasOwnProperty.call(ARTEN,e.art)||name.length<2||e.bestaetigt!==true)return null;
 const p=companions({verified:true,consumed:false,eventId:e.id,creatureId:'tier-'+e.art,ownerId:'hero',actorId:'hero',nativeCreatureConfirmed:true,summoned:false,alive:true,kind:'bond',currentOwnerId:null,willing:true,eligible:true,probeConfirmed:true,skill:'Tierkunde',success:true,capacityConfirmed:true});
 return p?stand({art:e.art,name,bindung:START,seit:e.tag,id:e.id}):null}
export function befiehl(o,befehl,ziel){const s=stand(o);if(!s||!Object.prototype.hasOwnProperty.call(BEFEHLE,befehl)||s.befehl===befehl)return null;const k=PLAN[befehl],mit=k==='guard'||k==='assist';
 return companions({verified:true,consumed:false,eventId:'befehl',creatureId:'tier-'+s.art,ownerId:'hero',actorId:'hero',nativeCreatureConfirmed:true,summoned:false,alive:true,kind:'command',currentOwnerId:'hero',bondConfirmed:true,bondId:s.id,commandAllowed:true,inCommunicationRange:true,creatureAvailable:true,command:k,...(mit?{subjectId:ziel||'hero2',subjectLegal:true}:{})})?{...s,befehl}:null}
export function gehLassen(o,bestaetigt){const s=stand(o);return !!s&&companions({verified:true,consumed:false,eventId:'abschied',creatureId:'tier-'+s.art,ownerId:'hero',actorId:'hero',nativeCreatureConfirmed:true,summoned:false,alive:true,kind:'release',currentOwnerId:'hero',bondConfirmed:true,bondId:s.id,releaseConfirmed:bestaetigt===true})?.kind==='native-release-intent'}
export const naeher=(o,n)=>{const s=stand(o);return s&&ganz(n)?{...s,bindung:Math.min(100,s.bindung+n)}:s};
