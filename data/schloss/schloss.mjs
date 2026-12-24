// Lock & Seal Engine, step 1 (decision 147). Rules only: no DOM, no clock, no Math.random.
// A lock has two independent ranks: mech (pins) and magie (rune circles). Everything grows out of the lock's id,
// so loading a save never rolls a new lock. Time runs in fixed steps, so the frame rate cannot change the difficulty.
// The mechanics are invented for the game and stylised; they do not teach how real locks are opened.
export const DT=1/120,TAU=Math.PI*2,ROEM=['–','I','II','III','IV','V'];
// pins per rank, half width of the shear zone, share of difficult springs. IV and V wait for the author's approval.
export const MECH=Object.freeze([null,{name:'Einfach',stifte:[2,3],zone:.088,ruhe:.6,arten:['weich','weich','hart']},{name:'Gewöhnlich',stifte:[4,4],zone:.072,ruhe:.76,arten:['weich','hart','zaeh','zitter']},{name:'Schwer',stifte:[5,5],zone:.06,ruhe:.9,arten:['hart','zaeh','zitter','kerbe','weich']}]);
export const MAGIE=Object.freeze([null,{name:'Einfach',kreise:['gleichlauf'],toleranz:.4,halten:4.5},{name:'Gewöhnlich',kreise:['gleichlauf','spiegel'],toleranz:.36,halten:5},{name:'Schwer',kreise:['gleichlauf','spiegel','gleichlauf'],toleranz:.32,halten:5.5}]);
export const FEDERN=Object.freeze({weich:'Weiche Feder: steigt gleichmäßig.',hart:'Harte Feder: wird oben immer langsamer.',zaeh:'Zähe Feder: hängt und ruckt.',zitter:'Zitternde Feder: schwingt auf und ab.',kerbe:'Falsche Kerbe: hält einmal zu früh an.'});
export const KREISE=Object.freeze({gleichlauf:{name:'Gleichlauf',text:'Halte den Kristall auf der wandernden Rune.'},spiegel:{name:'Spiegel',text:'Die Achse spiegelt deinen Kristall. Sein violettes Spiegelbild muss auf der Rune liegen.'}});
export function hash(s){let h=2166136261;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0}
export function wuerfel(seed){let a=seed>>>0;return()=>{a=a+0x6d2b79f5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const winkel=a=>{a=(a+Math.PI)%TAU;return(a<0?a+TAU:a)-Math.PI};
const zahl=(v,n)=>Number.isInteger(v)&&v>=0&&v<=n?v:0;

// ---- pins: an abstract Hooke spring, pushed from below
const druck=(s,x,t)=>{let v=(s.kraft-x)*s.takt;if(s.art==='zaeh')v*=Math.sin(t*s.puls+s.phase)>-.1?1.75:.12;if(s.art==='zitter')v=v*.8+s.stoss*Math.sin(t*s.puls+s.phase);return v};
export function hebe(s,z,dt){// one fixed step while the pick pushes; z={x,t,kerbe}
 if(s.art==='kerbe'&&!z.kerbe&&z.x>=s.halt){z.kerbe=1;z.warten=.38}
 if(z.warten>0){z.warten-=dt;return z}
 z.t+=dt;z.x=Math.max(0,Math.min(1,z.x+druck(s,z.x,z.t)*dt));return z}
export const imSpalt=(s,x,tol=1)=>Math.abs(x-s.mitte)<=s.zone*tol;
// how long the first pass through the shear zone lasts, and when it starts
export function fenster(s,tol=1){const z={x:0,t:0};let an=null,t=0;while(t<6){hebe(s,z,DT);t+=DT;const drin=imSpalt(s,z.x,tol);if(drin&&an===null)an=t;if(!drin&&an!==null)return{an,dauer:t-an};if(z.x>=1)break}return an===null?null:{an,dauer:t-an}}
function stift(r,art,{zone,ruhe}){const grund={weich:[1.5,.9],hart:[1.14,1.5],zaeh:[1.4,.85],zitter:[1.4,.8],kerbe:[1.4,.85]}[art];
 return{art,mitte:.5+r()*.27,zone,kraft:grund[0]*(.97+r()*.06),takt:grund[1]*ruhe*(.88+r()*.24),puls:art==='zitter'?7+r()*2.5:6+r()*2,phase:r()*TAU,stoss:(.75+r()*.2)*ruhe,halt:.24+r()*.14}}

// ---- circles: the rune's path is a closed formula of time
export const runeAn=(k,t)=>k.start+k.dreh*(k.tempo*t+k.schwung*(Math.sin(k.puls*t+k.phase)-Math.sin(k.phase)));
export const zielAn=(k,t)=>k.art==='spiegel'?2*k.achse-runeAn(k,t):runeAn(k,t);
function kreis(r,art,i,M,rang){const wild=rang===3&&i>=1;const tempo=.5+.12*i+.08*rang+r()*.12,puls=.7+r()*.35;return{art,start:r()*TAU,dreh:r()<.5?-1:1,tempo:wild?tempo*.8:tempo,puls,schwung:(wild?1.35:.35+.15*rang)*tempo/puls,phase:r()*TAU,achse:r()*Math.PI,rune:Math.floor(r()*6),toleranz:M.toleranz,halten:M.halten}}
export const TEMPO_KRISTALL=6;

export function profil(id,{mech=0,magie=0}={}){
 mech=zahl(mech,MECH.length-1);magie=zahl(magie,MAGIE.length-1);const r=wuerfel(hash('valcrest-schloss-1|'+id+'|'+mech+'|'+magie)),p={v:1,id:String(id),mech,magie,kreise:[],stifte:[]};
 if(magie)p.kreise=MAGIE[magie].kreise.map((a,i)=>kreis(r,a,i,MAGIE[magie],magie));
 if(mech){const M=MECH[mech],n=M.stifte[0]+Math.floor(r()*(M.stifte[1]-M.stifte[0]+1)),arten=M.arten.map(a=>[r(),a]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
  for(let i=0;i<n;i++){let s=null,versuch=0;do{s=stift(r,arten[i%arten.length],M);versuch++}while(!(fenster(s)?.dauer>=.15)&&versuch<60);p.stifte.push(s)}}
 return p}
// every pin leaves a window long enough to react to, every circle stays slower than the crystal
export function loesbar(p){if(!p.kreise.length&&!p.stifte.length)return false;if(p.stifte.some(s=>!(fenster(s)?.dauer>=.15)))return false;
 return p.kreise.every(k=>{let v=0;for(let t=0;t<30;t+=.02)v=Math.max(v,Math.abs(zielAn(k,t+.02)-zielAn(k,t))/.02);return v<TEMPO_KRISTALL*.6&&k.toleranz>.15})}

// ---- a round. fort={kreise:n,stifte:[…]} are safeties already solved (from the save); grenze=errors allowed, 0 = none counted
export function runde(p,{hilfe=0,fort=null,grenze=0}={}){
 const h=Math.max(0,Math.min(1,Number(hilfe)||0)),n=zahl(fort?.kreise,p.kreise.length),fest=p.stifte.map((_,i)=>Array.isArray(fort?.stifte)&&fort.stifte.includes(i)),g={p,tol:1+.3*h,grenze,status:'spielt',fehler:0,rest:0,zeit:0,neu:[],kreis:n,
  k:null,stifte:p.stifte.map((s,i)=>({x:fest[i]?s.mitte:0,t:0,fest:fest[i],kerbe:0,warten:0})),halte:-1};if(n<p.kreise.length)neuerKreis(g);pruefe(g);g.neu.length=0;return g}
function neuerKreis(g){const k=g.p.kreise[g.kreis];g.k={t:0,sync:0,siegel:1,drin:false,je:false,a:winkel(zielAn(k,0)+Math.PI*.6)}}
export const teil=g=>g.status!=='spielt'?'offen':g.kreis<g.p.kreise.length?'kreise':'stifte';
export const fortschritt=g=>({kreise:g.kreis,stifte:g.stifte.flatMap((s,i)=>s.fest?[i]:[])});
function pruefe(g){if(g.status==='spielt'&&g.kreis>=g.p.kreise.length&&g.stifte.every(s=>s.fest)){g.status='offen';g.neu.push({art:'offen'})}}
export function druecke(g,i){if(teil(g)!=='stifte'||g.halte>=0||!g.stifte[i]||g.stifte[i].fest)return false;const s=g.stifte[i];g.halte=i;s.t=0;s.kerbe=s.x>g.p.stifte[i].halt?1:0;s.warten=0;return true}
export function loslassen(g){const i=g.halte;if(i<0)return null;g.halte=-1;const s=g.stifte[i],q=g.p.stifte[i];if(imSpalt(q,s.x,g.tol)){s.fest=true;s.x=q.mitte;g.neu.push({art:'fest',i});pruefe(g);return'fest'}
 if(s.x>.14){g.fehler++;g.neu.push({art:'daneben',i,wie:s.x>q.mitte?'spaet':'frueh'});if(g.grenze&&g.fehler>=g.grenze){g.status='verloren';g.neu.push({art:'verloren'})}return'daneben'}return'leer'}
function schritt(g,e){g.zeit+=DT;
 if(teil(g)==='kreise'){const q=g.p.kreise[g.kreis],k=g.k;if(Number.isFinite(e.zu)){const d=winkel(e.zu-k.a),m=TEMPO_KRISTALL*DT;k.a=winkel(k.a+Math.max(-m,Math.min(m,d)));k.je=true}
  if(!k.je)return;// the seal waits until the crystal is touched for the first time
  k.t+=DT;const drin=Math.abs(winkel(k.a-zielAn(q,k.t)))<=q.toleranz*g.tol;if(drin!==k.drin){k.drin=drin;g.neu.push({art:drin?'gekoppelt':'verloren_kurz'})}
  k.sync=Math.max(0,Math.min(1,k.sync+(drin?DT/q.halten:-DT/(q.halten*3))));k.siegel=Math.max(0,Math.min(1,k.siegel+(drin?DT/4:-DT/5)));
  if(k.sync>=1){g.kreis++;g.neu.push({art:'kreis',i:g.kreis-1});if(g.kreis<g.p.kreise.length)neuerKreis(g);else g.k=null;pruefe(g)}
  else if(k.siegel<=0){const a=k.a;g.fehler++;g.neu.push({art:'zurueck',i:g.kreis});neuerKreis(g);g.k.a=a}return}
 for(let i=0;i<g.stifte.length;i++){const s=g.stifte[i],q=g.p.stifte[i];if(s.fest)continue;if(g.halte===i){const vorher=s.kerbe;hebe(q,s,DT);if(!vorher&&s.kerbe)g.neu.push({art:'kerbe',i})}else if(s.x>0)s.x=Math.max(0,s.x-(1.2+q.kraft*2.2+s.x*3)*DT)}}
// e.zu: angle the finger points at. A long gap (sleeping tab) is cut off, never replayed.
export function weiter(g,dt,e={}){if(g.status!=='spielt')return g;g.rest+=Math.max(0,Math.min(.1,dt));while(g.rest>=DT&&g.status==='spielt'){g.rest-=DT;schritt(g,e)}return g}
