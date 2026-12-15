'use strict';
// Pure host-side flat-grid geometry. Never a hit or visibility authorization.
const {ok,int}=require('./modular_transaction');
const EPS=1e-10;
const cell=(p,a)=>p&&int(p.x,0,a.width-1)&&int(p.y,0,a.height-1)&&(p.z??0)===0;
const key=p=>`${p.x},${p.y}`;
const point=(x,y)=>({x,y,z:0});
function unit(v){ok(v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&(v.z??0)===0,'INVALID_VECTOR');const h=Math.hypot(v.x,v.y);ok(Number.isFinite(h)&&h>EPS,'INVALID_VECTOR');return {x:v.x/h,y:v.y/h};}
function dot(a,b){return a.x*b.x+a.y*b.y;}
// Start at cell center. Crossing a corner touches BOTH side cells; inspect them before the diagonal.
function* walk(arena,origin,direction,maxSteps){ok(arena&&int(arena.width,1,32)&&int(arena.height,1,32)&&cell(origin,arena)&&int(maxSteps,0,64),'INVALID_RAY');const v=unit(direction);let x=origin.x,y=origin.y;const sx=Math.sign(v.x),sy=Math.sign(v.y),dx=sx?1/Math.abs(v.x):Infinity,dy=sy?1/Math.abs(v.y):Infinity;let tx=dx/2,ty=dy/2;
 for(let i=0;i<maxSteps;i++){let sides=[];if(Math.abs(tx-ty)<=EPS){sides=[point(x+sx,y),point(x,y+sy)];x+=sx;y+=sy;tx+=dx;ty+=dy;}else if(tx<ty){x+=sx;tx+=dx;}else{y+=sy;ty+=dy;}const p=point(x,y);yield {cell:p,sides,inside:cell(p,arena)};if(!cell(p,arena))return;}}
function terrain(s,p,{barriers=false}={}){if(!cell(p,s.arena))return 'boundary';if(s.arena.protected.some(q=>key(q)===key(p)))return 'protected';if(s.arena.blocked.some(q=>key(q)===key(p)))return 'terrain';if(barriers&&require('./cast_engine').activeBarriers(s).some(q=>key(q)===key(p)))return 'barrier';return null;}
module.exports={EPS,cell,key,point,unit,dot,walk,terrain};
