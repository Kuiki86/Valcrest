import {volley} from './bow-volley.mjs';
function test(plan){
 let n=0;const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(`test ${n+1}: ${JSON.stringify(a)} != ${JSON.stringify(b)}`);n++};
 const s=(shotId,targetId="t")=>({shotId,targetId,legal:true,rangeConfirmed:true,lineConfirmed:true});
 const e={verified:true,consumed:false,eventId:"e",weaponUid:"w",ammoUid:"a",weaponClass:"fern",techniqueAuthorized:true,actionBudgetConfirmed:true,ammoBudgetConfirmed:true,mode:"multi",maxShots:2,ammoMode:"equipped",shots:[s("s1"),s("s2")]};
 const p=plan(e);eq(p.kind,"native-volley-intent");eq(p.shots.length,2);eq(p.awardMasteryOnce,true);eq(p.ammoRequirement,{mode:"equipped"});eq(p.weaponUid,"w");eq(p.ammoUid,"a");
 eq(plan({...e,ammoMode:"counted",availableAmmo:2}).ammoRequirement,{mode:"counted",units:2});
 for(const b of [{verified:false},{consumed:true},{eventId:{}},{weaponUid:""},{ammoUid:""},{weaponClass:"feuer"},{techniqueAuthorized:false},{actionBudgetConfirmed:false},{ammoBudgetConfirmed:false},{maxShots:1},{maxShots:2.1},{shots:[]},{shots:[s("s1")]},{shots:[s("s1"),s("s1")]},{shots:[s("s1"),{...s("s2"),legal:false}]},{shots:[s("s1"),{...s("s2"),rangeConfirmed:false}]},{shots:[s("s1"),{...s("s2"),lineConfirmed:false}]},{ammoMode:"unknown"},{ammoMode:"counted",availableAmmo:1},{ammoMode:"counted",availableAmmo:2.5},{mode:"rain"}])eq(plan({...e,...b}),null);
 const rain={...e,mode:"rain",areaId:"area",shots:[{...s("s1"),areaConfirmed:true,areaId:"area"},{...s("s2","t2"),areaConfirmed:true,areaId:"area"}]};
 eq(plan(rain).areaId,"area");eq(plan(rain).mode,"rain");
 for(const b of [{areaId:"other"},{shots:[rain.shots[0],{...rain.shots[1],targetId:"t"}]},{shots:[rain.shots[0],{...rain.shots[1],areaConfirmed:false}]},{shots:[rain.shots[0],{...rain.shots[1],areaId:"other"}]}])eq(plan({...rain,...b}),null);
 eq(plan(null),null);eq(e.shots.length,2);return n;
}
console.log(test(volley)+' volley assertions passed');
