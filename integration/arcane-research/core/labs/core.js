/* Isolated curricular laboratory harness, no Save, XP, authorization or world actions.
   The registries supply finite, explicit experimental models. This is not a global game engine. */
(function(root){'use strict';
const defs=new Map(),revision='w17h-labs-001';
const range=(min,max,step=1)=>Array.from({length:Math.floor((max-min)/step)+1},(_,i)=>min+i*step);
const near=(a,b,tol=1e-8)=>Math.abs(a-b)<=tol;
const choose=(rng,arr)=>arr[rng(arr.length)];
const sum=a=>a.reduce((x,y)=>x+y,0);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function rng(seed){let n=seed>>>0;return max=>{n=(n+0x9e3779b9)>>>0;let x=n;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return ((x^(x>>>15))>>>0)%max;};}
function register(id,def){if(defs.has(id))throw Error('DUPLICATE '+id);defs.set(id,def);}
const defFor=p=>{const d=defs.get(typeof p==='string'?p:p.taskId);if(!d)throw Error('BAD_TASK');return d;};
function fields(p){return defFor(p).fields(p);}
function* enumerate(f,i=0,a={}){if(i===f.length){yield {...a};return;}const [key,label,values]=f[i];for(const v of values){a[key]=v;yield* enumerate(f,i+1,a);}delete a[key];}
function candidates(p){return [...enumerate(fields(p))];}
function initial(p){return Object.fromEntries(fields(p).map(([k,_,v])=>[k,v[0]]));}
function score(p,a){const d=defFor(p),r=d.measure(p,a);return r.pass?(r.score??0):Infinity;}
const optimalCache=new WeakMap();
function solveRaw(p){const d=defFor(p);if(d.solve)return d.solve(p);let best=Infinity,solutions=[];for(const a of enumerate(fields(p))){let s=score(p,a);if(!Number.isFinite(s))continue;if(s<best-1e-8){best=s;solutions=[];}if(near(s,best))solutions.push(a);}return solutions;}
function solve(p){if(!Object.isFrozen(p))return solveRaw(p);if(!optimalCache.has(p))optimalCache.set(p,Object.freeze(solveRaw(p).map(Object.freeze)));return optimalCache.get(p);}
function deepFreeze(x){if(x&&typeof x==='object'&&!Object.isFrozen(x)){for(const v of Object.values(x))deepFreeze(v);Object.freeze(x);}return x;}
function validate(p,a){const f=fields(p);return !!a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length===f.length&&f.every(([k,_,v])=>Object.hasOwn(a,k)&&v.includes(a[k]));}
function evaluate(p,a){if(!validate(p,a))return {valid:false,ok:false,feedback:'Ungültige Eingabe.',measurement:{}};const r=defFor(p).measure(p,a);let ok=r.pass===true;if(ok&&r.score!==undefined){const best=solve(p)[0];ok=!!best&&near(r.score,score(p,best));}return {valid:true,ok,measurement:r.values,diagram:r.diagram??null,feedback:(r.pass?(ok?'Alle Prüfsiegel erfüllt.':'Zulässig; es gibt eine sparsamere Lösung.'):'Noch nicht alle Prüfsiegel erfüllt. ')+(r.note?' '+r.note:'')};}
function generate(taskId,seed,practice=false){if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||typeof practice!=='boolean')throw Error('BAD_SPEC');const d=defFor(taskId),pick=rng(practice?0:seed);for(let n=0;n<64;n++){const p={taskId,seed,practice,revision,...d.spec(pick,practice)};deepFreeze(p);if(solve(p).length)return p;}throw Error('UNSOLVABLE '+taskId);}
function check(p,a){if(p.revision!==revision)throw Error('MODEL_REVISION');return evaluate(generate(p.taskId,p.seed,p.practice),a);}
const goal=p=>defFor(p).goal(p);
const result=(pass,values,note='',score,diagram)=>({pass,values,note,...(score===undefined?{}:{score}),...(diagram?{diagram}:{})});
const helpers={range,near,choose,sum,clamp,result,register,defs};
const api={revision,helpers,generate,fields,candidates,initial,solve,evaluate,check,goal,get ids(){return [...defs.keys()]}};
if(typeof module==='object')module.exports=api;else root.ResearchLab=api;
})(globalThis);
