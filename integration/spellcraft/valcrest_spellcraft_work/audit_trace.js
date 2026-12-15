'use strict';
// Regression-only observer. Never load in production; records only spell IDs, not game state.
const fs=require('node:fs');
if(process.env.VALCREST_AUDIT_TRACE){
 const filename=process.env.VALCREST_AUDIT_TRACE;
 const sc=require('./spellcraft');
 const suite=require('node:path').basename(process.argv[1]||'unknown');
 const targets={corpse_burst:['cast'],animal_speech:['cast'],infection_engine:['cast'],controlled_constructs:['cast'],rune_permission:['cast'],impulse_field:['cast'],imperative_engine:['cast'],strengthening_engine:['cast'],transformation_engine:['cast'],signal_fusion_engine:['cast'],cast_engine:['cast'],illusion_engine:['cast'],spatial_engine:['cast'],reaction_engine:['prepare'],treatment_engine:['begin'],corpse_registry:['cast'],summon_engine:['cast'],control_engine:['cast'],acoustic_engine:['cast'],structure_engine:['cast'],perception_engine:['cast'],vitality_engine:['cast'],gravity_engine:['cast'],magnetism_engine:['cast'],optical_cast:['cast'],temporal_engine:['cast']};
 for(const [module,methods] of Object.entries(targets)){
  const api=require('./'+module);
  for(const method of methods){const original=api[method];if(typeof original!=='function')throw Error('Missing audit target '+module+'.'+method);
   api[method]=function(state,request,...args){const result=original.call(this,state,request,...args);
    if(result?.ok&&!result.replayed&&typeof request?.spellId==='string'){
     const before=state?.actors?.[request.actorId],after=result.state?.actors?.[request.actorId];
     const expected=request.spellId.startsWith('pair:')?sc.quoteFusion(request.spellId,before.harmony,request.rank):sc.inspect(request.spellId)?.mana;
     const charged=before.mana-after.mana;
     fs.appendFileSync(filename,JSON.stringify({suite,module,method,spellId:request.spellId,variant:request.variant??null,rank:request.rank??null,expected,charged})+'\n');
    }return result;
   };
  }
 }
}
