/* Extracted unchanged weigh function and loads from Research 1.5 electrica/trials.js. Offline preview only; host uses original reference. */
(function(root){'use strict';
const fulcrum=(typeof module==='object'?require('../core-reference'):root.Valcrest).models.lever;
const loads=[[2,2,1],[3,2,2],[2,3,3]];
function weigh(stage,slot){
 if(!Number.isInteger(stage)||!loads[stage]||![1,2,3,4].includes(slot))throw Error('Ungültiger Haken');
 const [left,arm,right]=loads[stage],a=fulcrum({force:left,arm}),b=fulcrum({force:right,arm:slot});
 return {left,arm,right,slot,a,b,sign:Math.sign(b-a),win:b===a};
}
if(typeof module==='object')module.exports={weigh};else root.MechanicaWeigh={weigh};
})(globalThis);
