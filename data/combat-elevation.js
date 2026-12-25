/* Combat 2: elevation rules (Vertical Warfare, author decisions 08.12.2026).
   Levels 0-2 per field (grid.z["x,y"]), connectors grid.links=[{a:[x,y],b:[x,y],k:"treppe"|"rampe"|"leiter"}].
   Stairs/ramp: +1 movement per level change; large stairs/ramps bridge two levels (+2). Ladder: up to two levels, ends the
   movement, actions stay allowed.
   Level change without connector is not walkable. Ranged weapon attack from at least one level above: +1 to hit.
   Multi-field units only move on even ground (no level change). Falls, pushes over edges, levitation: not specified,
   so pushes stop at a level change. Pure module, grids without z behave exactly as before. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-balance.js"));else root.ValcrestElevation=factory(root.ValcrestCombatBalance);})(typeof globalThis!=="undefined"?globalThis:this,function(B){
"use strict";
/* Numbers come from data/combat-balance.js; the fallbacks equal the decided values. */
const EB=B?.elevation||{},MAX=EB.maxLevel??2,KINDS=EB.connectors||Object.freeze({treppe:{extra:1,ends:false,rise:2},rampe:{extra:1,ends:false,rise:2},leiter:{extra:0,ends:true,rise:2}}),HIT=EB.rangedHitFromAbove??1,CRIT=EB.spellCritFromAbovePct??5,FALL=EB.fallDie??6;
const key=(x,y)=>x+","+y;
function level(grid,x,y){const v=grid?.z?.[key(x,y)];return Number.isInteger(v)&&v>=0&&v<=MAX?v:0;}
function footprint(grid,x,y,sz=1){const l=level(grid,x,y);for(let dx=0;dx<sz;dx++)for(let dy=0;dy<sz;dy++)if(level(grid,x+dx,y+dy)!==l)return null;return l;}
function link(grid,a,b){for(const l of grid?.links||[]){if(!l||!KINDS[l.k])continue;const p=key(...l.a),q=key(...l.b);if(p===key(...a)&&q===key(...b)||p===key(...b)&&q===key(...a))return l.k;}return null;}
function step(grid,from,to,sz=1){
 if(sz>1){const f=footprint(grid,from[0],from[1],sz),t=footprint(grid,to[0],to[1],sz);return f!==null&&f===t?{extra:0,ends:false}:null;}
 const dz=level(grid,to[0],to[1])-level(grid,from[0],from[1]);if(!dz)return {extra:0,ends:false};
 const k=link(grid,from,to);if(!k||Math.abs(dz)>(KINDS[k].rise??1))return null;const c=KINDS[k];return {extra:c.extra*Math.abs(dz),ends:c.ends,kind:k};
}
function highGround(grid,shooterCells,targetCells){if(!grid?.z)return 0;const s=Math.min(...shooterCells.map(([x,y])=>level(grid,x,y))),t=Math.max(...targetCells.map(([x,y])=>level(grid,x,y)));return s-t>=1?HIT:0;}
/* Natural d20 values that crit for a ranged spell from above (5 % per step). */
function spellCritRange(grid,shooterCells,targetCells){return highGround(grid,shooterCells,targetCells)?Math.max(0,Math.round(CRIT/5)):0;}
function sanitize(grid,{width=5,height=5}={}){
 const z={},links=[];const inb=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<width&&y<height;
 for(const [k,v] of Object.entries(grid?.z||{})){const [x,y]=k.split(",").map(Number);if(inb(x,y)&&Number.isInteger(v)&&v>0&&v<=MAX)z[k]=v;}
 const tmp={z};for(const l of grid?.links||[]){if(!l||!KINDS[l.k]||!Array.isArray(l.a)||!Array.isArray(l.b))continue;const [ax,ay]=l.a,[bx,by]=l.b;if(!inb(ax,ay)||!inb(bx,by)||Math.max(Math.abs(ax-bx),Math.abs(ay-by))!==1)continue;{const d=Math.abs(level(tmp,ax,ay)-level(tmp,bx,by));if(d<1||d>(KINDS[l.k].rise??1))continue;}links.push({a:[ax,ay],b:[bx,by],k:l.k});}
 return {z,links};
}
return Object.freeze({MAX,KINDS,FALL,level,footprint,link,step,highGround,spellCritRange,sanitize});
});
