/* Schattengang (Entscheidung 181): das Schleichspiel zur Lektion bei Krähe Lin. Reine Regeln mit festem Zeitschritt, ohne Zufall und Uhr;
   data/schatten/schatten-ansicht.mjs zeichnet nur. Eine Wache sieht, was im Licht steht, und hört, was laut ist. Wer entdeckt wird, hat
   noch nicht verloren: Die Wache sucht dort, wo sie zuletzt etwas bemerkt hat. Erst wenn sie den Helden erreicht, beginnt der Raum neu. */
const F=Object.freeze;
export const DT=1/30,LEISE=1.25,GEHEN=2.5,STEINE=2,ROEM=F(['I','II','III']);
/* Boden: Geräusch als Hörweite in Feldern beim Gehen. Schleichen macht ein Drittel davon. */
export const BODEN=F({',':F({n:'Stroh',laut:1.1}),'.':F({n:'Pflaster',laut:2.6}),'=':F({n:'Bohlen',laut:4.2}),';':F({n:'Schutt',laut:6})});
const DING=F({K:'kiste',F:'fass',H:'heu',C:'karren',L:'laterne',N:'netz'});
/* boden: worauf Dinge, Start und Ziel stehen. wachen: Wegpunkte [x,y,Pause]. taub/blind: Das übt der Raum gerade nicht. */
export const RAEUME=F([
 F({name:'Der Laternenhof',lehre:'Hier zählt nur das Licht. Der Wächter pfeift so laut, dass er dich nicht hört.',taub:true,boden:'.',karte:F([
  'K.....K....Z.',
  '..L...K......',
  '......K..KK..',
  '..KK.......L.',
  '..K.....F....',
  '.......KK....',
  'KK..L..K...K.',
  '...........K.',
  '..H........K.',
  '..H..KK..L...',
  '.....K.......',
  '.S......HH..K',
  '.........H..K']),wachen:F([F([F([9,1,1.4]),F([9,7,1.4])]),F([F([1,7,1.2]),F([6,8,1.2]),F([4,4,.8])])]),hammer:0}),
 F({name:'Der dunkle Kai',lehre:'Im Nebel sieht dich keiner weiter als eine Armlänge. Aber sie hören dich. Der Hammer deckt dich, wenn du mit ihm gehst.',blind:true,boden:'=',karte:F([
  '=====N===,,Z=',
  '==KK=====,,,=',
  '===K=;;======',
  '=,,==;;==KK==',
  '=,,=======K==',
  '====KK=======',
  '==;;=K==,,===',
  '==;;====,,=F=',
  '=======K===F=',
  '=F=,,==KK====',
  '=F=,,=====;;=',
  '=S,=====N=;;=',
  '=,,=========='])
  ,wachen:F([F([F([3,4,1.6]),F([7,4,1.6])]),F([F([10,9,1.2]),F([10,5,1.2])]),F([F([7,1,2]),F([8,2,1.4])])]),hammer:2.4}),
 F({name:'Das Lagerhaus',lehre:'Licht und Geräusche zusammen. Hinter der Tür wartet jemand mit Fieber auf die Flasche in deiner Tasche.',boden:'=',karte:F([
  'KK=====K===Z=',
  '==,,=L=K=====',
  '==,,===K==,,=',
  '=======F==,,=',
  'KK=F======L==',
  '=======KK====',
  '=L====;;K==KK',
  '==KK==;;=====',
  '==K==========',
  '=====F==L==,,',
  '=,,==F=====,,',
  '=S,====KK====',
  '=,=====K==N==']),wachen:F([F([F([4,2,1.4]),F([4,8,1.4])]),F([F([9,1,1.6]),F([9,4,1]),F([11,5,1.2])]),F([F([6,9,1.2]),F([10,10,1.2])])]),hammer:2.6})]);
