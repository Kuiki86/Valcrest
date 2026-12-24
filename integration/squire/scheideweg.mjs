// The crossroads (decision 136) on top of paladin-crisis, fallen-paths and fallen-transitions. Falling is always the player's
// own confirmed choice. Fallen does not mean evil, nothing learned is lost, and only discovered ways are ever shown.
import {createPaladinCrisis} from './paladin-crisis.mjs';
import {createFallenPaths} from './fallen-paths.mjs';
import {createFallenTransitions} from './fallen-transitions.mjs';
import {BRUECHE,lage} from './oath-crisis.mjs';
import {TUGENDEN} from './virtue-deeds.mjs';
const F=Object.freeze,krise=createPaladinCrisis({minDistinctIncidents:[...BRUECHE]}),pfade=createFallenPaths();
const wechsel=createFallenTransitions([...['oathless','shadow','blood','void'].map(from=>({from,to:'penitent',requirements:[{kind:'quest',id:'bekenntnis'}]})),{from:'penitent',to:'oathless',requirements:[{kind:'quest',id:'eigener-weg'}]}]);
export const WEGE=F({
 penitent:F({name:'Der Büßer',kurz:'Ohne Rang und Abzeichen dienen, bis du deinen Eid noch einmal sprechen darfst.',lang:'Du legst Schwert und Wappen nicht ab, aber du nennst dich nicht mehr Paladin. Drei Stationen führen zurück: ein Bekenntnis, ein Dienst, eine Weihe.'}),
 oathless:F({name:'Der Eidlose',kurz:'Keinem Orden mehr folgen, nur noch drei Sätzen, die von dir selbst stammen.',lang:'Du hast schon einmal getan, was du für richtig hieltest, obwohl der Befehl anders lautete. Jetzt gibst du dir drei eigene Grundsätze. An ihnen werden deine Taten gemessen.'}),
 shadow:F({name:'Der Schattenpaladin',kurz:'Die Stimme hat dir gegeben, was das Licht dir verweigert. Du fragst nicht mehr, warum.',lang:'Flüche gehorchen dir. Wer dir begegnet, weicht einen Schritt zurück, auch wenn du ihm helfen willst. Je mehr Verfluchte vor dir fallen, desto tiefer wird der Schatten.'}),
 blood:F({name:'Der Blutritter',kurz:'Du hast schon einmal mit dem eigenen Blut bezahlt, damit andere leben.',lang:'Deine Blutzauber kosten von nun an kein Mana mehr, sondern dein Leben. Das ist der ganze Handel. Je mehr du gibst, desto stärker wird, was du dafür bekommst.'}),
 void:F({name:'Der Ritter der Leere',kurz:'Es ist nichts mehr übrig, was wehtun könnte. Du bist trotzdem weitergegangen.',lang:'Die Leere nimmt keine Schwüre an. Sie nimmt Erinnerungen. Für jede, die du hergibst, wird sie stärker. Die anderen erinnern sich noch. Du nicht.'})});
/** The three dark ways (decision 140): existing cores, one element, one price. Reached step by step, never by a confession. */
export const DUNKEL=F({
 shadow:F({el:'schatten',kerne:F(['fluchnadel','loafluch','todesgriff']),schwellen:F([0,6,15]),mass:'besiegte Verfluchte',preis:'Figuren fürchten dich: Überzeugen −1 je Stufe, Einschüchtern +1 je Stufe.'}),
 blood:F({el:'blut',kerne:F(['blutpakt','lebensband','blutdornen']),schwellen:F([0,40,120]),mass:'im Kampf gegebene LP',preis:'Blutzauber kosten 2 LP je Mana statt Mana.'}),
 void:F({el:'leere',kerne:F(['leerenblick',null,'leerenblitz']),schwellen:F([1,2,3]),mass:'hergegebene Erinnerungen',preis:'Jede Stufe kostet eine Erinnerung. Sie kommt erst mit einem neuen Eid zurück.'})});
