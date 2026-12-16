import {createReadingSkill} from './reading-skill.mjs';
function runTests(create){
 const skill=create();let n=0;
 const t=(a,b)=>{if(a!==b)throw Error("case "+(n+1));n++};
 t(skill.initialRank("gosse"),0);t(skill.initialRank("knappe"),1);t(skill.initialRank("novize"),2);t(skill.initialRank("other"),null);t(skill.initialRank("__proto__"),null);
 for(const origin of ["gosse","knappe","novize"]){
 t(skill.project(origin).rank,skill.initialRank(origin));
 for(let rank=0;rank<=5;rank++){const p=skill.project(origin,rank);t(p.rank,rank);t(p.automaticReadingEligible,rank>=3);t(p.maxRank,5);}
 }
 for(const rank of [-1,6,1.5,NaN,Infinity,"3",null,{},true])t(skill.project("knappe",rank),null);
 t(skill.project("other",5),null);t(skill.project("knappe",3).label,"Gelehrter Leser");
 const p=skill.project("knappe",4);p.rank=5;t(skill.project("knappe",4).rank,4);
 return n;
}
console.log(`${runTests(createReadingSkill)} reading skill assertions passed`);
