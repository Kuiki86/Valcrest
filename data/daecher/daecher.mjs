/* Über die Dächer (Entscheidung 182): das Geschicklichkeitsspiel zur Lektion „Dachläufer“ bei Krähe Lin. Reine Regeln mit festem Zeitschritt;
   data/daecher/daecher-ansicht.mjs zeichnet nur. Zwischen den Dächern liegen Balken, Leinen und Lücken. Links und rechts halten das
   Gleichgewicht und bringen den Helden voran, Loslassen heißt stehen bleiben, Ducken legt den Schwerpunkt tief. */
const F=Object.freeze;
export const DT=1/60,WUCHT=3.6,HALTE=3,ROEM=F(['I','II','III']),SCHUB=3.4,FENSTER=.30,FLUG=.95;
/* Zeichen im Holz: Nur was quer zur Faser läuft, fault oder schon durchhängt, bricht. Risse längs der Faser sind harmlos. */
export const HOLZ=F({glatt:F({haelt:true,n:'glattes Holz'}),laengs:F({haelt:true,n:'ein Riss längs der Faser'}),ast:F({haelt:true,n:'ein fester Astknoten'}),quer:F({haelt:false,n:'ein Riss quer zur Faser'}),moder:F({haelt:false,n:'weiches, graues Holz mit Pilz'}),biegt:F({haelt:false,n:'der Balken hängt schon durch'})});
/* art: balken | leine | sprung. lang: Weg in Schritten. kipp: wie schnell man kippt. wind: Böen auf diesem Stück. */
export const STUFEN=F([null,
 F({name:'Balken und Risse',lehre:'Sieh dir das Holz an, bevor du es betrittst. Ein Riss quer zur Faser bricht.',teile:F([F({art:'balken',zahl:2,lang:4.2,kipp:3}),F({art:'balken',zahl:3,lang:5,kipp:3.6}),F({art:'balken',zahl:3,lang:5.6,kipp:4.2})]),holz:F(['quer'])}),
 F({name:'Wäscheleinen im Wind',lehre:'Eine Leine schwankt stärker. Kommt eine Bö, dann mach dich klein.',teile:F([F({art:'leine',lang:4.4,kipp:4.4}),F({art:'balken',zahl:3,lang:5.4,kipp:3.8,wind:1}),F({art:'leine',lang:5,kipp:4.6,wind:1})]),holz:F(['quer','moder'])}),
 F({name:'Bis zum Hafen',lehre:'Alles zusammen, und zwei Lücken ohne Balken. Roll dich ab, sobald du aufkommst.',teile:F([F({art:'balken',zahl:3,lang:5.6,kipp:4.2,wind:1}),F({art:'sprung'}),F({art:'leine',lang:5.2,kipp:4.8,wind:1}),F({art:'sprung'})]),holz:F(['quer','moder','biegt'])})]);
function zufall(t){let n=2166136261;for(const c of String(t))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let x=Math.imul(n^n>>>15,1|n);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}
export function runde(id,stufe){const q=STUFEN[stufe];if(!q)return null;const r=zufall('dach|'+id+'|'+stufe),z=n=>Math.floor(r()*n),gut=['glatt','laengs','ast'];
 const teile=q.teile.map(t=>{const o={...t,wellen:[r()*7,r()*7,.7+r()*.4],boeen:[]};if(t.art==='balken'){const fest=z(t.zahl);o.balken=Array.from({length:t.zahl},(_,i)=>({holz:i===fest?gut[z(3)]:q.holz[z(q.holz.length)],weg:false}));/* an honest look decides: a harmless crack lies beside the bad one */if(t.zahl>2&&o.balken[fest].holz==='glatt'&&r()<.6)o.balken[fest].holz='laengs'}
  if(t.wind)for(let s=1.6+r()*.8;s<60;s+=3.4+r()*1.2)o.boeen.push({ab:s,bis:s+1.1,richtung:r()<.5?-1:1});return o});
 return{id:String(id),stufe,teile,i:0,phase:'dach',bahn:0,t:0,zeit:0,weg:0,neig:0,dreh:0,halt:HALTE,status:'active',stuerze:0,sauber:0,neu:[],flug:0,rolle:null,stange:false}}
