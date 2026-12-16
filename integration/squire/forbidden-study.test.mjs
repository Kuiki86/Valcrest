import {createForbiddenStudyPolicy} from './forbidden-study.mjs';
function runTests(create){
 const defs=[{id:"curse-rule",kind:"book-curse-trigger",subjectId:"book-curse-fixture",consequences:[{domain:"magical",ref:"effect-fixture"}]},{id:"pact-rule",kind:"pact",subjectId:"pact-fixture",consequences:[{domain:"magical",ref:"binding-fixture"},{domain:"virtue",ref:"virtue-fixture"}]},{id:"ritual-rule",kind:"ritual",subjectId:"ritual-fixture",consequences:[{domain:"magical",ref:"ritual-effect-fixture"}]},{id:"spell-rule",kind:"spell",subjectId:"spell-fixture",consequences:[{domain:"virtue",ref:"context-fixture"}]}];
 const x=create(defs);let n=0;const t=(a,b)=>{if(a!==b)throw Error(`case ${n+1}: ${a} != ${b}`);n++};
 for(const book of [{forbidden:false},{forbidden:true},{forbidden:true,curseConfirmed:true,triggered:true},{forbidden:true,ruleId:"curse-rule"},{forbidden:true,consequences:[{domain:"virtue",ref:"bad"}]}]){
  const r=x.plan({kind:"read",...book});t(r.status,"neutral");t(r.consequences.length,0);t("receipt" in r,false);
 }
 const base={verified:true,consumed:false,eventId:"evt-1",applicable:true};
 const cursed={...base,kind:"book-curse-trigger",subjectId:"book-curse-fixture",ruleId:"curse-rule",itemUid:"copy-1",curseConfirmed:true,triggered:true};
 const pact={...base,kind:"pact",subjectId:"pact-fixture",ruleId:"pact-rule",playerConfirmed:true,accepted:true};
 const ritual={...base,kind:"ritual",subjectId:"ritual-fixture",ruleId:"ritual-rule",activated:true};
 const spell={...base,kind:"spell",subjectId:"spell-fixture",ruleId:"spell-rule",applied:true};
 for(const e of [cursed,pact,ritual,spell]){
  const r=x.plan(e);t(r.status,"planned");t(r.receipt.eventId,"evt-1");t(x.plan({...e,verified:false}).ok,false);t(x.plan({...e,consumed:true}).ok,false);t(x.plan({...e,eventId:""}).ok,false);t(x.plan({...e,applicable:false}).ok,false);t(x.plan({...e,subjectId:"wrong"}).ok,false);t(x.plan({...e,ruleId:"wrong"}).ok,false);t(x.plan({...e,ruleId:undefined}).status,"no-configured-consequence");t(x.plan({...e,ruleId:undefined}).consequences.length,0);
 }
 t(x.plan({...cursed,curseConfirmed:false}).ok,false);t(x.plan({...cursed,triggered:false}).ok,false);t(x.plan({...cursed,itemUid:""}).ok,false);t(x.plan(cursed).receipt.itemUid,"copy-1");t(x.plan(cursed).consequences[0].domain,"magical");
 t(x.plan({...pact,playerConfirmed:false}).ok,false);t(x.plan({...pact,accepted:false}).ok,false);t(x.plan(pact).consequences.length,2);
 t(x.plan({...ritual,activated:false}).ok,false);t(x.plan({...spell,applied:false}).ok,false);t(x.plan({...spell,ruleId:"pact-rule"}).ok,false);
 t(x.plan({kind:"study-pact"}).ok,false);t(x.plan(null).ok,false);
 for(const d of [{...defs[0],consequences:[{domain:"virtue",ref:"wrong"}]},{...defs[0],consequences:[{domain:"reputation",ref:"wrong"}]},{...defs[1],consequences:[]},{...defs[1],kind:"read"},{...defs[1],consequences:[{domain:"bad",ref:"x"}]},{...defs[1],consequences:[defs[1].consequences[0],defs[1].consequences[0]]}]){
  let rejected=false;try{create([d])}catch{rejected=true}t(rejected,true);
 }
 let rejected=false;try{create([defs[0],defs[0]])}catch{rejected=true}t(rejected,true);
 const r=x.plan(cursed);r.consequences[0].ref="changed";defs[0].consequences[0].ref="changed";t(x.plan(cursed).consequences[0].ref,"effect-fixture");
 t(create([]).plan({...spell,ruleId:undefined}).status,"no-configured-consequence");
 return n;
}
console.log(`${runTests(createForbiddenStudyPolicy)} forbidden study assertions passed`);
