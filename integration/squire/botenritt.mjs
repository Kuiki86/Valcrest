// Courier ride (decision 126): four quarters as mazes of streets, alleys for walkers only and dead ends.
// Pure rules with a fixed step; botenritt-ansicht.mjs draws them. One unit is about three paces.
export const STEP=1/60,P=5,BREIT=1,ENG=.34,HOF=.78,TIEF=2.3,TRAB=2.5,GALOPP=6.2,FUSS=3,NAH=.85;
const F=Object.freeze,rng=seed=>{let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
export const VIERTEL=F([
 F({id:'steinbezirk',name:'Steinbezirk',seed:4,cols:5,rows:5,orders:2,foot:1,extra:2.35,leute:7,tiere:6,karren:1,dampf:0,text:'Markttag: Leute, Hühner und Hunde auf den Gassen. Zwei Sendungen.'}),
 F({id:'kronhuegel',name:'Kronhügel',seed:12,cols:6,rows:5,orders:3,foot:2,extra:2.2,leute:8,tiere:2,karren:4,dampf:0,text:'Breite Alleen und Kutschen, die für niemanden halten. Drei Sendungen.'}),
 F({id:'gildenring',name:'Gildenring',seed:23,cols:6,rows:6,orders:3,foot:3,extra:2.1,leute:13,tiere:4,karren:3,dampf:0,text:'Gedränge, Träger und viele schmale Durchgänge. Drei Sendungen.'}),
 F({id:'messing',name:'Messingviertel',seed:37,cols:7,rows:6,orders:4,foot:3,extra:2,leute:8,tiere:2,karren:4,dampf:9,text:'Rohre blasen Dampf über die Straßen. Vier Sendungen.'})]);
const DIR=[[1,0],[0,1],[-1,0],[0,-1]];
const cities=new Map();
/** The quarter itself never changes: whoever rides often knows the way. */
export function stadt(n){
 if(cities.has(n))return cities.get(n);
 const v=VIERTEL[n-1],r=rng(v.seed*7919),{cols,rows}=v,N=cols*rows,xy=i=>[i%cols*P,Math.floor(i/cols)*P],next=(i,d)=>{const c=i%cols+DIR[d][0],q=Math.floor(i/cols)+DIR[d][1];return c<0||q<0||c>=cols||q>=rows?-1:q*cols+c};
 const near=Array.from({length:N},()=>new Set()),link=(a,b)=>{near[a].add(b);near[b].add(a)},mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 {const seen=new Set([0]),st=[0];while(st.length){const k=r()<.45?Math.floor(r()*st.length):st.length-1,i=st[k],o=mix([0,1,2,3]).map(d=>next(i,d)).filter(j=>j>=0&&!seen.has(j));if(!o.length){st.splice(k,1);continue}seen.add(o[0]);link(i,o[0]);st.push(o[0])}}
 const hops=from=>{const d=Array(N).fill(-1),q=[from];d[from]=0;for(const i of q)for(const j of near[i])if(d[j]<0){d[j]=d[i]+1;q.push(j)}return d};
 const walls=()=>{const o=[];for(let i=0;i<N;i++)for(const d of [0,1]){const j=next(i,d);if(j>=0&&!near[i].has(j))o.push([i,j,hops(i)[j]])}return o};
 // a few ways round, but dead ends remain
 for(let k=0;k<Math.round(N/7);k++){const o=mix(walls()).sort((a,b)=>b[2]-a[2]).filter(w=>near[w[0]].size>1&&near[w[1]].size>1&&near[w[0]].size+near[w[1]].size<6);if(o.length)link(o[0][0],o[0][1])}
 const edges=[],put=(a,b,kind)=>{const [x0,y0]=xy(a),[x1,y1]=xy(b),l=Math.hypot(x1-x0,y1-y0),dx=(x1-x0)/l,dy=(y1-y0)/l,len=kind==='hof'?TIEF:l;edges.push(F({kind,a,b,x0,y0,x1:x0+dx*len,y1:y0+dy*len,dx,dy,len}))};
 for(let i=0;i<N;i++)for(const j of near[i])if(i<j)put(i,j,'strasse');
 const w=walls().sort((a,b)=>b[2]-a[2]),through=Math.round(N/6),courts=Math.round(N/7);w.slice(0,through).forEach(q=>put(q[0],q[1],'gasse'));mix(w.slice(through)).slice(0,courts).forEach(q=>r()<.5?put(q[0],q[1],'hof'):put(q[1],q[0],'hof'));
 const dist=Array.from({length:N},(_,i)=>hops(i)),ends=near.map((s,i)=>s.size===1?i:-1).filter(i=>i>=0);
 const c=F({n,v,cols,rows,nodes:Array.from({length:N},(_,i)=>xy(i)),near:near.map(s=>[...s]),edges,streets:edges.filter(e=>e.kind==='strasse'),dist,ends});cities.set(n,c);return c;
}
/** May something of radius r stand here? Alleys and courts are for walkers. */
export function frei(c,x,y,r,foot){
 for(const e of c.edges){if(e.kind!=='strasse'&&!foot)continue;const h=(e.kind==='strasse'?BREIT:ENG)-r;if(h>0&&x>=Math.min(e.x0,e.x1)-h&&x<=Math.max(e.x0,e.x1)+h&&y>=Math.min(e.y0,e.y1)-h&&y<=Math.max(e.y0,e.y1)+h)return true;if(e.kind==='hof'&&Math.max(Math.abs(x-e.x1),Math.abs(y-e.y1))<=HOF-r)return true}
 return false;
}
export function naechste(c,x,y){let best=null;for(const e of c.streets){const t=Math.max(0,Math.min(e.len,(x-e.x0)*e.dx+(y-e.y0)*e.dy)),qx=e.x0+e.dx*t,qy=e.y0+e.dy*t,d=Math.hypot(x-qx,y-qy);if(!best||d<best.d)best={e,t,x:qx,y:qy,d}}return best}
/** Way through the streets as corner points, and its length. */
export function weg(c,from,to){
 const p=naechste(c,...from),q=naechste(c,...to);if(p.e===q.e)return {points:[[q.x,q.y]],len:Math.abs(p.t-q.t)};
 let best=null;for(const [i,a] of [[p.e.a,p.t],[p.e.b,p.e.len-p.t]])for(const [j,b] of [[q.e.a,q.t],[q.e.b,q.e.len-q.t]]){const l=a+b+c.dist[i][j]*P;if(!best||l<best.len)best={i,j,len:l}}
 const nodes=[best.i];while(nodes.at(-1)!==best.j)nodes.push(c.near[nodes.at(-1)].find(k=>c.dist[k][best.j]===c.dist[nodes.at(-1)][best.j]-1));
 return {points:[...nodes.map(i=>c.nodes[i]),[q.x,q.y]],len:best.len};
}
export const FARBEN=F(['#ffcf5a','#7fd4ff','#ff9a86','#b6f08a']);
/** Shortest order of all stops: the time of a rider who knows every corner. */
export function bestzeit(c,start,orders){
 const at=s=>[s.x,s.y],mouths=s=>s.e.kind==='strasse'?[at(s)]:s.e.kind==='hof'?[[s.e.x0,s.e.y0]]:[[s.e.x0,s.e.y0],[s.e.x1,s.e.y1]],stops=orders.flatMap(o=>[o.von,o.nach]),M=stops.map(mouths),walk=stops.map(s=>s.e.kind==='strasse'?.7:.9+2*(s.e.kind==='hof'?TIEF:P/2)/FUSS+.8);
 const leg=(A,B)=>Math.min(...A.flatMap(a=>B.map(b=>weg(c,a,b).len)))/(GALOPP*.86),D=M.map(a=>M.map(b=>leg(a,b))),S=M.map(b=>leg([start],b));let best=1e9;
 const go=(i,done,t)=>{if(t>=best)return;if(done===(1<<stops.length)-1){best=t;return}for(let j=0;j<stops.length;j++)if(!(done>>j&1)&&(j%2===0||done>>(j-1)&1))go(j,done|1<<j,t+(i<0?S[j]:D[i][j])+walk[j])};go(-1,0,0);return best;
}
const LEUTE=['frau','mann','kind','traeger'],TIERE={steinbezirk:['huhn','huhn','hund','gans','katze','huhn'],kronhuegel:['hund','katze'],gildenring:['katze','hund','huhn','schwein'],messing:['katze','hund']},KARREN={steinbezirk:'karren',kronhuegel:'kutsche',gildenring:'karren',messing:'hexwagen'};
export const ARTEN=F({frau:F({r:.2,v:.85,n:'Eine Marktfrau'}),mann:F({r:.2,v:.95,n:'Ein Bürger'}),kind:F({r:.16,v:1.7,n:'Ein Kind'}),traeger:F({r:.26,v:.75,n:'Ein Lastträger'}),huhn:F({r:.13,v:1.2,n:'Ein Huhn',tier:1}),gans:F({r:.16,v:.8,n:'Eine Gans',tier:1}),hund:F({r:.2,v:2.3,n:'Ein Hund',tier:1}),katze:F({r:.14,v:1.9,n:'Eine Katze',tier:1}),schwein:F({r:.24,v:.8,n:'Ein Schwein',tier:1}),karren:F({r:.38,v:1,n:'Ein Karren',wagen:1}),kutsche:F({r:.42,v:2,n:'Eine Kutsche',wagen:1}),hexwagen:F({r:.38,v:1.6,n:'Ein Hextech-Wagen',wagen:1})});
export function ritt(n,seed,{wind=null}={}){
 const c=stadt(n),v=c.v,r=rng(seed),pick=a=>a[Math.floor(r()*a.length)],start=c.nodes[pick(c.nodes.map((_,i)=>i).filter(i=>c.near[i].length>1))];
 const spot=e=>{if(e.kind==='hof')return {e,x:e.x1,y:e.y1,foot:true};if(e.kind==='gasse')return {e,x:(e.x0+e.x1)/2,y:(e.y0+e.y1)/2,foot:true};const s=r()<.5?1:-1;return {e,x:(e.x0+e.x1)/2-e.dy*.5*s,y:(e.y0+e.y1)/2+e.dx*.5*s,foot:false,s}};
 const narrow=c.edges.filter(e=>e.kind!=='strasse'),used=new Set(),take=list=>{const o=list.filter(e=>!used.has(e)),e=pick(o);used.add(e);return spot(e)},far=(a,list)=>{const o=list.filter(e=>!used.has(e)&&weg(c,[a.x,a.y],[(e.x0+e.x1)/2,(e.y0+e.y1)/2]).len>=P*2.5);return take(o.length?o:list)};
 const feet=Array.from({length:v.orders*2},(_,i)=>i<v.foot);for(let i=feet.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[feet[i],feet[j]]=[feet[j],feet[i]]}
 const orders=Array.from({length:v.orders},(_,i)=>{const von=take(feet[i*2]?narrow:c.streets),nach=far(von,feet[i*2+1]?narrow:c.streets);return {i,von,nach,stand:'offen'}});
 const par=bestzeit(c,start,orders),limit=Math.ceil(par*v.extra+6),npcs=[];
 const put=art=>{const a=ARTEN[art];let i;do i=Math.floor(r()*c.nodes.length);while(Math.hypot(c.nodes[i][0]-start[0],c.nodes[i][1]-start[1])<P*.9);const o=a.wagen?.3:.62,j=pick(c.near[i]),ox=(r()*2-1)*o,oy=(r()*2-1)*o,f=r();npcs.push({art,r:a.r,v:a.v*(.85+r()*.3),von:i,nach:j,ox,oy,x:c.nodes[i][0]+ox+(c.nodes[j][0]-c.nodes[i][0])*f,y:c.nodes[i][1]+oy+(c.nodes[j][1]-c.nodes[i][1])*f,h:0,rast:0,frei:0,seit:0,weich:0,q:r()*6})};
 for(let i=0;i<v.leute;i++)put(LEUTE[i%4]);for(let i=0;i<v.tiere;i++)put(TIERE[v.id][i%TIERE[v.id].length]);for(let i=0;i<v.karren;i++)put(KARREN[v.id]);
 const quiet=c.streets.filter(e=>!used.has(e)&&weg(c,start,[(e.x0+e.x1)/2,(e.y0+e.y1)/2]).len>P*.6),dampf=[];for(let i=0;i<v.dampf&&quiet.length;i++){const e=quiet.splice(Math.floor(r()*quiet.length),1)[0];dampf.push({e,x:(e.x0+e.x1)/2,y:(e.y0+e.y1)/2,off:r()*DAMPF.takt})}
 const g={game:'boten',stage:n,c,v,r,t:0,par,limit,strafe:0,x:start[0],y:start[1],h:0,v0:0,ross:{x:start[0],y:start[1],h:0},oben:true,absitzen:false,pfiff:null,stun:0,horn:0,halt:0,orders,npcs,dampf,imDampf:false,rempler:0,neu:[],wind:null,status:'active',message:'Hol die Sendungen ab. Die Pfeile am Rand zeigen die Richtung, nicht den Weg.'};
 {const j=c.near[c.nodes.indexOf(start)][0];g.h=g.ross.h=Math.atan2(c.nodes[j][1]-start[1],c.nodes[j][0]-start[0])}
 if(wind!==null&&wind%VIERTEL.length===n-1){const at=c.ends[Math.floor(wind/VIERTEL.length)%c.ends.length];g.wind={phase:'laub',heim:at,x:c.nodes[at][0],y:c.nodes[at][1],i:0,t:0,weg:null}}
 return g;
}
export const DAMPF=F({takt:3.8,an:1.3,vor:.7});
export const dampfAn=(g,d)=>{const q=(g.t+d.off)%DAMPF.takt;return q<DAMPF.an?1:q>DAMPF.takt-DAMPF.vor?.5:0};
export const ziele=g=>g.orders.filter(o=>o.stand!=='fertig').map(o=>({o,art:o.stand==='offen'?'holen':'bringen',s:o.stand==='offen'?o.von:o.nach}));
export const rest=g=>Math.max(0,g.limit-g.t-g.strafe);
const turn=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
function move(g,dx,dy,r,foot,want){
 const c=g.c,ok=(x,y)=>frei(c,x,y,r,foot);if(ok(g.x+dx,g.y+dy)){g.x+=dx;g.y+=dy;return 1}
 const l=Math.hypot(dx,dy),ax=ok(g.x+dx,g.y),ay=ok(g.x,g.y+dy);if(ax&&Math.abs(dx)>l*.35){g.x+=dx;return Math.abs(dx)/l}if(ay&&Math.abs(dy)>l*.35){g.y+=dy;return Math.abs(dy)/l}
 // the way opens a little further on: slip round the corner
 if(want){const X=Math.abs(want[0])>Math.abs(want[1]),s=Math.sign(X?want[0]:want[1]);for(let q=.08;q<=1.25;q+=.08)for(const k of [1,-1]){const x=X?g.x:g.x+k*q,y=X?g.y+k*q:g.y;if(ok(X?x+s*.75:x,X?y:y+s*.75)&&ok(x,y)){const m=Math.min(l,q);g.x+=X?0:k*m;g.y+=X?k*m:0;return .75}}}
 if(ax){g.x+=dx;return .3}if(ay){g.y+=dy;return .3}return 0;
}
/** The one button: brake and dismount, mount, or whistle for the horse. */
export function steigen(g){
 if(g.status!=='active'||g.stun>0)return null;
 if(g.oben){if(g.v0>1.4){g.absitzen=!g.absitzen;return 'bremsen'}ab(g);return 'ab'}
 if(Math.hypot(g.x-g.ross.x,g.y-g.ross.y)<=1.15){g.oben=true;g.x=g.ross.x;g.y=g.ross.y;g.h=g.ross.h;g.v0=0;g.pfiff=null;g.message='Im Sattel!';return 'auf'}
 if(!g.pfiff){g.pfiff={t:0};g.message='Ein Pfiff, und Hufe antworten.'}return 'pfiff';
}
function ab(g){g.oben=false;g.absitzen=false;g.v0=0;Object.assign(g.ross,{x:g.x,y:g.y,h:g.h});g.message='Zu Fuß passt du durch jede Gasse.'}
export const HORN=7;
/** "Make way!" People and animals ahead step to the side for a moment. */
export function platzda(g){if(g.status!=='active'||g.horn>0)return false;g.horn=HORN;for(const q of g.npcs)if(!ARTEN[q.art].wagen&&Math.hypot(q.x-g.x,q.y-g.y)<6)q.seit=2.6;return true}
function walkers(g,h){
 const c=g.c;for(const q of g.npcs){q.q+=h;if(q.frei>0)q.frei-=h;if(q.seit>0){q.seit-=h;q.weich=Math.min(1,q.weich+h*4)}else q.weich=Math.max(0,q.weich-h*2);if(q.rast>0){q.rast-=h;continue}if(q.seit>0&&q.weich>=1)continue;
  const [tx,ty]=c.nodes[q.nach],dx=tx+q.ox-q.x,dy=ty+q.oy-q.y,l=Math.hypot(dx,dy),s=q.v*h*(q.frei>0?1.6:1);if(l<=s){const o=c.near[q.nach].filter(i=>i!==q.von),k=o.length?o[Math.floor(g.r()*o.length)]:q.von;q.von=q.nach;q.nach=k;continue}q.x+=dx/l*s;q.y+=dy/l*s;q.h=Math.atan2(dy,dx);
  if(!ARTEN[q.art].wagen&&g.r()<h*(ARTEN[q.art].tier?.35:.12))q.rast=.4+g.r()*1.6}
}
/** Where a passer-by really stands: pressed to the wall after the call. */
export function ort(g,q){if(!q.weich)return [q.x,q.y];const e=naechste(g.c,q.x,q.y).e,s=(q.x-e.x0)*-e.dy+(q.y-e.y0)*e.dx>=0?1:-1,t=(q.x-e.x0)*e.dx+(q.y-e.y0)*e.dy,X=e.x0+e.dx*t-e.dy*s*.84,Y=e.y0+e.dy*t+e.dx*s*.84;return [q.x+(X-q.x)*q.weich,q.y+(Y-q.y)*q.weich]}
export function schritt(g,stick){
 if(g.status!=='active')return g.status;const h=STEP,c=g.c;g.t+=h;if(g.horn>0)g.horn=Math.max(0,g.horn-h);walkers(g,h);
 if(stick){const l=Math.hypot(...stick);stick=l<.12?null:l>1?[stick[0]/l,stick[1]/l]:stick}
 const mag=stick?Math.hypot(...stick):0;
 if(g.stun>0){g.stun-=h;g.v0=0}
 else if(g.oben){
  if(stick&&!g.absitzen){const d=turn(g.h,Math.atan2(stick[1],stick[0])),max=GALOPP*mag*Math.max(.16,Math.cos(Math.min(Math.PI/2,Math.abs(d)))),rate=(10-5.5*g.v0/GALOPP)*h;g.h+=Math.max(-rate,Math.min(rate,d));g.v0+=Math.max(-15*h,Math.min(7*h,max-g.v0))}
  else g.v0=Math.max(0,g.v0-(g.absitzen?16:7)*h);
  if(g.v0>.02){const k=move(g,Math.cos(g.h)*g.v0*h,Math.sin(g.h)*g.v0*h,.42,false,stick);if(k<1)g.v0=Math.min(g.v0,Math.max(stick?1.6:0,GALOPP*k))}
  Object.assign(g.ross,{x:g.x,y:g.y,h:g.h});if(g.absitzen&&g.v0<=1.4)ab(g);
 }else if(stick){const s=FUSS*mag*h;g.h=Math.atan2(stick[1],stick[0]);move(g,stick[0]/mag*s,stick[1]/mag*s,.2,true,stick);g.v0=FUSS*mag}else g.v0=0;
 // the whistled horse trots through the streets, never through an alley
 if(g.pfiff&&!g.oben){const w=weg(c,[g.ross.x,g.ross.y],[g.x,g.y]),p=w.points.find(q=>Math.hypot(q[0]-g.ross.x,q[1]-g.ross.y)>.06);if(!p||w.len<.5){g.pfiff=null;g.message=g.message==='Ein Pfiff, und Hufe antworten.'?'Dein Pferd ist da.':g.message}else{const a=Math.atan2(p[1]-g.ross.y,p[0]-g.ross.x),l=Math.hypot(p[0]-g.ross.x,p[1]-g.ross.y),s=Math.min(l,4.4*h);g.ross.h+=turn(g.ross.h,a)*Math.min(1,h*9);g.ross.x+=Math.cos(a)*s;g.ross.y+=Math.sin(a)*s}}
 // passers-by
 for(const q of g.npcs){if(q.frei>0)continue;const [x,y]=ort(g,q),d=Math.hypot(x-g.x,y-g.y),R=(g.oben?.4:.2)+q.r;if(d>=R)continue;
  if(g.oben&&g.v0>1.8){const a=ARTEN[q.art],s=a.tier?2:3;g.strafe+=s;g.rempler++;g.stun=.7;g.v0=0;q.frei=2.4;g.neu.push({art:'rempler',x,y,s});g.message=(a.wagen?a.n+'! Dein Pferd scheut.':a.n+' springt zur Seite. Dein Pferd scheut.')+' '+(s===2?'Zwei':'Drei')+' Sekunden verloren.'}
  else{const k=d||1;if(ARTEN[q.art].wagen){const m=(R-d);if(frei(c,g.x+(g.x-x)/k*m,g.y+(g.y-y)/k*m,g.oben?.42:.2,!g.oben)){g.x+=(g.x-x)/k*m;g.y+=(g.y-y)/k*m}else q.rast=.3}else q.frei=.8}}
 // steam
 {const d=g.dampf.find(d=>Math.abs((g.x-d.x)*d.e.dx+(g.y-d.y)*d.e.dy)<.5&&Math.abs((g.x-d.x)*d.e.dy-(g.y-d.y)*d.e.dx)<BREIT);if(!d)g.imDampf=false;else if(dampfAn(g,d)===1&&!g.imDampf){g.imDampf=true;g.strafe+=2;g.stun=.8;g.v0=0;g.neu.push({art:'dampf',x:d.x,y:d.y,s:2});g.message='Heißer Dampf! '+(g.oben?'Dein Pferd scheut.':'Du weichst zurück.')+' Zwei Sekunden verloren.'}}
 // parcels: stand still for a moment at the door
 {const z=ziele(g).find(z=>Math.hypot(z.s.x-g.x,z.s.y-g.y)<=NAH&&(!z.s.foot||!g.oben));if(z&&(!g.oben||g.v0<2.6)&&g.stun<=0){g.halt+=h;if(g.halt>=.4){g.halt=0;z.o.stand=z.art==='holen'?'dabei':'fertig';g.neu.push({art:z.art,x:z.s.x,y:z.s.y,i:z.o.i});g.message=z.art==='holen'?'Eingepackt. Bring es zum Ring in derselben Farbe.':'Zugestellt!'}}else g.halt=Math.max(0,g.halt-h*2)}
 if(g.wind)spur(g,h);
 if(g.orders.every(o=>o.stand==='fertig')){g.status=rest(g)>0?'passed':'failed';g.zeit=g.t+g.strafe;g.message='Alle Sendungen zugestellt.'}
 else if(rest(g)<=0){g.status='failed';g.zeit=g.limit;g.message='Zu spät. Die Empfänger haben die Türen geschlossen.'}
 return g.status;
}
export const BOE=3,TEMPO=4.4;
/** A gust in a dead end. Only a rider at full gallop can follow it. */
function spur(g,h){
 const w=g.wind,c=g.c;if(w.phase==='gefangen')return;w.t+=h;const d=Math.hypot(w.x-g.x,w.y-g.y);
 if(w.phase==='laub'){if(d<1.3&&g.oben&&g.v0>=TEMPO){w.phase='jagd';w.i=0;boe(g,w.heim);g.message='Der Wind reißt aus. Hinterher!'}else if(d<1&&!w.still){w.still=true;g.message='Welkes Laub dreht sich im Kreis. Als du anhältst, wird es still.'}else if(d>3)w.still=false;return}
 // it runs ahead along the streets and waits at the next corner
 let left=GALOPP*1.9*h;while(left>0&&w.weg.length){const [x,y]=w.weg[0],l=Math.hypot(x-w.x,y-w.y);if(l<=left){w.x=x;w.y=y;left-=l;w.weg.shift()}else{w.x+=(x-w.x)/l*left;w.y+=(y-w.y)/l*left;left=0}}
 w.rest-=h;if(!w.weg.length&&d<1.25&&g.oben){w.i++;g.neu.push({art:'boe',x:w.x,y:w.y,i:w.i});if(w.i>=BOE){w.phase='gefangen';g.neu.push({art:'wind',x:w.x,y:w.y});g.message='Der Wind läuft jetzt neben dir. Dann in dir.';return}boe(g,w.ziel)}
 else if(w.rest<=0){w.phase='laub';w.still=true;w.weg=null;[w.x,w.y]=c.nodes[w.heim];g.message='Der Wind ist dir davongelaufen.'}
}
function boe(g,from){const w=g.wind,c=g.c,o=c.nodes.map((_,i)=>i).filter(i=>i!==w.heim&&(c.dist[from][i]===3||c.dist[from][i]===4)),to=o[Math.floor(g.r()*o.length)],q=weg(c,[w.x,w.y],c.nodes[to]);w.ziel=to;w.weg=q.points.map(p=>[...p]);w.rest=q.len/(GALOPP*.7)+1.6}
