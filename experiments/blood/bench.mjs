export const js = {
  damage(n, armor, draw) {
    if(n<=1) return n;
    const v=n*(10-Math.min(7,armor));
    return Math.max(1,Math.floor(v/10)+(draw<v%10?1:0));
  },
  duel(seed) {
    let a=25,b=20;
    for(let i=0;i<100;i++){
      seed=step(seed);
      const r=seed%20+1,first=i%2===0;
      if(r===20||(r>1&&r+4>=(first?2:3)+11)){
        seed=step(seed);
        let raw=seed%8+3;
        if(r===20){seed=step(seed);raw+=seed%8+1}
        seed=step(seed);
        if(first)b-=js.damage(raw,2,seed%10);
        else a-=js.damage(raw,1,seed%10);
      }
      if(a<=0||b<=0)return (i+1)*10000+Math.max(a,0)*100+Math.max(b,0);
    }
    return a*100+b;
  },
  distance(free,start,goal) {
    let seen=start;
    for(let depth=0;depth<25;depth++){
      if(seen&goal)return depth;
      const row=seen|((seen&16236015)*2)|((seen&32472030)>>>1);
      const next=(row|(row*32)|(row>>>5))&free;
      if(next===seen)return 99;
      seen=next;
    }
    return 99;
  }
};
const step=s=>(s*25173+13849)%65521;
export function inputs(){
  let s=23;
  const rand=()=>s=(Math.imul(s,1664525)+1013904223)>>>0;
  return [['duel',10000],['distance',100000],['damage',1000000]].map(([key,n])=>{
    const args=new Int32Array(n*3);
    for(let i=0;i<n;i++){
      const a=i*3;
      if(key==='duel')args[a]=i+1;
      if(key==='distance'){
        const src=1<<(rand()%25),dst=1<<(rand()%25);
        args[a]=((rand()|rand())&33554431)|src|dst;
        args[a+1]=src;args[a+2]=dst;
      }
      if(key==='damage'){
        args[a]=rand()%101;args[a+1]=rand()%12;args[a+2]=rand()%10;
      }
    }
    return {key,args,n};
  });
}
export async function load(bytes){
  const before=performance.now();
  const {instance}=await WebAssembly.instantiate(bytes,{});
  const api=instance.exports;
  api.__wasm_call_ctors?.();
  for(const name of Object.keys(js))if(typeof api[name]!=='function')throw Error('Missing export '+name);
  return {api,compileInitMs:performance.now()-before,bytes:bytes.byteLength};
}
function execute(fn,args,out){
  const start=performance.now();
  for(let i=0,j=0;i<out.length;i++,j+=3)out[i]=fn(args[j],args[j+1],args[j+2]);
  return performance.now()-start;
}
export function run(test,wasm){
  const {n,key,args}=test;
  const funcs=wasm?[js[key],wasm[key]]:[js[key]];
  const results=funcs.map(()=>new Int32Array(n)),times=funcs.map(()=>[]);
  for(let r=0;r<9;r++){
    for(let i=0;i<funcs.length;i++){
      const k=(i+r)%funcs.length;
      const ms=execute(funcs[k],args,results[k]);
      if(r>=2)times[k].push(ms);
    }
    if(wasm)for(let i=0;i<n;i++)if(results[0][i]!==results[1][i])
      throw Error(key+' #'+i+' input '+args.slice(3*i,3*i+3)+' JS '+results[0][i]+' Blood '+results[1][i]);
  }
  const median=times.map(t=>[...t].sort((a,b)=>a-b)[3]);
  return {key,n,jsMs:median[0],bloodMs:median[1],speedup:wasm?median[0]/median[1]:null,
    checksum:results[0].reduce((a,b)=>a+b,0),verified:!!wasm,times};
}
