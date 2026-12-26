// Lock & Seal Engine, step 1 (decision 147). Rules only: no DOM, no clock, no Math.random.
// A lock has two independent ranks: mech (pins) and magie (rune circles). Everything grows out of the lock's id,
// so loading a save never rolls a new lock. Time runs in fixed steps, so the frame rate cannot change the difficulty.
// The mechanics are invented for the game and stylised; they do not teach how real locks are opened.
export const DT=1/120,TAU=Math.PI*2,ROEM=['–','I','II','III','IV','V'];
// pins per rank, half width of the shear zone, share of difficult springs. The lock has five chambers, so IV and V get narrower and quicker instead of longer.
export const MECH=Object.freeze([null,{name:'Einfach',stifte:[2,3],zone:.088,ruhe:.6,arten:['weich','weich','hart']},{name:'Gewöhnlich',stifte:[4,4],zone:.072,ruhe:.76,arten:['weich','hart','zaeh','zitter']},{name:'Schwer',stifte:[5,5],zone:.06,ruhe:.9,arten:['hart','zaeh','zitter','kerbe','weich']},{name:'Meisterlich',stifte:[5,5],zone:.053,ruhe:.98,arten:['hart','zaeh','zitter','kerbe','kerbe']},{name:'Legendär',stifte:[5,5],zone:.047,ruhe:1.05,arten:['zaeh','zitter','zitter','kerbe','kerbe']}]);
// every place in a seal lists the circles it may hold; the lock's id picks one. A sphere jump needs a second track inside it, a guard bays outside it.
export const MAGIE=Object.freeze([null,{name:'Einfach',kreise:[['gleichlauf']],toleranz:.4,halten:4.5},{name:'Gewöhnlich',kreise:[['gleichlauf'],['spiegel','gegenpol']],toleranz:.36,halten:5},{name:'Schwer',kreise:[['sphaere'],['waechter'],['spiegel','gegenpol']],toleranz:.34,halten:6},
 // IV and V (decision 151): narrower and quicker, the stone changes its colour (farben), lurkers fire into bays, mire slows down; the last circle is always the labyrinth
 {name:'Meisterlich',kreise:[['sphaere'],['spiegel','gegenpol'],['waechter'],['labyrinth']],farben:[0,2,0,0],toleranz:.3,halten:7,zehrt:4},{name:'Legendär',kreise:[['sphaere'],['waechter'],['spiegel','gegenpol'],['gleichlauf'],['labyrinth']],farben:[2,0,3,3,0],toleranz:.27,halten:8,zehrt:3.2}]);
export const FEDERN=Object.freeze({weich:'Weiche Feder: steigt gleichmäßig.',hart:'Harte Feder: wird oben immer langsamer.',zaeh:'Zähe Feder: hängt und ruckt.',zitter:'Zitternde Feder: schwingt auf und ab.',kerbe:'Falsche Kerbe: hält einmal zu früh an.'});
export const KREISE=Object.freeze({gleichlauf:{name:'Gleichlauf',text:'Halte den Kristall auf der wandernden Rune.'},spiegel:{name:'Spiegel',text:'Die Achse spiegelt deinen Kristall. Sein violettes Spiegelbild muss auf der Rune liegen.'},gegenpol:{name:'Gegenpol',text:'Halte den Kristall der Rune genau gegenüber. Sein Schatten auf der anderen Seite muss auf der Rune liegen.'},waechter:{name:'Wächterbahn',text:'Führe den Kristall in Pfeilrichtung einmal herum. Kommt ein Wächter, zieh ihn nach außen in eine Bucht.'},sphaere:{name:'Sphärensprung',text:'Halte den Kristall auf der Rune. Springt sie durch das Tor auf die andere Bahn, zieh ihn mit hinüber.'},labyrinth:{name:'Labyrinth',text:'Führe den Kristall durch die Lücken der drehenden Ringe bis zum Stein, bevor das Siegel verlischt.'}});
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
export const zielAn=(k,t)=>k.art==='spiegel'?2*k.achse-runeAn(k,t):k.art==='gegenpol'?runeAn(k,t)+Math.PI:runeAn(k,t);
// sphere jump: which of the two tracks the rune is on, when it jumps next and where the gate opens
export function sprung(k,t){const ganz=k.takte.reduce((a,b)=>a+b,0);let n=Math.floor(t/ganz)*k.takte.length,u=t-Math.floor(t/ganz)*ganz;for(const d of k.takte){if(u<d)return{bahn:n%2,seit:n?u:9,bis:d-u,tor:runeAn(k,t+d-u)};u-=d;n++}return{bahn:n%2,seit:0,bis:k.takte[0],tor:runeAn(k,t+k.takte[0])}}
export const SPRUNG_FRIST=.4,TOR_VORHER=1.2;
// guard's track: one way only. Distances run from the start (0) once around (TAU); bay 0 is the start itself.
export const WAECHTER=Object.freeze({tempo:1.6,bucht:.2,treffer:.25,leben:3});
export const waechterAn=(k,t)=>Array.from({length:k.wachen},(_,j)=>k.start+k.dreh*(k.abstand+j*TAU/k.wachen-k.lauf*t-k.schwank*(Math.sin(k.puls*t+k.phase)-Math.sin(k.phase))));
const wachbahn=(r,rang)=>{const n=rang>=3?5:4,b=[0];for(let i=1;i<n;i++)b.push(i*TAU/n+(r()-.5)*.36);const wachen=rang>=3?2:1,lauf=.62+.06*rang+r()*.12;return{buchten:b,wachen,lauf,abstand:1.9+r()*.7,schwank:lauf*.35}};
function kreis(r,art,i,M,rang){const wild=rang===3&&i>=1,ruhig=art==='sphaere'?.72:1,tempo=(.5+.12*i+.08*rang+r()*.12)*ruhig,puls=.7+r()*.35,k={art,start:r()*TAU,dreh:r()<.5?-1:1,tempo:wild?tempo*.8:tempo,puls,schwung:(wild?1.35:.35+.15*rang*ruhig)*tempo/puls,phase:r()*TAU,achse:r()*Math.PI,rune:Math.floor(r()*6),toleranz:M.toleranz,halten:M.halten};
 if(art==='sphaere')k.takte=Array.from({length:6},()=>2.3+r()*1.5);if(art==='waechter')Object.assign(k,wachbahn(r,rang));return k}
