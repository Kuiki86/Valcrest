// V1.4C component attribution: original build order; pre-slim lengths are not removable costs.
import fs from 'node:fs/promises';
import {getEncoding} from 'js-tiktoken';
const enc=getEncoding('o200k_base');
const files=(await fs.readdir('.')).filter(x=>/^dm-runtime-capture-.*\.json$/.test(x)).sort();
let capture;for(const file of files){const c=JSON.parse(await fs.readFile(file,'utf8'));if(c.rows.length===25&&c.rows.every(r=>r.profile))capture=c}
if(!capture)throw Error('Missing profiled capture');
const rows=capture.rows.map(r=>{
 const p=r.profile;const rebuilt=p.slim+p.post.map(x=>x[1]).join('');
 if(rebuilt!==r.prompt)throw Error('Reconstruction failed '+r.id);
 const pre=p.pre.map(([name,t])=>({name,chars:t.length,tokens:enc.encode(t).length}));
 const post=p.post.map(([name,t])=>({name,chars:t.length,tokens:enc.encode(t).length}));
 return{id:r.id,pre,post,slimChars:p.slim.length,slimTokens:enc.encode(p.slim).length,removedChars:p.pre.reduce((a,x)=>a+x[1].length,0)-p.slim.length,totalTokens:enc.encode(r.prompt).length};
});
const summary=['pre','post'].flatMap(stage=>rows[0][stage].map(({name})=>{const a=rows.map(r=>r[stage].find(x=>x.name===name));return{stage,name,meanChars:Math.round(a.reduce((s,x)=>s+x.chars,0)/a.length),meanTokens:Math.round(a.reduce((s,x)=>s+x.tokens,0)/a.length),active:a.filter(x=>x.chars>0).length}}));
await fs.writeFile('dm-module-profile.json',JSON.stringify({hostSha:capture.hostSha,method:'pre-slim components and post-slim components, exact reconstruction; standalone token counts are not additive or removable costs',summary,rows},null,2));console.table(summary);