export const HAMMERZEIT=.7;
/* ---- Karte ---- */
export function karte(stufe,spiegel=false){const q=RAEUME[stufe-1];if(!q)return null;const n=q.karte.length,z=(x,y)=>spiegel?q.karte[x][y]:q.karte[y][x],dinge=[],licht=[],boden=[];let start,ziel;
 for(let y=0;y<n;y++){boden.push([]);for(let x=0;x<n;x++){const c=z(x,y);boden[y].push(BODEN[c]?c:q.boden);if(DING[c]){dinge.push(F({x,y,art:DING[c]}));if(c==='L')licht.push(F({x,y,r:3.6}))}if(c==='S')start=[x,y];if(c==='Z')ziel=[x,y]}}
 const zu=new Set(dinge.map(d=>d.x+','+d.y)),dicht=new Set(dinge.filter(d=>d.art!=='laterne'&&d.art!=='netz').map(d=>d.x+','+d.y));
 return{stufe,spiegel,n,boden,dinge,licht,start,ziel,zu,dicht,taub:!!q.taub,blind:!!q.blind,hammer:q.hammer,name:q.name,lehre:q.lehre,wachen:q.wachen.map(w=>w.map(([x,y,p])=>spiegel?[y,x,p]:[x,y,p]))}}
const mitte=v=>Math.round(v);
export const frei=(k,x,y)=>{const a=mitte(x),b=mitte(y);return a>=0&&b>=0&&a<k.n&&b<k.n&&!k.zu.has(a+','+b)};
/** Can one point see the other? Crates, barrels and hay block the view, lanterns and nets do not. */
export function sicht(k,x,y,u,v){const d=Math.hypot(u-x,v-y),n=Math.ceil(d/.08);for(let i=1;i<n;i++){const a=mitte(x+(u-x)*i/n),b=mitte(y+(v-y)*i/n);if(k.dicht.has(a+','+b))return false}return true}
/** 0 is darkness, 1 stands under the lantern. Whatever blocks the view also throws a shadow. */
export function hell(k,x,y){let h=.06;for(const l of k.licht){const d=Math.hypot(l.x-x,l.y-y);if(d<l.r&&sicht(k,l.x,l.y,x,y))h=Math.max(h,Math.min(1,1.25*(1-d/l.r)))}return h}
/* ---- Wege der Wachen ---- */
export function weg(k,von,nach){const s=von.map(mitte),e=nach.map(mitte),key=p=>p[0]+','+p[1],her=new Map([[key(s),null]]),q=[s];while(q.length){const p=q.shift();if(p[0]===e[0]&&p[1]===e[1])break;for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]){const m=[p[0]+a,p[1]+b];if(frei(k,...m)&&!her.has(key(m))){her.set(key(m),p);q.push(m)}}}
 if(!her.has(key(e)))return null;const l=[];for(let p=e;p;p=her.get(key(p)))l.unshift(p);return l}
