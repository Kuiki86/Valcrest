// The way of light (decision 153): the faithful paladin's counterpart to the fall. An oath spoken in a night of vigil, four steps
// through lived virtue, each with its own trial, and at the end the divine reincarnation. Pure rules; the host commits.
import {createExorcismPlanner} from './exorcism.mjs';
const F=Object.freeze,ganz=n=>Number.isSafeInteger(n)&&n>=0,own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
export const EIDE=F({
 schutz:F({name:'Eid des Schutzes',tugenden:F(['courage','steadfastness']),wort:'Ich stehe zwischen euch und dem Dunkel, solange ich stehen kann.',kurz:'Du bleibst stehen, damit andere gehen können.',aura:'Aura des Schildes',kraft:'Bis hierher',krafttext:n=>`${10+5*n} Schild, und Gegner neben dir rücken zurück`}),
 gerechtigkeit:F({name:'Eid der Gerechtigkeit',tugenden:F(['justice','wisdom']),wort:'Ich sehe hin, ich höre zu, und dann sage ich, was wahr ist.',kurz:'Du siehst hin, wo andere wegsehen.',aura:'Aura der Wahrheit',kraft:'Das Urteil',krafttext:n=>`${2+n}W8 Licht auf dein Ziel, gegen Untote, Verfluchte und Markierte die Hälfte mehr`}),
 gnade:F({name:'Eid der Gnade',tugenden:F(['mercy','sacrifice']),wort:'Ich lasse niemanden fallen. Auch nicht den, der mich geschlagen hat.',kurz:'Du hebst auf, was andere liegen lassen.',aura:'Aura der Gnade',kraft:'Handauflegen',krafttext:n=>`Du und Verbündete in der Nähe erhalten ${8+6*n} LP, ein schlechter Zustand endet`})});
/** The night has three hours. The answers only suggest an oath; the player speaks the one he wants. */
export const STUNDEN=F([
 F({name:'Die erste Stunde',text:'Die Kapelle ist kalt, und die Kerzen sind noch lang. Du denkst an den Tag, an dem du zum ersten Mal ein Schwert halten wolltest. Warum?',antworten:F([F({eid:'schutz',text:'Weil jemand Angst hatte und keiner vor ihm stand.'}),F({eid:'gerechtigkeit',text:'Weil einer gelogen hat und alle ihm glaubten.'}),F({eid:'gnade',text:'Weil jemand am Boden lag und keiner sich bückte.'})])}),
 F({name:'Die dritte Stunde',text:'Eine Kerze erlischt. Im Dunkel zwischen den Bänken steht jemand, dem du nicht helfen konntest. Er sieht dich nur an. Was sagst du ihm?',antworten:F([F({eid:'gnade',text:'„Es tut mir leid.“'}),F({eid:'schutz',text:'„Beim nächsten Mal bin ich schneller.“'}),F({eid:'gerechtigkeit',text:'„Ich werde herausfinden, wer das getan hat.“'})])}),
 F({name:'Die letzte Stunde',text:'Es dämmert. Deine Knie tun weh, und dir ist so kalt, dass du das Schwert kaum noch spürst. Vor der Tür hörst du jemanden weinen. Du dürftest die Wache nicht verlassen.',antworten:F([F({eid:'gerechtigkeit',text:'Du fragst durch die Tür, was geschehen ist.'}),F({eid:'gnade',text:'Du gehst hinaus und gibst deinen Mantel her.'}),F({eid:'schutz',text:'Du öffnest die Tür und lässt den Menschen neben dir wachen.'})])})]);
export const STUFEN=F([
 F({name:'Das erste Licht',schwelle:0,pruefung:'Die Eidnacht',text:'Du hast gewacht und deinen Eid gesprochen.'}),
 F({name:'Die geweihte Waffe',schwelle:60,pruefung:'Das eingelöste Wort',text:'Geh dorthin, wo dein Eid gebraucht wird, und halte ihn, auch wenn es dich etwas kostet. Danach wird deine Waffe geweiht.'}),
 F({name:'Der Bann',schwelle:70,pruefung:'Der Exorzismus',text:'Jemand trägt etwas in sich, das nicht zu ihm gehört. Befreie ihn in sechs Schritten.'}),
 F({name:'Göttliche Reinkarnation',schwelle:80,pruefung:'Die letzte Nacht',text:'Es gibt einen Menschen, für den du nicht kämpfen kannst. Nur einstehen. Gib, was du hast.'})]);