export const TEMPO_KRISTALL=6;

// ---- ranks IV and V. Everything below is a closed formula of time, like the rune itself.
// colours: the stone changes, the crystal has to follow within FARB_FRIST without leaving the rune
export const FARB_FRIST=1;
export function steinFarbe(k,t){if(!k.farben)return null;const ganz=k.farben.takte.reduce((a,b)=>a+b,0);let u=t%ganz,n=Math.floor(t/ganz)*k.farben.takte.length;for(const d of k.farben.takte){if(u<d)return{farbe:n%k.farben.zahl,seit:n?u:9,nr:n,bis:d-u};u-=d;n++}return{farbe:n%k.farben.zahl,seit:0,nr:n,bis:k.farben.takte[0]}}
// mire: stretches of a track that switch on and off; a (distance or angle), half width, rhythm
export const SCHLICK=Object.freeze({bremse:.45,vorher:.5});
export const schlickAn=(f,t)=>{const u=((t+f.versatz)%f.takt+f.takt)%f.takt,an=u<f.dauer;return{an,bis:an?f.dauer-u:f.takt-u}};
const imSchlick=(felder,x,t)=>!!felder?.some(f=>Math.abs(winkel(x-f.a))<f.halb&&schlickAn(f,t).an);
// lurkers circle outside the bays: they travel, take aim (the bay glows), then fire into it for two seconds. Bay 0 is never their target.
export const LAUERER=Object.freeze({fahrt:1.7,zielt:1.2,feuert:2});
export function lauererAn(k,j,t){const L=k.lauerer[j],orte=k.orte||k.buchten,Z=LAUERER.fahrt+LAUERER.zielt+LAUERER.feuert,m=L.folge.length,T=t+L.versatz,n=Math.floor(T/Z),u=T-n*Z,her=orte[L.folge[(n-1+m)%m]],ziel=L.folge[n%m],hin=orte[ziel];
 if(u<LAUERER.fahrt){const v=u/LAUERER.fahrt;return{weg:her+winkel(hin-her)*v*v*(3-2*v),ziel,phase:'fahrt',bis:LAUERER.fahrt-u}}return u<LAUERER.fahrt+LAUERER.zielt?{weg:hin,ziel,phase:'zielt',bis:LAUERER.fahrt+LAUERER.zielt-u}:{weg:hin,ziel,phase:'feuert',bis:Z-u}}
