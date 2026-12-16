import {createBestiaryLearning} from './bestiary-learning.mjs';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const context=vm.createContext({});
vm.runInContext(readFileSync(new URL('../../data/rc11-rules.js',import.meta.url),'utf8'),context);
function runTests(create,rc){
 const x=create(rc);let n=0;const t=(a,b)=>{if(a!==b)throw Error(`case ${n+1}: ${a} != ${b}`);n++};
 const old={creature:[],weakness:[],item:["existing-item"]};
 const e={verified:true,consumed:false,eventId:"evt",creatureType:"MON-01",registeredTypeConfirmed:true,probeConfirmed:true,skill:"Tierkunde",success:true,kind:"study"};
 const r=x.plan(old,e);t(r.ok,true);t(r.next.creature[0],"MON-01");t(r.next.weakness.length,0);t(r.next.item[0],"existing-item");t(old.creature.length,0);
 t(x.plan(old,{...e,success:false}).next.creature.length,0);
 t(x.plan(old,{...e,kind:"observation"}).next.creature.length,1);
 t(x.plan(r.next,e).next.creature.length,1);
 const encounter={...e,kind:"encounter",targetId:"target-1",targetConfirmed:true,weaknessConfirmed:true};
 t(x.plan(old,encounter).next.weakness[0],"target-1");t(x.plan(old,{...encounter,weaknessConfirmed:false}).next.weakness.length,0);t(x.plan(old,{...encounter,success:false}).next.weakness.length,0);
 for(const bad of [{verified:false},{consumed:true},{eventId:""},{creatureType:""},{registeredTypeConfirmed:false},{probeConfirmed:false},{skill:"Natur"},{success:undefined},{kind:"unknown"},{weaknessConfirmed:true},{targetId:"target-1"}])t(x.plan(old,{...e,...bad}).ok,false);
 for(const bad of [{targetConfirmed:false},{targetId:""},{weaknessConfirmed:undefined}])t(x.plan(old,{...encounter,...bad}).ok,false);
 const learned=x.plan(old,encounter).next;
 t(x.project(learned,{registeredTypeConfirmed:true,creatureType:"MON-01",targetId:"target-1",targetConfirmed:true}).knownWeakness,true);
 t(x.project(learned,{registeredTypeConfirmed:true,creatureType:"MON-01",targetId:"target-2",targetConfirmed:true}).knownWeakness,false);
 t(x.project(learned,{registeredTypeConfirmed:true,creatureType:"MON-01"}).knownType,true);
 t(x.project(learned,{registeredTypeConfirmed:false,creatureType:"MON-01"}),null);
 t(x.project(learned,{registeredTypeConfirmed:true,creatureType:"MON-01",targetId:"target-1",targetConfirmed:false}),null);
 return n;
}
console.log(`${runTests(createBestiaryLearning,context.VC_RC11)} bestiary assertions passed against RC11`);
