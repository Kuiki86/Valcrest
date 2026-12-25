'use strict';
// Decision 127: the weapon techniques of knight, paladin and hunter in the real combat engine.
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const h=require(path.resolve(__dirname,'../../tests/helpers/host.cjs'));
const names=['C','H','newGame','startCombat','wmList','wmRun','WMW','WMT','WMP','WSIG','wmWeg','target','alive','M','IT','LZ','makeItem','wclass','shapeOf','wmPts','dHero','maxHp','e2','PATHS','wmWegCard','attack','btInfoText','wmButtons'];
const WEAPON={klinge:'langschwert',wucht:'hammer',stange:'speer',fern:'kurzbogen',feuer:'pistole',stab:'stab',peitsche:'peitsche',schild:'holzschild'},WEG={ritter:[1,0],paladin:[0,0],jaeger:[4,0]};
function fight(weg,wc,{n=3,rank=4,tier='normal',fern=false}={}){
 const g=h.load(names),c=h.combat(g,Array.from({length:n},(_,i)=>({name:'Wache '+i,level:1,tier}))),s=g.S();Object.assign(g.H(),{origin:'knappe',path:WEG[weg][0],sub:WEG[weg][1]});g.H().mast={...g.H().mast,[wc]:{lvl:rank,xp:0}};
 const w=g.makeItem(WEAPON[wc]);Object.assign(w,{placed:true,x:0,y:0,rot:0});s.inv.items=[w];const amid={fern:'pfeile',feuer:Object.keys(g.IT).find(k=>g.IT[k].k==='munition'&&(g.IT[k].tags||[]).some(t=>/Kugel|Patron|Muni/i.test(t)))}[wc];
 if(amid){const am=g.makeItem(amid);Object.assign(am,{placed:true,x:1+Math.max(...g.shapeOf(w).cells.map(c=>c[0])),y:0,rot:0});s.inv.items.push(am)}
 for(const e of c.en){e.hp=e.max=e.maxHp=500;e.ac=1;e.cond={};/* foes may have closed in during the opening round */delete e.apR}if(c.g){const [x,y]=c.g.h;c.en.forEach((e,i)=>{e.x=x+(fern?3:1)+i;e.y=y})}g.H().st.STR=g.H().st.GES=30;return {g,c,s,w,t:g.target(),o:()=>g.wmList(w,g.target()).find(o=>o.k==='W')};
}
test('three ways, eight weapon kinds each, every one with a pause and its own name',()=>{
 const g=h.load(names),all=Object.values(g.WMW).flatMap(w=>Object.values(w));A.deepEqual(Object.keys(g.WMW),['ritter','paladin','jaeger']);for(const w of Object.values(g.WMW))A.deepEqual(Object.keys(w).sort(),Object.keys(g.WMT).sort());
 A.equal(new Set(all.map(x=>x.id)).size,24);A.equal(new Set(all.map(x=>x.n)).size,24);const old=[...Object.values(g.WMT).flat(),...Object.values(g.WMP).flat()].map(x=>x.n).concat(Object.values(g.WSIG).map(x=>x[0]));for(const x of all){A.ok(x.cd>=1&&x.cd<=4);A.ok(!old.includes(x.n),x.n);A.equal(!!x.req,!!x.legal,x.n+' names its condition');A.match(x.d,/Pause$/)}
});
test('the way decides, others get none, rank „Vertraut“ is needed',()=>{
 for(const weg of Object.keys(WEG)){const {g,o}=fight(weg,'klinge');A.equal(g.wmWeg(),weg);A.equal(o().x,g.WMW[weg].klinge);A.match(g.wmWegCard(),/Waffentechniken deines Weges/);const w=o().w,i=g.btInfoText('wm:'+w.uid+':'+o().x.id);A.match(i.sub,/^Technik deines Weges/);A.ok(o().x.d.startsWith(i.d.slice(0,-1)));A.match(i.use,/pro Runde, danach \d Z(ug|üge) Pause/);A.doesNotMatch(i.d,/Pause/);A.match(g.wmButtons([w],g.target()),new RegExp('[⚜✚➹] '+o().x.n))}
 const q=fight('ritter','klinge');q.g.H().path=q.g.H().sub=null;A.equal(q.g.wmWeg(),'ritter');for(const o of ['gosse','novize']){q.g.H().origin=o;A.equal(q.g.wmWeg(),null);A.equal(q.o(),undefined);A.equal(q.g.wmWegCard(),'')}
 A.equal(fight('ritter','klinge',{rank:1}).o(),undefined);
});
// Fulfil the condition of a technique and say what has to be true afterwards.
const SET={w_riposte:q=>q.g.e2('acMiss',{e:q.t}),w_ansturm:q=>{q.c.rc11MovedTwo=true;q.c.moved=1},w_lichtlanze:q=>{q.t.x=q.c.g.h[0]+2},w_laeuterung:q=>{q.t.undead=true},w_fuerbitte:q=>{q.g.H().hp=2},w_zuflucht:q=>{q.g.H().hp=2},w_waidmesser:q=>{q.t.cond.slowed=2},w_saufeder:q=>{q.t.apR=q.c.round},w_blattschuss:q=>{q.t.cond.marked=2},w_grosswild:q=>{q.t.tier='elite'}};
const FREI=new Set(['w_brecher','w_eroeffnung','w_warnschuss','w_parade','w_entwaffnen','w_mauer','w_eidklinge','w_richthammer','w_geweiht','w_lichtkette','w_fallenschlag','w_wurzeln','w_schlinge','w_dickicht']);
test('every technique stays shut without its condition, works with it and then pauses',()=>{
 for(const weg of Object.keys(WEG))for(const wc of Object.keys(WEAPON)){
  const q=fight(weg,wc,{fern:['fern','feuer'].includes(wc)||weg==='jaeger'&&wc==='schild'}),x=q.g.WMW[weg][wc],tag=weg+' '+x.n;A.equal(q.g.wclass(q.w.def),wc);
  if(!FREI.has(x.id)){A.match(q.o().why,/^Bedingung: /,tag);A.equal(q.g.wmRun(q.w.uid,x.id),false,tag);SET[x.id](q)}
  A.equal(q.o().why,'',tag);const hp=q.c.en.map(e=>e.hp),own=q.g.H().hp,sh=q.c.shield??0;let did=false;const r0=q.c.round;
  for(let i=0;i<8&&!did;i++){q.c.wmU={};A.equal(q.g.wmRun(q.w.uid,x.id),true,tag);did=q.c.en.some((e,i)=>e.hp<hp[i]||e.cond.marked)||q.g.H().hp>own||(q.c.shield??0)>sh||x.stance;if(!did&&x.legal&&!x.legal(q.w,q.t))break}
  A.ok(did,tag);q.c.wmU={[x.id]:r0};
  for(let k=1;k<=x.cd;k++){q.c.round=r0+k;A.equal(q.o().why,'noch '+(x.cd-k+1)+(x.cd-k+1===1?' Zug':' Züge')+' Pause',tag);A.equal(q.g.wmRun(q.w.uid,x.id),false,tag)}
  q.c.round=r0+x.cd+1;A.doesNotMatch(q.o().why,/Pause/,tag);
 }
});
test('lasting effects count once per enemy, light is stronger against the undead',()=>{
 for(const [wc,k,by] of [['wucht','ac',2],['peitsche','atk',2]]){const q=fight('ritter',wc),x=q.g.WMW.ritter[wc];q.t.ac=12;const v=q.t[k];for(let i=0;i<20&&q.t[k]===v;i++){q.c.wmU={};q.g.wmRun(q.w.uid,x.id)}A.equal(q.t[k],v-by);q.c.wmU={};A.match(q.o().why,/nur einmal/)}
 const sum=undead=>{let s=0;const q=fight('paladin','klinge');q.t.undead=undead;for(let i=0;i<150;i++){q.c.wmU={};q.t.hp=500;q.g.wmRun(q.w.uid,'w_eidklinge');s+=500-q.t.hp}return s/150};A.ok(sum(true)>sum(false)+3);
});
