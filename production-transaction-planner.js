// Pure production transaction planner. Host applies returned state and inventory delta atomically.
function planProduction({state={},action,recipe,available=0,capacity=0,outputId}={}){
 const fail=reason=>({ok:false,reason});
 if(!recipe||!Number.isSafeInteger(recipe.inputQty)||recipe.inputQty<1||!recipe.inputId)return fail('invalid-recipe');
 const stored=state.stored??0;
 if(!Number.isSafeInteger(stored)||stored<0)return fail('invalid-state');
 if(action==='reserve'){
  if(state.seedReserved||stored>0)return fail('busy');
  if(!Number.isSafeInteger(available)||available<recipe.inputQty)return fail('missing-input');
  return {ok:true,state:{...state,seedReserved:true,progress:0},delta:[{id:recipe.inputId,qty:-recipe.inputQty}]};
 }
 if(action==='collect'){
  if(stored<1||!state.harvestSupply||!outputId||!recipe.outputIds?.includes(outputId))return fail('no-output');
  if(!Number.isSafeInteger(capacity)||capacity<stored)return fail('no-space');
  return {ok:true,state:{...state,stored:0,progress:0,seedReserved:false,harvestSupply:null},delta:[{id:outputId,qty:stored}]};
 }
 return fail('invalid-action');
}
if(typeof module!=='undefined')module.exports={planProduction};