/** Six steps of the ritual, in the order of the existing planner. */
export const RITUS=F([
 F({beweis:'diagnosisConfirmed',art:'tat',tat:'nachgefragt',name:'Hinsehen',text:'Frag nach, bevor du handelst. Ist es ein Fluch, eine Krankheit oder wirklich etwas Fremdes?'}),
 F({beweis:'protectionConfirmed',art:'weihwasser',name:'Vorbereiten',text:'Zieh den Kreis und segne die Schwelle. Du brauchst eine Phiole Weihwasser.'}),
 F({beweis:'bindingAssessed',art:'tat',tat:'geschuetzt',name:'Standhalten',text:'Es wird nach allen greifen, die im Raum sind. Stell dich davor.'}),
 F({beweis:'bindingReleased',art:'name',name:'Beim Namen rufen',text:'Setz aus den Zeugnissen seinen wahren Namen zusammen und sprich ihn aus.'}),
 F({beweis:'sealConfirmed',art:'siegel',name:'Versiegeln',text:'Der Weg, durch den es kam, steht noch offen. Schließ ihn mit dem Bannsiegel.'}),
 F({beweis:'aftercareConfirmed',art:'tat',tat:'versorgt',name:'Bleiben',text:'Er ist frei, und er weiß alles noch. Komm an einem anderen Tag wieder und kümmere dich.'})]);
export const WAFFE=F([0,4,6,8]),GANZ=70,NAEHE=3,RUNDEN=3;
/** Reborn: the faithful rises in the light, the one who came back from the fall rises with his scars. */
export const GESTALT=F({
 licht:F({name:'Lichtgestalt',hp:.5,fx:F({wdmg:3,condRes:40}),text:'+3 Waffenschaden, 40 % gegen Zustände'}),
 narbe:F({name:'Gezeichnete Gestalt',hp:.35,fx:F({wdmg:5,leech:3}),text:'+5 Waffenschaden, 3 LP je Waffentreffer'})});
const planer=createExorcismPlanner(),mittel=(t,l)=>l.reduce((a,k)=>a+(t?.stand?.living?.[k]??0),0)/l.length;
export function stand(o){const eid=own(EIDE,o?.eid)?o.eid:null,stufe=eid&&ganz(o?.stufe)?Math.max(1,Math.min(4,o.stufe)):0;return {
 eid,stufe,seit:ganz(o?.seit)?o.seit:0,gang:ganz(o?.gang)?o.gang:0,getan:eid&&o?.getan===true,waffe:eid&&typeof o?.waffe==='string'?o.waffe:null,wieder:o?.wieder===true,
 ritus:eid&&planer.project(o?.ritus)&&!o.ritus.aborted?{ritualId:o.ritus.ritualId,hostId:o.ritus.hostId,bindingId:o.ritus.bindingId,stage:o.ritus.stage,aborted:false}:null,ritTag:ganz(o?.ritTag)?o.ritTag:0}}
