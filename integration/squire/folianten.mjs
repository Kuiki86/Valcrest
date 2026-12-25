// The folios at the crossroads (decision 156): forbidden books that may be read freely. Binds the four book planners to the author's
// drafted content (forbidden-folio-content.json, unchanged). Pure rules; the host rolls, pays and commits.
import {createBookCatalog} from './book-catalog.mjs';
import {createBookCurseTriggerPolicy} from './book-curse-triggers.mjs';
import {createInvestigationRules} from './book-investigation.mjs';
import {createBookStateSecrets} from './book-state-secrets.mjs';
import {createForbiddenStudyPolicy} from './forbidden-study.mjs';
const F=Object.freeze,own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k),ganz=n=>Number.isSafeInteger(n)&&n>=0;
export const WEGE=F({perception:F({name:'Genau hinsehen',skill:'Wahrnehmung'}),arcane:F({name:'Die Magie prüfen',skill:'Arkanes Wissen'}),religion:F({name:'Den Segen sprechen',skill:'Religion'})});
export const SG=13,TAGE=3,EP=30,SCHUTZ_MANA=4;
/** Three of the six carry a curse. What wakes it, who can notice it, what it does and what the formula lends. */
export const FLUECHE=F({
 'folio-draft-umbrae':F({id:'fremder-blick',name:'Fremder Blick',ausloeser:F({action:'break-seal',targetId:'schwarzes-siegel'}),tun:'Das schwarze Siegel brechen',getan:'Das Siegel zerbricht ohne Laut. Seitdem sieht dir jemand über die Schulter.',ohne:'Das Siegel zerbricht ohne Laut. Dahinter ist nur Papier.',hinweis:'Das Siegel hält nichts verschlossen. Es hält etwas die Augen zu. Brich es nicht ohne Schutz.',erkennen:F(['perception','arcane']),fx:F({init:-2,check:F({Heimlichkeit:-3})}),text:'Initiative −2, Heimlichkeit −3',echo:'schattengang',formel:F({name:'Mantel aus Schatten',fx:F({dodge:10}),text:'10 % Ausweichen'})}),
 'folio-draft-sanguinis':F({id:'roter-durst',name:'Roter Durst',ausloeser:F({action:'touch'}),tun:'Die rote Bindungsrune berühren',getan:'Die Rune ist warm. Als du die Hand wegziehst, ist sie es immer noch, in deinem Finger.',ohne:'Die Rune ist warm. Dein Schutz hält, und sie wird wieder kalt.',hinweis:'Die Rune hat Durst. Schon eine Berührung genügt ihr. Leg vorher einen Schutz zwischen dich und sie.',erkennen:F(['arcane','religion']),fx:F({hp:-5}),text:'höchste LP −5',echo:'seelenernte',formel:F({name:'Geliehene Kraft',fx:F({leech:3}),text:'3 LP je Waffentreffer'})}),
 'folio-draft-nihilum':F({id:'endlose-seiten',name:'Endlose Seiten',ausloeser:F({action:'read-passage',targetId:'extra'}),tun:'Die sternlose Seite aufschlagen',getan:'Du blätterst um. Und noch einmal. Als du aufsiehst, ist die Kerze heruntergebrannt, und du liest im Kopf weiter.',ohne:'Du schlägst die Seite auf. Sie ist schwarz, und sie bleibt es.',hinweis:'Diese Seite endet nicht. Wer sie ohne Schutz aufschlägt, liest weiter, auch wenn das Buch zu ist.',erkennen:F(['perception','religion']),fx:F({save:-3,init:-1}),text:'Konzentration −3, Initiative −1',echo:'fokus',formel:F({name:'Fremde Antwort',fx:F({spellDmg:3}),text:'Zauberschaden +3'})})});
