'use strict';
// Pure geometry shared by the existing isolated impulse engine and native host.
// Field activity, ownership, concentration, resistance, collisions and ticks
// are resolved by the respective authoritative hosts, not by this helper.
const distance=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
function rules(rank){
 if(!Number.isInteger(rank)||rank<1||rank>5)throw Error('INVALID_RANK');
 return {radius:[2,2,3,3,4][rank-1],range:rank+4,budget:[1,1,2,2,3][rank-1],duration:[4,4,5,5,6][rank-1]};
}
// Only already active, authorized field records may be passed here.
// Preserve original per-axis maxima; opposing components cancel.
function net(activeFields,p){
 let east=0,west=0,north=0,south=0;
 for(const e of activeFields){const q=rules(e.rank);if(distance(p,e.center)>q.radius||distance(p,e.center)===0)continue;
  if(!['pull','push'].includes(e.mode)||![e.center.x,e.center.y,p.x,p.y].every(v=>Number.isInteger(v)&&v>=0&&v<=31))throw Error('INVALID_FORCE_DIRECTION');
  const sign=e.mode==='pull'?-1:1,x=Math.sign(p.x-e.center.x)*sign,y=Math.sign(p.y-e.center.y)*sign;
  if(x>0)east=Math.max(east,q.budget);if(x<0)west=Math.max(west,q.budget);if(y>0)south=Math.max(south,q.budget);if(y<0)north=Math.max(north,q.budget);
 }
 return {x:east-west,y:south-north};
}
module.exports=Object.freeze({rules,net});
