// The molecule lattice (decision 112): atoms on hexagons, bound to their neighbours until every arm is taken.
// Pure rules; alchemie-ansicht.mjs draws them. Cells are axial coordinates "q,r".
const F=Object.freeze;
export const ATOME=F({H:F({name:'Wasserstoff',arme:1}),O:F({name:'Sauerstoff',arme:2}),N:F({name:'Stickstoff',arme:3}),C:F({name:'Kohlenstoff',arme:4}),Cl:F({name:'Chlor',arme:1}),S:F({name:'Schwefel',arme:2})});
export const NACHBARN=F([F([1,0]),F([0,1]),F([-1,1]),F([-1,0]),F([0,-1]),F([1,-1])]);
export const cell=(q,r)=>q+','+r;
const near=k=>{const [q,r]=k.split(',').map(Number);return NACHBARN.map(([a,b])=>cell(q+a,r+b))};
// Bonds that leave the fewest free arms. board: {cell: element}. With goal (list of formulas) a full match wins.
export function bonds(board,goal){
 const keys=Object.keys(board).sort(),index=new Map(keys.map((k,i)=>[k,i])),pairs=[];keys.forEach((k,i)=>{for(const n of near(k)){const j=index.get(n);if(j>i)pairs.push([i,j])}});
 const free=keys.map(k=>ATOME[board[k]].arme),total=free.reduce((a,b)=>a+b,0),last=keys.map(()=>-1);pairs.forEach(([i,j],p)=>{last[i]=p;last[j]=p});const order=pairs.map(()=>0);let best={open:total+1,order:[]},steps=0;
 const want=goal?[...goal].sort().join('+'):null;
 const walk=(p,open,lost)=>{if(steps++>60000||best.done)return;if(lost>best.open||lost===best.open&&!(want&&lost===0))return;
  if(p===pairs.length){const o=free.reduce((a,b)=>a+b,0);if(o<best.open)best={open:o,order:[...order]};if(o===0&&(!want||molecules(board,links(keys,pairs,order)).map(m=>m.formel).sort().join('+')===want))best={open:0,order:[...order],done:true};return}
  const [i,j]=pairs[p],m=Math.min(3,free[i],free[j]);for(let v=m;v>=0;v--){order[p]=v;free[i]-=v;free[j]-=v;let l=lost;if(last[i]===p)l+=free[i];if(last[j]===p)l+=free[j];walk(p+1,open-2*v,l);free[i]+=v;free[j]+=v}order[p]=0};
 walk(0,total,keys.reduce((a,k,i)=>a+(last[i]<0?free[i]:0),0));
 const list=links(keys,pairs,best.order.length?best.order:order),rest=Object.fromEntries(keys.map(k=>[k,ATOME[board[k]].arme]));for(const b of list){rest[b.a]-=b.n;rest[b.b]-=b.n}return {list,rest,open:Object.values(rest).reduce((a,b)=>a+b,0)};
}
const links=(keys,pairs,order)=>pairs.map(([i,j],p)=>({a:keys[i],b:keys[j],n:order[p]})).filter(b=>b.n>0);
// "C2H6O|C-C1,C-H1…": sum formula and kinds of bonds, so that ethanol is not dimethyl ether
export function molecules(board,list){const seen=new Set,out=[];for(const k of Object.keys(board)){if(seen.has(k))continue;const part=[k];seen.add(k);for(const c of part)for(const b of list){const o=b.a===c?b.b:b.b===c?b.a:null;if(o&&!seen.has(o)){seen.add(o);part.push(o)}}const n={};for(const c of part)n[board[c]]=(n[board[c]]??0)+1;const sum=Object.keys(n).sort((a,b)=>(a==='C'?-2:a==='H'?-1:0)-(b==='C'?-2:b==='H'?-1:0)||(a<b?-1:1)).map(e=>e+(n[e]>1?n[e]:'')).join(''),kinds=list.filter(b=>part.includes(b.a)).map(b=>[board[b.a],board[b.b]].sort().join('-')+b.n).sort().join(',');out.push({cells:part,summe:sum,formel:sum+'|'+kinds})}return out}
export function lattice(L){return {game:'gitter',raetsel:L.id,L,board:{...L.fest},tray:[...L.atome],status:'active',message:L.rat,moves:0,...look(L,{...L.fest})}}
function look(L,board){const b=bonds(board,L.ziel);return {bindungen:b.list,offen:b.rest,frei:b.open}}
export const fixed=(g,k)=>Object.hasOwn(g.L.fest,k);
export function place(g,i,k){ // from the tray to a free cell
 if(g.status!=='active'||!g.tray[i]||!g.L.felder.includes(k)||g.board[k])return false;g.board[k]=g.tray.splice(i,1)[0];return settle(g)}
export function move(g,a,b){ // b null: back to the tray
 if(g.status!=='active'||!g.board[a]||fixed(g,a)||b&&(!g.L.felder.includes(b)||fixed(g,b)))return false;const e=g.board[a];if(b===a)return false;if(!b){delete g.board[a];g.tray.push(e)}else if(g.board[b]){g.board[a]=g.board[b];g.board[b]=e}else{delete g.board[a];g.board[b]=e}return settle(g)}
function settle(g){g.moves++;Object.assign(g,look(g.L,g.board));if(!g.tray.length&&g.frei===0){const m=molecules(g.board,g.bindungen).map(x=>x.formel).sort().join('+');if(m===[...g.L.ziel].sort().join('+')){g.status='passed';g.message=g.L.fakt}else g.message='Alle Arme sind besetzt, aber es ist ein anderer Stoff entstanden.'}else g.message=!g.tray.length?'Noch '+g.frei+' offene Arme. Ordne die Atome anders an.':g.L.rat;return true}
export function check(L,board){const all=Object.values(board).sort().join(),want=[...L.atome,...Object.values(L.fest)].sort().join();if(all!==want||Object.keys(board).some(k=>!L.felder.includes(k))||Object.entries(L.fest).some(([k,e])=>board[k]!==e))return false;const b=bonds(board,L.ziel);return b.open===0&&molecules(board,b.list).map(m=>m.formel).sort().join('+')===[...L.ziel].sort().join('+')}
