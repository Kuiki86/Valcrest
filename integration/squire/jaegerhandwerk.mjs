// The hunter's craft (decision 154): spoil, trails, a camp, knowledge of beasts and special arrows, on top of the existing
// planners. Pure rules; the host rolls the dice, spends the materials and commits.
import {hunting} from './wild-hunting.mjs';
import {createTrackingPlanner} from './tracking-planner.mjs';
import {createSurvivalPlanner} from './survival-planner.mjs';
import {createBestiaryLearning} from './bestiary-learning.mjs';
import {specialArrow} from './bow-special.mjs';
const F=Object.freeze,own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k),ganz=n=>Number.isSafeInteger(n)&&n>=0,beleg=(id,o)=>({verified:true,consumed:false,eventId:id,...o});
const T=(name,rx,beute,zeichen,spur,flieht=false)=>F({name,rx,beute:F(beute),zeichen,spur,flieht});
/** Ordinary beasts only. Undead, constructs, spirits and people leave no spoil. */
export const TIERE=F({
 wolf:T('Wolf',/wolf\b|wölf(e|in|innen)?\b|warg(e|s)?\b/i,{leder:1,fleisch:1,horn:1},'footprint','Pfoten mit Krallen, dicht hintereinander'),
 hirsch:T('Hirsch',/hirsch(e|kuh)?\b|\breh\b|\belch\b/i,{leder:1,fleisch:2,horn:1},'broken-vegetation','abgefressene Triebe und gespaltene Hufe',true),
 eber:T('Eber',/\beber\b|keiler\b|wildschwein(e)?\b|\bbache\b/i,{leder:1,fleisch:2},'footprint','aufgewühlter Boden und breite Hufe'),
 baer:T('Bär',/(^|[^a-zäöü])(\S*[a-zäöü])?bär(en|in)?(?![a-zäöü])/i,{leder:2,fleisch:2,horn:1},'fur','Fell an der Rinde, so hoch wie deine Schulter'),
 hund:T('Verwilderter Hund',/hund(e)?\b|köter\b/i,{leder:1},'footprint','Pfoten, kreuz und quer'),
 ratte:T('Riesenratte',/ratten?\b/i,{leder:1},'other','Nagespuren und ein schleifender Schwanz'),
 spinne:T('Riesenspinne',/spinnen?\b/i,{stoff:2},'other','Fäden, die an der Hand kleben'),
 krokodil:T('Kanalkrokodil',/krokodil/i,{leder:2,fleisch:1,horn:1},'other','eine breite Schleifspur zum Wasser')});
const NICHT=/untot|skelett|geist|gespenst|zombie|ghul|golem|konstrukt|mech|fänger|könig|werwolf|reiter|dämon|schatten|traum|kupferratt|bande/i;
export const REVIERE=F({hain:F(['hirsch','eber','wolf','baer']),gosse:F(['ratte','hund']),hafen:F(['ratte','hund']),tiefe:F(['ratte','spinne','krokodil'])});
export const RICHTUNG=F({N:'nach Norden',NE:'nach Nordosten',E:'nach Osten',SE:'nach Südosten',S:'nach Süden',SW:'nach Südwesten',W:'nach Westen',NW:'nach Nordwesten'});
export const HALTBAR=360,SG=F({beute:11,spur:12,art:17,lager:12,essen:9,beobachten:13,schuss:13}),MINUTEN=F({beute:30,spur:30,lager:60,wasser:20,essen:30,beobachten:30,pfeile:30}),KUNDE=10;
export const art=name=>{const n=String(name??'');return NICHT.test(n)?null:Object.keys(TIERE).find(k=>TIERE[k].rx.test(n))??null};
/* ---- spoil ---- */
export const strecke=(l,tag)=>(Array.isArray(l)?l:[]).filter(x=>typeof x?.id==='string'&&own(TIERE,x.art)&&x.tag===tag).slice(-8);
export function erlegt(l,e){const a=art(e?.name);if(!a||typeof e.id!=='string'||!ganz(e.tag))return strecke(l,e?.tag);const s=strecke(l,e.tag);return s.some(x=>x.id===e.id)?s:[...s,{id:e.id,art:a,elite:e.elite===true,tag:e.tag}].slice(-8)}
/** One carcass, one time. A clumsy cut still leaves the hide. */
export function zerlege(l,x,e){const t=strecke(l,e.tag).find(y=>y.id===x);if(!t)return null;
 const p=hunting(beleg(e.id,{siteId:e.ort,actorId:'held',contextConfirmed:true,kind:'hunt',encounterResolved:true,harvestAllowed:true,harvested:false,carcassConfirmed:true,creatureId:t.id,encounterId:e.kampf||e.id,harvestProfileId:t.art}));if(!p)return null;
 const b=TIERE[p.profile].beute,mats={};for(const [k,n] of Object.entries(b)){const m=e.gelungen?n+(t.elite?1:0):k==='leder'||k==='stoff'?1:0;if(m)mats[k]=m}
 return {next:strecke(l,e.tag).filter(y=>y!==t),art:t.art,mats}}
