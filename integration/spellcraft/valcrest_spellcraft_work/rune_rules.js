'use strict';
// Common rune gates: no object, owner, or location state lives here.
function rules(rank){if(!Number.isSafeInteger(rank)||rank<1||rank>5)throw Error('INVALID_RANK');return {limit:rank,remote:rank>=2,filter:rank>=3,network:rank>=4,condition:rank>=5,structurePct:rank*10};}
function modeAllowed(rank,mode,{owner=false,entered=false,networkId=null,networkConfirmed=false}={}){return mode==='enter'?entered===true:mode==='remote'?rank>=2&&owner===true:mode==='network'&&rank>=4&&networkId!=null&&networkConfirmed===true;}
function filterAllowed(filter,relation){return filter==='any'||filter===relation;}
module.exports={rules,modeAllowed,filterAllowed};
