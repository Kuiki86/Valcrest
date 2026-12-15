// VIRTUE-03a: isolated hidden-route projection and choice planner. Not native grants or class changes.
export function createFallenPaths(){
 const paths=Object.freeze([
  ["penitent","Der Büßer","restoration"],
  ["oathless","Der Eidlose","martial"],
  ["shadow","Der Schattenpaladin","shadow"],
  ["blood","Der Blutritter","blood"],
  ["void","Der Ritter der Leere","void"]
 ].map(([id,title,theme])=>Object.freeze({id,title,theme})));
 const find=id=>paths.find(p=>p.id===id);
 const validId=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 // Trusted host inputs only. Unconfirmed routes must not be sent in a player projection.
 // This module does not classify choices or events, or mutate class or powers.
 function project({phase,eligibleRouteIds,selectedRouteId=null}={}){
  if(!Number.isInteger(phase)||phase<0||phase>5||!Array.isArray(eligibleRouteIds)||new Set(eligibleRouteIds).size!==eligibleRouteIds.length||!eligibleRouteIds.every(id=>find(id))||(selectedRouteId!==null&&!find(selectedRouteId)))return null;
  if(phase!==5)return {routes:[],selected:null};
  return {routes:paths.filter(p=>eligibleRouteIds.includes(p.id)).map(p=>({...p})),selected:selectedRouteId===null?null:{...find(selectedRouteId)}};
 }
 function plan(state,evidence){
  const view=project(state);
  if(!view||state.phase!==5)return {ok:false,reason:"phase-or-state"};
  if(evidence?.verified!==true||evidence.consumed!==false||evidence.playerConfirmed!==true||!validId(evidence.eventId))return {ok:false,reason:"evidence"};
  if(!view.routes.some(p=>p.id===evidence.routeId))return {ok:false,reason:"route-not-revealed"};
  if(state.selectedRouteId!=null)return {ok:false,reason:"route-already-selected"};
  return {ok:true,routeId:evidence.routeId,receipt:{eventId:evidence.eventId,routeId:evidence.routeId}};
 }
 return Object.freeze({project,plan});
}
