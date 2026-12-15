import {createBookCurseTriggerPolicy} from './book-curse-triggers.mjs';
function runTests(create){
 const def={curseId:"curse-fixture",triggers:[{action:"open"},{action:"read-passage",targetId:"p-2"},{action:"cast-on-book",targetId:"spell-1"}],detection:["reading","arcane"],protections:["ward","seal","cleanse"]};
 const x=create([def]);let n=0;const t=(a,b)=>{if(a!==b)throw Error(`case ${n+1}: ${a} != ${b}`);n++};
 const c={itemUid:"copy-1",curseId:"curse-fixture",curseInstanceId:"instance-1",status:"active"};
 const e={verified:true,consumed:false,eventId:"event-1",itemUid:"copy-1",curseInstanceId:"instance-1",kind:"action",action:"open",wardOutcome:"unblocked"};
 t(x.evaluate(c,e).status,"trigger-candidate");t(x.evaluate(c,e).receipt.curseInstanceId,"instance-1");
 t(x.evaluate(c,{...e,wardOutcome:"blocked"}).status,"blocked");
 t(x.evaluate(c,{...e,wardOutcome:undefined}).ok,false);
 t(x.evaluate(c,{...e,action:"touch"}).status,"no-trigger");
 t(x.evaluate(c,{...e,action:"read-passage",targetId:"p-1"}).status,"no-trigger");
 t(x.evaluate(c,{...e,action:"read-passage",targetId:"p-2"}).status,"trigger-candidate");
 t(x.evaluate(c,{...e,action:"cast-on-book",targetId:"spell-1"}).status,"trigger-candidate");
 t(x.evaluate(c,{...e,action:"cast-on-book"}).ok,false);
 t(x.evaluate(c,{...e,targetId:"p-2"}).ok,false);
 for(const status of ["sealed","cleansed"])t(x.evaluate({...c,status},e).status,"inactive");
 for(const bad of [{...c,itemUid:""},{...c,curseId:"unknown"},{...c,status:"unknown"},{...c,curseInstanceId:""},null])t(x.evaluate(bad,e).ok,false);
 for(const bad of [{verified:false},{consumed:true},{eventId:""},{itemUid:"other"},{curseInstanceId:"other"},{kind:"unknown"},{action:"unknown"}])t(x.evaluate(c,{...e,...bad}).ok,false);
 const inspect={...e,kind:"inspect",method:"reading",detectionConfirmed:true};
 t(x.evaluate(c,inspect).status,"hint");t(x.evaluate(c,{...inspect,detectionConfirmed:false}).status,"no-confirmed-hint");t(x.evaluate(c,{...inspect,method:"religion"}).status,"no-confirmed-hint");
 t("curseId" in x.evaluate(c,inspect),false);
 for(const method of ["ward","seal","cleanse"]){const p={...e,kind:"protect",method,protectionConfirmed:true};t(x.evaluate(c,p).status,"protection-planned");t(x.evaluate(c,{...p,protectionConfirmed:false}).ok,false);t(x.evaluate({...c,status:"cleansed"},p).ok,false);}
 t(x.evaluate(c,{...e,kind:"protect",method:"unknown",protectionConfirmed:true}).ok,false);
 for(const d of [{...def,triggers:[]},{...def,triggers:[{action:"read-passage"}]},{...def,triggers:[{action:"open",targetId:"x"}]},{...def,triggers:[{action:"open"},{action:"open"}]},{...def,detection:["bad"]},{...def,protections:["bad"]},{...def,detection:["reading","reading"]}]){
  let rejected=false;try{create([d])}catch{rejected=true}t(rejected,true);
 }
 let rejected=false;try{create([def,def])}catch{rejected=true}t(rejected,true);
 def.triggers[0].action="touch";t(x.evaluate(c,e).status,"trigger-candidate");
 t(create([]).evaluate(c,e).ok,false);
 return n;
}
console.log(`${runTests(createBookCurseTriggerPolicy)} book curse assertions passed`);
