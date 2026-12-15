// LEARN-READ-01: read-only global rank projection; no XP, mutation or host grant.
export function createReadingSkill(){
 const ranks=Object.freeze(["Analphabet","Leseanfänger","Geübter Leser","Gelehrter Leser","Schriftgelehrter","Meister der Schrift"]);
 const initialRank=origin=>origin==="gosse"?0:origin==="knappe"?1:origin==="novize"?2:null;
 const validRank=n=>Number.isSafeInteger(n)&&n>=0&&n<=5;
 // Read-only projection. Host supplies trusted origin and persisted rank.
 // Absent rank projects the origin default; malformed rank is NOT reset.
 function project(origin,savedRank){
  const initial=initialRank(origin);
  if(initial===null)return null;
  const rank=savedRank===undefined?initial:savedRank;
  if(!validRank(rank))return null;
  return {rank,label:ranks[rank],maxRank:5,automaticReadingEligible:rank>=3};
 }
 return Object.freeze({initialRank,project});
}
