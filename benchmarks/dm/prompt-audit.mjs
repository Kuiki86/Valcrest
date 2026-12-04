// V1.4A: measure captured original host prompts; no semantic edits or API calls.
import fs from 'node:fs/promises';
const files=(await fs.readdir('.')).filter(x=>/^dm-runtime-capture-.*\.json$/.test(x)).sort();
if(!files.length)throw Error('Missing capture');
const capture=JSON.parse(await fs.readFile(files.at(-1),'utf8'));
if(capture.rows.length!==25||capture.rows.some(x=>typeof x.prompt!=='string'))throw Error('Incomplete capture');
const words=s=>s.trim().split(/\s+/u).filter(Boolean).length;
const rows=capture.rows.map(({id,prompt,tier})=>{
 const lines=prompt.split('\n'), counts=new Map();
 for(const l of lines){const k=l.trim();if(k.length>=25)counts.set(k,(counts.get(k)||0)+1)}
 const duplicates=[...counts].filter(([k,n])=>n>1).map(([line,count])=>({line,count,redundantChars:(count-1)*(line.length+1)})).sort((a,b)=>b.redundantChars-a.redundantChars);
 const headings=lines.map((l,i)=>({line:l.trim(),i})).filter(x=>/^[A-ZÄÖÜ][A-ZÄÖÜ0-9 /()–-]{4,}(?:[:(]|$)/u.test(x.line));
 const sections=headings.map((h,i)=>({heading:h.line.slice(0,100),chars:lines.slice(h.i,headings[i+1]?.i??lines.length).join('\n').length}));
 const whitespace=prompt.replace(/[ \t]+$/gm,'').replace(/\n{3,}/g,'\n\n');
 return {id,tier,chars:prompt.length,words:words(prompt),bytes:Buffer.byteLength(prompt),duplicateChars:duplicates.reduce((a,x)=>a+x.redundantChars,0),whitespaceChars:prompt.length-whitespace.length,duplicates,sections};
});
const mean=k=>Math.round(rows.reduce((a,x)=>a+x[k],0)/rows.length);
const report={hostSha:capture.hostSha,source:files.at(-1),method:'actual captured prompts; exact line repetitions are candidates only; heading heuristic; whitespace estimate not semantic validation; no tokenizer',summary:{cases:rows.length,meanChars:mean('chars'),meanWords:mean('words'),meanDuplicateChars:mean('duplicateChars'),meanWhitespaceChars:mean('whitespaceChars')},rows};
await fs.writeFile('dm-prompt-audit.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report.summary));console.table(rows.map(({duplicates,sections,...r})=>r));
const common=new Map();for(const r of rows)for(const d of r.duplicates){const x=common.get(d.line)||{line:d.line,cases:0,redundantChars:0};x.cases++;x.redundantChars+=d.redundantChars;common.set(d.line,x)}console.log(JSON.stringify([...common.values()].sort((a,b)=>b.redundantChars-a.redundantChars).slice(0,12)));
