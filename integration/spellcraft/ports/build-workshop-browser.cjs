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
// Reference-only bundles need just ok/int/id; research bundles execute real
// casts (practical benches) and therefore get the canonical transaction module.
if(!process.env.ARCANE_RESEARCH_SHA)add(path.join(engine,'modular_transaction.js'),'module.exports=p;');
const json=JSON.stringify;
const freeze=c.freeze.toString();
add(path.join(ports,'catalog.js'),'const freeze='+freeze+';const snapshot=freeze('+json(c.snapshot())+'),spells=freeze('+json(c.spellSnapshot())+');module.exports={freeze,hash:p.hash,revision:'+json(c.revision)+',snapshot:()=>snapshot,spellSnapshot:()=>spells};');
// Project requirements using the canonical engine at build time (no Node engine in browser).
add(path.join(ports,'nexus-fusion-requirements.cjs'),'module.exports={requirements:'+json(require('./nexus-fusion-requirements.cjs').requirements)+'};');
add(path.join(ports,'research-index.js'),'const design=__vcWorkshopRequire('+json(path.join(ports,'catalog.js'))+').freeze('+json(d.designSnapshot())+');module.exports={designSnapshot:()=>design};');
const select=(file,starts)=>{
 const lines=fs.readFileSync(path.join(engine,file),'utf8').split(/\r?\n/);
 return starts.map(prefix=>{const m=lines.filter(x=>x.startsWith(prefix));if(m.length!==1)throw Error('WORKSHOP_OPTICS_SOURCE:'+prefix);return m[0];}).join('\n');
};
// Research mode bundles the complete canonical optics engine (practical optics
// benches need plan()); reference-only mode keeps the reflect extract as before.
const researchContent=process.env.ARCANE_RESEARCH_SHA?require('./arcane-reference-content.cjs').loadLessonContent():null;
if(!researchContent)add(path.join(engine,'optics_engine.js'),'const {ok}=p;\n'+select('ray_engine.js',['const EPS=','function unit(','function dot('])+'\n'+select('optics_engine.js',['function incidence(','function reflect('])+'\nmodule.exports={reflect};');
add(path.join(research,'catalog.json'),'module.exports='+json(require('../Valcrest_Research_1.5/catalog.json'))+';');
add(path.join(ports,'research-resource-design.json'),'module.exports='+json(require('./research-resource-design.json'))+';');
add(path.join(ports,'approved-practical-recipes.json'),'module.exports='+json(require('./approved-practical-recipes.json'))+';');
for(const name of ['core.js','hextech/circuit.js','electrica/lesson.js','electrica/trials.js'])
 add(path.join(research,name),fs.readFileSync(path.join(research,name),'utf8'));
for(const name of ['native-workshop-host.js','native-workshop-impact.js','native-research-access.js','existing-save.js','local-workshop.js','workshop.js','research-source.js','practical-research-policy.js','research-progress.js','research-rules.js','research-reservations.js','stale-research-reservations.js','research-hints.js','research-evidence.js'])
 add(path.join(ports,name),fs.readFileSync(path.join(ports,name),'utf8'));
// Research mode: collect the static dependency graph of the structured trial
// adapter, all 15 practical benches and the original #163 models. Only literal
// relative requires; JSON as data; two documented static rewrites below.
// node:crypto shim: only createHash('sha256').update(string).digest('hex'),
// a plain SHA-256 over UTF-8 (deterministic IDs in two creature modules).
const sha256Source='const K=[1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298];'+
 'const rot=(x,n)=>(x>>>n)|(x<<(32-n));function sha256Hex(text){const bytes=new TextEncoder().encode(text),len=bytes.length,padded=new Uint8Array(Math.ceil((len+9)/64)*64);padded.set(bytes);padded[len]=128;const view=new DataView(padded.buffer);view.setUint32(padded.length-8,Math.floor(len/536870912));view.setUint32(padded.length-4,(len*8)>>>0);'+
 'const h=[1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225],w=new Uint32Array(64);for(let o=0;o<padded.length;o+=64){for(let i=0;i<16;i++)w[i]=view.getUint32(o+i*4);for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(rot(a,7)^rot(a,18)^(a>>>3))+w[i-7]+(rot(b,17)^rot(b,19)^(b>>>10)))>>>0;}'+
 'let [a,b,c,d,e,f,g,j]=h;for(let i=0;i<64;i++){const t1=(j+(rot(e,6)^rot(e,11)^rot(e,25))+((e&f)^(~e&g))+K[i]+w[i])>>>0,t2=((rot(a,2)^rot(a,13)^rot(a,22))+((a&b)^(a&c)^(b&c)))>>>0;j=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;}[a,b,c,d,e,f,g,j].forEach((v,i)=>{h[i]=(h[i]+v)>>>0;});}return h.map(x=>x.toString(16).padStart(8,"0")).join("");}';
