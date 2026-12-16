'use strict';
// Decision 58 (author, 16.12.2026): the academy lesson of each subject teaches
// its simplest core first: lowest mana in the native game data, ties keep the
// previous order. Real game code; only the novice save is a fixture.
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const host=require(path.resolve(process.argv[2]??path.join(__dirname,'../../..'),'tests/helpers/host.cjs'));
test('each subject teaches its cores from the simplest upwards',()=>{
 const g=host.load(['newGame','lessonReward','SUBJ','CORES','H'],{storage:{getItem:()=>null,setItem(){},removeItem(){}}});
 for(const [key,subject] of Object.entries(g.SUBJ)){
  const cores=subject[2].cores;if(!cores)continue;
  g.newGame({name:'Test',gender:'m',origin:'novize',st:{STR:12,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});
  const h=g.H();h.cores=h.cores.filter(c=>!cores.includes(c));
  const taught=[];
  for(let i=0;i<cores.length;i++){const before=[...h.cores];g.lessonReward(key);taught.push(h.cores.find(c=>!before.includes(c)));}
  A.deepEqual(taught,cores,key);
  const mana=taught.map(c=>g.CORES[c].m);
  A.deepEqual(mana,[...mana].sort((a,b)=>a-b),key+' simplest first');
 }
});
