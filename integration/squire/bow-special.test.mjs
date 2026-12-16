import {specialArrow} from './bow-special.mjs';
function test(plan){
 let n=0;const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(`test ${n+1}`);n++};
 const e={verified:true,consumed:false,eventId:"e",weaponUid:"w",ammoUid:"a",targetId:"t",projectileId:"p",weaponClass:"fern",ammoCompatible:true,ammoUseConfirmed:true,attackCommitted:true,element:"feuer",profile:"element",hitConfirmed:true,profileConfirmed:true};
 eq(plan(e).kind,"native-element-already-resolved");eq(plan(e).receipt.projectileId,"p");eq(plan({...e,hitConfirmed:false}).kind,"miss");
 for(const element of ["feuer","frost","blitz","licht","natur","phys"])eq(plan({...e,element}).element,element);
 for(const b of [{verified:false},{consumed:true},{eventId:{}},{weaponUid:""},{ammoUid:""},{targetId:""},{projectileId:""},{weaponClass:"feuer"},{ammoCompatible:false},{ammoUseConfirmed:false},{attackCommitted:false},{hitConfirmed:undefined},{profileConfirmed:false},{element:"acid"},{profile:"unknown"}])eq(plan({...e,...b}),null);
 for(const profile of ["poison","bind","ban"]){const v={...e,profile,nativeEffectConfirmed:true,effectRef:"native-effect"};eq(plan(v).profile,profile);eq(plan({...v,nativeEffectConfirmed:false}),null);eq(plan({...v,effectRef:""}),null);}
 const acid={...e,profile:"corrosion",element:"phys",nativeEffectConfirmed:true,effectRef:"corrosion",defenseKind:"armor",defenseId:"armor-1"};
 eq(plan(acid).defense,{kind:"armor",id:"armor-1"});eq(plan({...acid,defenseKind:"natural-resistance",defenseId:"hide",resistanceId:"phys"}).defense,{kind:"natural-resistance",id:"hide",resistanceId:"phys"});eq(plan({...acid,defenseKind:"none"}).kind,"no-applicable-defense");eq(plan({...acid,defenseKind:"both"}),null);eq(plan({...acid,defenseId:""}),null);eq(plan({...acid,defenseKind:"natural-resistance"}),null);eq(plan(null),null);
 return n;
}
console.log(test(specialArrow)+' arrow assertions passed');
