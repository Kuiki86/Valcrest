// The crisis of the paladin (decision 135) on top of paladin-crisis.mjs. Only confirmed breaks count, one phase a day,
// and every phase has its own way back that answers for one real break. Falling itself is not decided here.
import {createPaladinCrisis} from './paladin-crisis.mjs';
const F=Object.freeze;
export const BRUECHE=F([2,4,6,8]),SCHWELLE=F([50,42,34,26]),FENSTER=30;
const planer=createPaladinCrisis({minDistinctIncidents:[...BRUECHE]});
export const PHASEN=F([
 F({name:'Im Eid',kurz:''}),
 F({name:'Zweifel',kurz:'Du träumst schlecht und zögerst, wo du früher sicher warst.',weg:'Ein ehrliches Wort',schritte:1,auftrag:'Sprich aus, was du getan hast, und stell dich der Folge.'}),
 F({name:'Zwiespalt',kurz:'Kameraden und Kirche merken es. Man spricht dich darauf an.',weg:'Vor den anderen',schritte:1,auftrag:'Steh vor Zeugen dafür ein und mach es gut, obwohl es dich etwas kostet.'}),
 F({name:'Schwindendes Licht',kurz:'Deine heilige Magie ist schwächer: −15 % Schaden und Heilung durch Licht.',weg:'Der lange Dienst',schritte:2,auftrag:'Ein Wort genügt nicht mehr. Diene denen, die es getroffen hat, an zwei verschiedenen Tagen.'}),
 F({name:'Gebrochener Eid',kurz:'Dein Licht flackert nur noch: −30 % Schaden und Heilung durch Licht. Eine Stimme redet dir zu.',weg:'Das erneuerte Gelübde',schritte:2,auftrag:'Sprich deinen Eid neu, und lass zwei große Taten an zwei Tagen für ihn sprechen.'})]);
export const schwaeche=phase=>phase>=4?-30:phase===3?-15:0;
const ganz=n=>Number.isSafeInteger(n)&&n>=0;
/** Stored state or a calm one for old saves. Phase 5 is kept but never produced here. */
export function lage(o){const p=planer.project(o?.phase)?o.phase:0;return {phase:p,tag:ganz(o?.tag)?o.tag:0,brueche:Array.isArray(o?.brueche)?o.brueche.filter(b=>typeof b?.id==='string'&&ganz(b.tag)&&typeof b.tugend==='string'):[],suehne:p>0&&o?.suehne&&typeof o.suehne.bruch==='string'?{bruch:o.suehne.bruch,seit:ganz(o.suehne.seit)?o.suehne.seit:0,tage:Array.isArray(o.suehne.tage)?o.suehne.tage.filter(ganz):[]}:null}}
export const offen=(o,tag)=>lage(o).brueche.filter(b=>tag-b.tag<FENSTER);
/** A confirmed break. b: {id,tat,tugend,tag,text}; tiefste: mean of the three lowest virtues after it. */
export function bruch(o,b,tiefste){
 const l=lage(o);if(l.phase===5||l.brueche.some(x=>x.id===b.id))return {next:l,neu:false};
 const brueche=[...l.brueche,{id:b.id,tat:b.tat,tugend:b.tugend,tag:b.tag,text:String(b.text??'').slice(0,140)}].slice(-60),next={...l,brueche},ids=offen(next,b.tag).map(x=>x.id);
 if(l.phase>=4||l.tag===b.tag)return {next,neu:false};
 const r=planer.plan(l.phase,{kind:'adverse',verified:true,consumed:false,eventId:b.id,incidentId:b.id,incidentConsumed:false,distinctIncidentIds:ids,stageEligible:tiefste<SCHWELLE[l.phase]});
 return r.ok?{next:{...next,phase:r.next.phase,tag:b.tag},neu:true}:{next,neu:false}}
/** Choose the break one wants to answer for. */
export function beginne(o,id,tag){const l=lage(o);if(l.phase<1||l.phase>4||!l.brueche.some(b=>b.id===id)||l.suehne?.bruch===id)return null;return {...l,suehne:{bruch:id,seit:tag,tage:[]}}}
export const suehne=o=>{const l=lage(o),b=l.suehne&&l.brueche.find(x=>x.id===l.suehne.bruch);return b?{...l.suehne,bruch:b,noetig:PHASEN[l.phase].schritte}:null};
/** A great deed of the same virtue answers for the chosen break. t: {id,tugend,gross,tag}. */
export function tat(o,t){
 const l=lage(o),s=suehne(l);if(!s||!t.gross||t.tugend!==s.bruch.tugend||t.tag<s.seit||s.tage.includes(t.tag))return {next:l,schritt:false,fertig:false};
 const tage=[...s.tage,t.tag],next={...l,suehne:{...l.suehne,tage}};if(tage.length<s.noetig)return {next,schritt:true,fertig:false};
 // One phase a day, in both directions: the last step waits for the next day.
 if(l.tag===t.tag)return {next:l,schritt:false,fertig:false,warte:true};
 const r=planer.plan(l.phase,{kind:'recovery',verified:true,consumed:false,eventId:t.id,restorationConfirmed:true});if(!r.ok)return {next:l,schritt:false,fertig:false};
 return {next:{...l,phase:r.next.phase,tag:t.tag,brueche:l.brueche.filter(b=>b.id!==s.bruch.id),suehne:null},schritt:true,fertig:true}}
/** Test access (admin_dev only, checked by the host). */
export function setze(o,phase,tag=1){
 const l=lage(o);if(!ganz(phase)||phase>4)return l;const brueche=[...l.brueche],proben=[['verweigert','mercy'],['bestechlich','justice'],['wortbruch','steadfastness'],['imstich','courage'],['bereichert','sacrifice'],['unheil','wisdom']];
 // Without breaks there would be nothing to answer for.
 for(let i=0;phase&&brueche.length<BRUECHE[phase-1];i++){const [t,v]=proben[i%6],id='probe:'+tag+':'+i;if(!brueche.some(b=>b.id===id))brueche.push({id,tat:t,tugend:v,tag,text:'Testeintrag'})}
 return {...l,phase,tag:0,brueche,suehne:null}}
