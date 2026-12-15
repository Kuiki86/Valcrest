'use strict';
// Canonical cast zones + external host mask; never overwrite another source's cells.
const same=(a,b)=>a.x===b.x&&a.y===b.y&&(a.z??0)===(b.z??0);
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
function zoneCells(s,z){const p=z.stationary?z.center:s.actors[z.ownerId].position,r=z.rank>=4?2:1,out=[];for(let x=Math.max(0,p.x-r);x<=Math.min(s.arena.width-1,p.x+r);x++)for(let y=Math.max(0,p.y-r);y<=Math.min(s.arena.height-1,p.y+r);y++)out.push({x,y,z:0});return out;}
function cells(s){return [...new Map([...s.arena.nullzone,...Object.values(s.nullzones??{}).flatMap(z=>zoneCells(s,z))].map(p=>[`${p.x},${p.y}`,p])).values()];}
function contains(s,p){return cells(s).some(q=>same(q,p));}
function blocksCast(s,actorId){return contains(s,s.actors[actorId].position)||Object.values(s.nullzones??{}).some(z=>z.ownerId===actorId);}
function validate(s){if(s.nullzones==null)return;if(typeof s.nullzones!=='object'||Array.isArray(s.nullzones))throw Error('INVALID_NULLZONES');const owners=new Set();for(const [id,z] of Object.entries(s.nullzones)){if(!/^[A-Za-z0-9_.-]{1,80}$/.test(id)||['__proto__','constructor','prototype'].includes(id)||z.id!==id||!Object.hasOwn(s.actors,z.ownerId)||owners.has(z.ownerId)||!int(z.rank,1,5)||!int(z.remaining,1,z.rank>=2?4:3)||typeof z.stationary!=='boolean'||z.stationary&&z.rank<3||!z.center||!int(z.center.x,0,s.arena.width-1)||!int(z.center.y,0,s.arena.height-1)||(z.center.z??0)!==0)throw Error('INVALID_NULLZONE_INSTANCE');owners.add(z.ownerId);}}
module.exports={zoneCells,cells,contains,blocksCast,validate};