export const beschossen=(k,i,t)=>!!k.lauerer?.some((_,j)=>{const l=lauererAn(k,j,t);return l.phase==='feuert'&&l.ziel===i});
const sichereBucht=(k,i,t)=>{while(i>0&&beschossen(k,i,t))i--;return i};
// labyrinth: three lanes from the outside in, a turning wall with a gap inside each, bars across the lanes. The seal burns down like a fuse.
// Guards patrol a stretch of a lane; lurkers fire straight through all lanes. A hit costs time and throws the crystal one lane back.
export const LABYRINTH=Object.freeze({bahnen:3,tempo:1.9,abstand:.15,strafe:4,strahl:.15});
export const streifeAn=(s,t)=>s.mitte+s.weite*Math.sin(s.puls*t+s.phase);
export function irrGefahr(q,bahn,a,t,rand=0){if(q.streifen.some(s=>s.bahn===bahn&&Math.abs(winkel(streifeAn(s,t)-a))<WAECHTER.treffer*[.8,1,1.3][bahn]+rand))return'waechter';for(let j=0;j<q.lauerer.length;j++){const l=lauererAn(q,j,t);if(l.phase==='feuert'&&Math.abs(winkel(l.weg-a))<LABYRINTH.strahl+rand)return'strahl'}return null}
export const wandAn=(k,j,t)=>k.waende[j].luecken.map(a=>a+k.waende[j].v*t);
export const lueckeBei=(k,j,t,a,tol=1)=>wandAn(k,j,t).some(x=>Math.abs(winkel(x-a))<=k.waende[j].halb*tol);
const labyrinth=(r,rang)=>{const V=rang>4,z=()=>r()*TAU,feld=()=>({a:z(),halb:.34+r()*.12,takt:3+r()*1.2,dauer:1.6+r()*.5,versatz:r()*4}),
 riegel=[0,1,2].map(j=>{const a=z();return V&&j<2?[a,a+Math.PI*(.7+r()*.6)]:[a]}),
 // a patrol keeps to one stretch between two bars
 streifen=(V?[0,1]:[1]).map(bahn=>{const l=riegel[bahn].map(a=>(a%TAU+TAU)%TAU).sort((a,b)=>a-b),i=Math.floor(r()*l.length),lang=(l[i+1]??l[0]+TAU)-l[i],weite=Math.min(.95,lang/2-.35);return{bahn,mitte:l[i]+.35+weite+r()*Math.max(0,lang-.7-2*weite),weite,puls:.75+r()*.35,phase:z()}}),
 orte=Array.from({length:6},(_,i)=>i*TAU/6+(r()-.5)*.6);
 return{zeit:V?36:38,kurz:V?9:6,waende:[0,1,2].map(j=>({luecken:[z()],halb:(V?[.16,.2,.3]:[.18,.23,.34])[j],v:(r()<.5?-1:1)*((V?.2:.14)+r()*.12)})),riegel,schlick:[0,1,2].map(j=>Array.from({length:V&&j<2?2:1},feld)),
  streifen,orte,lauerer:Array.from({length:V?2:1},(_,j)=>{const folge=[];while(folge.length<6){const b=Math.floor(r()*6);if(b!==folge.at(-1)&&!(folge.length===5&&b===folge[0]))folge.push(b)}return{folge,versatz:j*2.4+r()*1.2}})}};
function kreis45(r,art,i,M,rang){const V=rang>4,ruhig=art==='sphaere'?.78:1,puls=.8+r()*.35,tempo=((V?.92:.84)+r()*.12)*ruhig,k={art,start:r()*TAU,dreh:r()<.5?-1:1,tempo,puls,schwung:(V?1.35:1.2)*tempo/puls,phase:r()*TAU,achse:r()*Math.PI,rune:Math.floor(r()*6),toleranz:M.toleranz,halten:M.halten,zehrt:M.zehrt};
 if(art==='sphaere')k.takte=Array.from({length:6},()=>(V?1.9:2.1)+r()*1.4);
 if(M.farben[i])k.farben={zahl:M.farben[i],takte:Array.from({length:6},()=>(V?2.6:3)+r()*1.6)};
 if(art==='waechter'){Object.assign(k,wachbahn(r,3));k.lauf*=V?1.08:1;k.lauerer=Array.from({length:V?2:1},(_,j)=>{const folge=[];while(folge.length<6){const b=1+Math.floor(r()*(k.buchten.length-1));if(b!==folge.at(-1)&&!(folge.length===5&&b===folge[0]))folge.push(b)}return{folge,versatz:j*2.4+r()*1.2}});
  k.schlick=Array.from({length:V?2:1},(_,j)=>({a:(j+.25+r()*.6)*TAU/(V?2:1.3),halb:.3,takt:3.4+r()*1.2,dauer:1.7+r()*.5,versatz:r()*4}))}
 if(art==='labyrinth')Object.assign(k,labyrinth(r,rang));return k}

