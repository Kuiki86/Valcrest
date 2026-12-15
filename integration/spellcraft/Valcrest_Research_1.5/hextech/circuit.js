/* Hextech Circuit Engine 1.4 — resistive DC reference kernel */
(function(root){
'use strict';
const W=5,H=4,N=W*H,POS=0,NEG=15;
const edges=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){let a=y*W+x;if(x<W-1)edges.push({id:`${a}-${a+1}`,a,b:a+1});if(y<H-1)edges.push({id:`${a}-${a+W}`,a,b:a+W});}
const catalog={wire:{label:'Leitung',symbol:'━',ideal:true},closed:{label:'Schalter geschlossen',symbol:'●',ideal:true},open:{label:'Schalter offen',symbol:'╱',open:true},r2:{label:'Inhibitor 2 Ω',symbol:'2 Ω',r:2},r4:{label:'Inhibitor 4 Ω',symbol:'4 Ω',r:4},r8:{label:'Inhibitor 8 Ω',symbol:'8 Ω',r:8},r12:{label:'Inhibitor 12 Ω',symbol:'12 Ω',r:12},lamp:{label:'Lichtkristall 4 Ω',symbol:'✧',r:4},fault:{label:'Defekter Inhibitor',symbol:'? Ω',open:true}};
function solve(board,voltage=12,limit=3){
 if(!Number.isFinite(voltage)||voltage<0||voltage>24||!Number.isFinite(limit)||limit<=0)throw Error('Ungültige Quelle');
 for(const [id,type] of Object.entries(board))if(!edges.some(e=>e.id===id)||!Object.hasOwn(catalog,type))throw Error('Ungültiges Bauteil: '+id);
 let parent=Array.from({length:N},(_,i)=>i);const find=x=>parent[x]===x?x:(parent[x]=find(parent[x]));const union=(a,b)=>{parent[find(a)]=find(b)};
 for(const e of edges)if(catalog[board[e.id]]?.ideal)union(e.a,e.b);
 let p=find(POS),n=find(NEG);if(p===n)return {status:'short',sourceCurrent:null,sourcePower:null,parts:{},potentials:null};
 let resistors=edges.filter(e=>catalog[board[e.id]]?.r).map(e=>({...e,u:find(e.a),v:find(e.b),r:catalog[board[e.id]].r}));
 let nodes=[...new Set(parent.map((_,i)=>find(i)))], adj=new Map(nodes.map(k=>[k,[]]));for(const e of resistors){adj.get(e.u).push(e.v);adj.get(e.v).push(e.u)}
 let fixed=new Map([[p,voltage],[n,0]]),seen=new Set(),floating=new Set();for(const k of nodes){if(seen.has(k))continue;let group=[k];seen.add(k);for(let i=0;i<group.length;i++)for(const v of adj.get(group[i]))if(!seen.has(v)){seen.add(v);group.push(v)}if(!group.includes(p)&&!group.includes(n)){fixed.set(k,0);group.forEach(v=>floating.add(v));}}
 let free=nodes.filter(k=>!fixed.has(k)),idx=new Map(free.map((k,i)=>[k,i])),m=free.length,A=Array.from({length:m},()=>Array(m+1).fill(0));
 for(const e of resistors){if(e.u===e.v)continue;for(const [a,b] of [[e.u,e.v],[e.v,e.u]]){if(!idx.has(a))continue;let i=idx.get(a),g=1/e.r;A[i][i]+=g;if(idx.has(b))A[i][idx.get(b)]-=g;else A[i][m]+=g*fixed.get(b);}}
 for(let k=0;k<m;k++){let j=k;for(let i=k+1;i<m;i++)if(Math.abs(A[i][k])>Math.abs(A[j][k]))j=i;[A[k],A[j]]=[A[j],A[k]];let pivot=A[k][k];if(Math.abs(pivot)<1e-12)throw Error('Singuläres Netz');for(let c=k;c<=m;c++)A[k][c]/=pivot;for(let i=0;i<m;i++)if(i!==k){let f=A[i][k];for(let c=k;c<=m;c++)A[i][c]-=f*A[k][c];}}
 let v=new Map(fixed);free.forEach((k,i)=>v.set(k,A[i][m]));let parts={},sourceCurrent=0;
 for(const e of edges){let t=board[e.id];if(!t)continue;let c=catalog[t],u=find(e.a),w=find(e.b),dv=v.get(u)-v.get(w);let uncertain=(floating.has(u)||floating.has(w))&&u!==w;let i=c.r?dv/c.r:c.open?0:null;parts[e.id]={type:t,voltage:uncertain&&c.open?null:dv,current:i,power:i===null?null:dv*i};if(c.r){if(u===p)sourceCurrent+=i;if(w===p)sourceCurrent-=i;}}
 return {status:sourceCurrent>limit+1e-9?'overload':'ok',sourceCurrent,sourcePower:voltage*sourceCurrent,parts,potentials:Array.from({length:N},(_,i)=>floating.has(find(i))?null:v.get(find(i)))};
}
const series={'0-1':'wire','1-2':'r4','2-7':'lamp','7-12':'wire','12-17':'wire','16-17':'wire','15-16':'wire'};
const parallel={'0-1':'wire','1-6':'lamp','6-11':'wire','11-16':'wire','15-16':'wire','1-2':'wire','2-7':'r8','7-12':'wire','12-17':'wire','16-17':'wire'};
const tasks=[{id:'ELE-007',name:'Herz des Messingwächters',goal:'Versorge genau einen Lichtkristall mit 1,4–1,6 A. Quellenlimit: 3 A.',voltage:12,board:{'0-1':'wire','2-7':'lamp','7-12':'wire','12-17':'wire','16-17':'wire','15-16':'wire'},check:r=>r.status==='ok'&&Object.values(r.parts).filter(p=>p.type==='lamp').length===1&&Object.values(r.parts).some(p=>p.type==='lamp'&&Math.abs(p.current)>=1.4&&Math.abs(p.current)<=1.6)}, {id:'ELE-006',name:'Zwei unabhängige Kristalle',goal:'Zwei Lichtkristalle sollen je 1,5 A erhalten. Entferne einen Kristall: der andere muss weiter 1,5 A erhalten.',voltage:6,board:{},check:(r,b,u)=>{let l=Object.entries(r.parts).filter(([k,p])=>p.type==='lamp');return r.status==='ok'&&l.length===2&&l.every(([k,p])=>Math.abs(Math.abs(p.current)-1.5)<1e-8)&&l.every(([k])=>{let c={...b};delete c[k];let z=solve(c,u);return z.status==='ok'&&Object.values(z.parts).some(p=>p.type==='lamp'&&Math.abs(Math.abs(p.current)-1.5)<1e-8)})}}, {id:'ELE-009',name:'Diagnose einer Unterbrechung',goal:'Finde den defekten Inhibitor und ersetze ihn durch 4 Ω. Der Kristall soll 1,5 A erhalten.',voltage:12,board:{...series,'1-2':'fault'},check:(r,b)=>r.status==='ok'&&b['1-2']==='r4'&&r.parts['2-7']?.type==='lamp'&&Math.abs(Math.abs(r.parts['2-7'].current)-1.5)<1e-8}];
const api={W,H,N,POS,NEG,edges,catalog,solve,series,parallel,tasks};if(typeof module!=='undefined')module.exports=api;else root.Hextech=api;
})(typeof globalThis!=='undefined'?globalThis:this);
