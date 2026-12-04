// V1.3F: expanding world, access-control and overflow probes. Standalone research only.
import fs from 'node:fs/promises';
const rows=[];
for(const horizon of [250,1000])for(const policy of ['ranked','protected','budgeted']){
 const facts=[],samples=[];
 for(let turn=1;turn<=horizon;turn++){
  const npc='npc'+turn%73,place='district'+turn%9;
  facts.push({id:turn,npc,place,topic:'topic'+turn%13,global:turn%19===0,secret:turn%7===0,text:'Konsequenz '+turn+' betrifft '+npc+' in '+place+'; Verpflichtung und Hintergrund.'});
  if(turn<20)continue;
  const q={npc:'npc'+(turn*3)%73,place:'district'+(turn*5)%9,topic:'topic'+(turn*7)%13};
  const allowed=f=>!f.secret||f.npc===q.npc;
  const required=f=>allowed(f)&&(f.global||(f.npc===q.npc&&f.topic===q.topic));
  const truth=facts.filter(required),visible=facts.filter(allowed);
  const score=f=>(f.global?20:0)+(f.npc===q.npc?8:0)+(f.topic===q.topic?5:0)+(f.place===q.place?2:0);
  const ranked=visible.filter(f=>score(f)>0).sort((a,b)=>score(b)-score(a)||b.id-a.id);
  let picked=policy==='ranked'?ranked.slice(0,12):policy==='protected'?[...truth,...ranked.filter(f=>!required(f)).slice(0,Math.max(0,12-truth.length))]:[...truth].sort((a,b)=>Number(b.global)-Number(a.global)||b.id-a.id).slice(0,12);
  const ids=new Set(picked.map(f=>f.id));
  samples.push({turn,required:truth.length,hit:truth.filter(f=>ids.has(f.id)).length,chars:picked.map(f=>f.text).join('\n').length,overflow:truth.length>12,leak:picked.filter(f=>!allowed(f)).length});
 }
 const sum=k=>samples.reduce((a,x)=>a+x[k],0);
 rows.push({horizon,policy,recall:sum('hit')/sum('required'),meanChars:Math.round(sum('chars')/samples.length),maxChars:Math.max(...samples.map(x=>x.chars)),overflowTurns:samples.filter(x=>x.overflow).length,leaks:sum('leak'),samples});
}
await fs.writeFile('dm-kog-overflow-report.json',JSON.stringify({method:'synthetic expanding facts; protected policy uses oracle relevance and is an upper bound; NPC visibility rule is a simplified proxy, not host security',rows},null,2));
console.table(rows.map(({samples,...r})=>r));
