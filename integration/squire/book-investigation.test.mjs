import {createInvestigationRules} from './book-investigation.mjs';
function runTests(create){
 const r=create([{secretId:"easy",auto:{readingMin:4,perceptionMin:5},methods:["study"]},{secretId:"seal",auto:null,methods:["dispel"]}]);
 const c={eligible:true,known:false,mode:"auto",reading:4,perception:5};let count=0;
 const t=(actual,expected)=>{if(actual!==expected)throw Error("case "+(count+1));count++};
 t(r.evaluate("easy",c),true);t(r.evaluate("easy",{...c,reading:3}),false);t(r.evaluate("easy",{...c,perception:4}),false);t(r.evaluate("easy",{...c,reading:100,perception:0}),false);t(r.evaluate("easy",{...c,reading:0,perception:100}),false);t(r.evaluate("easy",{...c,reading:"4"}),false);t(r.evaluate("easy",{...c,reading:6}),false);t(r.evaluate("easy",{...c,perception:Infinity}),false);t(r.evaluate("seal",{...c,reading:100,perception:100}),false);t(r.evaluate("easy",{...c,known:true}),false);t(r.evaluate("easy",{...c,known:undefined}),false);t(r.evaluate("easy",{...c,eligible:false}),false);t(r.evaluate("unknown",c),false);
 const m={eligible:true,known:false,mode:"manual",method:"dispel",methodConfirmed:true};
 t(r.evaluate("seal",m),true);t(r.evaluate("seal",{...m,methodConfirmed:false}),false);t(r.evaluate("seal",{...m,method:"study"}),false);t(r.evaluate("easy",{...m,method:"study"}),true);t(r.evaluate("seal",{...m,mode:"other"}),false);t(r.evaluate("seal",{...m,known:true}),false);
 for(const d of [{secretId:"x",auto:{readingMin:2,perceptionMin:4},methods:[]},{secretId:"x",auto:{readingMin:6,perceptionMin:4},methods:[]},{secretId:"x",auto:{readingMin:0,perceptionMin:4},methods:[]},{secretId:"x",auto:null,methods:[]},{secretId:"x",auto:{readingMin:3},methods:[]},{secretId:"x",auto:null,methods:["a","a"]}]){
 let rejected=false;try{create([d])}catch{rejected=true}t(rejected,true);
 }
 return count;
}
console.log(`${runTests(createInvestigationRules)} investigation tests passed`);