export const kurz=s=>satz(s,160);
export const TIEF=35,RUHE=3,GABEN=2;
// A neutral deed: it neither raises nor lowers a virtue, but shows that he can act on his own conviction.
export const EIGEN='befehl',EIGENTEXT='handelt aus eigener Überzeugung gegen einen Befehl';
export const BEKENNTNIS='eingesehen',DIENST=F(['versorgt','verschont','geopfert','geschuetzt']),DIENSTTAGE=7;
export const STATIONEN=F([F({name:'Das Bekenntnis',text:'Geh zu einem Menschen, dem du geschadet hast, und gib es zu. Ohne Ausrede.'}),F({name:'Der Dienst ohne Abzeichen',text:'Hilf an sieben verschiedenen Tagen, ohne zu sagen, wer du warst.'}),F({name:'Die erneute Weihe',text:'Halte die dritte oder vierte Nachtwache, ohne der Stimme etwas zu nehmen.'}),F({name:'Der Eid',text:'Es ist alles getan. Du darfst ihn noch einmal sprechen.'})]);
export const VORSCHLAG=F({justice:'Ich urteile erst, wenn ich die Wahrheit kenne.',mercy:'Ich schlage niemanden, der am Boden liegt.',steadfastness:'Was ich verspreche, halte ich.',courage:'Ich lasse niemanden zurück.',wisdom:'Ich frage, bevor ich gehorche.',sacrifice:'Ich nehme nichts, was anderen fehlt.'});
const ganz=n=>Number.isSafeInteger(n)&&n>=0,satz=(s,n=90)=>String(s??'').replace(/[\s"„“{}<>\[\]]+/g,' ').trim().slice(0,n),ev=(id,o)=>({verified:true,consumed:false,playerConfirmed:true,eventId:id,...o});
export function stand(o){const g=Array.isArray(o?.grundsaetze)?o.grundsaetze.filter(x=>Object.prototype.hasOwnProperty.call(TUGENDEN,x?.tugend)&&satz(x.text)):[];return {
 eigen:Array.isArray(o?.eigen)?o.eigen.filter(x=>typeof x?.id==='string'&&ganz(x.tag)):[],route:Object.prototype.hasOwnProperty.call(WEGE,o?.route)?o.route:null,seit:ganz(o?.seit)?o.seit:0,station:ganz(o?.station)&&o.station<=3?o.station:0,bruch:typeof o?.bruch==='string'?o.bruch:null,gang:ganz(o?.gang)?o.gang:0,
 dienst:Array.isArray(o?.dienst)?o.dienst.filter(ganz):[],grundsaetze:g.length===3?g:[],umkehr:o?.umkehr===true,eigenerweg:typeof o?.eigenerweg==='string'?o.eigenerweg:null,
 schatten:o?.schatten===true,blut:o?.blut===true,leer:o?.leer===true,tiefTag:ganz(o?.tiefTag)?o.tiefTag:0,mass:ganz(o?.mass)?o.mass:0,verblasst:Array.isArray(o?.verblasst)?o.verblasst.filter(x=>ganz(x?.tag)&&satz(x?.text,160)).slice(0,3).map(x=>({tag:x.tag,text:satz(x.text,160)})):[]}}
/** Remember an act of conviction. For a penitent it also opens the change of way. */
export function merke(o,e){const s=stand(o);if(s.eigen.some(x=>x.id===e.id))return s;return {...s,eigen:[...s.eigen,{id:e.id,tag:e.tag,text:satz(e.text)}].slice(-12),eigenerweg:s.route==='penitent'?e.id:s.eigenerweg}}
export const entdeckt=o=>{const s=stand(o);return ['penitent',...(s.eigen.length?['oathless']:[]),...(s.schatten?['shadow']:[]),...(s.blut?['blood']:[]),...(s.leer?['void']:[])]};
/** What the hero has lived through, told by the host: gifts taken in the fourth vigil, blood given for others. */
export const erlebt=(o,e)=>{const s=stand(o);return {...s,schatten:s.schatten||Number(e?.gaben)>=GABEN,blut:s.blut||e?.blut===true}};
/** The void opens when all six virtues lie low and he still goes on the next day. */
export function leere(o,living,tag){const s=stand(o);if(s.leer||!living)return s;const tief=Object.keys(TUGENDEN).every(k=>living[k]<=TIEF);if(!tief)return s.tiefTag?{...s,tiefTag:0}:s;return s.tiefTag?tag>s.tiefTag?{...s,leer:true}:s:{...s,tiefTag:tag}}
export const stufe=o=>{const s=stand(o),d=DUNKEL[s.route];if(!d)return 0;const n=s.route==='void'?s.verblasst.length:s.mass;return d.schwellen.filter(x=>n>=x).length};
/** Strength of the way in percent on its own element, in the same steps as virtue strengthens the light. */
export const macht=o=>stufe(o)*5;
export function zuwachs(o,n){const s=stand(o);if(!['shadow','blood'].includes(s.route)||!ganz(n)||!n)return {next:s,neu:0};const next={...s,mass:Math.min(9999,s.mass+n)},b=stufe(next);return {next,neu:b>stufe(s)?b:0}}
export const darfVergessen=(o,tag)=>{const s=stand(o);return s.route==='void'&&s.verblasst.length<3&&(!s.verblasst.length||tag-s.verblasst.at(-1).tag>=RUHE)};
export function vergiss(o,text,tag){const s=stand(o),t=satz(text,160);return darfVergessen(s,tag)&&t.length>=4&&!s.verblasst.some(x=>x.text===t)?{...s,verblasst:[...s.verblasst,{tag,text:t}]}:null}
/** Laying down the oath: only from the broken oath, only confirmed. */
export function falle(k,id,bestaetigt){const l=lage(k),r=krise.plan(l.phase,{kind:'fall-choice',...ev(id),playerConfirmed:bestaetigt===true,stageEligible:true});return r.ok?{...l,phase:r.next.phase,suehne:null}:null}
export const sichtbar=(o,phase)=>{const v=pfade.project({phase,eligibleRouteIds:entdeckt(o),selectedRouteId:stand(o).route});return v?v.routes.map(r=>r.id):[]};
export function waehle(o,phase,route,e){const s=stand(o),r=pfade.plan({phase,eligibleRouteIds:entdeckt(s),selectedRouteId:s.route},ev(e.id,{routeId:route}));return r.ok?{...s,route:r.routeId,seit:e.tag,station:0,bruch:null,gang:0,dienst:[],grundsaetze:[],umkehr:false,eigenerweg:null,mass:0,verblasst:[]}:null}
/** Three sentences of his own, each bound to a different virtue. */
export function grundsaetze(o,liste){const s=stand(o),l=Array.isArray(liste)?liste.map(x=>({tugend:x?.tugend,text:satz(x?.text)})):[];if(s.route!=='oathless'||l.length!==3||new Set(l.map(x=>x.tugend)).size!==3||!l.every(x=>Object.prototype.hasOwnProperty.call(TUGENDEN,x.tugend)&&x.text.length>=4))return null;return {...s,grundsaetze:l}}
/** Weapon damage from living up to one's own sentences. */
export function haltung(o,tugend){const s=stand(o),l=tugend?.stand?.living;if(s.route!=='oathless'||!s.grundsaetze.length||!l)return 0;const m=s.grundsaetze.reduce((a,x)=>a+(l[x.tugend]??0),0)/3;return m>=80?6:m>=70?4:m>=60?2:0}
export function bekenne(o,k,bruch){const s=stand(o),geht=s.route==='penitent'&&s.station===0||s.route&&s.route!=='penitent';return geht&&lage(k).brueche.some(b=>b.id===bruch)?{...s,bruch,gang:0,umkehr:s.route!=='penitent'}:null}
export const sucht=(o,tag)=>{const s=stand(o),geht=s.bruch&&(s.route==='penitent'&&s.station===0||s.umkehr)||s.route==='penitent'&&s.station===1;return geht&&s.gang!==tag&&!s.dienst.includes(tag)};
export const gehe=(o,tag)=>sucht(o,tag)?{...stand(o),gang:tag}:null;
/** A counted turn. Confession and service only count on the day they were sought, or the day after. */
export function tat(o,e){
 const s=stand(o),nah=s.gang>0&&e.tag>=s.gang&&e.tag-s.gang<=1,nein={next:s,schritt:false};if(!s.route||!nah)return nein;
 if(e.tat===BEKENNTNIS&&s.bruch){
  if(s.route==='penitent'&&s.station===0)return {next:{...s,station:1,gang:0},schritt:true};
  if(s.umkehr){const r=wechsel.plan({phase:5,selectedRouteId:s.route,eligibleRouteIds:entdeckt(s)},ev(e.id,{from:s.route,to:'penitent',proofs:[{verified:true,consumed:false,kind:'quest',id:'bekenntnis',receiptId:e.id,from:s.route,to:'penitent'}]}));return r.ok?{next:{...s,route:r.routeId,seit:e.tag,station:1,gang:0,dienst:[],umkehr:false,eigenerweg:null,mass:0},schritt:true,gewechselt:true}:nein}}
 if(s.route==='penitent'&&s.station===1&&DIENST.includes(e.tat)&&!s.dienst.includes(e.tag)){const dienst=[...s.dienst,e.tag];return {next:{...s,dienst,station:dienst.length>=DIENSTTAGE?2:1,gang:0},schritt:true}}
 return nein}
/** A new confirmed break takes back the last day of service. */
export function rueckschlag(o){const s=stand(o);return s.route==='penitent'&&s.station===1&&s.dienst.length?{...s,dienst:s.dienst.slice(0,-1)}:null}
/** The vigil counts as consecration only when nothing was taken. */
export function weihe(o,stufe,gaben){const s=stand(o);return s.route==='penitent'&&s.station===2&&stufe>=3&&gaben===0?{...s,station:3}:null}
export function zumEidlosen(o,id){const s=stand(o);if(!s.eigenerweg)return null;const r=wechsel.plan({phase:5,selectedRouteId:s.route,eligibleRouteIds:entdeckt(s)},ev(id,{from:'penitent',to:'oathless',proofs:[{verified:true,consumed:false,kind:'quest',id:'eigener-weg',receiptId:s.eigenerweg,from:'penitent',to:'oathless'}]}));return r.ok?{...s,route:r.routeId,station:0,bruch:null,gang:0,dienst:[],grundsaetze:[],eigenerweg:null}:null}
/** The oath spoken once more: back to the broken oath, with the way back open. */
export function schwoere(o,k,id,tag,bestaetigt){const s=stand(o),l=lage(k);if(s.route!=='penitent'||s.station!==3)return null;const r=krise.plan(l.phase,{kind:'reconsecration',...ev(id),playerConfirmed:bestaetigt===true,restorationConfirmed:true});return r.ok?{krise:{...l,phase:r.next.phase,tag,suehne:null,brueche:l.brueche.filter(b=>b.id!==s.bruch)},weg:stand({eigen:s.eigen,schatten:s.schatten,blut:s.blut,leer:s.leer})}:null}
