'use strict';
// Pure seam shared by the authoritative Spellcraft engine and native host.
const coreRange=rank=>[3,4,5,6,8][rank-1];
function line(a,b){const out=[{x:a.x,y:a.y,z:0}];let x=a.x,y=a.y;const dx=Math.abs(b.x-x),dy=-Math.abs(b.y-y),sx=Math.sign(b.x-x),sy=Math.sign(b.y-y);let err=dx+dy;while(x!==b.x||y!==b.y){const q=2*err;if(q>=dy){err+=dy;x+=sx;}if(q<=dx){err+=dx;y+=sy;}out.push({x,y,z:0});}return out;}
function propagate(a,b,{medium,strength=100,blocked=()=>false,silence=[]}={}){
 const path=line(a,b);if(!medium)return {strength:0,reason:'no-medium'};
 for(let i=1;i<path.length;i++){const p=path[i],q=path[i-1];if(blocked(p)||p.x!==q.x&&p.y!==q.y&&(blocked({x:p.x,y:q.y})||blocked({x:q.x,y:p.y})))return {strength:0,reason:'occluded'};}
 let result=strength;for(const e of silence){if(e.activeCells.some(p=>path.some(q=>p.x===q.x&&p.y===q.y&&(p.z??0)===(q.z??0))))result=Math.floor(result*(1-(e.mastery-1)/4));}
 return {strength:result,reason:result?'heard':'damped'};
}
module.exports={coreRange,line,propagate};
