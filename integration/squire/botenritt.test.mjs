import test from 'node:test';
import A from 'node:assert/strict';
import * as B from './botenritt.mjs';
// A rider with eyes: follows a way by its corners, gets off in front of alleys, waits for people and steam.
export function reiter(g,{kennt=true,fehler=0,sicht=2.2,seed=1,wind=false}={}){
 let n=seed*7919>>>0;const r=()=>{n=Math.imul(n^n>>>15,2246822519)+1>>>0;return n/4294967296};const c=g.c,known=new Set(),seen=new Map();let plan=null,goal=null,tick=0,wob=0;
 const at=()=>[g.x,g.y],hier=()=>c.nodes.findIndex(q=>Math.hypot(q[0]-g.x,q[1]-g.y)<.7);
 return ()=>{
  tick++;if(tick%30===0)wob=(r()*2-1)*fehler;const jagd=wind&&g.wind&&g.wind.phase!=='gefangen';
  const z=B.ziele(g).map(z=>({...z,len:B.weg(c,at(),[z.s.x,z.s.y]).len})).sort((a,b)=>a.len-b.len)[0];if(!z)return null;
  const mouth=z.s.foot?(z.s.e.kind==='hof'?[[z.s.e.x0,z.s.e.y0]]:[[z.s.e.x0,z.s.e.y0],[z.s.e.x1,z.s.e.y1]]).sort((a,b)=>B.weg(c,at(),a).len-B.weg(c,at(),b).len)[0]:[z.s.x,z.s.y];
  if(jagd){const w=g.wind,t=w.phase==='laub'?c.nodes[w.heim]:w.weg.length?w.weg.at(-1):[w.x,w.y];return steer(t,true)}
  if(!g.oben){// on foot: to the door, or back to the horse
   const inside=z.s.foot&&Math.hypot(z.s.x-g.x,z.s.y-g.y)<3.4&&[z.s.e.dx*(g.y-z.s.e.y0),z.s.e.dy*(g.x-z.s.e.x0)].every(q=>Math.abs(q)<.6);if(inside)return dir(z.s.x,z.s.y);const b=[g.ross.x,g.ross.y];if(Math.hypot(b[0]-g.x,b[1]-g.y)<.9){B.steigen(g);return null}return dir(...b)}
  if(z.s.foot&&Math.hypot(mouth[0]-g.x,mouth[1]-g.y)<.55){if(!g.absitzen)B.steigen(g);return null}
  if(!z.s.foot&&Math.hypot(z.s.x-g.x,z.s.y-g.y)<.6)return null;
  if(kennt)return steer(mouth,!z.s.foot&&false);
  // a stranger: turns where the arrow points, marks what he has tried (Trémaux)
  const i=hier();if(goal!==z.s){goal=z.s;seen.clear();plan=null}
  const q=B.weg(c,at(),mouth);if(q.len<B.P*1.2)return steer(mouth);
  if(i>=0&&(plan===null||plan===i)){const key=j=>i<j?i+'-'+j:j+'-'+i,o=c.near[i].map(j=>({j,m:seen.get(key(j))??0,a:Math.hypot(c.nodes[j][0]-mouth[0],c.nodes[j][1]-mouth[1])})).sort((a,b)=>a.m-b.m||a.a-b.a)[0];seen.set(key(o.j),(seen.get(key(o.j))??0)+1);plan=o.j}
  if(plan===null){const e=B.naechste(c,...at()).e;plan=[e.a,e.b].sort((a,b)=>Math.hypot(c.nodes[a][0]-mouth[0],c.nodes[a][1]-mouth[1])-Math.hypot(c.nodes[b][0]-mouth[0],c.nodes[b][1]-mouth[1]))[0]}
  return steer(c.nodes[plan]);
 };
 function dir(x,y){const l=Math.hypot(x-g.x,y-g.y)||1;return [(x-g.x)/l,(y-g.y)/l]}
 function steer(t){
  const w=B.weg(c,at(),t).points.filter((p,i,a)=>i===a.length-1||Math.hypot(p[0]-g.x,p[1]-g.y)>.6)[0];let [dx,dy]=dir(...w);const a=wob;[dx,dy]=[dx*Math.cos(a)-dy*Math.sin(a),dx*Math.sin(a)+dy*Math.cos(a)];
  let mag=Math.min(1,.35+Math.hypot(w[0]-g.x,w[1]-g.y)*.45);
  for(const q of g.npcs){if(q.frei>0)continue;const [x,y]=B.ort(g,q),fx=x-g.x,fy=y-g.y,f=fx*dx+fy*dy,s=-fx*dy+fy*dx;if(f>0&&f<sicht&&Math.abs(s)<.72){const k=s>0?-1:1;dx+=-dy*0+(-(dy))*k*.0;const nx=-dy*k,ny=dx*k;const free=B.frei(c,g.x+nx*.45,g.y+ny*.45,.42,false);if(free){dx+=nx*.9;dy+=ny*.9}else{mag=Math.min(mag,.25);B.platzda(g)}break}}
  for(const d of g.dampf){const f=(d.x-g.x)*dx+(d.y-g.y)*dy,s=Math.abs((d.x-g.x)*dy-(d.y-g.y)*dx);if(f>.4&&f<1.9&&s<1&&B.dampfAn(g,d))return null}
  const l=Math.hypot(dx,dy);return [dx/l*mag,dy/l*mag]}
}
export function fahre(n,seed,o={}){const g=B.ritt(n,seed,o),b=reiter(g,{...o,seed});for(let k=0;k<60*400&&g.status==='active';k++){B.schritt(g,b())}A.notEqual(g.status,'active');return g}
test('every quarter is connected, has alleys, courts and dead ends, and never changes',()=>{
 for(let n=1;n<=4;n++){const c=B.stadt(n);A.equal(B.stadt(n),c);A.ok(c.dist.every(d=>d.every(x=>x>=0)));A.ok(c.ends.length>=3,n+' dead ends '+c.ends.length);for(const k of ['gasse','hof'])A.ok(c.edges.filter(e=>e.kind===k).length>=3);
  for(const e of c.edges){const x=(e.x0+e.x1)/2,y=(e.y0+e.y1)/2;A.equal(B.frei(c,x,y,.42,false),e.kind==='strasse');A.ok(B.frei(c,x,y,.2,true));if(e.kind==='hof')A.ok(B.frei(c,e.x1,e.y1,.2,true))}
  A.equal(B.frei(c,B.P/2,B.P/2,.2,true),false)}
});
test('who knows the way wins, a stranger with patience often, a sleeper never',()=>{
 for(let n=1;n<=4;n++){let k=0,f=0,z=0,b=0;const N=40;for(let s=1;s<=N;s++){const g=fahre(n,s,{fehler:.15});k+=g.status==='passed';z+=g.zeit/g.limit;b+=g.rempler;f+=fahre(n,s,{kennt:false,fehler:.15}).status==='passed'}
  if(process.env.ZEIG)console.log(n,'Kenner',k,'Fremder',f,'von',N,'Zeit/Limit',(z/N).toFixed(2),'Rempler',(b/N).toFixed(1));
  A.ok(k>=N*.9,n+' knows '+k);A.ok(f>=N*.25,n+' stranger '+f)}
 const g=B.ritt(1,3);while(g.status==='active')B.schritt(g,null);A.equal(g.status,'failed');
});
test('alleys need feet, streets do not; the horse comes when whistled',()=>{
 for(let s=1;s<40;s++){const g=B.ritt(3,s),c=g.c;g.npcs=[];const a=g.orders.flatMap(o=>[o.von,o.nach]).filter(q=>q.foot);A.equal(a.length,3);
  const e=c.edges.find(e=>e.kind==='gasse');g.x=e.x0;g.y=e.y0;g.v0=0;for(let i=0;i<240;i++)B.schritt(g,[e.dx,e.dy]);A.ok(!((g.x-e.x0)*e.dx+(g.y-e.y0)*e.dy>B.BREIT),'no horse in an alley');
  for(let i=0;i<120;i++)B.schritt(g,null);g.x=e.x0;g.y=e.y0;A.equal(B.steigen(g),'ab');for(let i=0;i<60*3&&Math.hypot(g.x-e.x1,g.y-e.y1)>.1;i++)B.schritt(g,[e.x1-g.x,e.y1-g.y].map(q=>q*3));A.ok(Math.hypot(g.x-e.x1,g.y-e.y1)<.3);
  A.equal(B.steigen(g),'pfiff');g.limit=999;for(let i=0;i<60*40&&g.pfiff;i++){B.schritt(g,null);A.ok(B.naechste(c,g.ross.x,g.ross.y).d<.6)}A.equal(B.steigen(g),'auf')}
});
test('bumping costs time, the call clears the way, walking hurts nobody',()=>{
 const g=B.ritt(1,5),e=g.c.streets[0];g.npcs=[{art:'frau',r:.2,v:0,von:e.a,nach:e.b,ox:0,oy:0,x:e.x0+e.dx*2.5,y:e.y0+e.dy*2.5,h:0,rast:99,frei:0,seit:0,weich:0,q:0}];
 const go=q=>{g.x=e.x0;g.y=e.y0;g.h=Math.atan2(e.dy,e.dx);g.v0=5;g.stun=0;q?.();for(let i=0;i<50;i++)B.schritt(g,[e.dx,e.dy])};
 go();A.equal(g.rempler,1);A.equal(g.strafe,3);g.npcs[0].frei=0;g.horn=0;go(()=>{A.equal(B.platzda(g),true);A.equal(B.platzda(g),false);g.npcs[0].weich=1;g.y-=e.dx*.4;g.x+=e.dy*.4});A.equal(g.rempler,1);
 g.oben=false;g.npcs[0].seit=0;g.npcs[0].weich=0;go();A.equal(g.rempler,1);
});
test('the gust hides in one quarter only and wants a gallop',()=>{
 let caught=0;for(let w=0;w<24;w++){for(let n=1;n<=4;n++)A.equal(!!B.ritt(n,7,{wind:w}).wind,w%4===n-1);A.equal(B.ritt(w%4+1,7).wind,null);
  const g=B.ritt(w%4+1,w+1,{wind:w}),b=reiter(g,{wind:true,seed:w+1});g.limit=300;for(let k=0;k<60*150&&g.wind.phase!=='gefangen';k++)B.schritt(g,b());caught+=g.wind.phase==='gefangen'}
 if(process.env.ZEIG)console.log('gefangen',caught,'von 24');A.ok(caught>=18,'caught '+caught);
 const g=B.ritt(1,1,{wind:0});g.npcs=[];g.x=g.wind.x;g.y=g.wind.y;B.steigen(g);for(let i=0;i<300;i++)B.schritt(g,null);A.equal(g.wind.phase,'laub','standing still wakes nothing');
});
