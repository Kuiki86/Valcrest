/* Combat 2: arena dimension contract (Vertical Warfare step A).
   Pure helpers, not wired into the host yet. For 5x5 every value equals the current host formulas
   (gPos, vcC2LightMap, gInit hero start, terrain rows, adapter exits). Old saves without
   width/height are 5x5. Formats other than 5x5 are proposals until regression and approval. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.ValcrestArenaGeometry=factory();})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const FORMATS=Object.freeze([[5,5],[6,6],[7,7],[8,8],[8,10],[10,10],[12,12]].map(([width,height])=>Object.freeze({width,height,id:width+"x"+height})));
const LEGACY=FORMATS[0];
const ok=(w,h)=>FORMATS.some(f=>f.width===w&&f.height===h);
function dims(src){
 if(src==null||(src.width==null&&src.height==null&&src.size==null))return LEGACY;
 const w=src.width??src.size,h=src.height??src.size;
 if(!Number.isInteger(w)||!Number.isInteger(h)||!ok(w,h))throw Error("Unsupported arena format "+w+"x"+h);
 return FORMATS.find(f=>f.width===w&&f.height===h);
}
const inBounds=(d,x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<d.width&&y<d.height;
/* Isometric 2:1 projection in percent of the board box. Board aspect stays 2/1.08 for every format,
   so tiles keep their 2:1 shape. 5x5: left=50+(x-y)*10, top=(x+y)*9.25+9.25, tile 20% x 18.5%. */
function project(d,x,y){const n=d.width+d.height,hw=100/n,hh=92.5/n;return {left:(x-y+d.height)*hw,top:(x+y+1)*hh,halfWidth:hw,halfHeight:hh};}
function tileSize(d){const n=d.width+d.height;return {width:200/n,height:185/n};}
const heroStart=d=>[Math.floor((d.width-1)/2),d.height-1];
const terrainRows=d=>Array.from({length:Math.max(0,d.height-2)},(_,i)=>i+1);
const exits=d=>[[0,d.height-1],[d.width-1,d.height-1]];
return Object.freeze({FORMATS,LEGACY,dims,inBounds,project,tileSize,heroStart,terrainRows,exits});
});
