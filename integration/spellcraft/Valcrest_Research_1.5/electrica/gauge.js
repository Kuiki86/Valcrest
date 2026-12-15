'use strict';
// A single reading mirrored across the seal. The two markers share one height.
// Local story scale for the two current puzzles, 4 sparks per ampere.
function gaugeModel(chapter,r,m){
 if(![0,1,2].includes(chapter)||![2,4,8,12].includes(r))throw Error('Ungültiger Stein');
 const goal=chapter===0?6:chapter===1?0.5:m.lampI*2;
 const value=chapter===1?m.lampU/(m.lampU+m.u):m.i*4;
 const ratio=value/goal;
 if(!Number.isFinite(ratio)||ratio<=0)throw Error('Ungültige Anzeige');
 const aligned=Math.abs(ratio-1)<1e-8;
 const angle=aligned?0:Math.atan(Math.log2(ratio))*180/Math.PI;
 const direction=aligned?'win':angle>0?'high':'low';
 if(direction!==m.result)throw Error('Siegel und Rätsel widersprechen sich');
 return {goal,value,angle,direction};
}
if(typeof module==='object')module.exports={gaugeModel};
