/* Combat 2: height profiles per place (author decision 08.12.2026). Content only: it chooses where levels and
   connectors lie (ladders only at high edges, two levels, author 25.12.2026); the rules (levels 0-2, stairs/ramp +1, ladder ends movement, +1 to hit from above, falls) stay in
   data/combat-elevation.js. Only 5x5 arenas. The hero starts bottom centre (2,4), so row 4 always stays at level 0.
   Large stairs bridge two levels (Terrassen: Freitreppe in the middle, Burghof: Wehrgang on level 2).
   Places: Hafen/Docks, Burghof/Hof, Markt, Gosse (terraces, dead ends with a raised horseshoe where assassins lurk),
   Messingviertel (factories with catwalks, building site with scaffolding). Indoor places stay flat. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-elevation.js"));else root.ValcrestHeightProfiles=factory(root.ValcrestElevation);})(typeof globalThis!=="undefined"?globalThis:this,function(EV){
"use strict";
const f=Object.freeze;
/* z: five rows (y=0 top .. y=4 bottom), one digit per column x=0..4. links: [ax,ay,bx,by,kind]. lurk: raised
   fields where ranged enemies and assassins are placed first. */
/* material: look of raised fields and connectors (height modules H-001–H-010, Gesamtpaket 08.12.2026); ladder: wood|iron. */
/* keep: narrow fields where a single crate would cut off a part of the arena; they stay free like stair ends. */
const L=(id,name,z,links,lurk=[],material="stone",ladder="wood",keep=[])=>f({keep:f(keep.map(p=>f(p))),id,name,z:f(z),links:f(links.map(l=>f(l))),lurk:f(lurk.map(p=>f(p))),material,ladder});
const LAYOUTS=f({
 hafen:f([
  L("kaimauer","Kaimauer",["11111","11111","00000","00000","00000"],[[0,1,0,2,"treppe"],[4,1,4,2,"treppe"]],[[1,0],[3,0]]),
  L("frachtstapel","Frachtstapel",["00022","00012","00000","00000","00000"],[[3,1,3,2,"treppe"],[3,1,3,0,"treppe"],[4,1,4,2,"leiter"]],[[4,0]],"wood")]),
 hof:f([
  L("wehrgang","Wehrgang",["22000","20000","20000","00000","00000"],[[0,2,0,3,"treppe"],[1,0,1,1,"leiter"]],[[0,0],[1,0]]),
  L("freitreppe","Freitreppe",["01110","00100","00000","00000","00000"],[[2,1,2,2,"treppe"]],[[1,0],[3,0]])]),
 markt:f([
  L("buehne","Bühne",["11000","11000","00000","00000","00000"],[[1,1,1,2,"treppe"],[0,1,0,2,"treppe"]],[[0,0]],"wood"),
  L("brunnenrand","Brunnenrand",["00000","00000","00100","00000","00000"],[[2,2,2,3,"rampe"],[2,2,1,2,"rampe"]])]),
 gosse:f([
  L("terrassen","Terrassen",["22222","11011","00000","00000","00000"],[[3,1,3,0,"treppe"],[1,2,1,1,"treppe"],[4,2,4,1,"treppe"],[2,1,2,0,"treppe"]],[[0,0],[4,0]],"stone","wood",[[1,0]]),
  L("sackgasse","Sackgasse mit Hufeisen",["01110","01010","01010","00000","00000"],[[1,2,1,3,"treppe"],[3,2,3,3,"treppe"]],[[1,0],[2,0],[3,0],[1,1],[3,1]],"stone","wood",[[0,1],[0,2],[2,2],[4,1],[4,2]])]),
 messing:f([
  L("laufsteg","Fabrik mit Laufsteg",["22111","10000","00000","00000","00000"],[[0,1,0,0,"treppe"],[4,0,4,1,"treppe"],[0,2,0,1,"treppe"],[1,0,1,1,"leiter"]],[[0,0],[2,0]],"wood","iron",[[3,0]]),
  L("baustelle","Baustelle mit Gerüst",["00022","00021","00000","00000","00000"],[[4,1,4,0,"treppe"],[4,1,4,2,"rampe"],[3,1,3,2,"leiter"]],[[3,0]],"wood")])
});
/* Override profiles that are indoors: no heights there. */
const INDOOR=f(new Set(["stable","throne","chapel","tavern","bath","obscura","library","laboratory","mirrorHall","morgue","crematorium","sewer","cave","crystalMine"]));
const isCourtyard=n=>/hof\b/i.test(n)&&!/friedhof/i.test(n)||/^hof der /i.test(n);
function kindFor({district=null,placeName="",profile=null}={}){
 const n=String(placeName||"");
 if(profile&&INDOOR.has(profile))return null;
 if(profile==="market"||/markt/i.test(n))return "markt";
 if(isCourtyard(n))return "hof";
 if(district==="hafen"||district==="gosse"||district==="messing")return district;
 return null;
}
function variant(kind,{placeName="",random=Math.random}={}){
 const list=LAYOUTS[kind];if(!list)return null;
 if(kind==="messing"&&/baustelle/i.test(placeName))return list.find(l=>l.id==="baustelle");
 return list[Math.min(list.length-1,Math.floor(random()*list.length))];
}
/* Build grid data; mirrored left/right at random so the same layout does not always look the same. */
function build(layout,{random=Math.random,width=5,height=5}={}){
 if(!layout||width!==5||height!==5)return null;
 const m=random()<.5,X=x=>m?4-x:x;const z={};
 layout.z.forEach((row,y)=>[...row].forEach((d,x)=>{const v=+d;if(v>0)z[X(x)+","+y]=v;}));
 const raw={z,links:layout.links.map(([ax,ay,bx,by,k])=>({a:[X(ax),ay],b:[X(bx),by],k}))};
 const clean=EV?EV.sanitize(raw,{width,height}):raw;
 return {id:layout.id,name:layout.name,z:clean.z,links:clean.links,lurk:layout.lurk.map(([x,y])=>[X(x),y]),keep:layout.keep.map(([x,y])=>[X(x),y]),mirrored:m,material:layout.material,ladder:layout.ladder};
}
function pick({district=null,placeName="",profile=null,random=Math.random,width=5,height=5}={}){
 const kind=kindFor({district,placeName,profile});if(!kind)return null;
 const out=build(variant(kind,{placeName,random}),{random,width,height});return out&&{kind,...out};
}
/* All open fields reachable from start under the elevation rules (blocked(x,y): field not enterable). */
function reachable(grid,start,{width=5,height=5,blocked=()=>false}={}){
 const seen=new Set([start.join(",")]),q=[start];
 while(q.length){const [x,y]=q.shift();for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){if(!dx&&!dy)continue;const a=x+dx,b=y+dy,k=a+","+b;if(a<0||b<0||a>=width||b>=height||seen.has(k)||blocked(a,b))continue;if(EV&&!EV.step(grid,[x,y],[a,b]))continue;seen.add(k);q.push([a,b]);}}
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(!blocked(x,y)&&!seen.has(x+","+y))return false;
 return true;
}
function endpoints(p){const s=new Set();for(const l of p?.links||[]){s.add(l.a.join(","));s.add(l.b.join(","));}for(const k of p?.keep||[])s.add(k.join(","));return s;}
return f({version:1,LAYOUTS,INDOOR,kindFor,variant,build,pick,reachable,endpoints});
});
