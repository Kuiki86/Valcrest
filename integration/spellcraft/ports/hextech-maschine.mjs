// Hextech machine (Decision 107): a contraption puzzle about momentum. Pure rules and a small
// deterministic physics with a fixed step; hextech-maschine-ansicht.mjs draws it.
// Units: board 480 x 560, y points down, seconds. No DOM, no randomness.
export const STEP=1/240,W=480,H=560,G=520,GRID=10,LIMIT=14;
const F=Object.freeze;
// mass and size are independent on purpose: a big ball can be the light one
export const KUGELN=F({
 silber:F({name:'Silberkugel',r:12,m:2,e:.35}),blei:F({name:'Bleikugel',r:14,m:8,e:.12}),kork:F({name:'Korkkugel',r:12,m:.5,e:.45}),glas:F({name:'Große Glaskugel',r:21,m:1,e:.5})});
// zone parts act on every ball inside; solid parts are capsules
export const TEILE=F({
 brett:F({name:'Messingschiene',kind:'solid',len:104,e:0,turn:8,hint:'Kugeln rollen darauf hinab.'}),
 kristall:F({name:'Prallkristall',kind:'solid',len:58,e:.92,turn:8,hint:'Wirft Kugeln fast ohne Verlust zurück.'}),
 schwebe:F({name:'Schwebefeld',kind:'zone',w:130,h:76,turn:1,hint:'Hier wirkt keine Schwerkraft. Was fliegt, fliegt geradeaus weiter.'}),
 anti:F({name:'Antigravitation',kind:'zone',w:70,h:120,turn:1,hint:'Hier zieht die Schwerkraft nach oben.'}),
 kraft:F({name:'Kraftrune',kind:'zone',w:70,h:56,turn:8,force:2600,hint:'Schiebt mit fester Kraft in Pfeilrichtung. Leichte Kugeln werden viel schneller als schwere.'}),
 tor:F({name:'Runentor',kind:'portal',r:24,turn:1,hint:'Zwei Tore gehören zusammen. Schwung und Richtung bleiben erhalten.'}),
 ring:F({name:'Beschleunigungsring',kind:'ring',r:28,turn:4,boost:1.7,hint:'Wer hindurchfliegt, wird schneller: jede Kugel im gleichen Verhältnis, die Richtung bleibt.'}),
 trampolin:F({name:'Federtrampolin',kind:'solid',len:84,e:0,turn:8,energy:60000,limit:6,hint:'Die Federn geben jeder Kugel gleich viel Energie. Leichte springen hoch, Blei drückt sie platt.'}),
 wippe:F({name:'Wippe',kind:'wippe',w:172,h:70,half:75,tilt:.4,inertia:1900,turn:2,hint:'Fällt etwas Schweres auf die eine Seite, fliegt das Leichte auf der anderen davon.'}),
 rad:F({name:'Kerbenrad',kind:'rad',r:38,turn:2,seat:25,limit:14,drag:.35,hint:'Kugeln fallen in die Kerben und drehen das Rad mit ihrem Gewicht. Kork ist allein zu leicht, die große Glaskugel passt nicht hinein.'}),
 laser:F({name:'Hextech-Laser',kind:'laser',r:20,turn:8,push:380,hint:'Gibt jeder Kugel im Strahl einen Stoß, allen denselben Schwung. Kristalle spiegeln ihn, Glas lässt ihn durch.'}),
 tesla:F({name:'Teslakristall',kind:'tesla',r:18,core:13,turn:1,reach:140,pull:900,every:.1,hint:'Seine Blitze ziehen Metall an: Silber stark, Blei träge. Kork und Glas spüren nichts.'})});
