import {createLearningAccess} from './learning-access.mjs';
function runTests(create){
 const x=create(),base={origin:"knappe"},foundation={tier:"foundation"},mastery={tier:"mastery",specializations:["Paladin"]},yes={prerequisitesMet:true};
 let n=0;const t=(a,b)=>{if(a!==b)throw Error("case "+(n+1)+": "+a+" != "+b);n++;};
 const native=[["Paladin","Bannerträger"],["Klingenmeister","Kampfschmied"],["Bollwerk","Runenschild"],["Berserker","Totemkrieger"],["Waldläufer","Monsterjäger"]];
 t(x.evaluate(base,foundation,yes).ok,true);t(x.evaluate(base,foundation).reason,"prerequisites");t(x.evaluate(base,mastery,yes).reason,"specialization");
 for(let path=0;path<native.length;path++){
  t(x.evaluate({...base,path},foundation,yes).ok,true);
  for(let sub=0;sub<2;sub++){
   const h={...base,path,sub},s=native[path][sub];t(x.identity(h).specialization,s);
   t(x.evaluate(h,foundation,yes).ok,true);t(x.evaluate(h,mastery,yes).ok,s==="Paladin");
   t(x.evaluate(h,{tier:"mastery",specializations:[s]},yes).ok,true);
   t(x.evaluate(h,{tier:"mastery",specializations:[s]}).reason,"prerequisites");
  }
 }
 for(const h of [{origin:"gosse"},{origin:"novize",path:0,sub:0},{...base,path:5},{...base,path:-1},{...base,path:"0"},{...base,sub:0},{...base,path:0,sub:2},{...base,path:0,sub:"0"}])t(x.evaluate(h,foundation,yes).ok,false);
 for(const l of [{tier:"other"},{tier:"mastery",specializations:[]},{tier:"mastery",specializations:["Fake"]},{tier:"mastery",specializations:["Paladin","Paladin"]},{tier:"foundation",specializations:["Paladin"]}])t(x.evaluate(base,l,yes).reason,"lesson");
 t(x.evaluate({...base,path:0,sub:1},{tier:"mastery",specializations:["Paladin","Bannerträger"]},yes).ok,true);
 t(x.evaluate({...base,path:1,sub:1,multi:[{o:"knappe",i:0}]},mastery,yes).ok,false);
 t(x.evaluate(base,foundation,{prerequisitesMet:1}).ok,false);
 return n;
}
console.log(`${runTests(createLearningAccess)} learning access assertions passed`);
