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
  const outputs=state.harvestSupply.outputs;
  if(!state.seedReserved||!outputs||!Object.hasOwn(outputs,outputId))return fail('invalid-output');
  const qty=outputs[outputId];
  if(!Number.isSafeInteger(qty)||qty<1)return fail('invalid-output');
  if(!Number.isSafeInteger(capacity)||capacity<qty)return fail('no-space');
  return {ok:true,state:{...state,stored:0,progress:0,seedReserved:false,harvestSupply:null},delta:[{id:outputId,qty}]};
 }
 return fail('invalid-action');
}
// Stage both material balances and production state before the host commits either.
function planMaterialProduction({materials={},...request}={}){
 const recipe=request.recipe;
 const plan=planProduction({...request,available:materials[recipe?.inputId]??0,capacity:Number.MAX_SAFE_INTEGER});
 if(!plan.ok)return plan;
 const next={...materials};
 for(const {id,qty} of plan.delta){
  const before=Object.hasOwn(next,id)?next[id]:0;
  if(!Number.isSafeInteger(before)||before<0||!Number.isSafeInteger(before+qty)||before+qty<0)return {ok:false,reason:'invalid-balance'};
  Object.defineProperty(next,id,{value:before+qty,writable:true,enumerable:true,configurable:true});
 }
 return {...plan,materials:next};
}
if(typeof module!=='undefined')module.exports={planProduction,planMaterialProduction};
if(typeof globalThis!=='undefined')globalThis.VC_PRODUCTION=Object.freeze({planProduction,planMaterialProduction});
