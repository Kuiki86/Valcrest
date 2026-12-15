'use strict';
// Deterministic static browser packaging of the existing local workshop only.
// No eval, npm download, server gateway, runtime require or new solver.
const fs=require('node:fs'),path=require('node:path');
const base=path.resolve(__dirname,'..'),root=path.resolve(base,'../..');
const ports=path.join(base,'ports'),engine=path.join(base,'valcrest_spellcraft_work'),research=path.join(base,'Valcrest_Research_1.5');
const c=require('./catalog'),d=require('./research-index');
const lessonContent=process.env.ARCANE_RESEARCH_SHA?require('./arcane-reference-content.cjs').loadReferenceContent():null;
const modules=new Map(),add=(file,source)=>modules.set(file,source);
const primitive=path.join(root,'data/spellcraft-native-primitives.js');
add('node:util','module.exports={isDeepStrictEqual:p.same};');
add(primitive,'module.exports=p;');
add(path.join(engine,'modular_transaction.js'),'module.exports=p;');
const json=JSON.stringify;
const freeze=c.freeze.toString();
add(path.join(ports,'catalog.js'),'const freeze='+freeze+';const snapshot=freeze('+json(c.snapshot())+'),spells=freeze('+json(c.spellSnapshot())+');module.exports={freeze,hash:p.hash,revision:'+json(c.revision)+',snapshot:()=>snapshot,spellSnapshot:()=>spells};');
add(path.join(ports,'research-index.js'),'const design=__vcWorkshopRequire('+json(path.join(ports,'catalog.js'))+').freeze('+json(d.designSnapshot())+');module.exports={designSnapshot:()=>design};');
const select=(file,starts)=>{
 const lines=fs.readFileSync(path.join(engine,file),'utf8').split(/\r?\n/);
 return starts.map(prefix=>{const m=lines.filter(x=>x.startsWith(prefix));if(m.length!==1)throw Error('WORKSHOP_OPTICS_SOURCE:'+prefix);return m[0];}).join('\n');
};
// Same extraction of canonical pure reflect functions as existing electrica/build.py.
add(path.join(engine,'optics_engine.js'),'const {ok}=p;\n'+select('ray_engine.js',['const EPS=','function unit(','function dot('])+'\n'+select('optics_engine.js',['function incidence(','function reflect('])+'\nmodule.exports={reflect};');
add(path.join(research,'catalog.json'),'module.exports='+json(require('../Valcrest_Research_1.5/catalog.json'))+';');
add(path.join(ports,'research-resource-design.json'),'module.exports='+json(require('./research-resource-design.json'))+';');
add(path.join(ports,'approved-practical-recipes.json'),'module.exports='+json(require('./approved-practical-recipes.json'))+';');
for(const name of ['core.js','hextech/circuit.js','electrica/lesson.js','electrica/trials.js'])
 add(path.join(research,name),fs.readFileSync(path.join(research,name),'utf8'));
for(const name of ['native-workshop-host.js','native-workshop-impact.js','native-research-access.js','existing-save.js','local-workshop.js','workshop.js','research-source.js','practical-research-policy.js','research-progress.js','research-rules.js','research-reservations.js','stale-research-reservations.js','research-hints.js','research-evidence.js'])
 add(path.join(ports,name),fs.readFileSync(path.join(ports,name),'utf8'));
// Replace only literal, allowlisted internal imports. Generated IDs are relative
// to the repository, so the result is reproducible on different build machines.
const key=file=>file.startsWith('node:')?file:path.relative(root,file).split(path.sep).join('/');
const factories=[];
for(const [file,source] of modules){
 let code=source.replace(/\brequire\((['"])([^'"]+)\1\)/g,(_m,_q,s)=>{
  const target=s.startsWith('node:')?s:require.resolve(path.resolve(path.dirname(file),s));
  if(!modules.has(target))throw Error('WORKSHOP_BROWSER_DEPENDENCY:'+key(file)+':'+s);
  return '__vcWorkshopRequire('+json(target)+')';
 });
 if(/\brequire\s*\(/.test(code))throw Error('WORKSHOP_DYNAMIC_REQUIRE:'+key(file));
 // Rewrite generated static loader arguments (including synthetic snapshots).
 code=code.replace(/\b__vcWorkshopRequire\(("(?:[^"\\]|\\.)*")\)/g,(_m,s)=>'__vcWorkshopRequire('+json(key(JSON.parse(s)))+')');
 factories.push(json(key(file))+':(module,__vcWorkshopRequire)=>{\n'+code+'\n}');
}
const output='// Generated from original Spellcraft modules; do not edit.\n'+
 "import * as launch from '../integration/discovery/research-launch.mjs';\n"+
 "import * as completion from '../integration/discovery/research-completion.mjs';\n"+
 "import * as save from '../integration/discovery/save-adapter.mjs';\n"+
 "import * as registry from '../integration/discovery/registry.mjs';\n"+
 "import * as assignments from '../integration/discovery/research-bridge.mjs';\n"+
 "const p=globalThis.ValcrestSpellcraftNativePrimitives;if(!p)throw Error('WORKSHOP_NATIVE_PRIMITIVES');\n"+
 'const factories={'+factories.join(',\n')+'};const cache=new Map();\n'+
 "function load(id){if(cache.has(id))return cache.get(id).exports;if(!Object.hasOwn(factories,id))throw Error('WORKSHOP_BROWSER_DEPENDENCY:'+id);const m={exports:{}};cache.set(id,m);factories[id](m,load);return m.exports;}\n"+
 'const host=load('+json(key(path.join(ports,'native-workshop-host.js')))+');\n'+
 'const catalogue=load('+json(key(path.join(ports,'catalog.js')))+');\n'+
 'const design=load('+json(key(path.join(ports,'research-index.js')))+');\n'+
 'const source=load('+json(key(path.join(ports,'research-source.js')))+');\n'+
 'const rules=load('+json(key(path.join(ports,'research-rules.js')))+');\n'+
 'export const revision=catalogue.revision,designSnapshot=design.designSnapshot,projectCatalog=source.projectCatalog,quote=rules.quote;\n'+
 'export function createBrowserWorkshop(config){return host.createNativeWorkshopHost({...config,discovery:{...launch,...completion,...save,...registry}});}\n'+
 'export function createNativeBrowserWorkshop(config){return host.createNativeReferenceWorkshop({...config,discovery:{...launch,...completion,...save,...registry,...assignments},lessonContent:'+json(lessonContent)+',randomSeed:()=>globalThis.crypto.getRandomValues(new Uint32Array(1))[0]});}\n';
const target=process.argv[2];if(!target)throw Error('OUTPUT_PATH_REQUIRED');
fs.writeFileSync(target,output);
console.log('Native workshop browser bundle',c.revision,Buffer.byteLength(output),'bytes');