/* ---- trails ---- */
const spuren=createTrackingPlanner();
export function spur(o){return o?.trail&&own(TIERE,o.trail.creatureType)&&own(RICHTUNG,o.trail.direction)&&ganz(o.trail.createdMinute)&&ganz(o.trail.expiresMinute)?o:null}
export const frisch=(o,minute)=>!!spur(o)&&o.obs?.status==='observed'&&minute<o.trail.expiresMinute;
/** Search the ground: the find tells more the better the roll was. */
export function suche(e){const r=REVIERE[e.ort];if(!r)return null;const w=e.wuerfel,a=r[Math.floor(w()*r.length)],alt=20+Math.floor(w()*220),trail={trailId:'spur:'+e.id,siteId:e.ort,signId:'zeichen:'+e.id,sign:TIERE[a].zeichen,mode:'mundane',createdMinute:Math.max(0,e.minute-alt),expiresMinute:e.minute+HALTBAR-alt,direction:Object.keys(RICHTUNG)[Math.floor(w()*8)],creatureType:a};
 const obs=spuren.inspect(trail,beleg('sicht:'+e.id,{trailId:trail.trailId,siteId:trail.siteId,signId:trail.signId,minute:e.minute,reachable:true,probeConfirmed:true,skill:'Überleben',success:e.wurf>=SG.spur,ageConfirmed:true,directionConfirmed:true,speciesConfirmed:e.wurf>=SG.art,registeredTypeConfirmed:true}));
 return obs.ok?{trail,obs}:null}
export function folge(o,e){if(!frisch(o,e.minute))return null;const r=spuren.follow(o.trail,o.obs,beleg(e.id,{observationEventId:o.obs.receipt.eventId,observationConfirmed:true,trailId:o.trail.trailId,siteId:o.trail.siteId,signId:o.trail.signId,minute:e.minute,routeConfirmed:true,playerConfirmed:true,routeId:'weg:'+e.id,travelMinutes:30+Math.floor((e.minute-o.trail.createdMinute)/8)}));return r.ok?{art:o.trail.creatureType,minuten:r.travelMinutes}:null}
/* ---- camp, water, food ---- */
const feld=createSurvivalPlanner([{id:'lager',kind:'camp',method:'build',minutes:MINUTEN.lager,capabilities:['holz'],addresses:['ausgesetzt']},{id:'wasser',kind:'water',method:'boil',minutes:MINUTEN.wasser,capabilities:['feuer'],addresses:['keime']},{id:'essen',kind:'food',method:'prepare',minutes:MINUTEN.essen,capabilities:['feuer'],addresses:['roh']}]);
const FELD=F({lager:F(['camp','build','ausgesetzt','holz']),wasser:F(['water','boil','keime','feuer']),essen:F(['food','prepare','roh','feuer'])});
export function feldarbeit(was,e){if(!own(FELD,was))return null;const [kind,method,gefahr,mittel]=FELD[was],r=feld.plan(beleg(e.id,{subjectId:was,contextConfirmed:true,resourcesConfirmed:true,timeConfirmed:true,probeConfirmed:true,skill:'Überleben',success:e.gelungen===true,ruleId:was,kind,method,capabilities:[mittel],hazardsConfirmed:true,hazards:[gefahr]}));return r.ok?{minuten:r.minutes,gelungen:r.status==='configured-hazards-addressed'}:null}
/* ---- knowledge ---- */
export const kunde=l=>[...new Set(Array.isArray(l)?l.filter(k=>own(TIERE,k)):[])];
export const lerne=(l,a)=>own(TIERE,a)?kunde([...kunde(l),a]):kunde(l);
/** Known beasts are hit where it hurts. */
export const kundig=(l,name)=>{const a=art(name);return a&&kunde(l).includes(a)?KUNDE:0};
export const bestiarium=rc=>createBestiaryLearning(rc);
/* ---- arrows ---- */
export const PFEILE=F({
 gift:F({name:'Giftpfeil',mats:F({giftkraut:1,holz:1}),text:'Vergiftet drei Runden',profil:'poison',wirkung:'poisoned'}),
 saeure:F({name:'Säurepfeil',mats:F({glas:1,horn:1}),text:'Rüstung und Waffenschaden −1, drei Runden',profil:'corrosion',wirkung:'corrosion'}),
 fessel:F({name:'Fesselpfeil',mats:F({horn:1,stoff:1}),text:'Verlangsamt drei Runden',profil:'bind',wirkung:'slowed'}),
 bann:F({name:'Bannpfeil',mats:F({staub:1,holz:1}),text:'Untote, Geister und Dämonen verlieren einen Zug, andere sind markiert',profil:'ban',wirkung:'ban'})});
export const JE=3,MAX=9;
export const koecher=o=>Object.fromEntries(Object.keys(PFEILE).map(k=>[k,ganz(o?.[k])?Math.min(MAX,o[k]):0]));
export function schnitze(o,k,mats){const s=koecher(o);if(!own(PFEILE,k)||s[k]+JE>MAX||Object.entries(PFEILE[k].mats).some(([m,n])=>(mats?.[m]||0)<n))return null;return {next:{...s,[k]:s[k]+JE},mats:PFEILE[k].mats}}
/** The arrow is spent with the shot; its effect belongs to the hit alone. */
export function schuss(o,k,e){const s=koecher(o);if(!own(PFEILE,k)||!s[k])return null;const p=PFEILE[k],r=specialArrow(beleg(e.id,{weaponUid:e.waffe,ammoUid:e.munition||'koecher',targetId:e.ziel,projectileId:'pfeil:'+e.id,weaponClass:'fern',ammoCompatible:true,ammoUseConfirmed:true,attackCommitted:true,hitConfirmed:e.getroffen===true,profileConfirmed:true,element:'phys',profile:p.profil,nativeEffectConfirmed:true,effectRef:p.wirkung,...(k==='saeure'?{defenseKind:'armor',defenseId:e.ziel}:{})}));
 return r?{next:{...s,[k]:s[k]-1},wirkung:r.kind==='native-projectile-effect'?r.effectRef:null}:null}

// NPC combat host owns placement, target eligibility and one-time receipt.
export function kampfFallenTrigger(event){return hunting(event)}
