// V1.6G: conservative lexical dependency audit across direct delegated consumers.
// Research inventory only; no host edits, no runtime equivalence claim.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const html=await fs.readFile('index.html','utf8');
const report=JSON.parse(await fs.readFile('dm-host-consumer-report.json','utf8'));
const names=report.delegates.filter(x=>x!=='if');
const rows=[];
for(const name of names){
 const pattern=new RegExp('function\\s+'+name+'\\s*\\(([^)]*)\\)\\s*\\{','g');
 const matches=[...html.matchAll(pattern)];
 if(matches.length!==1){rows.push({name,status:'protected-unresolved',definitions:matches.length});continue}
 const m=matches[0],arg=m[1].split(',')[0].trim();
 // Conservative window until next line-start function or const declaration.
 // Nested scopes, minified adjacent definitions and aliases can defeat this heuristic.
 const rest=html.slice(m.index+m[0].length);
 const next=rest.search(/\n(?:async\s+)?function\s+[\w$]+\s*\(|\nconst\s+[\w$]+\s*=/);
 const body=rest.slice(0,next<0?rest.length:next);
 const fields=/^[A-Za-z_$][\w$]*$/.test(arg)?[...new Set([...body.matchAll(new RegExp('\\b'+arg.replace(/[$]/g,'\\$')+'\\.([A-Za-z_$][\\w$]*)','g'))].map(x=>x[1]))].sort():[];
 const sinks=[...new Set([...body.matchAll(/\b(?:S|h|H\(\))\.([A-Za-z_$][\w$]*)/g)].map(x=>x[1]))].sort();
 const calls=[...new Set([...body.matchAll(/\b(gainXP|rollLoot|grantRelic|advMin|startCombat|grantMat|acadPts|profXP|srtAdvance|discoverTalent|uwGrant|uaAcq)\s*\(/g)].map(x=>x[1]))].sort();
 rows.push({name,status:'lexical-window-only',argument:arg,chars:body.length,fields,sinks,calls});
}
const direct=new Set(report.rows.map(x=>x.field));
const extra=[...new Set(rows.flatMap(r=>r.fields||[]))].filter(x=>!direct.has(x)).sort();
const dependency=[
 {field:'auftrag',effects:['money','xp'],guard:'active unfinished job; completion authorization still needed'},
 {field:'heist',effects:['money','loot','xp','reputation','wanted'],guard:'active heist; outcome authorization still needed'},
 {field:'loot',effects:['inventory','possible relic'],guard:'earned source and tier authorization'},
 {field:'minuten',effects:['clock','mana regeneration','exhaustion','day rollover'],guard:'single time accounting'},
 {field:'loc',effects:['travel time','location','veil reset'],guard:'authorized destination and no duplicate travel'},
 {field:'npcs',effects:['relationship','memory','possible key thread'],guard:'valid scene identity and no duplicate relationship delta'},
 {field:'wendepunkt',effects:['story arc','xp','hooks'],guard:'eligible milestone and uniqueness'},
 {field:'quest',effects:['quest state','possible echo slot via echoSlot'],guard:'completion prerequisites and reward uniqueness'}
];
assert(names.length>0);
await fs.writeFile('dm-host-dependency-report.json',JSON.stringify({hostSha:report.hostSha,method:'heuristic lexical windows, may overcapture or miss aliases and nested/delegated consumers; field candidates not verified; direct dependency notes manually derived from applyEffects; all unresolved fields retained',rows,extra,dependency},null,2));
console.log(JSON.stringify({delegates:names.length,resolved:rows.filter(r=>r.status==='lexical-window-only').length,extraCandidates:extra,manualChains:dependency.length}));
