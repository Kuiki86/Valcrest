'use strict';
// Pure geometry shared by the authoritative Spellcraft engine and native host.
const distance=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
const same=(a,b)=>a.x===b.x&&a.y===b.y;
const angularDistance=(a,b)=>Math.abs(((a-b+540)%360)-180);
const direction=(a,b)=>(Math.atan2(b.x-a.x,a.y-b.y)*180/Math.PI+360)%360;
const point=p=>({x:p.x,y:p.y,z:0});
function validMeasurements(measurements,minAngle){return Array.isArray(measurements)&&measurements.length===2&&measurements.every(v=>v&&typeof v==='object'&&!Array.isArray(v)&&Number.isFinite(v.bearing)&&v.bearing>=0&&v.bearing<360&&Number.isFinite(v.uncertainty)&&v.uncertainty>=minAngle&&v.uncertainty<=180);}
function region({width,height,suppressed},stations,measurements,radius){
 const candidates=[];
 for(let x=0;x<width;x++)for(let y=0;y<height;y++){const v={x,y};if(suppressed(v)||!stations.every((a,i)=>!same(a,v)&&distance(a,v)<=radius&&angularDistance(direction(a,v),measurements[i].bearing)<=measurements[i].uncertainty))continue;candidates.push(v);}
 if(!candidates.length)return null;
 let lo={x:Math.min(...candidates.map(x=>x.x)),y:Math.min(...candidates.map(x=>x.y))},hi={x:Math.max(...candidates.map(x=>x.x)),y:Math.max(...candidates.map(x=>x.y))};
 if(same(lo,hi)){lo={x:Math.max(0,lo.x-1),y:Math.max(0,lo.y-1)};hi={x:Math.min(width-1,hi.x+1),y:Math.min(height-1,hi.y+1)};if(same(lo,hi))return null;}
 return [point(lo),point(hi)];
}
module.exports={distance,direction,validMeasurements,region};
