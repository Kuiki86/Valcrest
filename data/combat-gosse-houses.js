/* Combat 2: Gossenhäuser (author delivery 08.12.2026, "Valcrest_Combat_Gossenhaeuser_Stufe2"). Fixed scenery for
   Gosse arenas only: height 2, indestructible, immovable, no damage states. Every field of the footprint holds an
   engine object (blocks movement, full cover like a wall); only the anchor field draws the sprite. Roofs are not
   walkable yet (open decision). Only the 0° originals are used; the 90° candidates are not approved.
   Placement: optional, back rows only (y 0-2), ground level, never on units, objects, connectors or lurk fields, and
   only if every open field stays reachable. Not stored in place persistence (`scenery`). */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.ValcrestGosseHouses=factory();})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const f=Object.freeze;
const HOUSES=f([
 f({type:"houseLiving",id:"G-201",name:"Wohnhaus",w:2,h:2}),
 f({type:"houseTenement",id:"G-202",name:"Mietshaus",w:2,h:2}),
 f({type:"houseRow",id:"G-203",name:"Reihenhaus",w:2,h:1}),
 f({type:"houseWorkshop",id:"G-204",name:"Werkstatt",w:2,h:1}),
 f({type:"houseNarrow",id:"G-205",name:"Schmales Stadthaus",w:1,h:1}),
 f({type:"houseCorner",id:"G-206",name:"Eckhütte",w:1,h:1}),
 f({type:"houseAdobe",id:"G-207",name:"Lehmziegelhütte",w:1,h:1})
]);
const BY_TYPE=f(Object.fromEntries(HOUSES.map(h=>[h.type,h])));
const CHANCE=.7,ROWS=f([0,1,2]);
const key=(x,y)=>x+","+y;
function tilesOf(house,x,y){const out=[];for(let dy=0;dy<house.h;dy++)for(let dx=0;dx<house.w;dx++)out.push([x+dx,y+dy]);return out;}
/* opts: width,height, taken:Set of field keys (units, objects, connectors, lurk), level(x,y), reachable(extraBlocked:Set)
   -> bool, random. Returns the arena objects to add (anchor first) or null. */
function place({width=5,height=5,taken=new Set(),level=()=>0,reachable=()=>true,random=Math.random,chance=CHANCE}={}){
 if(width!==5||height!==5||!(random()<chance))return null;
 const order=HOUSES.slice().sort(()=>random()-.5);
 for(const house of order){
  const anchors=[];for(const y of ROWS)for(let x=0;x<=width-house.w;x++){const t=tilesOf(house,x,y);if(t.every(([a,b])=>b<=ROWS[ROWS.length-1]&&a<width&&b<height&&!taken.has(key(a,b))&&level(a,b)===0))anchors.push([x,y,t]);}
  anchors.sort(()=>random()-.5);
  for(const [x,y,t] of anchors){const blocked=new Set(t.map(([a,b])=>key(a,b)));if(!reachable(blocked))continue;
   return t.map(([a,b],i)=>({instanceId:"house:"+house.type+":"+key(a,b),objectId:house.type,x:a,y:b,hp:null,state:"intact",scenery:true,...(i?{part:true}:{foot:{w:house.w,h:house.h}})}));}
 }
 return null;
}
return f({version:1,HOUSES,BY_TYPE,CHANCE,tilesOf,place});
});
