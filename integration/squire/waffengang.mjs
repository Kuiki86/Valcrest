// Waffengang (decision 102): duel with a master of the Lance. Pure rules, fixed step.
// The master winds up, the weapon tells the direction, the hero answers in time.
export const STEP=1/60,LIVES=3;
const F=Object.freeze;
export const MASTERS=F([
 F({id:1,key:'aldric',weapon:'schwert',wclass:'klinge',name:'Klare Klinge',foe:5,wind:1.05,open:1.5,combo:0,feint:0,dirs:F(['left','right','up']),text:'Hiebe von links, rechts und oben. Halte in die Richtung, aus der die Klinge kommt.'}),
 F({id:2,key:'brakk',weapon:'axt',wclass:'wucht',name:'Wucht der Axt',foe:7,wind:.92,open:1.3,combo:.3,feint:0,dirs:F(['left','right','up','down']),text:'Rot glühende Hiebe kannst du nicht halten, dort hilft nur Zurückweichen. Manchmal folgen zwei Hiebe.'}),
 F({id:3,key:'theron',weapon:'schwert',wclass:'schild',name:'Der Schildwall',foe:9,wind:.86,open:1.15,combo:.35,feint:.3,dirs:F(['left','right','up','down']),text:'Hauptmann Theron täuscht an: Die Klinge wechselt mitten im Ausholen die Seite. Bis zu drei Hiebe folgen.'})
]);
export const WINDOW=.42,PERFECT=.16; // seconds before the blow in which an answer counts
const rng=seed=>{let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
export const SPOTS=F([[34,60],[66,60],[50,44],[38,80],[62,80]].map(F)); // weak spots, percent of the field
export function createDuel(stage,seed){const s=MASTERS[stage-1];return {stage,s,r:rng(seed),t:0,phase:'idle',left:1.1,foe:s.foe,lives:LIVES,series:0,dir:null,show:null,switchAt:null,answer:null,lock:0,spots:[],perfect:0,last:null,blows:0,status:'active',message:'Achte auf die Klinge.',note:null}}
function windUp(g){
 const {s,r}=g;let d;do d=s.dirs[Math.floor(r()*s.dirs.length)];while(d===g.last&&r()<.65);g.last=d;g.dir=d;g.phase='wind';g.total=g.left=s.wind*(g.series<g.count?.82:1)*(.92+r()*.16);g.answer=null;g.blows++;
 // A feint shows another side first and changes early enough to react.
 if(r()<s.feint){const o=s.dirs.filter(x=>x!==d);g.show=o[Math.floor(r()*o.length)];g.switchAt=g.left*.62}else{g.show=d;g.switchAt=null}
}
export function answer(g,dir){
 if(g.status!=='active'||g.lock>0||!['left','right','up','down'].includes(dir))return null;
 if(g.phase!=='wind'){g.lock=.25;return 'early'}
 if(g.answer)return null;
 if(g.left>WINDOW){g.lock=.4;g.message='Zu früh.';return 'early'}
 if(dir!==g.dir){g.answer={dir,ok:false};return 'wrong'}
 g.answer={dir,ok:true,perfect:g.left<=PERFECT};return g.answer.perfect?'perfect':'ok';
}
export function strike(g,index){
 if(g.status!=='active')return null;
 if(g.phase!=='open'||!g.spots.includes(index)){if(g.phase==='wind'){g.lock=Math.max(g.lock,.35);g.message='Er steht in Deckung. Erst parieren!'}return 'guard'}
 g.spots=g.spots.filter(x=>x!==index);g.foe--;g.note={kind:'hit',t:g.t,index};g.message='Treffer!';if(g.foe<=0){g.status='passed';g.message='Der Meister senkt die Waffe und nickt dir zu.';return 'hit'}
 if(!g.spots.length){g.phase='idle';g.left=.55}return 'hit';
}
export function duelStep(g){
 if(g.status!=='active')return g.status;g.t+=STEP;g.left-=STEP;if(g.lock>0)g.lock-=STEP;
 if(g.phase==='wind'&&g.switchAt!==null&&g.left<=g.switchAt){g.show=g.dir;g.switchAt=null}
 if(g.left>0)return g.status;
 if(g.phase==='idle'){g.count=g.series=1+(g.r()<g.s.combo?1:0)+(g.stage===3&&g.r()<.2?1:0);g.perfect=0;windUp(g);return g.status}
 if(g.phase==='wind'){
  if(g.answer?.ok){g.perfect+=g.answer.perfect?1:0;g.series--;g.note={kind:g.answer.perfect?'perfect':'parry',t:g.t,dir:g.dir};
   if(g.series>0){g.message='Noch einer!';windUp(g);return g.status}
   const n=g.perfect===g.count?2:1,a=[...SPOTS.keys()];g.spots=[];for(let i=0;i<n;i++)g.spots.push(a.splice(Math.floor(g.r()*a.length),1)[0]);g.phase='open';g.left=g.s.open*(n>1?1.35:1);g.message=n>1?'Meisterhaft pariert! Zwei Blößen!':'Er ist offen. Triff die Blöße!'}
  else{g.lives--;g.note={kind:'hurt',t:g.t,dir:g.dir};g.message=g.answer?'Falsche Seite!':g.dir==='down'?'Rot heißt: zurückweichen!':'Getroffen. Halte rechtzeitig dagegen.';g.phase='idle';g.left=1.15;g.series=0;if(g.lives<=0){g.status='failed';g.message='Du gehst zu Boden. „Noch einmal, wenn du wieder Luft hast.“'}}
  return g.status}
 g.spots=[];g.message='Zu langsam, er hat die Deckung wieder oben.';g.phase='idle';g.left=.7;return g.status;
}
