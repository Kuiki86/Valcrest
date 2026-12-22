// Small deterministic 2D rigid body solver (sequential impulses, fixed step) for the
// bow examination: convex polygons, friction, ropes, sleeping bodies. No DOM, no state
// outside the world object. Units: picture points and seconds; y points down.
export const STEP=1/120,GRAVITY=900;
const dot=(a,b)=>a.x*b.x+a.y*b.y,cross=(a,b)=>a.x*b.y-a.y*b.x,sub=(a,b)=>({x:a.x-b.x,y:a.y-b.y});
const rot=(p,c,s)=>({x:p.x*c-p.y*s,y:p.x*s+p.y*c});
export const box=(w,h)=>[{x:-w/2,y:-h/2},{x:w/2,y:-h/2},{x:w/2,y:h/2},{x:-w/2,y:h/2}];
export const wheel=(r,n=10)=>Array.from({length:n},(_,i)=>({x:r*Math.cos((i+.5)*2*Math.PI/n),y:r*Math.sin((i+.5)*2*Math.PI/n)}));
export function body(o){
 const p=o.shape;let area=0,inertia=0;
 for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],k=cross(a,b);area+=k/2;inertia+=k*(dot(a,a)+dot(a,b)+dot(b,b))/12}
 const mass=o.fixed?0:area*(o.density??1)/1000,I=o.fixed?0:inertia*(o.density??1)/1000;
 const b={...o,a:o.a??0,vx:0,vy:0,w:0,mass,im:mass?1/mass:0,ii:I?1/I:0,mu:o.mu??.55,awake:false,still:0,hurt:0,dead:false,pts:[],nor:[]};
 b.reach=Math.max(...p.map(q=>Math.hypot(q.x,q.y)));place(b);return b;
}
function place(b){
 const c=Math.cos(b.a),s=Math.sin(b.a);b.pts=b.shape.map(q=>{const r=rot(q,c,s);return {x:r.x+b.x,y:r.y+b.y}});
 b.nor=b.pts.map((q,i)=>{const e=sub(b.pts[(i+1)%b.pts.length],q),l=Math.hypot(e.x,e.y);return {x:e.y/l,y:-e.x/l}});
}
export const local=(b,p)=>rot(sub(p,b),Math.cos(-b.a),Math.sin(-b.a));
export const global=(b,p)=>{const r=rot(p,Math.cos(b.a),Math.sin(b.a));return {x:r.x+b.x,y:r.y+b.y}};
export function wake(b){if(b.im&&!b.dead){b.awake=true;b.still=0}}
export function impulse(b,j,at){if(!b.im||b.dead)return;wake(b);b.vx+=j.x*b.im;b.vy+=j.y*b.im;b.w+=cross(sub(at,b),j)*b.ii}
function axis(a,b){let best=-Infinity,face=0;
 for(let i=0;i<a.pts.length;i++){let lo=Infinity;for(const q of b.pts)lo=Math.min(lo,dot(a.nor[i],sub(q,a.pts[i])));if(lo>best){best=lo;face=i}}return {best,face}}