const shim={'node:crypto':sha256Source+'module.exports={createHash:a=>{if(a!=="sha256")throw Error("WORKSHOP_HASH");let d="";const h={update:x=>{if(typeof x!=="string")throw Error("WORKSHOP_HASH");d+=x;return h;},digest:e=>{if(e!=="hex")throw Error("WORKSHOP_HASH");return sha256Hex(d);}};return h;}};'};
const spellTimeFrom="const api=require('./'+modules[key]);";
const staticRewrite=(file,src)=>{
 if(path.basename(file)!=='spell_time.js')return src;
 if(src.split(spellTimeFrom).length!==2)throw Error('WORKSHOP_SPELL_TIME_SOURCE');
 const names=['controlled_constructs','strengthening_engine','illusion_engine','spatial_engine','transformation_engine','perception_engine'];
 return src.replace(spellTimeFrom,'const api=({'+names.map(n=>JSON.stringify(n)+':()=>require(\'./'+n+'\')').join(',')+'})[modules[key]]();');
};
function collect(file){
 if(modules.has(file))return;
 if(file.endsWith('.json')){add(file,'module.exports='+json(require(file))+';');return;}
 const src=staticRewrite(file,fs.readFileSync(file,'utf8'));add(file,src);
 for(const m of src.matchAll(/\brequire\((['"])([^'"]+)\1\)/g)){
  const s=m[2];
  if(s.startsWith('node:')){if(!modules.has(s)){if(!Object.hasOwn(shim,s))throw Error('WORKSHOP_BROWSER_BUILTIN:'+key(file)+':'+s);add(s,shim[s]);}continue;}
  if(!s.startsWith('.'))throw Error('WORKSHOP_BROWSER_PACKAGE:'+key(file)+':'+s);
  collect(require.resolve(path.resolve(path.dirname(file),s)));
 }
}
const arc=path.join(root,'integration/arcane-research/core');
const practicalFiles=['practical-arcana-applications','practical-arcana-masters','practical-thermal','practical-transmutation','practical-master-connection','practical-reconstruction','practical-rune-bench','practical-optics','practical-optics-chamber','practical-hextech'];
const labNames=['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'];
const modelFiles=['arcana/model.js','mechanica/model.js','labs/core.js',...labNames.map(n=>'labs/'+n+'.js')];
if(researchContent){
 for(const f of ['mechanica-dynamics-research.js',...practicalFiles.map(n=>n+'.js')])collect(path.join(ports,f));
 for(const f of modelFiles)collect(path.join(arc,f));
 // Decision 57 part 2: local Discovery host (Liber Inventorum in the game).
 collect(path.join(ports,'local-discovery-host.js'));
 collect(path.join(ports,'native-nexus-host.js'));
}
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
 (researchContent?"import * as workflow from '../integration/discovery/workflow.mjs';\n"+
  "import * as screens from '../integration/discovery/ui-bridge.mjs';\n"+
  "import * as drafts from '../integration/discovery/discovery.mjs';\n":'')+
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
const researchExport=!researchContent?'':
 'const structuredFactory=load('+json(key(path.join(ports,'mechanica-dynamics-research.js')))+'),policy=load('+json(key(path.join(ports,'practical-research-policy.js')))+');\n'+
 'const models=['+modelFiles.slice(0,3).map(f=>'load('+json(key(path.join(arc,f)))+')').join(',')+'];'+modelFiles.slice(3).map(f=>'load('+json(key(path.join(arc,f)))+');').join('')+'\n'+
 'const practical=['+practicalFiles.map(n=>'load('+json(key(path.join(ports,n+'.js')))+')').join(',')+'].flat();\n'+
 'const researchData='+json(researchContent)+',lessons=id=>researchData.lessons[id];\n'+
 'export const researchSourceCommit=researchData.sourceCommit;\n'+
 'export const practicalBenches=Object.freeze(practical.map(x=>Object.freeze({taskId:x.taskId,revision:x.revision,execute:(spec,answer)=>x.execute(structuredClone(spec),structuredClone(answer))})));\n'+
 'export function createNativeResearchWorkshop(config){const setup={sourceCommit:researchData.sourceCommit,design:design.designSnapshot(),catalogRevision:catalogue.revision,models,practical,teachingPractical:policy.teachingIds,lessons};'+
 'const make=structuredTrials=>host.createNativeReferenceWorkshop({...config,discovery:{...launch,...completion,...save,...registry,...assignments},lessonContent:'+json(lessonContent)+',randomSeed:()=>globalThis.crypto.getRandomValues(new Uint32Array(1))[0],structuredTrials,structuredRules:rules.createStructuredSimulationRules(structuredTrials.virtualTaskIds()),lessons,study:true});return config.enabled===true?structuredFactory.selectNativeResearchHost(config.game.S(),()=>make(structuredFactory.createLegacyResearch(setup)),()=>make(structuredFactory.createDynamicsResearch(setup))):Object.freeze({enabled:false});}\n'+
 'export function createNativeNexusHost(config){return load('+json(key(path.join(ports,'native-nexus-host.js')))+').createNativeNexusHost({...config,randomInt:max=>{const cap=0x100000000,limit=cap-cap%max;let n;do{n=globalThis.crypto.getRandomValues(new Uint32Array(1))[0];}while(n>=limit);return n%max;},newId:()=>globalThis.crypto.randomUUID()});}\n'+
 'export function createNativeDiscoveryHost(config){const {openLedgerSandbox,...rest}=config??{};if(typeof openLedgerSandbox!=="function")throw Error("DISCOVERY_LEDGER_SANDBOX");'+
 'const workshop=createNativeResearchWorkshop(rest);return load('+json(key(path.join(ports,'local-discovery-host.js')))+').createLocalDiscoveryHost({game:rest.game,workshop,openLedgerSandbox,'+
 'discovery:{...save,...registry,...assignments,...workflow,...screens,questions:drafts.questions,fingerprint:drafts.fingerprint},newId:()=>globalThis.crypto.randomUUID()});}\n';
const target=process.argv[2];if(!target)throw Error('OUTPUT_PATH_REQUIRED');
fs.writeFileSync(target,output+researchExport);
console.log('Native workshop browser bundle',c.revision,Buffer.byteLength(output),'bytes');
