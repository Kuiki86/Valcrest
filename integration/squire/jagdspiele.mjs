// Three examinations of the hunters (decision 100): making fire, quick shooting, forest
// run. Pure rules with a fixed step; jagdspiele-ansicht.mjs draws them.
export const STEP=1/60;
const rng=seed=>{let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const F=Object.freeze;
export const GAMES=F({
 feuer:F({name:'Feuerbohren',intro:'Reibe das Holz hin und her, bis es glüht. Dann puste die Glut vorsichtig an.',stages:F([
  F({name:'Trockener Zunder',seconds:45,cool:7,flame:3,text:'Windstill und trocken.'}),F({name:'Feuchtes Holz',seconds:45,cool:11,flame:4,text:'Das Holz kühlt schneller aus.'}),F({name:'Regen und Böen',seconds:55,cool:11,flame:5,gust:true,text:'Böen kühlen die Glut. Reibe dann kräftiger.'})])}),
 schuss:F({name:'Reaktionsschießen',intro:'Triff die Strohpuppen, sobald sie auftauchen. Kameraden mit blauem Schild triffst du nicht.',stages:F([
  F({name:'Ruhige Hand',count:16,show:1.5,gap:.95,friends:.15,need:11,text:'16 Figuren, mindestens 11 Puppen.'}),F({name:'Schnelle Augen',count:22,show:1.15,gap:.75,friends:.22,need:14,text:'22 Figuren, mindestens 14 Puppen.'}),F({name:'Hinterhalt',count:30,show:.9,gap:.6,friends:.28,need:17,text:'30 Figuren, mindestens 17 Puppen.'})])}),
 lauf:F({name:'Waldlauf',intro:'Wische nach links und rechts zum Ausweichen, nach oben zum Springen, nach unten zum Rutschen.',stages:F([
  F({name:'Jägerpfad',seconds:32,v0:9,v1:12,gap:15,text:'Einzelne Hindernisse.'}),F({name:'Dichter Forst',seconds:40,v0:11,v1:15,gap:15,text:'Schneller, oft sind zwei Wege versperrt.'}),F({name:'Auf der Flucht',seconds:48,v0:13,v1:18.5,gap:15.5,text:'Sehr schnell, auch alle drei Wege auf einmal.'})])})
});
export const FAILS=3; // friends hit, or stumbles, that end an examination
// ---- fire: travel is the way of the hand since the last step, in widths of the field
export function fire(stage,seed=1){const r=rng(seed);return {game:'feuer',stage,s:GAMES.feuer.stages[stage-1],t:0,heat:0,speed:0,phase:'reiben',flame:35,held:0,status:'active',gust:0,next:6+r()*4,r,message:'Reibe gleichmäßig hin und her.'}}
export const grip=v=>v<.35?0:v<1.4?(v-.35)/1.05:v<=4.6?1:Math.max(.15,1-(v-4.6)/1.6); // too fast: the spindle slips
export function fireStep(g,travel,blow){
 if(g.status!=='active')return g.status;const h=STEP,s=g.s;g.t+=h;g.speed+=(Math.abs(travel)/h-g.speed)*.12;
 if(s.gust){if(g.gust>0)g.gust-=h;else if(g.t>=g.next){g.gust=1.6;g.next=g.t+5+g.r()*4}}
 const cool=s.cool*(.35+g.heat/160)+(g.gust>0?9:0);
 if(g.phase==='reiben'){g.heat=Math.max(0,g.heat+(24*grip(g.speed)-cool)*h);g.message=g.speed>5?'Zu schnell, die Spindel rutscht durch.':g.heat>70?'Es raucht kräftig. Weiter so!':g.heat>30?'Dünner Rauch steigt auf.':'Reibe gleichmäßig hin und her.';if(g.heat>=100){g.phase='pusten';g.message='Glut! Halte „Pusten“ und lass wieder los, damit die Flamme im hellen Bereich bleibt.'}}
 else{g.flame+=((blow?46:-30)-(g.gust>0?14:0))*h;const ok=g.flame>=45&&g.flame<=80;g.held=ok?g.held+h:Math.max(0,g.held-h*.5);
  if(g.flame<=0||g.flame>=100){g.phase='reiben';g.heat=g.flame<=0?55:45;g.message=g.flame<=0?'Die Glut ist erloschen. Reibe weiter.':'Zu stark gepustet, die Glut ist zerstoben. Reibe weiter.';g.flame=35;g.held=0}else if(g.held>=s.flame){g.status='passed';g.message='Das Feuer brennt.'}}
 if(g.status==='active'&&g.t>=s.seconds){g.status='failed';g.message='Die Dunkelheit ist hereingebrochen, und es brennt kein Feuer.'}
 return g.status;
}
// ---- quick shooting: figures at nine places, at most two at once
export const PLACES=F([[14,46],[38,40],[62,44],[86,40],[24,66],[50,62],[76,66],[34,88],[68,88]].map(F)); // percent of the field, feet
export function shooting(stage,seed){
 const r=rng(seed),s=GAMES.schuss.stages[stage-1],fig=[];let t=1.2,last=-1,prev=-1,row=0;
 const friends=Math.round(s.count*s.friends),kinds=Array.from({length:s.count},(_,i)=>i<friends);for(let i=kinds.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[kinds[i],kinds[j]]=[kinds[j],kinds[i]]}
 for(let i=0;i<s.count;i++){let p;do p=Math.floor(r()*PLACES.length);while(p===last||p===prev);prev=last;last=p;row=kinds[i]?row+1:0;fig.push({id:i,at:t,until:t+s.show*(.9+r()*.2),place:p,friend:kinds[i],hit:null});t+=s.gap*(.85+r()*.4)}
 return {game:'schuss',stage,s,t:0,fig,hits:0,bad:0,miss:0,end:Math.max(...fig.map(f=>f.until))+.4,status:'active',message:'Achtung …'};
}
export const visible=g=>g.fig.filter(f=>f.hit===null&&g.t>=f.at&&g.t<f.until);
export function shootAt(g,place){
 if(g.status!=='active')return null;const f=visible(g).find(f=>f.place===place);if(!f){g.miss++;return 'miss'}
 f.hit=g.t;if(f.friend){g.bad++;g.message='Halt! Das war ein Kamerad.';if(g.bad>=FAILS){g.status='failed';g.message='Drei Kameraden getroffen. Erst sehen, dann schießen.'}return 'friend'}
 g.hits++;g.message='Treffer.';return 'hit';
}
export function shootingStep(g){if(g.status!=='active')return g.status;g.t+=STEP;if(g.t>=g.end){g.status=g.hits>=g.s.need?'passed':'failed';g.message=g.hits+' Puppen getroffen, '+g.s.need+' waren verlangt.'}return g.status}
// ---- forest run: lanes -1, 0, 1; block kinds: tief (jump), hoch (slide), dicht (change lane)
export const JUMP=.62,SLIDE=.6;
export function forest(stage,seed){
 const r=rng(seed),s=GAMES.lauf.stages[stage-1],rows=[];let z=26,free=0;const total=(s.v0+s.v1)/2*s.seconds;
 while(z<total-8){
  const n=stage===1?(r()<.7?1:2):stage===2?(r()<.35?1:2):(r()<.2?1:r()<.6?2:3),keep=Math.max(-1,Math.min(1,free+Math.floor(r()*3)-1)),row=[];
  // One lane (keep) stays passable: free, or with something to jump or slide.
  const others=[-1,0,1].filter(l=>l!==keep).sort(()=>r()-.5);for(let i=0;i<Math.min(2,n);i++)row.push({lane:others[i],kind:r()<.55?'dicht':r()<.5?'tief':'hoch',look:Math.floor(r()*3)});if(n===3)row.push({lane:keep,kind:r()<.5?'tief':'hoch',look:Math.floor(r()*3)});
  rows.push({z,row,done:false});free=keep;z+=s.gap*(.92+r()*.45);
 }
 return {game:'lauf',stage,s,t:0,z:0,total,v:s.v0,rows,lane:0,x:0,jump:0,slide:0,want:null,falls:0,safe:0,status:'active',message:'Lauf!'};
}
export function steer(g,cmd){if(g.status!=='active')return;if(cmd==='left')g.lane=Math.max(-1,g.lane-1);else if(cmd==='right')g.lane=Math.min(1,g.lane+1);else if(cmd==='up'||cmd==='down')g.want={cmd,until:g.t+.22}}
export function runStep(g){
 if(g.status!=='active')return g.status;const h=STEP;g.t+=h;const base=g.s.v0+(g.s.v1-g.s.v0)*Math.min(1,g.z/g.total);g.v+=(base-g.v)*.05;const z0=g.z;g.z+=g.v*h;g.x+=(g.lane-g.x)*(1-Math.exp(-h*17));
 if(g.jump>0)g.jump-=h;if(g.slide>0)g.slide-=h;if(g.safe>0)g.safe-=h;
 if(g.want){if(g.t>g.want.until)g.want=null;else if(g.want.cmd==='up'&&g.jump<=0){g.jump=JUMP;g.slide=0;g.want=null}else if(g.want.cmd==='down'){if(g.jump>0)g.jump=Math.min(g.jump,.08);else{g.slide=SLIDE;g.want=null}}}
 for(const w of g.rows){if(w.done||w.z>g.z)continue;w.done=true;for(const b of w.row){if(Math.abs(b.lane-g.x)>.52)continue;const over=b.kind==='tief'&&g.jump>.05&&g.jump<JUMP-.05,under=b.kind==='hoch'&&g.slide>0;if(over||under||g.safe>0)continue;
   g.falls++;g.safe=1.3;g.v*=.55;b.hit=true;g.message=b.kind==='tief'?'Gestolpert! Spring früher.':b.kind==='hoch'?'Der Ast! Rutsche darunter durch.':'Ins Dickicht gelaufen! Weiche aus.';if(g.falls>=FAILS){g.status='failed';g.message='Dreimal gestürzt. Atme durch und versuche es noch einmal.'}break}}
 if(g.status==='active'&&g.z>=g.total){g.status='passed';g.message='Durch den Wald!'}
 return g.status;
}
export const height=g=>g.jump>0?Math.sin(Math.PI*(1-g.jump/JUMP)):0;
