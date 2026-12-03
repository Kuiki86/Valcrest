// KOG V1.3E: independent query labels, supersession, negative retrieval and bounded budget.
// Synthetic retrieval only. No host modification or model calls.
import fs from 'node:fs/promises';
const npcs=['Brann','Irene','Mira','Tarek','Alva','Neris'];
const locs=['gosse','kronhuegel','arkanum','hafen','tempel','tiefe'];
const rows=[];
for(const horizon of [50,100,250,1000])for(const policy of ['all','entity','ranked','ranked-global']){
 const facts=[], latest=new Map(), samples=[];
 for(let turn=1;turn<=horizon;turn++){
  const n=turn%6, npc=npcs[n],loc=locs[n],key=npc+':'+(Math.floor(turn/6)%8);
  const old=latest.get(key);if(old)old.active=false;
  const fact={id:turn,key,npc,loc,tag:'thema'+(Math.floor(turn/6)%8),global:turn%19===0,active:true,text:npc+' Konsequenz '+turn+' zum '+key};
  facts.push(fact);latest.set(key,fact);
  if(turn<12)continue;
  const qn=npcs[(turn*5+1)%6],ql=locs[(turn*3+2)%6],tag='thema'+(Math.floor(turn/11)%8);
  const query={npc:qn,loc:ql,tag};
  // Ground truth independent of retrieval score: current facts matching both NPC and topic, plus global facts.
  const relevant=facts.filter(f=>f.active&&((f.npc===qn&&f.tag===tag)||f.global));
  const candidates=facts.filter(f=>f.active);
  const score=f=>(f.npc===query.npc?8:0)+(f.tag===query.tag?5:0)+(f.loc===query.loc?2:0)+(policy==='ranked-global'&&f.global?20:0);
  let picked=policy==='all'?candidates:policy==='entity'?candidates.filter(f=>f.npc===qn||f.loc===ql):candidates.filter(f=>score(f)>0).sort((a,b)=>score(b)-score(a)||b.id-a.id).slice(0,12);
  const set=new Set(picked.map(f=>f.id)),truth=new Set(relevant.map(f=>f.id));
  samples.push({turn,chars:picked.map(f=>f.text).join('\n').length,tp:relevant.filter(f=>set.has(f.id)).length,fn:relevant.filter(f=>!set.has(f.id)).length,fp:picked.filter(f=>!truth.has(f.id)).length,stale:picked.filter(f=>!f.active).length,archive:facts.length});
 }
 const sum=k=>samples.reduce((a,x)=>a+x[k],0),tp=sum('tp'),fn=sum('fn'),fp=sum('fp');
 rows.push({horizon,policy,recall:tp/(tp+fn),precision:tp/(tp+fp),meanChars:Math.round(sum('chars')/samples.length),maxChars:Math.max(...samples.map(x=>x.chars)),stale:sum('stale'),archive:facts.length,samples});
}
await fs.writeFile('dm-kog-stress-report.json',JSON.stringify({method:'synthetic independent query; bounded top-12; global facts and current-value supersession; not a model-quality test',rows},null,2));
console.table(rows.map(({samples,...r})=>r));