const GEMERKT=new Map();
export function profil(id,{mech=0,magie=0}={}){
 mech=zahl(mech,MECH.length-1);magie=zahl(magie,MAGIE.length-1);if(magie>3){const k=mech+'|'+magie+'|'+id;if(!GEMERKT.has(k)){if(GEMERKT.size>7)GEMERKT.clear();GEMERKT.set(k,erzeuge(id,mech,magie))}return structuredClone(GEMERKT.get(k))}return erzeuge(id,mech,magie)}
function erzeuge(id,mech,magie){
 const r=wuerfel(hash('valcrest-schloss-1|'+id+'|'+mech+'|'+magie)),p={v:1,id:String(id),mech,magie,kreise:[],stifte:[]};
 if(magie)p.kreise=MAGIE[magie].kreise.map((w,i)=>{const art=w[Math.floor(r()*w.length)];let k=null,versuch=0;do{k=(magie>3?kreis45:kreis)(r,art,i,MAGIE[magie],magie);versuch++}while((art==='waechter'||art==='labyrinth')&&!passierbar(k)&&versuch<(magie>3?200:40));return k});
 if(mech){const M=MECH[mech],n=M.stifte[0]+Math.floor(r()*(M.stifte[1]-M.stifte[0]+1)),arten=M.arten.map(a=>[r(),a]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
  for(let i=0;i<n;i++){let s=null,versuch=0;do{s=stift(r,arten[i%arten.length],M);versuch++}while(!(fenster(s)?.dauer>=.15)&&versuch<60);p.stifte.push(s)}}
 return p}
// every pin leaves a window long enough to react to, every circle stays slower than the crystal
export function loesbar(p){if(!p.kreise.length&&!p.stifte.length)return false;if(p.stifte.some(s=>!(fenster(s)?.dauer>=.15)))return false;
 return p.kreise.every(k=>{if(k.art==='waechter'||k.art==='labyrinth')return passierbar(k);let v=0;for(let t=0;t<30;t+=.02)v=Math.max(v,Math.abs(zielAn(k,t+.02)-zielAn(k,t))/.02);return v<TEMPO_KRISTALL*.6&&k.toleranz>.15})}

// ---- a round. fort={kreise:n,stifte:[…]} are safeties already solved (from the save); grenze=errors allowed, 0 = none counted
export function runde(p,{hilfe=0,fort=null,grenze=0}={}){
 const h=Math.max(0,Math.min(1,Number(hilfe)||0)),n=zahl(fort?.kreise,p.kreise.length),fest=p.stifte.map((_,i)=>Array.isArray(fort?.stifte)&&fort.stifte.includes(i)),g={p,tol:1+.3*h,grenze,status:'spielt',fehler:0,rest:0,zeit:0,lupe:0,w:1,neu:[],kreis:n,
  k:null,stifte:p.stifte.map((s,i)=>({x:fest[i]?s.mitte:0,t:0,fest:fest[i],kerbe:0,warten:0})),halte:-1};if(n<p.kreise.length)neuerKreis(g);pruefe(g);g.neu.length=0;return g}
function neuerKreis(g){const k=g.p.kreise[g.kreis];if(k.art==='waechter'){g.k={t:0,sync:0,siegel:1,drin:false,je:false,a:k.start,weg:0,bucht:0,letzte:0,schutz:0,bahn:0};return}if(k.art==='labyrinth'){g.k={t:0,sync:0,siegel:1,drin:false,je:false,a:winkel(k.start),bahn:0,ruhe:0,schutz:0,strafe:0};if(Math.abs(winkel(g.k.a-k.riegel[0][0]))<.4)g.k.a=winkel(k.riegel[0][0]+.8);return}g.k={bahn:0,t:0,sync:0,siegel:1,drin:false,je:false,farbe:0,a:winkel(zielAn(k,0)+Math.PI*.6)}}
// the pins come first, the seal wakes once they all hold (decision 171)
export const teil=g=>g.status!=='spielt'?'offen':g.stifte.some(s=>!s.fest)?'stifte':'kreise';
export const fortschritt=g=>({kreise:g.kreis,stifte:g.stifte.flatMap((s,i)=>s.fest?[i]:[])});
function pruefe(g){if(g.status==='spielt'&&g.kreis>=g.p.kreise.length&&g.stifte.every(s=>s.fest)){g.status='offen';g.neu.push({art:'offen'})}}
export function druecke(g,i){if(teil(g)!=='stifte'||g.halte>=0||!g.stifte[i]||g.stifte[i].fest)return false;const s=g.stifte[i];g.halte=i;s.t=0;s.kerbe=s.x>g.p.stifte[i].halt?1:0;s.warten=0;return true}
// the host ends a round: too many mistakes, or no pick left
export function abbruch(g){if(g.status!=='spielt')return;g.status='verloren';g.halte=-1;g.neu.push({art:'verloren'})}
export function loslassen(g){const i=g.halte;if(i<0)return null;g.halte=-1;const s=g.stifte[i],q=g.p.stifte[i];if(imSpalt(q,s.x,g.tol)){s.fest=true;s.x=q.mitte;g.neu.push({art:'fest',i});pruefe(g);return'fest'}
 if(s.x>.14){g.fehler++;g.neu.push({art:'daneben',i,wie:s.x>q.mitte?'spaet':'frueh'});if(g.grenze&&g.fehler>=g.grenze)abbruch(g);return'daneben'}return'leer'}
// one way around, past the guards. Being caught costs a third of the seal and leads back to the last bay.
function wache(g,q,k,e){if(Number.isFinite(e.zu))k.je=true;if(!k.je)return;k.t+=DT*g.w;k.schutz=Math.max(0,k.schutz-DT);
 if(k.bucht>=0){k.weg+=Math.max(-2*DT,Math.min(2*DT,q.buchten[k.bucht]-k.weg));if(Number.isFinite(e.zu)&&!e.aus)k.bucht=-1}
 else if(Number.isFinite(e.zu)){const b=q.buchten.findIndex(x=>Math.abs(x-k.weg)<=WAECHTER.bucht);if(e.aus&&b>=0){if(k.bucht!==b&&b!==k.letzte)g.neu.push({art:'bucht',i:b});k.bucht=k.letzte=b}else{const d=winkel(e.zu-k.a)*q.dreh;if(d>.01)k.weg+=Math.min(WAECHTER.tempo*DT*(imSchlick(q.schlick,k.weg,k.t)?SCHLICK.bremse:1),d)}}
 k.a=q.start+q.dreh*k.weg;k.sync=Math.max(0,Math.min(1,k.weg/TAU));k.drin=k.bucht>=0;
 if(k.weg>=TAU){k.sync=1;g.kreis++;g.neu.push({art:'kreis',i:g.kreis-1});if(g.kreis<g.p.kreise.length)neuerKreis(g);else g.k=null;pruefe(g);return}
 if(k.bucht<0&&!k.schutz&&waechterAn(q,k.t).some(w=>Math.abs(winkel(w-k.a))<WAECHTER.treffer/g.tol))treffer(g,q,k,k.letzte,'waechter');
 else if(k.bucht>0&&!k.schutz&&beschossen(q,k.bucht,k.t))treffer(g,q,k,k.bucht-1,'strahl')}
function treffer(g,q,k,b,von){k.siegel-=1/WAECHTER.leben;k.bucht=k.letzte=sichereBucht(q,b,k.t);k.weg=q.buchten[k.letzte];k.a=q.start+q.dreh*k.weg;k.schutz=.6;g.neu.push({art:'getroffen',von});if(k.siegel<.01){g.fehler++;g.neu.push({art:'zurueck',i:g.kreis});neuerKreis(g)}}
// the labyrinth: along the lane towards the finger, inwards or outwards only where a gap passes
function irren(g,q,k,e){if(Number.isFinite(e.zu))k.je=true;if(!k.je)return;k.t+=DT*g.w;k.ruhe=Math.max(0,k.ruhe-DT);k.schutz=Math.max(0,k.schutz-DT);k.siegel=Math.max(0,1-(k.t+k.strafe)/q.zeit);
 if(Number.isFinite(e.zu)){k.a=winkel(k.a+schub(q,k.bahn,k.a,winkel(e.zu-k.a),k.t,DT));
  if(!k.ruhe&&Number.isInteger(e.bahn)&&e.bahn!==k.bahn){const rein=e.bahn>k.bahn,w=rein?k.bahn:k.bahn-1;if(w>=0&&lueckeBei(q,w,k.t,k.a,g.tol)){k.bahn+=rein?1:-1;k.ruhe=.22;g.neu.push({art:'tor',rein});if(k.bahn<LABYRINTH.bahnen)vomRiegel(q,k)}}}
 const von=k.bahn<LABYRINTH.bahnen&&!k.schutz&&irrGefahr(q,k.bahn,k.a,k.t);if(von){k.strafe+=LABYRINTH.strafe;k.schutz=1.4;k.ruhe=.4;if(k.bahn>0){k.bahn--;vomRiegel(q,k)}g.neu.push({art:'getroffen',von})}
 k.sync=k.bahn/LABYRINTH.bahnen;if(k.bahn>=LABYRINTH.bahnen){k.sync=1;g.kreis++;g.neu.push({art:'kreis',i:g.kreis-1});if(g.kreis<g.p.kreise.length)neuerKreis(g);else g.k=null;pruefe(g)}
 else if(k.siegel<=0){g.fehler++;g.neu.push({art:'zurueck',i:g.kreis});neuerKreis(g)}}
function vomRiegel(q,k){for(const s of q.riegel[k.bahn]){const d=winkel(k.a-s);if(Math.abs(d)<LABYRINTH.abstand)k.a=winkel(s+(d<0?-1:1)*LABYRINTH.abstand)}}
// how far one step leads along a lane: slower in the mire, never through a bar
function schub(q,bahn,a,d,t,dt){const s=Math.sign(d);let m=Math.min(Math.abs(d),LABYRINTH.tempo*(imSchlick(q.schlick[bahn],a,t)?SCHLICK.bremse:1)*dt);for(const b of q.riegel[bahn]){const x=((b-a)*s%TAU+TAU)%TAU-LABYRINTH.abstand;if(x<m&&x>-LABYRINTH.abstand*.5)m=Math.max(0,x)}return s*m}
// what a careful player would do right now; proves that a guard's track can be passed, and plays the tests
export function vorspiel(g){const q=g.p.kreise[g.kreis],k=g.k;if(q.art==='labyrinth')return irrweg(q,k);if(q.art==='waechter'&&q.lauerer)return fahre(q,k);if(q.art!=='waechter'){const f=steinFarbe(q,k.t+DT);return{zu:zielAn(q,k.t+DT),bahn:q.art==='sphaere'?sprung(q,k.t+DT).bahn:0,...(f?{farbe:f.farbe}:{})}}
 const vor=k.a+q.dreh*.7;if(k.bucht<0){const b=q.buchten.findIndex(x=>Math.abs(x-k.weg)<.09);return{zu:vor,aus:b>=0&&b!==k.letzte}}
 if(Math.abs(k.weg-q.buchten[k.bucht])>.02)return{zu:k.a,aus:true};const ziel=(q.buchten[k.bucht+1]??TAU)-k.weg;for(let u=0;u<=ziel/WAECHTER.tempo+.25;u+=.03){const a=k.a+q.dreh*Math.min(ziel,WAECHTER.tempo*u);if(waechterAn(q,k.t+u).some(w=>Math.abs(winkel(w-a))<WAECHTER.treffer+.12))return{zu:k.a,aus:true}}return{zu:vor,aus:false}}
// timetable for a track with lurkers: from which bay and moment is the goal still reached untouched? Worked out backwards once per circle.
const PLAN=new WeakMap(),PD=.05,PN=760;
function fahrplan(q){let P=PLAN.get(q);if(P)return P;const n=q.buchten.length,ok=[],los=[],W=[];for(let j=0;j<PN+80;j++)W.push(waechterAn(q,j*PD).map(w=>winkel((w-q.start)*q.dreh)));for(let i=0;i<=n;i++){ok.push(new Uint8Array(PN+82).fill(i===n?1:0));los.push(new Uint8Array(PN+82))}
 const sicher=Array.from({length:n},(_,i)=>{const a=new Uint8Array(PN+82);for(let j=0;j<PN+82;j++)a[j]=[-.1,0,.1,.2].some(d=>beschossen(q,i,Math.max(0,j*PD+d)))?0:1;return a});
 for(let j=PN;j>=0;j--)for(let i=n-1;i>=0;i--){let w=q.buchten[i],u=j;const ziel=q.buchten[i+1]??TAU;let frei=true;while(w<ziel&&u<PN+79){let nah=false;for(const x of W[u]){const d=Math.abs(x-w)%TAU;if(d<WAECHTER.treffer+.13||TAU-d<WAECHTER.treffer+.13)nah=true}if(nah){frei=false;break}w+=WAECHTER.tempo*(imSchlick(q.schlick,w,u*PD)?SCHLICK.bremse:1)*PD;u++}
  los[i][j]=frei&&w>=ziel&&ok[i+1][u]&&(i+1===n||sicher[i+1][u])?1:0;ok[i][j]=sicher[i][j]&&(los[i][j]||ok[i][j+1])?1:0}
 P={ok,los};PLAN.set(q,P);return P}
function fahre(q,k){const vor=k.a+q.dreh*.7;if(k.bucht<0){const b=q.buchten.findIndex(x=>Math.abs(x-k.weg)<.09);return{zu:vor,aus:b>=0&&b!==k.letzte}}if(Math.abs(k.weg-q.buchten[k.bucht])>.02)return{zu:k.a,aus:true};
 const P=fahrplan(q),j=Math.min(PN,Math.round(k.t/PD));return k.t<PN*PD&&P.los[k.bucht][j]||k.t>=PN*PD&&!waechterAn(q,k.t+.3).some(w=>Math.abs(winkel(w-k.a))<.9)||!P.ok[k.bucht][j]&&k.bucht>0&&beschossen(q,k.bucht,k.t+.35)?{zu:vor,aus:false}:{zu:k.a,aus:true}}
// the way through a labyrinth: earliest arrival from every lane, angle and moment, worked out backwards on a grid once per circle
const IA=66,ID=.05,IB=TAU/IA,IRR=new WeakMap();
function irrplan(q){let P=IRR.get(q);if(P)return P;const N=Math.ceil(q.zeit/ID),F=65535,T=new Uint16Array((N+2)*3*IA).fill(F),fest=new Uint8Array(3*IA),quer=new Uint8Array(3*IA);
 for(let l=0;l<3;l++)for(let i=0;i<IA;i++){const a=i*IB;fest[l*IA+i]=q.riegel[l].some(b=>Math.abs(winkel(b-a))<LABYRINTH.abstand+.02)?1:0}
 for(let n=N;n>=0;n--){const t=n*ID,strahl=[],streife=q.streifen.map(s=>[s.bahn,winkel(streifeAn(s,t))]),luecke=[0,1,2].map(j=>winkel(q.waende[j].luecken[0]+q.waende[j].v*t));for(let j=0;j<q.lauerer.length;j++)for(const d of [-.1,.15]){const l=lauererAn(q,j,Math.max(0,t+d));if(l.phase==='feuert')strahl.push(l.weg)}
  for(let l=2;l>=0;l--){const aktiv=q.schlick[l].filter(f=>schlickAn(f,t).an);for(let i=0;i<IA;i++){const o=l*IA+i,a=i*IB;if(fest[o]||strahl.some(b=>Math.abs(winkel(b-a))<LABYRINTH.strahl+.1)||streife.some(([b,w])=>b===l&&Math.abs(winkel(w-a))<WAECHTER.treffer*[.8,1,1.3][l]+.14))continue;
   const v=(n+1)*3*IA;let best=T[v+o];if(!(n%3)||!aktiv.some(f=>Math.abs(winkel(f.a-a))<f.halb+.05)){best=Math.min(best,T[v+l*IA+(i+1)%IA],T[v+l*IA+(i+IA-1)%IA])}
   if(Math.abs(winkel(luecke[l]-a))<q.waende[l].halb*.62)best=l===2?n:Math.min(best,T[v+(l+1)*IA+i]);T[n*3*IA+o]=best}}}
 P={T,N,fest,F};IRR.set(q,P);return P}
function irrweg(q,k){const P=irrplan(q),n=Math.min(P.N,Math.round(k.t/ID)),v=(n+1)*3*IA,l=k.bahn;let i=((Math.round(k.a/IB)%IA)+IA)%IA;if(P.fest[l*IA+i]){for(const d of [1,-1,2,-2])if(!P.fest[l*IA+(i+d+IA)%IA]){i=(i+d+IA)%IA;break}}
 const wert=(b,d)=>P.T[v+b*IA+(i+d+IA)%IA],hier=wert(l,0),re=wert(l,1),li=wert(l,-1);if(!k.ruhe&&lueckeBei(q,l,k.t,k.a,.8)&&(l===2||P.T[v+(l+1)*IA+i]<P.F))return{zu:k.a,bahn:l+1};
 // nothing planned from here (after a hit): away from the danger, then on towards the gap
 if(Math.min(hier,re,li)===P.F){const s=[1,-1].find(s=>!irrGefahr(q,l,k.a+s*.3,k.t+.2,.1))??1;return irrGefahr(q,l,k.a,k.t+.25,.15)?{zu:k.a+s*.5,bahn:l}:{zu:k.a,bahn:l}}
 return{zu:hier<=re&&hier<=li?k.a:k.a+(re<li?1:-1)*.24,bahn:l}}
function passierbar(k){const neu=k.art==='labyrinth'||!!k.lauerer;if(k.lauerer&&k.buchten&&!fahrplan(k).ok[0][0])return false;
 // ranks IV and V are tried at three paces, so that a pass never hangs on a single frame
 for(const halt of neu?[9,4,2,1]:[1]){const g=runde({v:1,id:'',mech:0,magie:1,kreise:[k],stifte:[]});let e=null;for(let n=0;n<(k.zeit?k.zeit*.6:neu?30:24)*120&&g.status==='spielt';n++){if(n%halt===0)e=vorspiel(g);schritt(g,e);if(g.neu.some(e=>e.art==='getroffen'))return false}if(g.status!=='offen'||halt===9&&k.kurz&&g.zeit<k.kurz)return false}return true}
// a spell of time: everything runs at LUPE speed except the pick and the player's own crystal
export const LUPE=.5;
export function zeitlupe(g,sek){if(g.status==='spielt')g.lupe=Math.max(g.lupe,sek)}
function schritt(g,e){g.zeit+=DT;g.w=g.lupe>0?LUPE:1;g.lupe=Math.max(0,g.lupe-DT);
 if(teil(g)==='kreise'){const q=g.p.kreise[g.kreis],k=g.k;if(q.art==='waechter')return wache(g,q,k,e);if(q.art==='labyrinth')return irren(g,q,k,e);if(q.farben&&Number.isInteger(e.farbe))k.farbe=e.farbe%q.farben.zahl;if(q.art==='sphaere'&&(e.bahn===0||e.bahn===1))k.bahn=e.bahn;if(Number.isFinite(e.zu)){const d=winkel(e.zu-k.a),m=TEMPO_KRISTALL*DT;k.a=winkel(k.a+Math.max(-m,Math.min(m,d)));k.je=true}
  if(!k.je)return;// the seal waits until the crystal is touched for the first time
  k.t+=DT*g.w;let drin=Math.abs(winkel(k.a-zielAn(q,k.t)))<=q.toleranz*g.tol;if(q.art==='sphaere'){const j=sprung(q,k.t);if(j.seit<DT*g.w)g.neu.push({art:'sprung'});drin=drin&&(k.bahn===j.bahn||j.seit<SPRUNG_FRIST*g.tol||j.bis<SPRUNG_FRIST*.6)}
  if(q.farben){const f=steinFarbe(q,k.t);if(f.seit<DT*g.w)g.neu.push({art:'farbe',farbe:f.farbe});drin=drin&&(k.farbe===f.farbe||f.seit<FARB_FRIST*g.tol)}if(drin!==k.drin){k.drin=drin;g.neu.push({art:drin?'gekoppelt':'verloren_kurz'})}
  k.sync=Math.max(0,Math.min(1,k.sync+(drin?DT/q.halten:-DT*g.w/q.halten*(q.art==='sphaere'?1.5:1/3))));k.siegel=Math.max(0,Math.min(1,k.siegel+(drin?DT/4:-DT*g.w/(q.zehrt||5))));
  if(k.sync>=1){g.kreis++;g.neu.push({art:'kreis',i:g.kreis-1});if(g.kreis<g.p.kreise.length)neuerKreis(g);else g.k=null;pruefe(g)}
  else if(k.siegel<=0){const a=k.a;g.fehler++;g.neu.push({art:'zurueck',i:g.kreis});neuerKreis(g);g.k.a=a}return}
 for(let i=0;i<g.stifte.length;i++){const s=g.stifte[i],q=g.p.stifte[i];if(s.fest)continue;if(g.halte===i){const vorher=s.kerbe;hebe(q,s,DT*g.w);if(!vorher&&s.kerbe)g.neu.push({art:'kerbe',i})}else if(s.x>0)s.x=Math.max(0,s.x-(1.2+q.kraft*2.2+s.x*3)*DT)}}
// e.zu: angle the finger points at, e.farbe: colour of the crystal, e.bahn: track 0 (outer) or 1 for a sphere jump, lane 0 to 3 (the stone) in a labyrinth, e.aus: finger outside the track (into a bay). A long gap (sleeping tab) is cut off, never replayed.
export function weiter(g,dt,e={}){if(g.status!=='spielt')return g;g.rest+=Math.max(0,Math.min(.1,dt));const kreis=g.kreis;while(g.rest>=DT&&g.status==='spielt'){g.rest-=DT;schritt(g,e);if(g.grenze&&g.fehler>=g.grenze&&g.status==='spielt')abbruch(g);if(g.kreis!==kreis){g.rest=0;break}}return g}// a finger that has just solved a circle must not already steer in the next one