export const teil=g=>g.teile[g.i];
export const bahnen=g=>teil(g)?.art==='balken'?teil(g).balken.length:1;
/** Choosing a beam from the edge of the roof. */
export function waehle(g,d){if(g.status!=='active'||g.phase!=='dach'||teil(g).art!=='balken')return false;const n=g.bahn+Math.sign(d);if(n<0||n>=bahnen(g))return false;g.bahn=n;return true}
export function los(g){if(g.status!=='active'||g.phase!=='dach')return false;const t=teil(g);if(t.art==='balken'&&t.balken[g.bahn].weg)return false;g.zeit=0;g.weg=0;g.neig=0;g.dreh=0;if(t.art==='sprung'){g.phase='sprung';g.flug=0;g.rolle=null;g.neu.push({art:'sprung'})}else{g.phase='weg';g.neu.push({art:'los'})}return true}
/** The gust that blows now, or the one that is about to. */
export function wind(g){if(g.phase!=='weg')return null;for(const b of teil(g).boeen){if(g.zeit>=b.ab&&g.zeit<b.bis)return{...b,da:true};if(g.zeit>=b.ab-.9&&g.zeit<b.ab)return{...b,da:false}}return null}
/** Rolling off: only the moment of touching down counts. */
export function rolle(g){if(g.phase!=='sprung'||g.rolle!==null)return false;const d=g.flug-FLUG;g.rolle=Math.abs(d)<=FENSTER/2?'gut':'falsch';g.neu.push({art:'rolle',gut:g.rolle==='gut'});return true}
function sturz(g,grund){g.stuerze++;g.halt--;g.phase='dach';g.neig=0;g.dreh=0;g.weg=0;g.zeit=0;g.neu.push({art:'sturz',grund});if(g.halt<1){g.status='failed';g.neu.push({art:'ende'})}}
function drueben(g){g.i++;g.phase='dach';g.bahn=0;g.weg=0;g.neig=0;g.dreh=0;g.zeit=0;g.neu.push({art:'dach'});if(g.i>=g.teile.length){g.i=g.teile.length-1;g.phase='ziel';g.status='passed';g.neu.push({art:'ende'})}}
/** One fixed step. seite: -1, 0, 1; tief: ducking. Leaning is an upside-down pendulum: the further it tips, the faster it goes. */
export function schritt(g,seite=0,tief=false,dt=DT){if(g.status!=='active')return g;g.t+=dt;g.tief=!!tief&&g.phase==='weg';
 if(g.phase==='sprung'){g.flug+=dt;if(g.flug>FLUG+FENSTER/2){if(g.rolle==='gut'){g.sauber++;drueben(g)}else{/* Ein harter Aufprall kostet Halt, drüben ist er trotzdem. */g.halt--;g.stuerze++;g.neu.push({art:'hart'});if(g.halt<1){g.status='failed';g.neu.push({art:'ende'})}else drueben(g)}}return g}
 if(g.phase!=='weg')return g;const t=teil(g),s=Math.sign(seite),b=wind(g),[p,q,f]=t.wellen;g.zeit+=dt;
 /* Auf festem Holz richtet sich auf, wer stehen bleibt; eine Leine steht nie ganz still. */
 const kipp=t.kipp*(g.stange?.7:1)*(tief?.42:1)*(s?1:t.art==='leine'?.3:-.12),stoss=(.34*Math.sin(g.zeit*2.1*f+p)+.22*Math.sin(g.zeit*3.7*f+q))*(t.art==='leine'?1.45:1)*(s?1:.35)*(tief?.6:1),boe=b?.da?b.richtung*WUCHT*(tief?.3:1)*(g.stange?.75:1):0;
 g.dreh+=(kipp*g.neig+stoss+boe+s*SCHUB*(tief?.8:1))*dt;g.dreh*=Math.exp(-(s?1.5:2.4)*dt);g.neig+=g.dreh*dt;
 if(s)g.weg+=dt*(tief?.62:1.25);
 if(t.art==='balken'&&!HOLZ[t.balken[g.bahn].holz].haelt&&g.weg>t.lang*.32){t.balken[g.bahn].weg=true;const alt=g.bahn;sturz(g,'bricht');if(g.status==='active'){const n=t.balken.findIndex(x=>!x.weg);g.bahn=n<0?alt:n}return g}
 if(Math.abs(g.neig)>=1){sturz(g,b?.da?'wind':'kippt');return g}
 if(g.weg>=t.lang)drueben(g);return g}
export const echt=(g,id,stufe)=>g?.status==='passed'&&g.id===String(id)&&g.stufe===stufe&&g.halt>0&&g.t>=STUFEN[stufe].teile.reduce((s,t)=>s+(t.lang?t.lang/1.25:FLUG),0)-.5;
/** A player for the tests: sees everything late, picks the beam by its marks if klug. */
export function probe(id,stufe,{verzug=.2,vor=.2,klug=true,duckt=true,stange=false,max=120}={}){const g=runde(id,stufe),alt=[];g.stange=stange;while(g.status==='active'&&g.t<max){g.neu.length=0;if(g.phase==='dach'){const t=teil(g);alt.length=0;if(t.art==='balken'&&klug)g.bahn=t.balken.findIndex(b=>HOLZ[b.holz].haelt&&!b.weg);if(!los(g))break;continue}
  if(g.phase==='sprung'){if(g.rolle===null&&g.flug>=FLUG-.08+Math.max(0,verzug-.25))rolle(g);schritt(g);continue}
  const w=wind(g);alt.push([g.neig+g.dreh*vor,duckt&&!!w]);const [x,d]=alt[Math.max(0,alt.length-1-Math.round(verzug/DT))];schritt(g,x>0?-1:1,d)}
 return g}