export const SEHWINKEL=.66;
const dreh=(a,b,m)=>{let d=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return a+Math.max(-m,Math.min(m,d))};
function wache(w){return{x:w[0][0],y:w[0][1],blick:Math.atan2(w[1][1]-w[0][1],w[1][0]-w[0][0]),punkte:w,ziel:1,weg:null,pause:0,uhr:0,stand:'ruhig',verdacht:0,ort:null,such:0}}
export function runde(id,stufe){let n=0;for(const c of String(id))n=(n*31+c.charCodeAt(0))>>>0;const k=karte(stufe,!!(n&1));if(!k)return null;return{id:String(id),stufe,k,x:k.start[0],y:k.start[1],t:0,wachen:k.wachen.map(wache),steine:STEINE,laerm:null,schritt:0,ring:0,hell:hell(k,...k.start),status:'active',entdeckt:0,neu:[]}}
export const schlaegt=(g,t=g.t)=>g.k.hammer>0&&t%g.k.hammer<HAMMERZEIT;
/** How far the next step can be heard, in tiles. The hammer next door covers it. */
export function hoerweite(g,x,y,tempo,t=g.t){if(!tempo||g.k.taub)return 0;const a=mitte(x),b=mitte(y),l=BODEN[g.k.boden[b]?.[a]]?.laut??2;return l*(tempo<=LEISE?.33:tempo/GEHEN)*(schlaegt(g,t)?.25:1)}
export const reichweite=(k,h)=>k.blind?.95:1.1+4.3*Math.min(1,h*1.35);
/** Does this guard see the hero right now? */
export function sieht(k,w,x,y,h=hell(k,x,y)){const d=Math.hypot(x-w.x,y-w.y);if(d>reichweite(k,h))return false;let a=Math.atan2(y-w.y,x-w.x)-w.blick;a=Math.abs(((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI);return(a<SEHWINKEL||d<.7)&&sicht(k,w.x,w.y,x,y)}
function gehe(g,w,tempo,dt){const z=w.weg?.[0];if(!z)return true;const dx=z[0]-w.x,dy=z[1]-w.y,d=Math.hypot(dx,dy),s=tempo*dt;if(d>.02)w.blick=dreh(w.blick,Math.atan2(dy,dx),6*dt);if(d<=s){w.x=z[0];w.y=z[1];w.weg.shift();return!w.weg.length}w.x+=dx/d*s;w.y+=dy/d*s;return false}
/** One step of a guard's round: walk to the next post, look left and right, walk on. */
function runden(g,w,dt){if(w.pause>0){w.pause-=dt;w.uhr+=dt;w.blick+=Math.sin(w.uhr*3.2)*dt*1.1;if(w.pause<=0)w.uhr=0;return}if(!w.weg)w.weg=weg(g.k,[w.x,w.y],w.punkte[w.ziel]).slice(1);if(gehe(g,w,1.15,dt)){w.pause=w.punkte[w.ziel][2]||.01;w.ziel=(w.ziel+1)%w.punkte.length;w.weg=null}}
function merke(g,w,ort,stand){const p=[mitte(ort[0]),mitte(ort[1])];if(!frei(g.k,...p))return;if(stand==='sucht'&&w.stand!=='sucht'){g.entdeckt++;g.neu.push({art:'entdeckt'})}else if(stand==='horcht'&&w.stand==='ruhig')g.neu.push({art:'horcht'});if(stand==='horcht'&&w.stand==='sucht')stand='sucht';w.stand=stand;w.ort=p;w.such=2.4;w.pause=0;w.weg=(weg(g.k,[w.x,w.y],p)||[]).slice(1)}
function klang(g,x,y,r){if(r<=0)return;g.laerm={x,y,r,t:g.t};if(g.k.taub)return;for(const w of g.wachen)if(Math.hypot(w.x-x,w.y-y)<r)merke(g,w,[x,y],'horcht')}
export function wirf(g,x,y){if(g.status!=='active'||g.steine<1||g.k.taub)return false;const a=mitte(x),b=mitte(y);if(a<0||b<0||a>=g.k.n||b>=g.k.n||Math.hypot(a-g.x,b-g.y)>5.5)return false;g.steine--;g.neu.push({art:'stein',x:a,y:b});let p=[a,b];if(!frei(g.k,a,b)){p=[[1,0],[0,1],[-1,0],[0,-1]].map(([u,v])=>[a+u,b+v]).find(q=>frei(g.k,...q))||p}klang(g,...p,5);return true}
/** One fixed step. dx, dy: direction in the room, tempo: 0, LEISE or up to GEHEN. */
export function schritt(g,dx=0,dy=0,tempo=0,dt=DT){if(g.status!=='active')return g;const l=Math.hypot(dx,dy),k=g.k;g.t+=dt;const nah=schlaegt(g);if(nah&&!g.schlug)g.neu.push({art:'hammer'});g.schlug=nah;let ging=0;
 if(l>0&&tempo>0){const s=Math.min(GEHEN,tempo)*dt,a=dx/l*s,b=dy/l*s,R=.26,ok=(x,y)=>[[R,R],[R,-R],[-R,R],[-R,-R]].every(([u,v])=>frei(k,x+u,y+v)),x=g.x,y=g.y;if(ok(g.x+a,g.y+b)){g.x+=a;g.y+=b}else if(Math.abs(a)>1e-4&&ok(g.x+a,g.y))g.x+=a;else if(Math.abs(b)>1e-4&&ok(g.x,g.y+b))g.y+=b;
  /* An einer Kante gleitet die Figur zur Mitte des Feldes, damit niemand an einer Ecke hängen bleibt. */
  else{const cx=mitte(g.x),cy=mitte(g.y);if(Math.abs(a)>=Math.abs(b)&&frei(k,cx+Math.sign(a),cy))g.y+=Math.sign(cy-g.y)*Math.min(Math.abs(cy-g.y),s);else if(Math.abs(b)>Math.abs(a)&&frei(k,cx,cy+Math.sign(b)))g.x+=Math.sign(cx-g.x)*Math.min(Math.abs(cx-g.x),s)}
  ging=Math.hypot(g.x-x,g.y-y)}
 g.ring=hoerweite(g,g.x,g.y,ging>0?tempo:0);if(ging>0){g.schritt+=ging;if(g.schritt>=.55){g.schritt=0;g.neu.push({art:'schritt',laut:g.ring,boden:k.boden[mitte(g.y)][mitte(g.x)]});klang(g,g.x,g.y,g.ring)}}
 g.hell=hell(k,g.x,g.y);
 for(const w of g.wachen){const d=Math.hypot(g.x-w.x,g.y-w.y),da=sieht(k,w,g.x,g.y,g.hell);w.sieht=da;
  if(da){w.verdacht=Math.min(1,w.verdacht+dt/(d<1.6?.4:.95));if(w.verdacht>=1||w.stand==='sucht')merke(g,w,[g.x,g.y],'sucht');else if(w.verdacht>.3){w.blick=dreh(w.blick,Math.atan2(g.y-w.y,g.x-w.x),3*dt);if(!w.stutzt){w.stutzt=true;g.neu.push({art:'stutzt'})}}}
  else{w.verdacht=Math.max(0,w.verdacht-dt*.4);if(w.verdacht===0)w.stutzt=false}
  if(d<.62&&(w.stand==='sucht'||da&&w.verdacht>.5)&&sicht(k,w.x,w.y,g.x,g.y)){g.status='erwischt';g.neu.push({art:'ende'});return g}
  if(w.stand==='ruhig'){if(!(da&&w.verdacht>.3))runden(g,w,dt)}
  else if(gehe(g,w,w.stand==='sucht'?1.9:1.3,dt)){w.such-=dt;w.uhr+=dt;w.blick+=Math.sin(w.uhr*2.4)*dt*2.2;if(w.such<=0){w.stand='ruhig';w.ort=null;w.uhr=0;w.weg=null;g.neu.push({art:'ruhig'})}}}
 if(Math.hypot(g.x-k.ziel[0],g.y-k.ziel[1])<.5){g.status='passed';g.neu.push({art:'ende'})}
 return g}
export const echt=(g,id,stufe)=>g?.status==='passed'&&g.id===String(id)&&g.stufe===stufe&&g.t>=Math.hypot(g.k.ziel[0]-g.k.start[0],g.k.ziel[1]-g.k.start[1])/GEHEN-1;
/* ---- Löser für den Test und den Hinweis: ein Weg, auf dem niemand etwas sieht oder hört ---- */
export function loese(id,stufe,{maxZeit=90,sicher=0,ab=0}={}){const g=runde(id,stufe),k=g.k,TAKT=.2,n=Math.ceil(maxZeit/TAKT),bahn=[];const p=runde(id,stufe);p.x=-9;p.y=-9;const q={...p,k:{...p.k,ziel:[-99,-99]}};
 for(let i=0;i<=n*6+60;i++){bahn.push(q.wachen.map(w=>({x:w.x,y:w.y,blick:w.blick})));schritt(q,0,0,0)}
 const gut=(x,y,t,tempo)=>{const i=Math.round(t/DT),l=bahn[i];if(!l)return false;const h=hell(k,x,y),r=hoerweite(g,x,y,tempo,t);return l.every(w=>!sieht(k,{...w},x,y,h)&&Math.hypot(w.x-x,w.y-y)>Math.max(r+.1+sicher,.95))};
 const key=(x,y,i)=>x+','+y+','+i,i0=Math.ceil(ab/TAKT-1e-6),start=[...k.start,i0],her=new Map([[key(...start),null]]);const schlange=Array.from({length:n+1},()=>[]);schlange[i0].push(start);
 for(let i=0;i<=n;i++)for(const s of schlange[i]){const [x,y]=s;if(x===k.ziel[0]&&y===k.ziel[1]){const l=[];for(let c=s;c;){const v=her.get(key(...c));if(v)l.unshift({x:c[0],y:c[1],tempo:v[3],zeit:(c[2]-v[2])*TAKT});c=v?v.slice(0,3):null}return{weg:l,zeit:i*TAKT,warte:i0*TAKT-ab}}
  const z=(u,v,d,tempo)=>{const j=i+d;if(j>n||her.has(key(u,v,j)))return;for(let m=1;m<=d*6;m++){const f=m/(d*6);if(!gut(x+(u-x)*f,y+(v-y)*f,i*TAKT+m*DT,tempo))return}her.set(key(u,v,j),[x,y,i,tempo]);schlange[j].push([u,v,j])};
  z(x,y,1,0);for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]])if(frei(k,x+a,y+b)){z(x+a,y+b,4,LEISE);z(x+a,y+b,2,GEHEN)}}
 return null}