function touch(a,b){
 if(Math.hypot(a.x-b.x,a.y-b.y)>a.reach+b.reach)return null;
 const p=axis(a,b);if(p.best>0)return null;const q=axis(b,a);if(q.best>0)return null;
 const flip=q.best>p.best+.05,[r,o,f]=flip?[b,a,q.face]:[a,b,p.face],n=r.nor[f];let k=0,m=Infinity;
 o.nor.forEach((v,i)=>{const d=dot(v,n);if(d<m){m=d;k=i}});
 let seg=[o.pts[k],o.pts[(k+1)%o.pts.length]];const v1=r.pts[f],v2=r.pts[(f+1)%r.pts.length],t={x:-n.y,y:n.x};
 const clip=(s,nn,off)=>{const d0=dot(nn,s[0])-off,d1=dot(nn,s[1])-off,out=[];if(d0<=0)out.push(s[0]);if(d1<=0)out.push(s[1]);if(d0*d1<0){const u=d0/(d0-d1);out.push({x:s[0].x+(s[1].x-s[0].x)*u,y:s[0].y+(s[1].y-s[0].y)*u})}return out};
 seg=clip(seg,{x:-t.x,y:-t.y},-dot(t,v1));if(seg.length<2)return null;seg=clip(seg,t,dot(t,v2));if(seg.length<2)return null;
 const c=seg.map(s=>({x:s.x,y:s.y,d:dot(n,sub(s,v1))})).filter(s=>s.d<=0);if(!c.length)return null;
 return {a,b,n:flip?{x:-n.x,y:-n.y}:n,c:c.map(s=>({...s,jn:0,jt:0}))};
}
export function world(bodies,ropes=[],wind=0){return {bodies,ropes,wind,time:0,memory:new Map(),events:[]}}
// One fixed step. Contacts report how hard they hit, the game decides what breaks.
export function step(w){
 const h=STEP,live=w.bodies.filter(b=>!b.dead);w.time+=h;
 const contacts=[],next=new Map();
 for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){const a=live[i],b=live[j];if(!(a.awake||b.awake)||!a.im&&!b.im)continue;
  const m=touch(a,b);if(!m)continue;
  if(a.awake!==b.awake){const s=a.awake?a:b,z=a.awake?b:a;if(z.im&&Math.hypot(s.vx,s.vy)+Math.abs(s.w)*20>14)wake(z)}
  const key=a.id+'|'+b.id,old=w.memory.get(key);if(old)m.c.forEach((c,k)=>{const o=old.c[k];if(o&&Math.hypot(o.x-c.x,o.y-c.y)<4){c.jn=o.jn;c.jt=o.jt}});next.set(key,m);contacts.push(m)}
 w.memory=next;
 const im=b=>b.awake?b.im:0,ii=b=>b.awake?b.ii:0;
 for(const b of live)if(b.awake){b.vy+=GRAVITY*h;b.vx*=.9995;b.w*=.998}
 for(const m of contacts){const {a,b,n}=m,t={x:-n.y,y:n.x};m.mu=Math.sqrt(a.mu*b.mu);m.hit=0;
  for(const c of m.c){c.ra=sub(c,a);c.rb=sub(c,b);const k=v=>{const p=cross(c.ra,v),q=cross(c.rb,v),s=im(a)+im(b)+ii(a)*p*p+ii(b)*q*q;return s?1/s:0};c.kn=k(n);c.kt=k(t);c.bias=-.18/h*Math.min(0,c.d+.6);
   const j={x:n.x*c.jn+t.x*c.jt,y:n.y*c.jn+t.y*c.jt};push(a,b,c,j,im,ii);c.v0=c.jn}}
 const ropes=w.ropes.filter(r=>!r.cut);
 for(let it=0;it<12;it++){
  for(const r of ropes){const b=r.body;if(b.dead||!b.awake)continue;const p=global(b,r.at),d=sub(p,r.pin),l=Math.hypot(d.x,d.y);if(l<r.length)continue;const n={x:d.x/l,y:d.y/l},rb=sub(p,b),vn=(b.vx-b.w*rb.y)*n.x+(b.vy+b.w*rb.x)*n.y,cr=cross(rb,n),k=1/(b.im+b.ii*cr*cr),j=-k*(vn+(l-r.length)*.15/h);if(j<0){b.vx+=n.x*j*b.im;b.vy+=n.y*j*b.im;b.w+=cr*j*b.ii}}
  for(const m of contacts){const {a,b,n}=m,t={x:-n.y,y:n.x};for(const c of m.c){
   const rel=()=>({x:b.vx-b.w*c.rb.y-a.vx+a.w*c.ra.y,y:b.vy+b.w*c.rb.x-a.vy-a.w*c.ra.x});
   let dv=rel(),l=c.kn*(-dot(dv,n)+c.bias),o=c.jn;c.jn=Math.max(0,o+l);l=c.jn-o;push(a,b,c,{x:n.x*l,y:n.y*l},im,ii);
   dv=rel();l=-c.kt*dot(dv,t);o=c.jt;c.jt=Math.max(-m.mu*c.jn,Math.min(m.mu*c.jn,o+l));l=c.jt-o;push(a,b,c,{x:t.x*l,y:t.y*l},im,ii)}}}
 for(const m of contacts){let j=0;for(const c of m.c)j+=Math.max(0,c.jn-c.v0);if(j>1)w.events.push({a:m.a,b:m.b,j,at:m.c[0]})}
 for(const b of live)if(b.awake){b.x+=b.vx*h;b.y+=b.vy*h;b.a+=b.w*h;place(b);
  const e=Math.hypot(b.vx,b.vy)+Math.abs(b.w)*25;b.still=e<9?b.still+h:0;if(b.still>.6){b.awake=false;b.vx=b.vy=b.w=0}
  if(b.y>2000||b.x<-900||b.x>3500)b.dead=true}
}
function push(a,b,c,j,im,ii){a.vx-=j.x*im(a);a.vy-=j.y*im(a);a.w-=cross(c.ra,j)*ii(a);b.vx+=j.x*im(b);b.vy+=j.y*im(b);b.w+=cross(c.rb,j)*ii(b)}
// First polygon edge that the way p->q enters: {t,n,body}.
export function ray(bodies,p,q){let best=null;const d=sub(q,p);
 for(const b of bodies){if(b.dead)continue;let lo=0,hi=1,n=null,ok=true;for(let i=0;i<b.pts.length;i++){const s=dot(b.nor[i],sub(b.pts[i],p)),v=dot(b.nor[i],d);if(v===0){if(s<0){ok=false;break}}else if(v<0){const t=s/v;if(t>lo){lo=t;n=b.nor[i]}}else hi=Math.min(hi,s/v);if(hi<lo){ok=false;break}}
  if(ok&&n&&(!best||lo<best.t))best={t:lo,n,body:b}}return best}
export const crosses=(p,q,a,b)=>{const r=sub(q,p),s=sub(b,a),k=cross(r,s);if(!k)return false;const t=cross(sub(a,p),s)/k,u=cross(sub(a,p),r)/k;return t>=0&&t<=1&&u>=0&&u<=1};
export const moving=w=>w.bodies.some(b=>b.awake&&!b.dead);
