// The pact (decision 143): the complete fall at the end of a dark way. Only the player signs, nobody steers the hero, and there is
// a way out: three witnesses, the true name, a confession. The holy spells are kept in the contract until the oath is spoken again.
const F=Object.freeze;
export const AB=75,STUFE=3,PAUSE=3,FRIST=3,ZEUGEN=3,MACHT=25,TREUE=2,RUNDEN=3;
export const KERNE=F(['leerenblick','abgrundruf']),TREUEKERN='namenlos';
export const KLAUSELN=F([
 F({text:'Ich gebe dir mehr Macht, als dein Weg dir geben kann, und Zauber, die kein Meister lehrt.'}),
 F({text:'Das Licht antwortet dir nicht mehr. Jeder heilige Zauber gehört von heute an mir.'}),
 F({text:'Von Zeit zu Zeit bitte ich dich um einen Dienst. Du darfst ablehnen. Dann nehme ich mir, was mir gleichwertig scheint.',falle:'„Was mir gleichwertig scheint.“ Er allein bestimmt den Preis.'}),
 F({text:'Der Vertrag endet, sobald du mich bei meinem wahren Namen rufst.',falle:'Sein Name steht nirgends auf dem Blatt. Das ist kein Versehen.'})]);
export const DIENSTE=F([
 F({tat:'bereichert',name:'Eine Kleinigkeit',text:'Nimm dir etwas, das ein anderer dringender braucht.'}),
 F({tat:'wortbruch',name:'Ein Wort',text:'Brich ein Versprechen, auf das sich jemand verlässt.'}),
 F({tat:'imstich',name:'Ein leerer Platz',text:'Lass jemanden stehen, der auf dich zählt.'}),
 F({tat:'verleumdet',name:'Eine Lüge',text:'Schieb eine Schuld auf jemanden, der nichts getan hat.'})]);
export const NIMMT=F(['leben','erinnerung','gunst']),FRAGE='nachgefragt';
export const GESTALT=F({
 shadow:F({name:'Schattengestalt',fx:F({dodge:20,wdmg:3}),text:'20 % Ausweichen, +3 Waffenschaden'}),
 blood:F({name:'Blutgestalt',fx:F({leech:5,wdmg:3}),text:'5 LP je Waffentreffer, +3 Waffenschaden'}),
 void:F({name:'Gestalt der Leere',fx:F({spellDmg:5,condRes:40}),text:'+5 Zauberschaden, 40 % gegen Zustände'})});
const ganz=n=>Number.isSafeInteger(n)&&n>=0,liste=(l,f)=>Array.isArray(l)?l.filter(f):[];
export function stand(o){if(!o||!ganz(o.tag))return null;return {
 tag:o.tag,kerne:liste(o.kerne,x=>typeof x==='string'),zauber:liste(o.zauber,x=>x&&typeof x==='object'),
 dienst:ganz(o.dienst?.nr)&&o.dienst.nr<DIENSTE.length&&ganz(o.dienst.seit)?{nr:o.dienst.nr,seit:o.dienst.seit}:null,naechster:ganz(o.naechster)?o.naechster:o.tag+1,
 getan:ganz(o.getan)?o.getan:0,verweigert:ganz(o.verweigert)?o.verweigert:0,genommen:liste(o.genommen,x=>typeof x==='string').slice(-12),
 zeugen:liste(o.zeugen,ganz).slice(0,ZEUGEN),gang:ganz(o.gang)?o.gang:0,gebrochen:ganz(o.gebrochen)?o.gebrochen:null}}
export const aktiv=o=>{const s=stand(o);return !!s&&s.gebrochen===null};
export const bereit=(o,stufe,korruption)=>!stand(o)&&stufe>=STUFE&&korruption>=AB;
export function schliesse(o,e){return bereit(o,e.stufe,e.korruption)&&e.bestaetigt===true&&ganz(e.tag)?stand({tag:e.tag,naechster:e.tag+1}):null}
/** Holy cores and spells go into the contract; they are kept, not destroyed. */
export function behalte(o,kerne,zauber){const s=stand(o);if(!s)return null;return {...s,kerne:[...new Set([...s.kerne,...kerne])],zauber:[...s.zauber,...zauber.filter(z=>!s.zauber.some(x=>x.id===z.id))]}}
/** One day passes: a new service is asked for, or an ignored one falls due. */
export function takt(o,tag){const s=stand(o);if(!aktiv(s))return {next:s};
 if(s.dienst)return tag-s.dienst.seit>=FRIST?lehneAb(s,tag):{next:s};
 return tag>=s.naechster?{next:{...s,dienst:{nr:(s.getan+s.verweigert)%DIENSTE.length,seit:tag}},neu:true}:{next:s}}
export function lehneAb(o,tag){const s=stand(o);if(!aktiv(s)||!s.dienst)return {next:s};return {next:{...s,dienst:null,naechster:tag+PAUSE,verweigert:s.verweigert+1},nimmt:NIMMT[s.verweigert%NIMMT.length]}}
/** A counted deed: the service he asked for, or a question about his name. */
export function tat(o,e){const s=stand(o);if(!aktiv(s))return {next:s};
 if(s.dienst&&DIENSTE[s.dienst.nr].tat===e.tat){const getan=s.getan+1;return {next:{...s,dienst:null,naechster:e.tag+PAUSE,getan},getan:true,treue:getan===TREUE}}
 if(e.tat===FRAGE&&s.gang>0&&e.tag>=s.gang&&e.tag-s.gang<=1&&s.zeugen.length<ZEUGEN&&!s.zeugen.includes(e.tag))return {next:{...s,zeugen:[...s.zeugen,e.tag],gang:0},zeuge:true};
 return {next:s}}
export const sucht=(o,tag)=>{const s=stand(o);return aktiv(s)&&s.zeugen.length<ZEUGEN&&s.gang!==tag&&!s.zeugen.includes(tag)};
export const gehe=(o,tag)=>sucht(o,tag)?{...stand(o),gang:tag}:null;
export const rufbar=o=>aktiv(o)&&stand(o).zeugen.length>=ZEUGEN;
/** Only the passed examination „Der Namenlose“ breaks the contract. */
export const brich=(o,runde,tag)=>rufbar(o)&&runde?.status==='passed'&&runde.game==='exorzismus'&&runde.stage===3?{...stand(o),gebrochen:tag,dienst:null,gang:0}:null;
