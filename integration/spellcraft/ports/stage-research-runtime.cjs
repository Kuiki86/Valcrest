'use strict';
// Public staging for the Pages release: the generated research runtime, the
// exact ES module graph the game loads at runtime, and the original #163
// laboratory page with its own scripts and images. Nothing else from
// integration/ is published (no tests, reports, server-only or admin data).
// Usage: ARCANE_RESEARCH_SHA=<pinned #163 commit> node stage-research-runtime.cjs <site>
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../../..'),site=path.resolve(process.argv[2]??'');
if(!process.argv[2]||!fs.existsSync(path.join(site,'index.html')))throw Error('STAGE_SITE_REQUIRED');
if(!/^[a-f0-9]{40}$/.test(process.env.ARCANE_RESEARCH_SHA??''))throw Error('ARCANE_SOURCE_COMMIT_REQUIRED');
const rel=f=>path.relative(root,f).split(path.sep).join('/');
const copied=new Set();
function copy(file){
 const r=rel(file);if(copied.has(r))return;
 if(r.startsWith('..')||!fs.statSync(file).isFile())throw Error('STAGE_OUTSIDE:'+r);
 if(/(^|\/)(tests?|qualification)\//.test(r)||/(private|secret|key)[^/]*\.json$/i.test(r)||/host-runtime\.mjs$|gateway|worker|github-transport/.test(r))throw Error('STAGE_FORBIDDEN:'+r);
 fs.mkdirSync(path.dirname(path.join(site,r)),{recursive:true});fs.copyFileSync(file,path.join(site,r));copied.add(r);
}
// 1. Generated runtime (static, reproducible) straight into the site.
const runtime=path.join(site,'data','spellcraft-workshop-runtime.mjs');
execFileSync(process.execPath,[path.join(__dirname,'build-workshop-browser.cjs'),runtime],{cwd:root,stdio:'inherit'});
// 2. ES module graph: runtime imports plus every literal dynamic import of the
//    native app files, followed through static import/export-from edges.
const appImports=fs.readdirSync(path.join(root,'data/app')).filter(f=>f.endsWith('.js')).flatMap(f=>
 [...fs.readFileSync(path.join(root,'data/app',f),'utf8').matchAll(/import\(new URL\('([^']+)'/g)].map(m=>m[1])).filter(u=>u.startsWith('integration/'));
function esm(file){
 copy(file);
 for(const m of fs.readFileSync(file,'utf8').matchAll(/(?:^|[;\n])\s*(?:import|export)\b[^'"`;]*?from\s*['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)/g)){
  const s=m[1]??m[2];if(!s.startsWith('.'))throw Error('STAGE_PACKAGE_IMPORT:'+rel(file)+':'+s);
  esm(path.resolve(path.dirname(file),s));
 }
}
for(const m of fs.readFileSync(runtime,'utf8').matchAll(/^import \* as \w+ from '([^']+)';$/gm))esm(path.resolve(path.dirname(path.join(root,'data/x')),m[1]));
for(const u of new Set(appImports))esm(path.join(root,u));
// 3. Hosted presenter adapter and the original laboratory page.
copy(path.join(__dirname,'hosted-arcane-presenter.js'));
copy(path.join(__dirname,'hosted-light-chamber.js'));
copy(path.join(__dirname,'hosted-spark-chamber.js'));
copy(path.join(__dirname,'hosted-mana-maze.js'));
copy(path.join(__dirname,'hosted-heat-chamber.js'));
copy(path.join(__dirname,'hosted-brew-chamber.js'));
copy(path.join(__dirname,'hosted-forge-chamber.js'));
copy(path.join(__dirname,'hosted-garden-chamber.js'));
copy(path.join(__dirname,'hosted-force-chamber.js'));
copy(path.join(__dirname,'hosted-sphere-chamber.js'));
const core=path.join(root,'integration/arcane-research/core'),html=fs.readFileSync(path.join(core,'index.html'),'utf8');
copy(path.join(core,'index.html'));
for(const m of html.matchAll(/<(?:script|link)[^>]+(?:src|href)="([^"]+)"/g))if(!/^[a-z]+:/i.test(m[1]))copy(path.join(core,m[1]));
// Images and data the laboratory loads at runtime live under visuals/.
for(const f of fs.readdirSync(path.join(core,'visuals'),{recursive:true}).map(f=>path.join(core,'visuals',f)))
 if(fs.statSync(f).isFile()&&/\.(webp|png|svg|json|js)$/.test(f)&&!/_test\.|\.py$/.test(f))copy(f);
const total=[...copied].reduce((n,r)=>n+fs.statSync(path.join(site,r)).size,0)+fs.statSync(runtime).size;
console.log('Staged research runtime: '+copied.size+' files + runtime, '+total+' bytes, source '+process.env.ARCANE_RESEARCH_SHA);
