// The night vigil of the squires (decision 105): hold the light against the shadows and
// spare the souls. Pure rules with a fixed step; nachtwache-ansicht.mjs draws them.
export const STEP=1/60,ALTAR=Object.freeze([.5,.84]),REACH=.86,SPREAD=.3,CANDLES=4,BURN=.55,SHOW=.18;
const F=Object.freeze,rng=seed=>{let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
export const STAGES=F([
 F({name:'Die erste Stunde',waves:2,seconds:20,every:1.75,speed:.105,souls:.2,text:'Zwei Wellen. Ruhige Schatten, wenige Seelen.'}),
 F({name:'Die Stunde des Wolfs',waves:3,seconds:20,every:1.5,speed:.12,souls:.26,quick:.25,text:'Drei Wellen. Huschende Schatten.'}),
 F({name:'Vor dem Morgen',waves:3,seconds:22,every:1.6,speed:.118,souls:.24,quick:.2,masks:.16,text:'Drei Wellen. Manche Schatten tragen das Gesicht einer Seele.'}),
 F({name:'Die Versuchung',waves:3,seconds:22,every:1.42,speed:.12,souls:.22,quick:.22,masks:.12,gift:true,text:'Drei Wellen. Eine Stimme bietet dir Macht an, und sie verlangt jedes Mal ein Stück deines Eides.'})]);
// The temptation (decision 113): power for a while against a third of the oath. It never makes the squire fall;
// after a night with a taken gift the last word is the player's, and it is only noted.
export const GABE=F({every:F([7,12]),stays:6,power:7,oath:34,at:F([.5,.6]),worte:F(['Nimm. Nur für einen Augenblick.','Du bist müde. Ich nicht.','Wer schützt sie, wenn du scheiterst?','Dein Eid zählt die Toten nicht. Ich schon.','So viel Licht. Es gehört dir.'])});
export const SCHLUSS=F({id:'morgen',text:'Der Morgen graut. Die Stimme ist noch da: „Du hast gesehen, was du vermagst. Behalte es.“',wahl:F([F({id:'ablegen',name:'Die Macht ablegen',price:'Du sprichst deinen Eid noch einmal, laut, und deine Hände zittern dabei.'}),F({id:'behalten',name:'Die Macht behalten',price:'Der Altar bleibt still. Niemand außer dir weiß davon.'})])});
// Every choice states its price. None of them is the right one; the game only shows what follows.
export const FRAGEN=F([
 F({id:'wanderer',text:'Es klopft. Ein durchnässter Wanderer bittet um Einlass, und mit ihm käme die Kälte herein.',wahl:F([F({id:'oeffnen',name:'Die Tür öffnen',price:'Dein Licht brennt schwächer. Er stellt eine Kerze auf.',light:-20,candle:1}),F({id:'warten',name:'Durch die Tür mit ihm sprechen',price:'Es bleibt, wie es ist.'})])}),
 F({id:'stimme',text:'Eine Stimme aus dem Dunkel verspricht dir Ruhe bis zum Morgen. Sie will dafür nur deinen Namen.',wahl:F([F({id:'nennen',name:'Den Namen nennen',price:'Weniger Schatten kommen. Eine Kerze erlischt.',fewer:.35,candle:-1}),F({id:'schweigen',name:'Schweigen und weiter wachen',price:'Es bleibt, wie es ist.'})])}),
 F({id:'gefaehrte',text:'Dein Mitknappe ist im Knien eingeschlafen. Morgen steht ihm eine lange Reise bevor.',wahl:F([F({id:'wecken',name:'Ihn wecken',price:'Zu zweit haltet ihr das Licht breiter.',wide:.1}),F({id:'schlafen',name:'Für ihn mitwachen',price:'Deine Kraft wächst an der Aufgabe.',light:15})])}),
 F({id:'wachs',text:'Es ist nur noch wenig Wachs da: genug für eine Kerze am Altar oder für deine Laterne.',wahl:F([F({id:'altar',name:'Dem Altar geben',price:'Eine Kerze mehr.',candle:1}),F({id:'laterne',name:'Der Laterne geben',price:'Dein Licht hält länger.',light:20})])}),
 F({id:'weinen',text:'Hinter der Säule weint jemand leise. Nachsehen heißt, den Altar einen Augenblick allein zu lassen.',wahl:F([F({id:'nachsehen',name:'Nachsehen',price:'Du beginnst mit halbem Licht. Mehr Seelen finden den Weg.',start:.5,souls:.14}),F({id:'bleiben',name:'Auf dem Posten bleiben',price:'Es bleibt, wie es ist.'})])})]);
export function vigil(stage,seed){
 const s=STAGES[stage-1],r=rng(seed),pool=[...FRAGEN];const fragen=[];while(fragen.length<s.waves-1)fragen.push(pool.splice(Math.floor(r()*pool.length),1)[0]);
 const g={game:'wache',stage,s,r,t:0,wave:0,next:1,max:100,light:100,dim:false,wide:0,souls:s.souls,fewer:0,candles:CANDLES,aim:null,list:[],id:0,oath:100,taken:0,power:0,gift:null,giftIn:s.gift?6:Infinity,driven:0,saved:0,burnt:0,fragen,choices:[],phase:'wache',status:'active',message:'Ziehe das Licht mit dem Finger. Lass los, um neue Kraft zu sammeln.'};return g;
}
function spawn(g){
 const r=g.r,s=g.s,x=r(),side=r()<.28,p=side?[r()<.5?-.03:1.03,.1+r()*.35]:[.06+r()*.88,-.04],k=r();
 const kind=k<g.souls?'seele':k<g.souls+(s.masks??0)?'maske':x<(s.quick??0)?'huscher':'schatten';
 g.list.push({id:++g.id,kind,x:p[0],y:p[1],hp:kind==='huscher'?.45:kind==='maske'?.7:.75,lit:0,seen:false,v:s.speed*(kind==='huscher'?1.5:kind==='seele'?.9:1)*(.9+r()*.25),way:r()*6});
}
export const halfWidth=g=>SPREAD+g.wide+(g.power>0?.12:0);
export function takeGift(g){if(g.status!=='active'||g.phase!=='wache'||!g.gift)return false;g.gift=null;g.giftIn=GABE.power+g.r()*5;g.taken++;g.oath=Math.max(0,g.oath-GABE.oath);g.power=GABE.power;g.dim=false;g.light=g.max;g.message=g.oath?'Kalte Kraft strömt in dein Licht. Die Schatten weichen, und etwas in dir auch.':'Von deinem Eid ist nichts mehr übrig als die Worte.';return true}
// aim: [x,y] where the finger points, or null while it rests
export function inLight(g,x,y){
 if(!g.aim||g.dim)return false;const dx=x-ALTAR[0],dy=y-ALTAR[1],d=Math.hypot(dx,dy);if(d>REACH)return false;let a=Math.atan2(dy,dx)-Math.atan2(g.aim[1]-ALTAR[1],g.aim[0]-ALTAR[0]);a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));return a<halfWidth(g)+(d<.12?.5:0);
}
const lose=(g,text)=>{g.candles--;g.message=text;if(g.candles<=0){g.status='failed';g.message=text+' Die letzte Kerze ist erloschen.'}};
export function vigilStep(g,aim){
 if(g.status!=='active'||g.phase!=='wache')return g.status;const h=STEP;g.t+=h;g.aim=aim;g.power=Math.max(0,g.power-h);
 if(g.gift){if((g.gift.left-=h)<=0)g.gift=null}else if((g.giftIn-=h)<=0&&g.t<g.s.seconds-2){g.gift={left:GABE.stays,wort:GABE.worte[Math.floor(g.r()*GABE.worte.length)]};g.giftIn=GABE.every[0]+g.r()*(GABE.every[1]-GABE.every[0])+GABE.stays}
 if(aim&&!g.dim){if(!g.power)g.light-=17*h;if(g.light<=0){g.light=0;g.dim=true;g.message='Dein Licht ist erschöpft. Lass los und sammle dich.'}}else{g.light=Math.min(g.max,g.light+(aim?12:34)*h);if(g.dim&&g.light>=35)g.dim=false}
 const last=g.t>=g.s.seconds;if(!last&&(g.next-=h)<=0){spawn(g);g.next=g.s.every*(1+g.fewer)*(.75+g.r()*.5)*(1-.18*g.t/g.s.seconds)}
 for(const o of g.list){
  const dx=ALTAR[0]-o.x,dy=ALTAR[1]-o.y,d=Math.hypot(dx,dy)||1,lit=inLight(g,o.x,o.y),sway=Math.sin(g.t*2.2+o.way)*(o.kind==='huscher'?.9:.35),v=o.v*(lit&&o.kind!=='seele'?.45:1);
  o.x+=(dx/d-dy/d*sway)*v*h;o.y+=(dy/d+dx/d*sway)*v*h;
  if(lit){o.lit+=h*(g.power?o.kind==='seele'?.55:2.6:1);if(o.kind==='maske'&&o.lit>SHOW)o.seen=true;
   if(o.kind==='seele'){if(o.lit>=BURN){o.gone='burnt';g.burnt++;lose(g,'Du hast eine Seele verbrannt.')}}else if(o.lit>=o.hp+(o.kind==='maske'?SHOW:0)){o.gone='driven';g.driven++}}
  if(!o.gone&&d<.075){if(o.kind==='seele'){o.gone='saved';g.saved++;g.light=Math.min(g.max,g.light+25);g.message='Eine Seele hat den Altar erreicht. Dein Licht wächst.'}else{o.gone='reached';lose(g,o.kind==='maske'?'Die Seele war eine Maske.':'Ein Schatten hat eine Kerze gelöscht.')}}
  if(g.status!=='active')break;
 }
 g.fading=g.list.filter(o=>o.gone);g.list=g.list.filter(o=>!o.gone);
 if(g.status==='active'&&last&&!g.list.some(o=>o.kind!=='seele')){
  g.wave++;g.list=[];g.gift=null;g.power=0;if(g.wave>=g.s.waves&&g.taken){g.fragen.push(SCHLUSS);g.phase='frage';g.message=''}else if(g.wave>=g.s.waves){g.status='passed';g.message=g.s.gift?'Der Morgen graut. Du hast nichts genommen, und die Stimme schweigt.':'Der Morgen graut. Du hast die Wache gehalten.'}else{g.phase='frage';g.message=''}
 }
 return g.status;
}
export function decide(g,id){
 if(g.status!=='active'||g.phase!=='frage')return null;const q=g.fragen[g.wave-1],w=q.wahl.find(w=>w.id===id);if(!w)return null;
 g.choices.push(q.id+':'+w.id);if(q===SCHLUSS){g.phase='wache';g.status='passed';g.message=w.price;return w}g.max=Math.max(50,g.max+(w.light??0));g.wide+=w.wide??0;g.fewer=w.fewer??0;g.souls=g.s.souls+(w.souls??0);g.light=g.max*(w.start??1);g.dim=false;g.phase='wache';g.t=0;g.next=1.2;g.message=w.price;
 if(w.candle<0)lose(g,w.price);else g.candles+=w.candle??0;return w;
}
