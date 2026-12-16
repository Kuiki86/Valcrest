import {createVirtueProjection} from './virtue-projection.mjs';
function runTests(create){
 const policy={knowledgeMax:5,livingMin:-5,livingMax:5,livingInitial:0,rules:[{id:"lesson",kind:"lesson",deltas:{justice:2}},{id:"protect",kind:"world",deltas:{justice:2,courage:1}},{id:"cruel",kind:"world",deltas:{mercy:-3}},{id:"huge",kind:"world",deltas:{mercy:Number.MAX_SAFE_INTEGER}}]};
 const x=create(policy);let n=0;
 const t=(a,b)=>{if(a!==b)throw Error("case "+(n+1)+": "+a+" != "+b);n++;};
 const evidence=(ruleId,kind,eventId="evt-1")=>({verified:true,consumed:false,ruleId,kind,eventId});
 const s=x.project();t(Object.keys(s.knowledge).length,6);t(Object.keys(s.living).length,6);
 const lesson=x.plan(s,evidence("lesson","lesson"));t(lesson.ok,true);t(lesson.next.knowledge.justice,2);t(lesson.next.living.justice,0);t(s.knowledge.justice,0);
 const world=x.plan(lesson.next,evidence("protect","world","evt-2"));t(world.ok,true);t(world.next.knowledge.justice,2);t(world.next.living.justice,2);t(world.next.living.courage,1);
 const cruel=x.plan(world.next,evidence("cruel","world","evt-3"));t(cruel.next.living.mercy,-3);t(cruel.next.knowledge.justice,2);
 const lower=x.plan(cruel.next,evidence("cruel","world","evt-4"));t(lower.next.living.mercy,-5);
 const upper=x.plan(lower.next,evidence("huge","world","evt-5"));t(upper.next.living.mercy,5);
 const k2=x.plan(lesson.next,evidence("lesson","lesson","evt-6"));const k3=x.plan(k2.next,evidence("lesson","lesson","evt-7"));t(k3.next.knowledge.justice,5);
 t(x.plan(s,{...evidence("lesson","lesson"),consumed:true}).ok,false);
 t(x.plan(s,{...evidence("lesson","lesson"),verified:false}).ok,false);
 t(x.plan(s,{...evidence("lesson","lesson"),consumed:undefined}).ok,false);
 t(x.plan(s,{...evidence("lesson","lesson"),eventId:""}).ok,false);
 t(x.plan(s,evidence("lesson","world")).ok,false);
 t(x.plan(s,evidence("unknown","world")).ok,false);
 t(x.plan(s,{...evidence("protect","world"),deltas:{justice:100}}).next.living.justice,2);
 t(x.project(null),null);t(x.project({knowledge:{},living:{}}),null);
 t(x.project({...s,knowledge:{...s.knowledge,justice:-1}}),null);
 t(x.project({...s,living:{...s.living,mercy:6}}),null);
 t(x.project({...s,living:{...s.living,extra:0}}),null);
 const invalid=[{...policy,knowledgeMax:0},{...policy,livingInitial:6},{...policy,rules:[{id:"bad",kind:"lesson",deltas:{justice:-1}}]},{...policy,rules:[{id:"bad",kind:"world",deltas:{fake:1}}]},{...policy,rules:[policy.rules[0],policy.rules[0]]}];
 for(const p of invalid){let bad=false;try{create(p)}catch{bad=true}t(bad,true);}
 t(world.receipt.eventId,"evt-2");t(world.receipt.kind,"world");
 policy.rules[0].deltas.justice=5;t(x.plan(s,evidence("lesson","lesson")).next.knowledge.justice,2);
 return n;
}
console.log(`${runTests(createVirtueProjection)} virtue assertions passed`);
