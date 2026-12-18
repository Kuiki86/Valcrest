const fs=require('fs'),vm=require('vm'),A=require('assert/strict'),path=require('path');
const root=path.resolve(__dirname,'../integration/arcane-research/core');
const context=vm.createContext({console,structuredClone});const load=f=>vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),context,{filename:f});
const files=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);for(const f of files.slice(0,files.indexOf('presenter.js')))load(f);
vm.runInContext(`
const M={ids:ResearchCurriculum.map(r=>r.id),for(id){return ResearchLab.ids.includes(id)?ResearchLab:id.startsWith('MEC-')?MechanicaModel:ArcanaModel}};
var results=M.ids.map(id=>{try{const m=M.for(id),p=m.generate(id,17,true),s=m.solve(p);return [id,s.length,!!s.length&&m.check(p,s[0]).ok];}catch(e){return [id,e.message,false]}});
`,context);A.equal(context.results.length,123);console.log('lesson results',context.results.length,context.results.filter(x=>!x[2]));
for(const f of ['nexus2/catalog.js','nexus2/model.js','labs/construction.js'])load(f);
vm.runInContext(`
var nr=NexusCatalog.types.map((name,i)=>{const p=Nexus2.generate(i,Nexus2.minTiers[i],17),s=Nexus2.solve(p);return [name,p.tier,s.solutions.length,Nexus2.check(p,s.solutions[0]).ok]});
var br=['optics','circuit'].map(kind=>{const p=ResearchConstruction.generate(kind,17),s=ResearchConstruction.solve(p);return [kind,s.solutions.length,ResearchConstruction.evaluate(p,s.solutions[0],false).ok]});
`,context);
A.equal(context.nr.length,10);A.equal(context.br.length,2);console.log('nexus',context.nr);console.log('build',context.br);A.ok(context.results.every(x=>x[2])&&context.nr.every(x=>x[3])&&context.br.every(x=>x[2]));