export const METALL=F(['silber','blei']);
export const angle=p=>TEILE[p.type].kind==='wippe'?(p.dir?1:-1)*TEILE.wippe.tilt:TEILE[p.type].kind==='rad'?0:p.dir*Math.PI/TEILE[p.type].turn*(TEILE[p.type].turn===8&&TEILE[p.type].kind!=='solid'?2:1);
export const ends=p=>{const t=TEILE[p.type],a=angle(p),c=Math.cos(a)*t.len/2,s=Math.sin(a)*t.len/2;return [p.x-c,p.y-s,p.x+c,p.y+s]};
export const inside=(p,x,y)=>{const t=TEILE[p.type];if(t.r)return Math.hypot(x-p.x,y-p.y)<t.r;return Math.abs(x-p.x)<t.w/2&&Math.abs(y-p.y)<t.h/2};
// the plank of a seesaw with a lip at each end, as three capsules around the pivot
export const plank=(p,a)=>{const h=TEILE.wippe.half,c=Math.cos(a),s=Math.sin(a),q=(x,y)=>[p.x+x*c-y*s,p.y+x*s+y*c];return [[q(-h,0),q(h,0)],[q(-h,0),q(-h-3,-17)],[q(h,0),q(h+3,-17)]].map(([[a,b],[c,d]])=>({a,b,c,d,e:.05,t:4}))};
// angle of notch k, measured from the top in the turning direction
const TAU=Math.PI*2,notch=(q,k)=>q.a+k*Math.PI/2+.44,norm=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
export const seat=(q,k,r=TEILE.rad.seat)=>[q.p.x+q.s*Math.sin(notch(q,k))*r,q.p.y-Math.cos(notch(q,k))*r];
// the way of a laser: straight on until something solid, mirrored by crystals
export function ray(p,segs,open=new Set()){
 let a=angle(p),dx=Math.cos(a),dy=Math.sin(a),x=p.x+dx*20,y=p.y+dy*20;const path=[[x,y]];
 for(let n=0;n<6;n++){let best=Infinity,at=null;for(const s of segs){if(s.door&&open.has(s.door)||s.part===p)continue;const ex=s.c-s.a,ey=s.d-s.b,q=dx*ey-dy*ex;if(Math.abs(q)<1e-9)continue;const t=((s.a-x)*ey-(s.b-y)*ex)/q,u=((s.a-x)*dy-(s.b-y)*dx)/q;if(t>.5&&t<best&&u>=0&&u<=1){best=t;at=s}}
  const far=Math.min(dx>1e-9?(W-x)/dx:dx<-1e-9?-x/dx:Infinity,dy>1e-9?(H-y)/dy:dy<-1e-9?-y/dy:Infinity);if(far<best){path.push([x+dx*far,y+dy*far]);break}
  x+=dx*best;y+=dy*best;path.push([x,y]);if(at.part?.type!=='kristall')break;const l=Math.hypot(at.c-at.a,at.d-at.b),nx=-(at.d-at.b)/l,ny=(at.c-at.a)/l,v=dx*nx+dy*ny;dx-=2*v*nx;dy-=2*v*ny}
 return path}
const aim=w=>{w.seen=w.open.size;for(const q of w.laser)q.path=ray(q.p,w.segs,w.open)};
export function build(level,parts){
 const segs=[...(level.walls??[]).map(([a,b,c,d,o])=>({a,b,c,d,e:.1,t:5,...o})),...(level.goals??[]).flatMap(g=>{const w=g.w/2;return [[g.x-w,g.y-34,g.x-w,g.y],[g.x-w,g.y,g.x+w,g.y],[g.x+w,g.y,g.x+w,g.y-34]].map(([a,b,c,d])=>({a,b,c,d,e:0,t:4}))})];
 const zones=[],tore=[],ringe=[],wippen=[],raeder=[],laser=[],tesla=[];for(const p of [...(level.fixed??[]),...parts]){const t=TEILE[p.type];if(t.kind==='solid'){const [a,b,c,d]=ends(p);segs.push({a,b,c,d,e:t.e,t:5,part:p})}else if(t.kind==='portal')tore.push(p);else if(t.kind==='ring')ringe.push(p);else if(t.kind==='laser')laser.push({p,path:[]});else if(t.kind==='tesla'){tesla.push(p);segs.push({a:p.x,b:p.y,c:p.x,d:p.y,e:.2,t:t.core,part:p})}else if(t.kind==='wippe')wippen.push({p,a:angle(p),v:0});else if(t.kind==='rad')raeder.push({p,a:0,v:0,s:p.dir?-1:1,load:[null,null,null,null]});else zones.push(p)}
 const w={level,t:0,beat:0,seen:0,laser,tesla,segs,zones,tore,ringe,wippen,raeder,balls:level.balls.map((b,i)=>({...KUGELN[b.kind],kind:b.kind,id:i,x:b.x,y:b.y,vx:b.vx??0,vy:b.vy??0,wait:b.after??0,held:b.held??false,skip:0,lost:false,home:null,ride:null,off:null,lit:[]})),open:new Set(),goals:(level.goals??[]).map(g=>({...g,hold:0,done:false})),plates:(level.plates??[]).map(q=>({...q,down:false})),events:[],status:'active'};aim(w);return w;
}
function near(s,x,y){const dx=s.c-s.a,dy=s.d-s.b,l=dx*dx+dy*dy,u=l?Math.max(0,Math.min(1,((x-s.a)*dx+(y-s.b)*dy)/l)):0;return [s.a+dx*u,s.b+dy*u]}
// Notched wheels: balls ride in the notches, their weight against the friction turns the wheel one way.
function turnWheels(w,h){const T=TEILE.rad;for(const q of w.raeder){
 let torque=0,mass=0,n=0;q.load.forEach((b,k)=>{if(!b)return;n++;mass+=b.m;torque+=b.m*Math.sin(notch(q,k))});
 if(n){const push=torque-(q.v>0?T.drag*.6:T.drag);q.v=Math.max(0,Math.min(7,(q.v+(q.v>0||push>0?push:0)*G/T.seat/(mass+3)*h)*(1-1.2*h)))}
 else if(q.a%(Math.PI/2)>.02)q.v=Math.max(1.6,Math.min(q.v,3));else{q.v=0;q.a=Math.round(q.a/(Math.PI/2))*Math.PI/2}
 q.a+=q.v*h;
 q.load.forEach((b,k)=>{if(!b)return;b.deep=Math.max(T.seat,b.deep-220*h);const [x,y]=seat(q,k,b.deep),u=Math.min(1,18*h);b.x+=b.deep>T.seat?(x-b.x)*u:x-b.x;b.y+=b.deep>T.seat?(y-b.y)*u:y-b.y;b.vx=b.vy=0;const a=notch(q,k)%TAU;
  if(a>2.15&&a<4){q.load[k]=null;b.ride=null;b.off=q;b.vx=q.s*(Math.cos(a)*q.v*T.seat+Math.sin(a)*70);b.vy=Math.sin(a)*q.v*T.seat-Math.cos(a)*70;w.events.push({type:'rad',x:b.x,y:b.y})}})}}
