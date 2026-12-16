import {createBookStateSecrets} from './book-state-secrets.mjs';
function runTests(create){
 const secrets=new Set(["ordinary","echo","original","control","research","sealed"]);
 const catalog={lookupPrivate:(item,s)=>item?.def==="book"&&secrets.has(s)?{id:s}:null,project:(item,known=[])=>({uid:item.uid,annotations:known.filter(s=>secrets.has(s))})};
 const rules=[{secretId:"echo",curseId:"c",states:["active"],requiresControl:false,requiresResearch:false},{secretId:"original",curseId:"c",states:["cleansed"],requiresControl:false,requiresResearch:false},{secretId:"control",curseId:"c",states:["active"],requiresControl:true,requiresResearch:false},{secretId:"research",curseId:"c",states:["active","sealed","cleansed"],requiresControl:false,requiresResearch:true},{secretId:"sealed",curseId:"c",states:["sealed"],requiresControl:false,requiresResearch:false}];
 const x=create(catalog,rules),item={uid:"copy-1",def:"book"},base={verified:true,itemUid:"copy-1",curseId:"c",curseInstanceId:"instance-1",status:"active",controlConfirmed:false,researchConfirmed:false};
 let n=0;const t=(a,b)=>{if(a!==b)throw Error(`case ${n+1}: ${a} != ${b}`);n++};
 for(const status of ["active","sealed","cleansed"]){
 const c={...base,status};t(x.eligible(item,"ordinary",c),true);t(x.eligible(item,"echo",c),status==="active");t(x.eligible(item,"original",c),status==="cleansed");t(x.eligible(item,"sealed",c),status==="sealed");t(x.eligible(item,"control",c),false);t(x.eligible(item,"control",{...c,controlConfirmed:true}),status==="active");t(x.eligible(item,"research",c),false);t(x.eligible(item,"research",{...c,researchConfirmed:true}),true);
 }
 for(const change of [{verified:false},{itemUid:"copy-2"},{curseId:"other"},{curseInstanceId:""},{status:"other"}])t(x.eligible(item,"echo",{...base,...change}),false);
 t(x.eligible(item,"echo",null),false);t(x.eligible({...item,def:"other"},"echo",base),false);t(x.eligible(item,"missing",base),false);
 t(x.project(item,[]).annotations.length,0);t(x.project(item,["echo"]).annotations[0],"echo");
 t(x.eligible(item,"echo",{...base,status:"cleansed"}),false);t(x.project(item,["echo"]).annotations.length,1);
 for(const d of [{...rules[0],states:[]},{...rules[0],states:["controlled"]},{...rules[0],states:["active","active"]},{...rules[0],requiresControl:undefined},{...rules[1],requiresControl:true},{...rules[0],curseId:""}]){let bad=false;try{create(catalog,[d])}catch{bad=true}t(bad,true);}
 let bad=false;try{create(catalog,[rules[0],rules[0]])}catch{bad=true}t(bad,true);
 rules[0].states[0]="cleansed";t(x.eligible(item,"echo",base),true);
 return n;
}
console.log(`${runTests(createBookStateSecrets)} state secret assertions passed`);

import {createBookCatalog} from './book-catalog.mjs';
import assert from 'node:assert/strict';
const realCatalog=createBookCatalog({titles:[{id:"folio",name:"Folio",pages:[{id:"p",text:"Ordinary text"}],secrets:[{id:"ordinary",pageId:"p",text:"Known"}]}],editions:[{id:"rare",titleId:"folio",name:"Rare copy",pages:[],secrets:[{id:"echo",pageId:"p",text:"Hidden echo",reward:{kind:"echo",id:"echo-1"}}]}]});
const real=createBookStateSecrets(realCatalog,[{secretId:"echo",curseId:"curse",states:["active"],requiresControl:false,requiresResearch:false}]);
const rare={uid:"copy-1",def:"folio",editionId:"rare"},ordinary={uid:"copy-2",def:"folio"};
const ctx={verified:true,itemUid:"copy-1",curseId:"curse",curseInstanceId:"instance-1",status:"active"};
assert.equal(real.eligible(rare,"echo",ctx),true);
assert.equal(real.eligible(ordinary,"echo",{...ctx,itemUid:"copy-2"}),false);
assert.equal(real.eligible(rare,"echo",{...ctx,status:"cleansed"}),false);
assert.equal(real.project(rare,[]).pages[0].annotations.length,0);
assert.deepEqual(real.project(rare,["echo"]).pages[0].annotations,[{text:"Hidden echo"}]);
assert.equal(real.project(ordinary,["echo"]).pages[0].annotations.length,0);
console.log("6 real catalog composition assertions passed");