export const rat=antworten=>{const n={};for(const e of antworten)if(own(EIDE,e))n[e]=(n[e]||0)+1;return Object.keys(EIDE).filter(e=>n[e]).sort((a,b)=>n[b]-n[a])[0]??null};
/** The oath: only confirmed, only once per vow. */
export function sprich(o,e){const s=stand(o);return !s.eid&&own(EIDE,e?.eid)&&e.bestaetigt===true&&ganz(e.tag)?stand({eid:e.eid,stufe:1,seit:e.tag,wieder:s.wieder}):null}
/** Who lays down the oath loses the way, not the memory of having walked it. */
export const falle=o=>({wieder:stand(o).wieder}),kehre=o=>({wieder:true});
export const naechste=o=>{const s=stand(o);return s.eid&&s.stufe<4?STUFEN[s.stufe]:null};
/** How far the virtues of the oath have grown towards the next step. */
export function reife(o,tugend){const s=stand(o),n=naechste(s);if(!n)return null;const wert=mittel(tugend,EIDE[s.eid].tugenden),alle=mittel(tugend,['justice','mercy','steadfastness','courage','wisdom','sacrifice']);return {wert,schwelle:n.schwelle,alle,ganz:s.stufe===3?GANZ:0,reif:wert>=n.schwelle&&(s.stufe<3||alle>=GANZ)}}
/** A trial scene is sought once a day; the ritual follows its own steps. */
export function sucht(o,tugend,tag){const s=stand(o),r=reife(s,tugend);if(!r||s.getan||s.gang===tag)return false;
 if(s.stufe===2){const q=ritSchritt(s);return q?q.art==='tat'&&tag>s.ritTag:r.reif}return r.reif}
export const gehe=(o,tugend,tag)=>sucht(o,tugend,tag)?{...stand(o),gang:tag}:null;
export const ritSchritt=o=>{const s=stand(o);return s.ritus&&s.ritus.stage<6?RITUS[s.ritus.stage]:null};
const nah=(s,tag)=>s.gang>0&&tag>=s.gang&&tag-s.gang<=1;
export function ritBeginne(o,id){const s=stand(o);return s.stufe===2&&!s.ritus&&!s.getan?{...s,ritus:{ritualId:'ritus:'+id,hostId:'mensch:'+id,bindingId:'bindung:'+id,stage:0,aborted:false}}:null}
/** One confirmed step of the ritual. Its kind must match, and the care afterwards belongs to another day. */
export function ritTue(o,e){const s=stand(o),q=ritSchritt(s);if(!q||e?.art!==q.art||q.art==='tat'&&(e.tat!==q.tat||!nah(s,e.tag))||q.tat==='versorgt'&&e.tag<=s.ritTag)return null;
 const r=planer.plan(s.ritus,{verified:true,consumed:false,eventId:e.id,ritualId:s.ritus.ritualId,hostId:s.ritus.hostId,bindingId:s.ritus.bindingId,stage:s.ritus.stage,kind:'advance',[q.beweis]:true});
 return r.ok?{...s,ritus:r.next,ritTag:e.tag,gang:0,getan:r.next.stage===6}:null}
/** A counted deed inside the sought scene: {id,tat,tugend,gross,tag}. */
export function tat(o,t){const s=stand(o),nein={next:s,schritt:false};if(!s.eid||s.getan||!nah(s,t.tag))return nein;
 if(s.stufe===1&&t.gross&&EIDE[s.eid].tugenden.includes(t.tugend))return {next:{...s,getan:true,gang:0},schritt:true};
 if(s.stufe===2){const n=ritTue(s,{...t,art:'tat'});return n?{next:n,schritt:true}:nein}
 if(s.stufe===3&&t.tat==='geopfert')return {next:{...s,getan:true,gang:0},schritt:true};
 return nein}
/** The trial is done: the player takes the step himself. The second one consecrates a weapon. */
export function steige(o,waffe){const s=stand(o);if(!s.getan||s.stufe>=4||s.stufe===1&&(typeof waffe!=='string'||!waffe))return null;return {...s,stufe:s.stufe+1,getan:false,gang:0,ritus:null,ritTag:0,waffe:s.stufe===1?waffe:s.waffe}}
export const weihe=(o,waffe)=>{const s=stand(o);return s.stufe>=2&&typeof waffe==='string'&&waffe&&waffe!==s.waffe?{...s,waffe}:null};
export const licht=stufe=>stufe>1?(stufe-1)*5:0,waffenwurf=stufe=>WAFFE[stufe-1]??0;
export const gestalt=o=>stand(o).wieder?'narbe':'licht';
/** Test access (admin_dev only, checked by the host). */
export const setze=(o,stufe)=>{const s=stand(o);return s.eid&&ganz(stufe)&&stufe>=1&&stufe<=4?{...s,stufe,getan:false,gang:0,ritus:null,ritTag:0}:s};
