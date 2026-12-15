'use strict';
// Shared elemental summon profile and lighting overlay. No new renderer or weather simulation.
const {ok,dist,int,xy}=require('./modular_transaction');
const z=require('./nullzone_engine');
const elements=Object.freeze(Object.fromEntries(Object.entries({funke:'feuer',frostsplitter:'frost',hexblitz:'blitz',steinhaut:'erde',sturmruf:'wind',dornen:'natur',heiligeslicht:'licht',loafluch:'schatten',blutpakt:'blut',leerenblick:'leere',kraftstoss:'arkan'}).map(([k,v])=>['pair:G-026:'+k,v])));
const attackElement=(spell,original)=>spell==='G-026'?'phys':elements[spell]??require('./companion_essence').attackElement(spell,original);
// Functional companions have no generic elemental damage assigned. Their dedicated action adapters remain open.
function auraSources(s){return Object.values(s.summons??{}).flatMap(g=>{
 const element=attackElement(g.spellId);if(!['licht','schatten'].includes(element)||z.contains(s,s.actors[g.ownerId].position))return [];
 return Object.values(g.units).filter(u=>!z.contains(s,u.position)).map(u=>({unitId:u.id,spellId:g.spellId,position:xy(u.position),element,radius:g.rank,strength:g.rank/4}));
});}
// Shared cell contributions: strongest per polarity; no additional light engine.
function contributions(s,p,canReach,sources=auraSources(s)){
 const reached=z.contains(s,p)?[]:sources.filter(a=>dist(a.position,p)<=a.radius&&canReach(a.position,p,a)===true);
 const light=Math.max(0,...reached.filter(a=>a.element==='licht').map(a=>a.strength));
 const shadow=Math.max(0,...reached.filter(a=>a.element==='schatten').map(a=>a.strength));
 return {light,shadow,reached};
}
// Authoritative host field and LOS. Only visible cells are projected. Overlapping same-sign auras use max.
function lighting(s,base,{isVisible,canReach}={}){
 require('./cast_engine').validateState(s);ok(base&&typeof base==='object'&&typeof isVisible==='function'&&typeof canReach==='function','AURA_HOST_REQUIRED');
 const sources=auraSources(s),out={};
 for(const [k,v] of Object.entries(base)){
  const [x,y]=k.split(',').map(Number),p={x,y,z:0};ok(k===`${x},${y}`&&int(x,0,s.arena.width-1)&&int(y,0,s.arena.height-1)&&Number.isFinite(v?.level)&&v.level>=0&&v.level<=1,'INVALID_LIGHTING_CELL');
  if(isVisible(p)!==true)continue;
  const {light,shadow}=contributions(s,p,canReach,sources);
  const level=Math.max(0,Math.min(1,v.level+light-shadow));
  out[k]={...structuredClone(v),level,dark:level<.25};
 }
 return out;
}
module.exports={elements,attackElement,auraSources,contributions,lighting};
