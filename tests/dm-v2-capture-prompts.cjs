// Offline host prompt capture: executes actual game code, never a provider.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const modalStub={addEventListener(){},removeEventListener(){}};
const sandbox={console:{log(){},warn(){},error(){}},localStorage:{getItem(){return null},setItem(){},removeItem(){}},MutationObserver:class{observe(){} disconnect(){}},ResizeObserver:class{observe(){} disconnect(){}},document:{getElementById(){return null},addEventListener(){},removeEventListener(){},querySelector(selector){return selector==='#modal'?modalStub:null},querySelectorAll(){return []}},navigator:{},location:{protocol:'file:',href:'file:///index.html'},addEventListener(){},removeEventListener(){},setTimeout(){return 0},clearTimeout(){},setInterval(){return 0},clearInterval(){},TextEncoder,TextDecoder,URL,structuredClone,fetch(){throw Error('Network forbidden in offline benchmark')}};
sandbox.window=sandbox; sandbox.self=sandbox;
vm.createContext(sandbox);
vm.runInContext('let seed=123456; Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);',sandbox);
for(const m of html.matchAll(/<script\s+src="([^"]+)"[^>]*><\/script>/g)){
 if(!m[1].startsWith('data/'))throw Error('Unexpected external script');
 vm.runInContext(fs.readFileSync(m[1],'utf8'),sandbox,{filename:m[1]});
}
const start=html.indexOf('/* ============ Helfer ============ */');
const end=html.indexOf('/* ============ Start ============ */',start);
assert(start>=0&&end>start);
const originalHost=html.slice(start,end);
const buildSource="function buildPrompt(a){return slimPrompt(buildPrompt0(a)+e2DM()+garDM()+DISDM+NOCDM2+uaDM()+bestDM()+expDM()+curseDM()+ordDM(),a)+srtDM()+locDM(a)+inputDM(a)+sleepDM(a)+vioDM(a)}";
// Instrument only the offline copy, keeping the host's evaluation order and concatenation.
const tracedSource="function buildPrompt(a){const core=slimPrompt(buildPrompt0(a)+e2DM()+garDM()+DISDM+NOCDM2+uaDM()+bestDM()+expDM()+curseDM()+ordDM(),a);const sections=[['core_after_slim',core],['srt',srtDM()],['location',locDM(a)],['input',inputDM(a)],['sleep',sleepDM(a)],['violence',vioDM(a)]];globalThis.promptTrace=Object.fromEntries(sections);return sections.map(x=>x[1]).join('')}";
assert.equal(originalHost.split(buildSource).length,2,'Host prompt composition changed; update benchmark instrumentation');
const host=originalHost.replace(buildSource,()=>tracedSource);
const harness=`
save=()=>{};render=()=>{};dm=()=>{throw Error('DM invocation forbidden')};
const result=[];
for(const origin of ['gosse','novize','knappe']){
 for(const [label,action] of [
 ['explore',{kind:'free',text:'Ich erkunde die Umgebung.'}],
 ['trade',{kind:'free',text:'Ich frage nach dem Preis eines Heiltranks.'}],
 ['dialogue',{kind:'free',text:'Ich erkundige mich nach dem verschwundenen Boten.'}],
 ['work',{kind:'work',text:'Ich helfe in der Werkstatt.',_sbr:{kind:'work',paid:100}}]
 ]){
  // newGame can invoke dm('start'); suppress that initialization only.
  dm=()=>{};newGame({origin,name:'Benchmark',gender:'m',mature:false,st:Object.fromEntries(ST.map(k=>[k,12])),skills:[]});dm=()=>{throw Error('DM invocation forbidden')};
  if(label==='dialogue'){S.memory=Array.from({length:20},(_,i)=>'Erinnerung '+i+': Der Bote kennt einen Zugang zur alten Zisterne.');}
  const base=buildPrompt(action),sbr=ValcrestSBR.rules(action),ncl=ValcrestNCL.rules;
  const baseline=ValcrestPromptV2.compose(base,sbr,ncl,false),candidate=ValcrestPromptV2.compose(base,sbr,ncl,true);
  if(!base.length)throw Error('Empty host prompt');
  if(Object.values(globalThis.promptTrace).join('')!==base)throw Error('Prompt trace mismatch');
  result.push({id:origin+'-'+label,baseline:baseline.prompt,candidate:candidate.prompt,optimized:candidate.optimized,host_sections:{...globalThis.promptTrace},sbr,ncl});
 }
}
globalThis.captureResult=result;
`;
vm.runInContext('{'+host+'\n'+harness+'\n}',sandbox,{filename:'offline-host.js',timeout:30000});
assert.equal(sandbox.captureResult.length,12);
const {compact,rules}=require('./dm-v21-experimental.cjs');
for(const [id,old,next] of rules){
 assert.deepEqual(compact(old),{prompt:next,applied:[id]});
 assert.equal(compact(old+'\n'+old).prompt,old+'\n'+old);
}
assert.equal(compact('Unbekannter Text').prompt,'Unbekannter Text');
for(const f of sandbox.captureResult){
 const original=f.candidate;
 const x=compact(original);
 assert(x.applied.length>0);
 assert.equal(f.candidate,original);
 assert.equal(compact(x.prompt).prompt,x.prompt);
 f.experimental=x.prompt;f.experimental_rules=x.applied;
}
fs.writeFileSync(process.argv[2]||'dm-v2-token-fixtures.json',JSON.stringify(sandbox.captureResult,null,2));
console.log('Captured '+sandbox.captureResult.length+' synthetic host prompts; no API calls.');
