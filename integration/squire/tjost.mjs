// Jousting (decision 109): spur the horse in rhythm, aim the lance, strike in the right moment.
// Pure rules with a fixed step; tjost-ansicht.mjs draws them. Positions are parts of the picture.
export const STEP=1/60,RUNS=3;
const F=Object.freeze,rng=seed=>{let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
export const GEGNER=F([
 F({id:'quintana',name:'Die Quintana',need:5,ride:3.4,sway:.016,dodge:0,text:'Eine Strohfigur auf dem Drehbalken. Drei Anritte, fünf Punkte.'}),
 F({id:'dorian',name:'Dorian Kael',need:7,ride:3,sway:.026,dodge:.018,text:'Dein Rivale reitet schnell und unruhig. Sieben Punkte.'}),
 F({id:'ysolde',name:'Dame Ysolde Varr',need:8,ride:2.6,sway:.034,dodge:.03,text:'Die Meisterin der Lanze weicht im letzten Augenblick aus. Acht Punkte.'})]);
export const SCHLAEGE=5,TAKT=.13,MOMENT=.24;
// The rider comes out of the depth: k is his size, 1 at the clash.
export const NAH=F({x:.37,y:.5}),FERN=F({x:.505,y:.415});
export function rider(g){const s=g.s,u=Math.max(0,Math.min(1,g.phase==='ritt'?g.t/(s.ride-.3):g.phase==='stoss'?1:0)),k=.13/(1.13-u),v=(k-.115)/(1-.115),wob=Math.sin(g.t*7.3+g.off)*s.sway*k+(u>.6?Math.sin((u-.6)*7+g.off)*s.dodge*k*3:0);return {k,x:FERN.x+(NAH.x-FERN.x)*v+wob,y:FERN.y+(NAH.y-FERN.y)*v+Math.sin(g.t*14)*.01*k,u}}
// zones around the rider at size 1, as ellipses: helmet, shield, body, horse
export const ZONEN=F([F({id:'helm',dx:0,dy:-.235,rx:.058,ry:.066,points:3}),F({id:'schild',dx:.125,dy:-.055,rx:.082,ry:.105,points:2}),F({id:'ross',dx:0,dy:.2,rx:.13,ry:.17,points:-1}),F({id:'leib',dx:-.01,dy:-.09,rx:.12,ry:.13,points:1})]);
export function zoneAt(r,x,y){return ZONEN.find(z=>((x-r.x-z.dx*r.k)/(z.rx*r.k))**2+((y-r.y-z.dy*r.k)/(z.ry*r.k))**2<=1)??null}
export function tilt(stage,seed){const s=GEGNER[stage-1],r=rng(seed);return {game:'tjost',stage,s,r,run:0,t:0,off:r()*6,phase:'takt',beat:0,taps:[],speed:.25,x:.62,y:.62,aim:null,held:false,brace:null,points:0,runs:[],last:null,status:'active',message:'Gib im Takt der Hufe die Sporen.'}}
export const beatTime=i=>.9+i*.55-i*i*.012;
export function spur(g){ // a tap while the horse gathers speed
 if(g.status!=='active'||g.phase!=='takt')return null;let best=-1,m=9;for(let i=0;i<SCHLAEGE;i++){const d=Math.abs(g.t-beatTime(i));if(!g.taps[i]&&d<m){m=d;best=i}}
 if(best<0)return null;if(m<=TAKT){g.taps[best]='gut';g.speed=Math.min(1,g.speed+.15);g.message='Im Takt!';return true}g.speed=Math.max(.1,g.speed-.06);g.message='Aus dem Takt.';return false;
}
export function tiltStep(g,finger){
 if(g.status!=='active')return g.status;const h=STEP,s=g.s;g.t+=h;
 if(g.phase==='takt'){if(g.t>beatTime(SCHLAEGE-1)+.5){g.phase='ritt';g.t=0;g.held=false;g.brace=null;g.message='Halte die Lanze auf ihn. Lass los, wenn sich der Ring schließt!'}return g.status}
 if(g.phase==='stoss'){if(g.t>1.7){g.run++;if(g.run>=RUNS){g.status=g.points>=s.need?'passed':'failed';g.message=g.points+' Punkte, '+s.need+' waren verlangt.'}else{g.phase='takt';g.t=0;g.taps=[];g.speed=.25;g.off=g.r()*6;g.x=.62;g.y=.62;g.message='Anritt '+(g.run+1)+'. Gib im Takt der Hufe die Sporen.'}}return g.status}
 // the lance is heavy: it follows the finger late and dances with the gallop
 if(finger){g.held=true;g.aim=finger}else if(g.held){g.held=false;g.brace=s.ride-g.t}
 const a=g.aim??[.6,.6],l=1-Math.exp(-h*(g.held?7:3));g.x+=(a[0]-g.x)*l;g.y+=(a[1]-g.y)*l;
 if(g.t>=s.ride){const tip=point(g),r=rider({...g,phase:'ritt',t:s.ride}),z=zoneAt(r,...tip),braced=g.brace!==null&&g.brace<=MOMENT,broke=!!z&&z.points>0&&braced&&g.speed>=.55,n=z?Math.max(-1,z.points+(broke?1:0)):0;
  g.points=Math.max(0,g.points+n);g.last={zone:z?.id??null,braced,broke,points:n,tip,speed:g.speed};g.runs.push(g.last);g.phase='stoss';g.t=0;g.message=!z?'Vorbei!':z.points<0?'Das Ross getroffen. Schande, ein Punkt Abzug.':{helm:'Helmtreffer!',schild:'Mitten auf den Schild!',leib:'Gestreift.'}[z.id]+(broke?' Die Lanze splittert!':braced?' Doch das Ross war zu langsam für einen Bruch.':' Ohne festen Stoß gleitet die Lanze ab.')+' '+(n===1?'Ein Punkt.':n+' Punkte.')}
 return g.status;
}
export function point(g){const b=(.006+.012*g.speed+g.s.sway*.35)*(g.held?1:1.25);return [g.x+Math.sin(g.t*8.6+g.off)*b,g.y+Math.sin(g.t*12.4)*b*1.25]}
