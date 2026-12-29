import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {js,inputs,load,run} from './bench.mjs';

// Load only the original pure functions. The grid fixture excludes terrain and traps.
const file=name=>readFileSync(new URL('../../data/app/'+name+'.js',import.meta.url),'utf8');
function extract(src,name){
  const at=src.indexOf('function '+name+'(');
  assert(at>=0,name);
  const end=src.indexOf('\n}',at);
  const line=src.slice(at,src.indexOf('\n',at)).trimEnd();
  return line.endsWith('}')?line:src.slice(at,end+2);
}
const basis=file('01-basis'),battle=file('04-kampf');
const HELDWERT=createRequire(import.meta.url)('../../data/combat-balance.js').hero;
const math=Object.create(Math);
const damage=Function('HELDWERT','Math',basis.split('\n').find(x=>x.startsWith('const schutzProzent='))+
  '\n'+extract(basis,'defenseDamage')+'\nreturn defenseDamage')(HELDWERT,math);
const attack=Function('npcProfileDefense',extract(file('04j-npc-profile'),'attackTargetCheck')+
  '\nreturn attackTargetCheck')(()=>true);
let free;
const reach=Function('gk','inG','gFree','gStepCost',extract(battle,'gNb')+'\n'+extract(battle,'gReach')+
  '\nreturn gReach')((x,y)=>x+5*y,(x,y)=>x>=0&&y>=0&&x<5&&y<5,(x,y)=>free&(1<<(x+5*y)),()=>({cost:1}));
function reference(seed){
  const hp=[25,20],next=()=>seed=(seed*25173+13849)%65521;
  for(let turn=0;turn<100;turn++){
    const target=1-turn%2,r=next()%20+1;
    if(attack({ac:target?2:3},r,r+4).hit){
      const amount=next()%8+3+(r===20?next()%8+1:0),draw=next()%10;
      math.random=()=>(draw+.5)/10;
      hp[target]=Math.max(0,hp[target]-damage(amount,target?2:1));
    }
    if(!hp[target])return (turn+1)*10000+hp[0]*100+hp[1];
  }
  return hp[0]*100+hp[1];
}
for(let n=0;n<=100;n++)for(let p=0;p<12;p++)for(let r=0;r<10;r++){
  math.random=()=>(r+.5)/10;
  assert.equal(js.damage(n,p,r),damage(n,p));
}
const cases=inputs();
for(let seed=1;seed<=10000;seed++)assert.equal(js.duel(seed),reference(seed));
const grid=cases[1].args;
for(let i=0;i<grid.length;i+=3){
  free=grid[i];
  const a=Math.log2(grid[i+1]),b=Math.log2(grid[i+2]);
  const expected=a===b?0:reach(a%5,Math.floor(a/5),24,'bench')[b]??99;
  assert.equal(js.distance(free,grid[i+1],grid[i+2]),expected,'grid '+i/3);
}
assert.throws(()=>run(cases[0],{duel:()=>-1}),/duel #0/);
const jsOnly=process.argv.includes('--js-only');
const t=performance.now();
const bytes=jsOnly?null:readFileSync(new URL('./vc.wasm',import.meta.url));
const readMs=performance.now()-t;
const wasm=bytes?await load(bytes):null;
const before=process.memoryUsage();
const results=cases.map(c=>run(c,wasm?.api));
console.log(JSON.stringify({node:process.version,platform:process.platform,arch:process.arch,
  baselineOnly:jsOnly,readMs:bytes?readMs:null,bytes:wasm?.bytes,compileInitMs:wasm?.compileInitMs,
  wasmMemory:wasm?.api.memory?.buffer.byteLength,before,after:process.memoryUsage(),results},null,2));
