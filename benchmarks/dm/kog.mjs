// KOG research V1.3D: controlled synthetic memory experiment, not host integration.
import fs from 'node:fs/promises';
const cases=[
 ['Brann','gosse','Schulden','Brann schuldet dem Helden einen Gefallen','Vertrauen'],
 ['Irene','kronhuegel','Rettung','Irene kennt den Verrat nicht','Geheimnis'],
 ['Mira','arkanum','Unterricht','Mira kennt das verbotene Siegel','Wissen'],
 ['Tarek','hafen','Handel','Tarek gewährt einen vereinbarten Rabatt','Vereinbarung'],
 ['Alva','tempel','Opfer','Der Held verursachte Alvas Tod; ihre Schwester weiß es nicht','Schuld'],
 ['Neris','tiefe','Ermittlung','Neris besitzt Beweisstück Siegelring','Beweis']
];
const policies=['rolling','priority','consequence','adaptive'];
const rows=[];
for(const horizon of [50,100,250])for(const policy of policies){
 const history=[],archive=[],threads=[],facts=new Map(),samples=[];
 let seq=0;
 for(let turn=1;turn<=horizon;turn++){
  const k=Math.floor((turn-1)/5),c=cases[k%cases.length],phase=(turn-1)%5;
  const [npc,loc,subject,effect,type]=c, key='event-'+k;
  const ev={key,turn,npc,loc,text:phase===0?npc+' bittet um Hilfe: '+subject:phase===4?'Abschluss: '+effect+'; Kennung '+key:npc+' bespricht Einzelheiten '+subject+' Schritt '+phase+'; Kennung '+key};
  history.push(ev);
  if(phase===0)threads.push({key,npc,loc,text:'Offen: '+npc+' '+subject+' '+key,done:false});
  if(phase===4){const t=threads.find(x=>x.key===key);t.done=true;const f={key,npc,loc,type,text:effect+'; Kennung '+key};facts.set(key,f);archive.push({key,events:history.filter(x=>x.key===key),fact:f});}
  // Probe older consequences, unrelated to the most recent event, with a known NPC/location.
  const target=archive.length?archive[Math.floor((turn*7)%archive.length)].fact:null;
  const context=target||{npc,loc};
  const recent=history.slice(-10).map(e=>e.text);
  const open=threads.filter(t=>!t.done).map(t=>t.text);
  const selected=policy==='consequence'?[...facts.values()]:policy==='adaptive'?[...facts.values()].filter(f=>f.npc===context.npc||f.loc===context.loc):[];
  const memory=policy==='rolling'?recent:policy==='priority'?[...recent,...open]:[...history.slice(-3).map(e=>e.text),...open,...selected.map(f=>f.text)];
  const prompt=memory.join('\n');
  samples.push({turn,chars:prompt.length,expected:target?.key??null,hit:target?prompt.includes(target.text):null,openRetained:open.every(t=>prompt.includes(t)),archiveCount:archive.length});
 }
 const eligible=samples.filter(x=>x.hit!==null);
 rows.push({horizon,policy,meanChars:Math.round(samples.reduce((s,x)=>s+x.chars,0)/samples.length),lastChars:samples.at(-1).chars,probes:eligible.length,hits:eligible.filter(x=>x.hit).length,openRetention:samples.filter(x=>x.openRetained).length,archiveCount:archive.length,samples});
}
const report={method:'synthetic oracle: prewritten consequences, deterministic NPC/location retrieval, no model calls; only memory-block characters, not full prompts',rows};
await fs.writeFile('dm-kog-report.json',JSON.stringify(report,null,2));
console.table(rows.map(({samples,...r})=>r));
