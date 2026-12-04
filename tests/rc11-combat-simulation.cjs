const fs=require('node:fs'),path=require('node:path');

function simulate(host,data,count=60){
 let s=[...host.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].at(-1)[2];const cut=s.indexOf("/* ============ Start ============ */");if(cut<0)throw Error("startup marker absent");
 s=s.slice(0,cut)+"\nreturn {ST,IT,POOLS,newGame,startCombat,heroAct,rc11ManualAttack,endCheck,C,H,M,alive,target,weaponsInBag,makeItem,autoPlace,dHero,gHeroMove,gReach,rc11MoveBudget,maxHp,maxMana,getState:()=>S,U,prepare:()=>{save=()=>{};render=()=>{};dm=()=>{};sfx=()=>{};toast=()=>{};U.sim=true;}};\n}";
 const noop=()=>{},window={addEventListener:noop},node={addEventListener:noop,style:{},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false}},document={addEventListener:noop,querySelector:()=>node,getElementById:()=>node,querySelectorAll:()=>[],body:node,documentElement:{style:{setProperty:noop}}},storage={getItem:()=>null,setItem:noop,removeItem:noop};
 for(const d of data)new Function("window","globalThis",d)(window,window);
 let seed=123;const math=Object.create(Math);math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const warnings=[];const env={window,globalThis:window,VC_RC11:window.VC_RC11,document,localStorage:storage,sessionStorage:storage,Math:math,addEventListener:noop,setTimeout:noop,clearTimeout:noop,requestAnimationFrame:noop,MutationObserver:class{observe(){}},navigator:{},location:{},console:{warn:(...a)=>warnings.push(a.map(String).join(" ")),log:noop,error:(...a)=>warnings.push(a.map(String).join(" "))}};
 const api=new Function(...Object.keys(env),s)(...Object.values(env));api.prepare();const out={wins:0,losses:0,timeouts:0,rounds:0,errors:[],warnings,loadouts:{},byLoadout:{},count,registered:[],acquisitionLeaks:[]};
 for(const id of ["B14","A12","B19","B23","A04"]){const k="IX-"+id;if(api.IT[k])out.registered.push(k);if(Object.values(api.POOLS).some(p=>p.includes(k))||window.VC_RC11.canAcquire(k))out.acquisitionLeaks.push(k);}
 for(let i=0;i<count;i++){try{
 api.U.simRes=null;api.newGame({origin:"knappe",name:"Test",gender:"m",st:Object.fromEntries(api.ST.map(k=>[k,14])),skills:[]});
 const state=api.getState();state.inv.rows=12;const loadouts=[[],["B14"],["A12"],["B19","B23"],["B14","A12","B19","B23","A04"]],ids=loadouts[i%loadouts.length];for(const id of ids){const def="IX-"+id;if(!api.IT[def])throw Error("missing "+def);const it=api.makeItem(def,4);state.inv.items.push(it);api.autoPlace(it);if(!it.placed)throw Error("unplaced "+id);}const key=ids.join("+")||"baseline";out.loadouts[key]=(out.loadouts[key]||0)+1;const row=out.byLoadout[key]||(out.byLoadout[key]={wins:0,losses:0,timeouts:0,actions:0});
 api.H().hp=api.maxHp();api.H().mana=i%3===0?0:api.maxMana();
 api.startCombat(Array.from({length:1+i%3},(_,j)=>({name:"Test "+j,tier:i%7===0?"elite":"normal",level:1,element:["phys","blitz","feuer"][i%3],fernkampf:i%4===0})),i%2?"dark":"normal");
 let steps=0;while(api.C()&&steps++<45){const c=api.C(),w=api.weaponsInBag()[0],t=api.target();if(!w||!t){api.endCheck();break}if(api.dHero(t)>1){const [hx,hy]=c.g.h;const candidates=Object.keys(api.gReach(hx,hy,api.rc11MoveBudget(),"hero")).map(k=>k.split(",").map(Number)).filter(([x,y])=>x!==hx||y!==hy).sort((a,b)=>Math.max(Math.abs(a[0]-t.x),Math.abs(a[1]-t.y))-Math.max(Math.abs(b[0]-t.x),Math.abs(b[1]-t.y)));if(candidates.length)api.gHeroMove(...candidates[0],true);if(api.endCheck())break;}
 if(!api.C())break;api.heroAct(()=>api.dHero(api.target())<=1?api.rc11ManualAttack(w):true);out.rounds++;row.actions++;if(api.C()&&(!Number.isFinite(api.H().hp)||!Number.isFinite(api.H().mana)||api.H().mana<0||api.C().en.some(e=>!Number.isFinite(e.hp))))throw Error("invalid combat state");
 }if(api.U.simRes==="win"){out.wins++;row.wins++;}else if(api.U.simRes==="loss"){out.losses++;row.losses++;}else{out.timeouts++;row.timeouts++;}
 }catch(e){out.errors.push({i,error:String(e),stack:e.stack?.split("\n").slice(0,3).join("\n")});if(out.errors.length>=5)break;}}
 return out;
}

const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');const r=simulate(read('index.html'),['data/rc11-rules.js','data/rc11-assets.js','data/sq.js','data/pz.js'].map(read),Number(process.argv[2]||60));console.log(JSON.stringify(r,null,2));if(r.errors.length||r.warnings.length||r.timeouts||r.acquisitionLeaks.length)process.exitCode=1;
