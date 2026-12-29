// Picking pockets (decision 157). Rules only: no DOM, no clock, no Math.random.
// Two parts, after the author's model Kingdom Come: Deliverance 2. First the thief feels for the pocket: every moment buys
// time for the second part, but the victim grows suspicious. Then the pocket lies open as a dial; the thief fetches things
// and must be back out through the opening before the time is up. A pocket grows out of its id, so loading never rolls anew.
import {hash,wuerfel} from '../schloss/schloss.mjs';
export const DT=1/120,ROEM=['–','I','II','III'];
export const RANG=Object.freeze([null,{name:'Leicht',plaetze:7,beute:3,arglos:5.4,zucken:.08},{name:'Wachsam',plaetze:8,beute:4,arglos:4.5,zucken:.12},{name:'Misstrauisch',plaetze:9,beute:5,arglos:3.7,zucken:.16}]);
// name, picture, seconds to lift it, worth in copper from–to
export const DINGE=Object.freeze({kupfer:['Kupfermünzen','muenzen',.6,8,16],silber:['Silbermünzen','silber',.9,24,44],tuch:['Seidentuch','tuch',.7,12,22],ring:['Ring','item_ring',1.2,40,70],amulett:['Amulett','item_talisman',1.5,55,90],messer:['Taschenmesser','item_dolch',1.1,20,36],siegel:['Siegelstein','item_runenstein',1.8,80,120],glocke:['Glöckchen','glocke',1,0,0]});
const TOPF=[null,['kupfer','kupfer','tuch','messer','silber'],['kupfer','silber','tuch','ring','messer','silber'],['silber','silber','ring','amulett','siegel','ring']];
export const MARKE=.8,SCHRITT=.3,ZEIT_GRUND=1.3,ZEIT_JE=2.1,ZEIT_MAX=12;
const mische=(r,l)=>l.map(x=>[r(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
export function profil(id,rang,{puppe=false}={}){rang=[1,2,3].includes(rang)?rang:1;const R=RANG[rang],r=wuerfel(hash('valcrest-tasche-1|'+id+'|'+rang+'|'+puppe)),p={v:1,id:String(id),rang,puppe:!!puppe,arglos:R.arglos*(.92+r()*.16),puls:2.4+r()*1.4,phase:r()*6.283,zucken:R.zucken,plaetze:Array(R.plaetze).fill(null)};
 const orte=mische(r,Array.from({length:R.plaetze-1},(_,i)=>i+1)).slice(0,R.beute),waren=puppe?Array(R.beute).fill('glocke'):mische(r,TOPF[rang]).slice(0,R.beute);
 orte.forEach((o,i)=>{const [,,dauer,von,bis]=DINGE[waren[i]];p.plaetze[o]={ding:waren[i],dauer:+(dauer*(.9+r()*.25)).toFixed(2),wert:Math.round(von+r()*(bis-von))}});return p}
const eins=v=>Math.max(0,Math.min(1,Number(v)||0));
// koennen: finger (lift faster), still (the victim stays calm longer), blick (see into neighbouring places), ausrede (number of excuses),
// kniff (trick Federgriff), gespuer (talent rank: 1 and 2 feel that many places further, 3 knows the whole pocket), schleier (the thief is invisible)
export function runde(p,k={}){return{p,k:{finger:eins(k.finger),still:eins(k.still),blick:eins(k.blick),ausrede:Math.max(0,Math.min(2,Math.floor(Number(k.ausrede)||0))),kniff:!!k.kniff,ablenk:Math.sign(Number(k.ablenk)||0),gespuer:Math.max(0,Math.min(3,Math.floor(Number(k.gespuer)||0))),schleier:!!k.schleier},lupe:0,teil:'fuehlen',status:'spielt',t:0,argwohn:0,gesamt:0,zeit:0,pos:0,ziel:0,lauf:0,richtung:0,fort:p.plaetze.map(()=>0),geholt:[],gesehen:p.plaetze.map((_,i)=>i===0),rest:0,neu:[]}}
export const argwohnAn=(p,k,t)=>t<=0?0:Math.max(0,t/(p.arglos*(1+.35*k.still)*(k.schleier?1.35:1)*(1+.25*(k.ablenk||0)))+p.zucken*Math.min(1,t)*Math.sin(p.puls*t+p.phase));
export const zeitFuer=t=>t<MARKE?0:Math.min(ZEIT_MAX,ZEIT_GRUND+ZEIT_JE*t);
export const dauerVon=(g,i)=>{const x=g.p.plaetze[i];return x?x.dauer*(1-.3*g.k.finger)*(g.k.kniff?.9:1):0};
export const sicht=g=>g.k.gespuer>=3?g.p.plaetze.length:Math.max(g.k.gespuer,g.k.blick>=.5||g.k.kniff?1:0);
// the time loop: clock and suspicion run at half speed, the thief's own hand does not
export const LUPE=.5;export function zeitlupe(g,sek){if(g.status==='spielt')g.lupe=Math.max(g.lupe,sek)}
const sieh=g=>{const n=g.p.plaetze.length;const w=Math.min(n,sicht(g));for(let d=-w;d<=w;d++)g.gesehen[(g.pos+d+2*n)%n]=true};
export const beute=g=>g.geholt.reduce((s,i)=>s+g.p.plaetze[i].wert,0);
const ende=(g,s)=>{g.status=s;g.neu.push({art:s})};
export function oeffne(g){if(g.teil!=='fuehlen'||g.status!=='spielt')return false;if(g.t<MARKE){g.t=0;g.argwohn=0;g.neu.push({art:'zukurz'});return false}g.gesamt=g.zeit=zeitFuer(g.t);g.teil='greifen';sieh(g);g.neu.push({art:'auf'});return true}
function weg(n,von,zu){const v=(zu-von+n)%n;return v===0?0:v<=n/2?1:-1}
function schritt(g,e){const w=g.lupe>0?LUPE:1;g.lupe=Math.max(0,g.lupe-DT);
 if(g.teil==='fuehlen'){if(!e.halten)return;g.t+=DT;g.argwohn=argwohnAn(g.p,g.k,g.t);if(g.argwohn>=1){if(g.k.ausrede){g.k.ausrede--;g.t*=.55;g.argwohn=argwohnAn(g.p,g.k,g.t);g.neu.push({art:'ausrede'})}else ende(g,'erwischt')}return}
 g.zeit=Math.max(0,g.zeit-DT*w);if(g.zeit<=0)return ende(g,'erwischt');
 const n=g.p.plaetze.length,z=Number.isInteger(e.zu)&&e.zu>=0&&e.zu<n?e.zu:g.pos;
 if(g.lauf>0){g.lauf-=DT;if(g.lauf<=1e-9){g.lauf=0;g.pos=(g.pos+g.richtung+n)%n;sieh(g);g.neu.push({art:'platz',i:g.pos});if(g.pos===0&&z===0&&e.raus)return ende(g,'fertig')}return}
 if(z!==g.pos){g.richtung=weg(n,g.pos,z);g.lauf=SCHRITT*(1-.2*g.k.finger);return}
 if(g.pos===0){if(e.raus)ende(g,'fertig');return}
 if(e.halten&&g.p.plaetze[g.pos]&&!g.geholt.includes(g.pos)){g.fort[g.pos]+=DT;if(g.fort[g.pos]>=dauerVon(g,g.pos)){g.geholt.push(g.pos);g.neu.push({art:'geholt',i:g.pos})}}}
// e.halten: finger is down, e.zu: place the hand moves to, e.raus: leave through the opening once there
export function weiter(g,dt,e={}){if(g.status!=='spielt')return g;g.rest+=Math.max(0,Math.min(.1,dt));while(g.rest>=DT&&g.status==='spielt'){g.rest-=DT;schritt(g,e)}return g}
// what a careful thief does: shortest useful round, home in time; proves that a pocket can be played
export function vorspiel(g){if(g.teil==='fuehlen')return{halten:true};const n=g.p.plaetze.length,m=(a,b)=>{const d=Math.abs(a-b);return Math.min(d,n-d)*SCHRITT},pos=g.pos;
 const o=g.p.plaetze.flatMap((x,i)=>x&&!g.geholt.includes(i)?[i]:[]).filter(i=>m(pos,i)+dauerVon(g,i)-g.fort[i]+m(i,0)+SCHRITT+.15<g.zeit).sort((a,b)=>m(pos,a)-m(pos,b)||a-b)[0];return o==null?{zu:0,raus:true}:{zu:o,halten:pos===o}}
export const echt=(g,id,rang,puppe)=>g?.status==='fertig'&&JSON.stringify(g.p)===JSON.stringify(profil(id,rang,{puppe}));
