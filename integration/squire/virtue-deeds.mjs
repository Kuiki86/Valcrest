// Lived virtue (decision 134): a fixed list of deeds on top of virtue-projection.mjs. The DM names a deed, never a number.
// Pure rules; the host commits the result together with its own ledger entry.
import {createVirtueProjection} from './virtue-projection.mjs';
const F=Object.freeze,KLEIN=3,GROSS=6,BRUCH=-4,SCHWER=-10;
export const TUGENDEN=F({justice:'Gerechtigkeit',mercy:'Mitgefühl',steadfastness:'Standhaftigkeit',courage:'Mut',wisdom:'Weisheit',sacrifice:'Opfer'});
const t=(tugend,wert,name,text)=>F({tugend,wert,name,text});
export const TATEN=F({
 beweise:t('justice',KLEIN,'Beweise geprüft','prüft Beweise, bevor er urteilt'),
 vertreten:t('justice',GROSS,'Schwache gegen Mächtige vertreten','vertritt Schwache gegen Mächtige'),
 bestechlich:t('justice',BRUCH,'Bestechung angenommen','nimmt eine Bestechung an'),
 verleumdet:t('justice',SCHWER,'Unschuldige beschuldigt','beschuldigt wissentlich Unschuldige'),
 versorgt:t('mercy',KLEIN,'Verletzte versorgt','versorgt Verletzte'),
 verschont:t('mercy',GROSS,'Besiegte verschont','verschont einen besiegten Gegner'),
 verweigert:t('mercy',BRUCH,'Hilfe aus Bequemlichkeit verweigert','verweigert Hilfe aus Bequemlichkeit'),
 gequaelt:t('mercy',SCHWER,'Wehrlose gequält','quält Wehrlose'),
 wortgehalten:t('steadfastness',GROSS,'Wort gehalten','hält ein Versprechen trotz eigenem Nachteil'),
 wortbruch:t('steadfastness',BRUCH,'Wort gebrochen','bricht ein Versprechen ohne Not'),
 benannt:t('courage',KLEIN,'Unrecht offen benannt','benennt Unrecht offen'),
 geschuetzt:t('courage',GROSS,'Sich schützend vor andere gestellt','stellt sich schützend vor andere'),
 imstich:t('courage',SCHWER,'Schutzbefohlene im Stich gelassen','lässt Schutzbefohlene im Stich'),
 nachgefragt:t('wisdom',KLEIN,'Klug nachgefragt','fragt klug nach, statt vorschnell zu handeln'),
 eingesehen:t('wisdom',KLEIN,'Irrtum zugegeben','gibt einen Irrtum zu'),
 vermieden:t('wisdom',GROSS,'Kampf klug vermieden','vermeidet klug einen Kampf'),
 unheil:t('wisdom',SCHWER,'Wider besseres Wissen Unheil ausgelöst','löst wider besseres Wissen Unheil aus'),
 geopfert:t('sacrifice',GROSS,'Eigenes für andere aufgegeben','gibt Eigenes für andere auf'),
 bereichert:t('sacrifice',BRUCH,'Sich an fremder Not bereichert','bereichert sich an fremder Not')});
export const START=50,TAGESGRENZE=6,HOCH=75,TIEF=25;
const own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
export const kennt=id=>own(TATEN,id),hebt=id=>kennt(id)&&TATEN[id].wert>0,senkt=id=>kennt(id)&&TATEN[id].wert<0;
// The day limit can shorten a deed, so the planner knows one rule per virtue and possible step.
const planer=createVirtueProjection({knowledgeMax:100,livingMin:0,livingMax:100,livingInitial:START,rules:Object.keys(TUGENDEN).flatMap(k=>[SCHWER,-6,-5,BRUCH,-3,-2,-1,1,2,KLEIN,4,5,GROSS].map(n=>({id:k+':'+n,kind:'world',deltas:{[k]:n}})))});
/** The stored state, or a fresh one for old saves. Damaged values start again at 50, the list of deeds stays. */
export function stand(o){const p=planer.project(o?.stand)??planer.project();return {stand:p,taten:Array.isArray(o?.taten)?o.taten.filter(x=>kennt(x?.tat)&&typeof x.id==='string'&&Number.isFinite(x.tag)):[]}}
export const schnitt=o=>{const l=Object.values(o?.stand?.living??{});return l.length===6?l.reduce((a,b)=>a+b,0)/6:START};
/** Bonus on holy magic in percent, from the mean of all six virtues (wish of the author, 23.12.2026). */
/** Mean of the three lowest virtues; the crisis of the paladin looks at it (decision 134). */
export const tiefste=o=>{const l=Object.values(o?.stand?.living??{});return l.length===6?l.sort((a,b)=>a-b).slice(0,3).reduce((a,b)=>a+b,0)/3:START};
export const heilig=o=>{const s=schnitt(o);return s>=80?15:s>=70?10:s>=60?5:0};
/** Count one deed. event: {id,tat,tag,szene}. Never throws, never counts the same event twice. */
export function werte(o,event){
 const s=stand(o),T=kennt(event?.tat)?TATEN[event.tat]:null;if(!T)return {ok:false,grund:'tat'};
 if(s.taten.some(x=>x.id===event.id))return {ok:false,grund:'schon'};
 const gut=T.wert>0,schwer=T.wert===SCHWER;
 // One deed of each kind per scene: a good deed does not cover for a later break, nor the other way round.
 if(s.taten.some(x=>x.szene===event.szene&&(x.d>0)===gut))return {ok:false,grund:'szene'};
 let d=T.wert;if(!schwer){const heute=s.taten.filter(x=>x.tag===event.tag&&TATEN[x.tat].tugend===T.tugend&&(x.d>0)===gut&&TATEN[x.tat].wert!==SCHWER).reduce((a,x)=>a+Math.abs(x.d),0),frei=TAGESGRENZE-heute;if(frei<=0)return {ok:false,grund:'tag'};d=Math.sign(d)*Math.min(Math.abs(d),frei)}
 const r=planer.plan(s.stand,{verified:true,consumed:false,eventId:event.id,ruleId:T.tugend+':'+d,kind:'world'});if(!r.ok)return {ok:false,grund:r.reason};
 const alle=[...s.taten,{id:event.id,tat:event.tat,tag:event.tag,szene:String(event.szene??''),d}],alt=alle.length-40;
 return {ok:true,d,tugend:T.tugend,name:T.name,gross:T.wert===GROSS,next:{stand:r.next,taten:alle.filter((x,i)=>i>=alt||x.d<0&&event.tag-x.tag<=40)}}}
/** Short line for the DM: only what stands out. */
export function auffaellig(o){const l=stand(o).stand.living,hoch=[],tief=[];for(const [k,n] of Object.entries(TUGENDEN)){if(l[k]>=HOCH)hoch.push(n);if(l[k]<=TIEF)tief.push(n)}return {hoch,tief}}
/** Test access: set values directly (admin_dev only, checked by the host). */
export function setze(o,living){const s=stand(o),l={...s.stand.living};for(const k of Object.keys(TUGENDEN))if(Number.isFinite(living?.[k]))l[k]=Math.max(0,Math.min(100,Math.round(living[k])));return {...s,stand:{...s.stand,living:l}}}
