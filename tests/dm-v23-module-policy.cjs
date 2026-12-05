'use strict';
// Research registry: no production omission or new gates authorized by this file.
const registry=Object.freeze({
 core:{class:'A',gate:'always',reason:'Core rules, state and output contracts'},
 narrative_constraints:{class:'A',gate:'always',reason:'NPC knowledge boundaries and relationship integrity'},
 discovery:{class:'A',gate:'always',reason:'Disease restrictions and spontaneous scene safety'},
 bestiary:{class:'B',gate:'host',reason:'Pilot, existing cases and prohibition on invented rumours'},
 orders:{class:'A',gate:'always',reason:'New orders can arise spontaneously; open orders persist'},
 echoes:{class:'B',gate:'host',reason:'Active scene-capable echoes'},
 garments:{class:'B',gate:'host',reason:'Worn garment and etiquette constraints'},
 ua:{class:'B',gate:'host',reason:'Pilot, current scene and unclaimed artefacts'},
 exploration:{class:'B',gate:'host',reason:'Expansion state, optional offers and dated events'},
 curses:{class:'B',gate:'host',reason:'Expansion enabled and cursed items present'}
});
function audit(parts){
 if(!parts||typeof parts!=='object')throw new TypeError('Expected raw module trace');
 const keys=Object.keys(registry);
 if(Object.keys(parts).length!==keys.length||keys.some(k=>typeof parts[k]!=='string'))throw new Error('Incomplete or unknown module trace');
 return keys.map(k=>({module:k,...registry[k],active:parts[k].length>0,characters:parts[k].length}));
}
module.exports={registry,audit};
if(require.main===module){
 const assert=require('node:assert/strict');
 const parts=Object.fromEntries(Object.keys(registry).map(k=>[k,'']));
 assert.equal(audit(parts).length,10);
 parts.curses='hidden';assert.equal(audit(parts).find(x=>x.module==='curses').active,true);
 assert.throws(()=>audit({...parts,unknown:''}));
 assert.throws(()=>audit({core:''}));
 console.log('V2.3 registry audit passed (no production filtering).');
}