const ZUSTAND=['active','sealed','cleansed'];
export function createFolianten(content){
 const catalog=createBookCatalog(content.catalog),titel=new Map(content.catalog.titles.map(t=>[t.id,t])),ausgabe=new Map(content.catalog.editions.map(e=>[e.titleId,e]));
 const teile=id=>id.split('.'),gloss=t=>t.secrets[0].id,extra=t=>ausgabe.get(t.id)?.secrets??[],echo=t=>extra(t).find(s=>teile(s.id)[2]==='echo')?.id,original=t=>extra(t).find(s=>teile(s.id)[2]==='original')?.id;
 const alle=[...titel.values()].flatMap(t=>[...t.secrets,...extra(t)]);
 const suche=createInvestigationRules(alle.map(s=>({secretId:s.id,auto:null,methods:Object.keys(WEGE)})));
 const fluch=createBookCurseTriggerPolicy(Object.entries(FLUECHE).map(([,f])=>({curseId:f.id,triggers:[f.ausloeser],detection:[...f.erkennen],protections:['ward','cleanse']})));
 const zustand=createBookStateSecrets(catalog,Object.entries(FLUECHE).flatMap(([id,f])=>{const t=titel.get(id);return [{secretId:echo(t),curseId:f.id,states:['active'],requiresControl:false,requiresResearch:false},{secretId:original(t),curseId:f.id,states:['cleansed'],requiresControl:false,requiresResearch:false}]}));
 const studium=createForbiddenStudyPolicy(Object.entries(FLUECHE).map(([id,f])=>({id:'formel:'+f.id,kind:'spell',subjectId:id,consequences:[{domain:'magical',ref:f.id},{domain:'virtue',ref:'unheil'}]})));
 const item=id=>({uid:'folio:'+id,def:id,editionId:ausgabe.get(id)?.id??null}),inst=id=>'fluch:'+id;
 /** Normalised state of one book. A curse left alone fades after three days; the book itself stays cursed until it is cleansed. */
 function stand(o,id){const t=titel.get(id);if(!t)return null;const f=FLUECHE[id],s=[...t.secrets,...extra(t)].map(x=>x.id);return {auf:!!f&&o?.auf===true,kennt:!!f&&o?.kennt===true,rein:!!f&&o?.rein===true,seit:!!f&&ganz(o?.seit)?o.seit:null,geheim:Array.isArray(o?.geheim)?[...new Set(o.geheim.filter(x=>s.includes(x)))]:[],pruef:ganz(o?.pruef)?o.pruef:null,schutz:ganz(o?.schutz)?o.schutz:null,formel:ganz(o?.formel)?o.formel:null,echo:o?.echo===true}}
 const wirkt=(o,id,tag)=>{const s=stand(o,id);return !!s&&s.seit!==null&&!s.rein&&tag>=s.seit&&tag-s.seit<TAGE},formelWirkt=(o,id,tag)=>{const s=stand(o,id);return !!FLUECHE[id]&&s?.formel===tag};
 const lage=(o,id,tag)=>{const s=stand(o,id);return !FLUECHE[id]?null:s.rein?'cleansed':wirkt(s,id,tag)?'active':s.auf?'active-asleep':'closed'};
 const kapitel=t=>t.pages.map((p,i)=>{const [h,...r]=p.text.split('\n\n');return {id:p.id,titel:h,text:r.join('\n\n')}});
 /** Book text for the reader: only what the reader has really found is printed in it. */
 function text(o,id){const t=titel.get(id),s=stand(o,id);if(!t)return null;const p=zustand.project(item(id),s.geheim),note=q=>p.pages.find(x=>x.id===q).annotations.map(a=>'\n\n> '+a.text.split('\n\n').join('\n> ')).join('');
  return ['# '+t.name,...kapitel(t).map(k=>`## ${k.titel}\n\n${k.text}${note(k.id)}`),...(s.auf?[`## ${ausgabe.get(id).name}\n\n${ausgabe.get(id).pages[0].text}${note('extra')}`]:[])].join('\n\n')}
 const offen=(o,id,tag)=>{const t=titel.get(id),s=stand(o,id),l=lage(s,id,tag);return [gloss(t),echo(t),original(t)].filter(x=>x&&!s.geheim.includes(x)&&(x===gloss(t)||s.auf&&(l==='active'||l==='cleansed')&&zustand.eligible(item(id),x,{verified:true,itemUid:item(id).uid,curseId:FLUECHE[id].id,curseInstanceId:inst(id),status:l})))};
 /** One look a day: first the danger, then what is written between the lines. */
 function pruefe(o,id,e){const s=stand(o,id),f=FLUECHE[id];if(!s||!own(WEGE,e?.weg)||!ganz(e.tag)||s.pruef===e.tag)return null;const next={...s,pruef:e.tag};if(!e.gelungen)return {next,fund:null};
  if(f&&!s.kennt&&!s.auf&&!s.rein){const r=fluch.evaluate({itemUid:item(id).uid,curseId:f.id,curseInstanceId:inst(id),status:'active'},{verified:true,consumed:false,eventId:e.id,itemUid:item(id).uid,curseInstanceId:inst(id),kind:'inspect',method:e.weg,detectionConfirmed:true});if(r.status==='hint')return {next:{...next,kennt:true},fund:'fluch'}}
  const x=offen(s,id,e.tag).find(x=>suche.evaluate(x,{eligible:true,known:false,mode:'manual',method:e.weg,methodConfirmed:true}));return x?{next:{...next,geheim:[...s.geheim,x]},fund:x}:{next,fund:null}}
 /** The one act that wakes the curse. A ward of the same day holds it back. */
 function oeffne(o,id,e){const s=stand(o,id),f=FLUECHE[id];if(!f||s.auf||!ganz(e?.tag))return null;const r=fluch.evaluate({itemUid:item(id).uid,curseId:f.id,curseInstanceId:inst(id),status:s.rein?'cleansed':'active'},{verified:true,consumed:false,eventId:e.id,itemUid:item(id).uid,curseInstanceId:inst(id),kind:'action',...f.ausloeser,wardOutcome:s.schutz===e.tag?'blocked':'unblocked'});
  return r.ok?{next:{...s,auf:true,seit:r.status==='trigger-candidate'?e.tag:null},fluch:r.status==='trigger-candidate'}:null}
 const plan=(o,id,e,method)=>{const s=stand(o,id),f=FLUECHE[id];return !!f&&fluch.evaluate({itemUid:item(id).uid,curseId:f.id,curseInstanceId:inst(id),status:s.rein?'cleansed':'active'},{verified:true,consumed:false,eventId:e.id,itemUid:item(id).uid,curseInstanceId:inst(id),kind:'protect',method,protectionConfirmed:true}).ok};
 const schuetze=(o,id,e)=>{const s=stand(o,id);return s&&!s.auf&&s.schutz!==e.tag&&plan(s,id,e,'ward')?{...s,schutz:e.tag}:null},reinige=(o,id,e)=>{const s=stand(o,id);return s&&!s.rein&&plan(s,id,e,'cleanse')?{...s,rein:true}:null};
 /** Knowing is free. Using it is not: the curse wakes again, even in a cleansed book, and an oath feels it. */
 const kannFormel=(o,id)=>{const s=stand(o,id);return !!FLUECHE[id]&&s.auf&&s.geheim.some(x=>x!==gloss(titel.get(id)))};
 function sprich(o,id,e){const s=stand(o,id);if(!kannFormel(s,id)||s.formel===e?.tag)return null;const r=studium.plan({kind:'spell',verified:true,consumed:false,eventId:e.id,subjectId:id,ruleId:'formel:'+FLUECHE[id].id,applied:true,applicable:true});return r.ok&&r.status==='planned'?{next:{...s,formel:e.tag,rein:false,seit:e.tag},folgen:r.consequences}:null}
 const lesen=id=>studium.plan({kind:'read'}).consequences.length;
 const ganzGelesen=(o,id)=>{const s=stand(o,id);return !!FLUECHE[id]&&!s.echo&&s.geheim.length===3};
 return F({ids:F([...titel.keys()]),name:id=>titel.get(id)?.name??null,untertitel:id=>content.concepts.find(c=>c.titleId===id)?.subtitle??'',stand,wirkt,formelWirkt,lage,text,offen,pruefe,oeffne,schuetze,reinige,kannFormel,sprich,lesen,ganzGelesen,gesamt:id=>1+extra(titel.get(id)).length,geheimnis:id=>alle.find(s=>s.id===id)?.text??null})}