export function tick(w){
 if(w.status!=='active')return w.status;const h=STEP;w.t+=h;w.events.length=0;if(w.raeder.length)turnWheels(w,h);if(w.laser.length&&w.seen!==w.open.size)aim(w);
 w.beat+=h;const strike=w.tesla.length&&w.beat>=TEILE.tesla.every;if(strike)w.beat-=TEILE.tesla.every;
 for(const b of w.balls){
  if(b.lost||b.ride||w.t<b.wait)continue;const x0=b.x,y0=b.y;let g=G,fx=0,fy=0;
  for(const z of w.zones)if(inside(z,b.x,b.y)){if(z.type==='schwebe')g=g===G?0:g;else if(z.type==='anti')g=-G*.8;else{const a=angle(z),f=TEILE.kraft.force;fx+=Math.cos(a)*f;fy+=Math.sin(a)*f}}
  // one push per crossing: the same momentum for all, so the light ones leave faster
  for(const [i,q] of w.laser.entries()){let on=null;if(b.kind!=='glas')for(let k=1;k<q.path.length&&!on;k++){const [x1,y1]=q.path[k-1],[x2,y2]=q.path[k],[x,y]=near({a:x1,b:y1,c:x2,d:y2},b.x,b.y);if(Math.hypot(x-b.x,y-b.y)<b.r*.8)on=[(x2-x1),(y2-y1),x,y]}
   if(on&&!b.lit[i]){const l=Math.hypot(on[0],on[1])||1;b.vx+=on[0]/l*TEILE.laser.push/b.m;b.vy+=on[1]/l*TEILE.laser.push/b.m;b.held=false;w.events.push({type:'laser',x:on[2],y:on[3]})}b.lit[i]=!!on}
  if(strike&&METALL.includes(b.kind))for(const p of w.tesla){const dx=p.x-b.x,dy=p.y-b.y,l=Math.hypot(dx,dy);if(l>TEILE.tesla.reach||l<TEILE.tesla.core+b.r+1)continue;const v=TEILE.tesla.pull*TEILE.tesla.every/b.m;b.vx+=dx/l*v;b.vy+=dy/l*v;b.held=false;w.events.push({type:'blitz',x:b.x,y:b.y,from:[p.x,p.y],id:b.id})}
  // a ball held by a rune waits weightless until something pushes it
  if(b.held&&!fx&&!fy)continue;b.held=false;
  b.vx+=fx/b.m*h;b.vy+=(g+fy/b.m)*h;const v=Math.hypot(b.vx,b.vy),max=900;if(v>max){b.vx*=max/v;b.vy*=max/v}b.x+=b.vx*h;b.y+=b.vy*h;
  for(const p of w.ringe){const a=angle(p),nx=-Math.sin(a),ny=Math.cos(a),s0=(x0-p.x)*nx+(y0-p.y)*ny,s1=(b.x-p.x)*nx+(b.y-p.y)*ny;if(s0*s1<=0&&s0!==s1&&Math.abs((b.x-p.x)*ny-(b.y-p.y)*nx)<TEILE.ring.r){b.vx*=TEILE.ring.boost;b.vy*=TEILE.ring.boost;w.events.push({type:'ring',x:b.x,y:b.y})}}
  if(b.skip>0)b.skip-=h;else if(w.tore.length===2)for(let i=0;i<2;i++)if(inside(w.tore[i],b.x,b.y)){const o=w.tore[1-i];b.x=o.x+(b.x-w.tore[i].x);b.y=o.y+(b.y-w.tore[i].y);b.skip=.35;w.events.push({type:'tor',x:o.x,y:o.y});break}
 }
 for(const q of w.wippen){q.v*=1-.8*h;q.a+=q.v*h;const m=TEILE.wippe.tilt;if(Math.abs(q.a)>m){q.a=Math.sign(q.a)*m;q.v=0}}
 const live=w.balls.filter(b=>!b.lost&&!b.ride&&w.t>=b.wait);
 for(let it=0;it<2;it++){
  for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){const a=live[i],b=live[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1e-6,o=a.r+b.r-d;if(o<=0)continue;
   const nx=dx/d,ny=dy/d,ia=a.held&&a.m>1e6?0:1/a.m,ib=1/b.m,rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;a.held=b.held=false;a.x-=nx*o*ia/(ia+ib);a.y-=ny*o*ia/(ia+ib);b.x+=nx*o*ib/(ia+ib);b.y+=ny*o*ib/(ia+ib);
   if(rv<0){const e=-rv>30?.85:0,k=-(1+e)*rv/(ia+ib);a.vx-=nx*k*ia;a.vy-=ny*k*ia;b.vx+=nx*k*ib;b.vy+=ny*k*ib;if(-rv>60)w.events.push({type:'stoss',x:a.x+nx*a.r,y:a.y+ny*a.r,v:-rv})}}
  for(const b of live)for(const s of w.segs){if(s.door&&w.open.has(s.door))continue;const [qx,qy]=near(s,b.x,b.y),dx=b.x-qx,dy=b.y-qy,d=Math.hypot(dx,dy)||1e-6,o=b.r+s.t-d;if(o<=0||b.held)continue;const nx=dx/d,ny=dy/d,vn=b.vx*nx+b.vy*ny;b.x+=nx*o;b.y+=ny*o;
   if(vn<0){const jump=s.part?.type==='trampolin'&&vn<-26,e=vn<-26?Math.max(s.e,s.e>=.5?s.e:b.e):0;const out=jump?b.m<TEILE.trampolin.limit?Math.min(880,Math.sqrt(.6*vn*vn+2*TEILE.trampolin.energy/b.m)):-vn*.1:-e*vn;b.vx+=(out-vn)*nx;b.vy+=(out-vn)*ny;if(jump)w.events.push({type:b.m<TEILE.trampolin.limit?'feder':'wand',x:qx,y:qy,v:400});else if(vn<-90)w.events.push({type:s.e>.5?'kristall':'wand',x:qx,y:qy,v:-vn})}
   const tx=-ny,ty=nx,vt=b.vx*tx+b.vy*ty,f=vt*.22*h;b.vx-=tx*f;b.vy-=ty*f}
  for(const q of w.wippen)for(const s of plank(q.p,q.a))for(const b of live){if(b.held)continue;const [qx,qy]=near(s,b.x,b.y),dx=b.x-qx,dy=b.y-qy,d=Math.hypot(dx,dy)||1e-6,o=b.r+s.t-d;if(o<=0)continue;const nx=dx/d,ny=dy/d,rx=qx-q.p.x,ry=qy-q.p.y,rn=rx*ny-ry*nx,vn=(b.vx+q.v*ry)*nx+(b.vy-q.v*rx)*ny;b.x+=nx*o;b.y+=ny*o;if(vn>=0)continue;
   // a plank resting on its stop does not give way any further
   const stop=Math.abs(q.a)>=TEILE.wippe.tilt-1e-6&&-rn*q.a>0,I=TEILE.wippe.inertia,j=-(vn<-60?1.05:1)*vn/(1/b.m+(stop?0:rn*rn/I));b.vx+=nx*j/b.m;b.vy+=ny*j/b.m;if(!stop)q.v=Math.max(-14,Math.min(14,q.v-j*rn/I));if(vn<-90)w.events.push({type:'wippe',x:qx,y:qy,v:-vn})}
  for(const q of w.raeder)for(const b of live){if(b.ride||b.held)continue;const dx=b.x-q.p.x,dy=b.y-q.p.y,d=Math.hypot(dx,dy)||1e-6,o=TEILE.rad.r+b.r-d;if(o<=0){if(b.off===q)b.off=null;continue}if(b.off===q)continue;
   if(b.r<=TEILE.rad.limit){const a=Math.atan2(q.s*dx,-dy);let k=-1,m=.5;for(let i=0;i<4;i++)if(!q.load[i]){const u=Math.abs(norm(notch(q,i)-a)),v=norm(notch(q,i));if(v>0&&v<1.8&&u<m){m=u;k=i}}if(k>=0){q.load[k]=b;b.ride=q;b.deep=d;b.vx=b.vy=0;w.events.push({type:'rad',x:b.x,y:b.y});continue}}
   const nx=dx/d,ny=dy/d,vn=b.vx*nx+b.vy*ny;b.x+=nx*o;b.y+=ny*o;
   // what does not fit still knocks the wheel on
   const tx=-ny*q.s,ty=nx*q.s,vt=b.vx*tx+b.vy*ty;if(vn<-40&&vt>0){const k=vt*b.m/(b.m+3)*.6;q.v=Math.min(7,q.v+k/TEILE.rad.r);b.vx-=tx*k*.5;b.vy-=ty*k*.5}
   if(vn<0){const e=vn<-26?b.e:0;b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny;if(vn<-90)w.events.push({type:'wand',x:b.x-nx*b.r,y:b.y-ny*b.r,v:-vn})}}
 }
 for(const b of live)if(b.x<-40||b.x>W+40||b.y>H+40||b.y<-160)b.lost=true;
 for(const q of w.plates)if(!q.down&&live.some(b=>b.m>=q.min&&Math.abs(b.x-q.x)<q.w/2&&b.y+b.r>q.y-9&&b.y<q.y)){q.down=true;w.open.add(q.opens);w.events.push({type:'platte',x:q.x,y:q.y})}
 for(const g of w.goals){const b=live.find(b=>b.kind===g.kind&&Math.abs(b.x-g.x)<g.w/2&&b.y<g.y&&b.y>g.y-34);g.hold=b?g.hold+h:0;g.done=g.hold>.5}
 if(w.goals.every(g=>g.done))w.status='passed';
 else if(w.t>LIMIT||w.goals.some(g=>!w.balls.some(b=>b.kind===g.kind&&!b.lost)))w.status='failed';
 return w.status;
}
export function run(level,parts){const w=build(level,parts);while(w.status==='active')tick(w);return w}
// A part must lie on the board, off the walls and off the start of a ball.
export function fits(level,parts,p){
 const t=TEILE[p.type];if(p.x<20||p.x>W-20||p.y<20||p.y>H-20)return false;
 if(t.kind==='solid'){const [a,b,c,d]=ends(p);for(const q of level.balls)if(Math.hypot(...(v=>[v[0]-q.x,v[1]-q.y])(near({a,b,c,d},q.x,q.y)))<KUGELN[q.kind].r+6)return false}
 if(t.kind==='laser'||t.kind==='tesla')for(const q of level.balls)if(Math.hypot(p.x-q.x,p.y-q.y)<t.r+KUGELN[q.kind].r)return false;
 if(t.kind==='wippe'||t.kind==='rad'){const r=t.kind==='rad'?t.r+4:0;for(const q of level.balls){const k=KUGELN[q.kind].r;if(r?Math.hypot(p.x-q.x,p.y-q.y)<r+k:plank(p,angle(p)).some(s=>{const [x,y]=near(s,q.x,q.y);return Math.hypot(x-q.x,y-q.y)<k+6}))return false}}
 return !parts.some(o=>o!==p&&Math.hypot(o.x-p.x,o.y-p.y)<18);
}
