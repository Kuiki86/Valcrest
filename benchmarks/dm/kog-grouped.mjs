// V1.3G research: lossless grouped representation vs individual records.
import fs from 'node:fs/promises';
const rows=[];
for(const horizon of [250,1000,2500])for(const policy of ['full','grouped','grouped-budget']){
 const facts=[],samples=[];
 for(let turn=1;turn<=horizon;turn++){
  const id=turn,npc='N'+turn%73,place='D'+turn%9,type=['schuld','wissen','vertrag','beweis','versprechen'][turn%5],value=turn%17,global=turn%19===0,secret=turn%7===0;
  facts.push({id,npc,place,type,value,global,secret});
  if(turn<20)continue;
  const q='N'+(turn*3)%73;
  const required=facts.filter(f=>(!f.secret||f.npc===q)&&(f.global||f.npc===q));
  const encode=items=>{
   const groups=new Map();
   for(const f of items){const k=[f.npc,f.place,f.type,f.secret?'S':'P'].join('/');if(!groups.has(k))groups.set(k,[]);groups.get(k).push(f.id+':'+f.value)}
   return [...groups].map(([k,v])=>k+'='+v.join(',')).join('\n');
  };
  const decode=s=>s?s.split('\n').flatMap(line=>{const [key,values]=line.split('=');const [npc,place,type,visibility]=key.split('/');return values.split(',').map(pair=>{const [id,value]=pair.split(':').map(Number);return{id,npc,place,type,value,secret:visibility==='S'}})}):[];
  let picked=required.slice(),prompt;
  if(policy==='full')prompt=picked.map(f=>f.id+' '+f.npc+' in '+f.place+'; Konsequenz '+f.type+'; Wert '+f.value+'; '+(f.secret?'geheim':'öffentlich')).join('\n');
  else {if(policy==='grouped-budget'){picked.sort((a,b)=>Number(b.global)-Number(a.global)||b.id-a.id);while(encode(picked).length>1200)picked.pop()}prompt=encode(picked)}
  const recovered=policy==='full'?picked:decode(prompt);
  const hits=required.filter(f=>recovered.some(r=>['id','npc','place','type','value','secret'].every(k=>r[k]===f[k]))).length;
  if(hits!==picked.length)throw Error('lossy encoding');
  samples.push({turn,chars:prompt.length,required:required.length,hits,overflow:hits<required.length});
 }
 const sum=k=>samples.reduce((a,x)=>a+x[k],0);
 rows.push({horizon,policy,recall:sum('hits')/sum('required'),meanChars:Math.round(sum('chars')/samples.length),maxChars:Math.max(...samples.map(x=>x.chars)),overflow:samples.filter(x=>x.overflow).length});
}
await fs.writeFile('dm-kog-grouped-report.json',JSON.stringify({method:'synthetic structured records; exact roundtrip tested, not natural-language summary or model understanding; 1200 character budget is experimental',rows},null,2));
console.table(rows);
