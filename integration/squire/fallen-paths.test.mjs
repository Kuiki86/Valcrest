import {createFallenPaths} from './fallen-paths.mjs';
function runTests(create){
 const x=create(),ids=["penitent","oathless","shadow","blood","void"];let n=0;
 const t=(a,b)=>{if(a!==b)throw Error(`case ${n+1}: ${a} != ${b}`);n++};
 for(let phase=0;phase<5;phase++)t(x.project({phase,eligibleRouteIds:ids}).routes.length,0);
 const state={phase:5,eligibleRouteIds:["penitent","shadow"],selectedRouteId:null};
 const view=x.project(state);
 t(view.routes.length,2);t(view.routes[0].id,"penitent");t(view.routes[1].id,"shadow");t(JSON.stringify(view).includes("Blutritter"),false);t(view.selected,null);
 t(x.project({phase:5,eligibleRouteIds:[]}).routes.length,0);
 for(const invalid of [{phase:6,eligibleRouteIds:[]},{phase:"5",eligibleRouteIds:[]},{phase:5,eligibleRouteIds:["fake"]},{phase:5,eligibleRouteIds:["void","void"]},{phase:5,eligibleRouteIds:[],selectedRouteId:"fake"},{}])t(x.project(invalid),null);
 for(const routeId of ids){
  const evidence={routeId,eventId:"choice-1",verified:true,consumed:false,playerConfirmed:true};
  const s={phase:5,eligibleRouteIds:[routeId],selectedRouteId:null};
  const p=x.plan(s,evidence);t(p.ok,true);t(p.routeId,routeId);t(p.receipt.eventId,"choice-1");t(s.selectedRouteId,null);
  t(x.plan({...s,phase:4},evidence).ok,false);
  t(x.plan(s,{...evidence,verified:false}).ok,false);
  t(x.plan(s,{...evidence,consumed:true}).ok,false);
  t(x.plan(s,{...evidence,playerConfirmed:false}).ok,false);
  t(x.plan(s,{...evidence,eventId:""}).ok,false);
  t(x.plan({...s,eligibleRouteIds:[]},evidence).ok,false);
  t(x.plan({...s,selectedRouteId:routeId},evidence).ok,false);
 }
 t(x.project({...state,selectedRouteId:"shadow"}).selected.id,"shadow");
 view.routes[0].title="changed";t(x.project(state).routes[0].title,"Der Büßer");
 return n;
}
console.log(`${runTests(createFallenPaths)} fallen path assertions passed`);
