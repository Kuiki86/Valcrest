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
 tor:F({name:'Runentor',kind:'portal',r:24,turn:1,hint:'Zwei Tore gehören zusammen. Schwung und Richtung bleiben erhalten.'})});
export const angle=p=>p.dir*Math.PI/TEILE[p.type].turn*(TEILE[p.type].turn===8&&TEILE[p.type].kind==='zone'?2:1);
export const ends=p=>{const t=TEILE[p.type],a=angle(p),c=Math.cos(a)*t.len/2,s=Math.sin(a)*t.len/2;return [p.x-c,p.y-s,p.x+c,p.y+s]};
export const inside=(p,x,y)=>{const t=TEILE[p.type];if(t.kind==='portal')return Math.hypot(x-p.x,y-p.y)<t.r;return Math.abs(x-p.x)<t.w/2&&Math.abs(y-p.y)<t.h/2};
export function build(level,parts){
 const segs=[...(level.walls??[]).map(([a,b,c,d,o])=>({a,b,c,d,e:.1,t:5,...o})),...(level.goals??[]).flatMap(g=>{const w=g.w/2;return [[g.x-w,g.y-34,g.x-w,g.y],[g.x-w,g.y,g.x+w,g.y],[g.x+w,g.y,g.x+w,g.y-34]].map(([a,b,c,d])=>({a,b,c,d,e:0,t:4}))})];
 const zones=[],tore=[];for(const p of [...(level.fixed??[]),...parts]){const t=TEILE[p.type];if(t.kind==='solid'){const [a,b,c,d]=ends(p);segs.push({a,b,c,d,e:t.e,t:5,part:p})}else if(t.kind==='portal')tore.push(p);else zones.push(p)}
 return {level,t:0,segs,zones,tore,balls:level.balls.map((b,i)=>({...KUGELN[b.kind],kind:b.kind,id:i,x:b.x,y:b.y,vx:b.vx??0,vy:b.vy??0,wait:b.after??0,held:b.held??false,skip:0,lost:false,home:null})),open:new Set(),goals:(level.goals??[]).map(g=>({...g,hold:0,done:false})),plates:(level.plates??[]).map(q=>({...q,down:false})),events:[],status:'active'};
}
function near(s,x,y){const dx=s.c-s.a,dy=s.d-s.b,l=dx*dx+dy*dy,u=l?Math.max(0,Math.min(1,((x-s.a)*dx+(y-s.b)*dy)/l)):0;return [s.a+dx*u,s.b+dy*u]}
export function tick(w){
 if(w.status!=='active')return w.status;const h=STEP;w.t+=h;w.events.length=0;
 for(const b of w.balls){
  if(b.lost||w.t<b.wait)continue;let g=G,fx=0,fy=0;
  for(const z of w.zones)if(inside(z,b.x,b.y)){if(z.type==='schwebe')g=g===G?0:g;else if(z.type==='anti')g=-G*.8;else{const a=angle(z),f=TEILE.kraft.force;fx+=Math.cos(a)*f;fy+=Math.sin(a)*f}}
  // a ball held by a rune waits weightless until something pushes it
  if(b.held&&!fx&&!fy)continue;b.held=false;
  b.vx+=fx/b.m*h;b.vy+=(g+fy/b.m)*h;const v=Math.hypot(b.vx,b.vy),max=900;if(v>max){b.vx*=max/v;b.vy*=max/v}b.x+=b.vx*h;b.y+=b.vy*h;
  if(b.skip>0)b.skip-=h;else if(w.tore.length===2)for(let i=0;i<2;i++)if(inside(w.tore[i],b.x,b.y)){const o=w.tore[1-i];b.x=o.x+(b.x-w.tore[i].x);b.y=o.y+(b.y-w.tore[i].y);b.skip=.35;w.events.push({type:'tor',x:o.x,y:o.y});break}
 }
 const live=w.balls.filter(b=>!b.lost&&w.t>=b.wait);
 for(let it=0;it<2;it++){
  for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){const a=live[i],b=live[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1e-6,o=a.r+b.r-d;if(o<=0)continue;
   const nx=dx/d,ny=dy/d,ia=a.held&&a.m>1e6?0:1/a.m,ib=1/b.m,rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;a.held=b.held=false;a.x-=nx*o*ia/(ia+ib);a.y-=ny*o*ia/(ia+ib);b.x+=nx*o*ib/(ia+ib);b.y+=ny*o*ib/(ia+ib);
   if(rv<0){const e=-rv>30?.85:0,k=-(1+e)*rv/(ia+ib);a.vx-=nx*k*ia;a.vy-=ny*k*ia;b.vx+=nx*k*ib;b.vy+=ny*k*ib;if(-rv>60)w.events.push({type:'stoss',x:a.x+nx*a.r,y:a.y+ny*a.r,v:-rv})}}
  for(const b of live)for(const s of w.segs){if(s.door&&w.open.has(s.door))continue;const [qx,qy]=near(s,b.x,b.y),dx=b.x-qx,dy=b.y-qy,d=Math.hypot(dx,dy)||1e-6,o=b.r+s.t-d;if(o<=0||b.held)continue;const nx=dx/d,ny=dy/d,vn=b.vx*nx+b.vy*ny;b.x+=nx*o;b.y+=ny*o;
   if(vn<0){const e=vn<-26?Math.max(s.e,s.e>=.5?s.e:b.e):0;b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny;if(vn<-90)w.events.push({type:s.e>.5?'kristall':'wand',x:qx,y:qy,v:-vn})}
   const tx=-ny,ty=nx,vt=b.vx*tx+b.vy*ty,f=vt*.22*h;b.vx-=tx*f;b.vy-=ty*f}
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
 return !parts.some(o=>o!==p&&Math.hypot(o.x-p.x,o.y-p.y)<18);
}
