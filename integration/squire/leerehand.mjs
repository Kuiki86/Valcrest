// The empty hand (decision 132): nobody is struck. Who storms at you is led on in his own direction, into something soft.
// Pure rules; leerehand-ansicht.mjs draws them. The hero stands at 0/0, the yard is about 1 wide and 1.25 high.
export const STEP=1/60;
const F=Object.freeze,TAU=Math.PI*2,GRAD=Math.PI/180,rng=seed=>{let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const mix=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const RING=.46,NAH=.15,BREIT=.3;
// v: speed, dreh: how far he can be led off his own way (degrees), weit: how far he tumbles
export const LEUTE=F({
 knappe:F({name:'Knappe',v:.5,dreh:58,weit:1.32,ruf:F(['Halt still!','Jetzt hab ich dich!','Attacke!','Ich kann nicht bremsen!'])}),
 flink:F({name:'Flinker Knappe',v:.66,dreh:58,weit:1.32,bogen:1,ruf:F(['Du siehst mich nicht!','Von der Seite!','Zu langsam!'])}),
 bulle:F({name:'Schmiedelehrling',v:.56,dreh:36,weit:1.5,ruf:F(['UAAAH!','Aus dem Weg!','Ich renne durch!'])}),
 zaudert:F({name:'Großmaul',v:.44,dreh:58,weit:1.32,ruf:F(['Komm doch her!','Trau dich!','Gleich setzt es was!'])}),
 bote:F({name:'Bote',v:.42,dreh:58,weit:1.32,ruf:F(['Ein Brief für dich!','Nicht schubsen!','Post!'])})});
export const PLAETZE=F({heu:F({name:'Heu',weich:true,sagt:F(['Weich gelandet!','Riecht nach Pferd.','Mpf!'])}),traenke:F({name:'Tränke',weich:true,sagt:F(['Platsch!','Brrr! Kalt!','Blubb.'])}),brunnen:F({name:'Brunnen',weich:false,sagt:F(['Autsch!'])}),eier:F({name:'Eierkorb',weich:false,sagt:F(['Die Eier!'])})});
const ort=(art,grad)=>F({art,w:grad*GRAD});
export const GAMES=F({leerehand:F({name:'Die leere Hand',intro:'Schlage niemanden. Wer auf dich zustürmt, hat Schwung genug: Wische in seine Richtung und lenke ihn ins Weiche.',gain:'Ruhige Hand: Akrobatik dauerhaft +1.',stages:F([
 F({name:'Im Übungshof',leute:F(Array(8).fill('knappe')),noetig:7,takt:2.9,leben:3,eile:1,eng:24,orte:F([ort('heu',-90),ort('traenke',0),ort('heu',90),ort('heu',180)])}),
 F({name:'Brunnen und Eierkorb',leute:F(['knappe','knappe','knappe','knappe','flink','flink','flink','bulle','zaudert','zaudert','bote','bote','bote']),noetig:11,takt:2.2,leben:3,eile:1.15,eng:0,orte:F([ort('heu',-65),ort('traenke',10),ort('heu',85),ort('heu',160),ort('brunnen',-125),ort('eier',48)])}),
 F({name:'Alle auf einmal',leute:F(['knappe','knappe','knappe','knappe','knappe','flink','flink','flink','flink','bulle','bulle','bulle','zaudert','zaudert','bote','bote','bote']),noetig:15,takt:1.2,leben:3,eile:1.4,eng:0,orte:F([ort('heu',-75),ort('traenke',25),ort('heu',150),ort('brunnen',-28),ort('eier',88),ort('brunnen',-130)])})])})});
export const LEHREN=F({leerehand:F(['PH-wisdom-3'])});
export const abstand=(a,b)=>{const d=((a-b)%TAU+TAU*1.5)%TAU-Math.PI;return Math.abs(d)};
export const lage=o=>({x:Math.cos(o.w)*.84,y:Math.sin(o.w)*1.06});
/** Where he lands when led on in this direction, or null for the bare ground. */
export function landet(orte,w){let best=null;for(const o of orte){const p=lage(o),l=Math.hypot(p.x,p.y),d=abstand(w,Math.atan2(p.y,p.x));if(d<Math.PI/2&&Math.sin(d)*l<.2&&(!best||d<best.d))best={o,d}}return best?.o??null}
/** The directions that lead someone running towards `kurs` into something soft. */
export function wege(orte,kurs,dreh){return orte.filter(o=>PLAETZE[o.art].weich).map(o=>{const p=lage(o);return Math.atan2(p.y,p.x)}).filter(w=>abstand(w,kurs)<(dreh-9)*GRAD&&PLAETZE[landet(orte,w)?.art]?.weich)}
export function leerehand(stage,seed){const s=GAMES.leerehand.stages[stage-1],r=rng(seed),l=mix(r,s.leute);// the first one is always a plain squire
 const i=l.indexOf('knappe');[l[0],l[i]]=[l[i],l[0]];
 return {game:'leerehand',stage,s,r,t:0,rest:l,id:0,leute:[],naechster:.4,gut:0,leben:s.leben,wankt:0,weicht:null,faellt:0,zwei:0,neu:[],ruhig:false,status:'active',message:'Warte, bis er im Ring ist. Dann wische dorthin, wohin er ohnehin will.'}}
function kommt(g,art,extra={}){const L=LEUTE[art],o=g.s.orte;let w=0;for(let k=0;k<80;k++){w=g.r()*TAU;const neben=g.leute.some(q=>['kommt','droht'].includes(q.wie)&&abstand(q.w,w)<.6);if(wege(o,w+Math.PI,g.s.eng||L.dreh).length&&(!neben||k>50))break}
 g.leute.push({id:++g.id,art,wie:'kommt',w,ziel:w,r:1.42,x:Math.cos(w)*1.42,y:Math.sin(w)*1.42,t:0,bogen:L.bogen?(g.r()<.5?-1:1)*.75:0,schnell:1,ruf:L.ruf[Math.floor(g.r()*L.ruf.length)],...extra})}
const nah=g=>g.leute.filter(q=>q.r<=RING&&['kommt','droht'].includes(q.wie)).sort((a,b)=>a.r-b.r)[0]??null;
export {nah as imRing};
const sag=(g,art,q,text)=>g.neu.push({art,x:q.x,y:q.y,text});
/** A stroke of the hand in direction w (radians, y points down). */
export function wische(g,w){
 if(g.status!=='active'||g.wankt>0||g.faellt>0)return null;const q=nah(g);
 if(!q){g.wankt=.55;g.message='Ins Leere gegriffen. Lass ihn erst herankommen.';sag(g,'leer',{x:0,y:-.3},'Hoppla');return 'leer'}
 const L=LEUTE[q.art],kurs=q.w+Math.PI,d=abstand(w,kurs);
 if(q.wie==='droht'){q.wie='kommt';q.wuetend=true;q.schnell=1.5;q.r=.95;q.bogen=0;g.message='Er wollte nur drohen. Jetzt meint er es ernst!';sag(g,'gereizt',q,'Na warte!');return 'gereizt'}
 if(d>105*GRAD){g.leben--;g.faellt=.9;q.wie='liegt';q.t=1.5;q.r=.5;g.message='Kraft gegen Kraft: Ihr sitzt beide im Sand.';sag(g,'gegen',q,'Uff!');ende(g);return 'gegen'}
 if(d>L.dreh*GRAD){q.wie='liegt';q.t=1.3;g.wankt=.3;g.message=q.art==='bulle'?'Zu weit zur Seite. So viel Schwung lässt sich nur ein wenig lenken.':'Zu weit quer. Folge seiner Richtung.';sag(g,'quer',q,'He!');return 'quer'}
 g.weicht={w,t:.5};q.wie='fliegt';q.flug=w;q.weg=0;q.x=Math.cos(w)*.1;q.y=Math.sin(w)*.1;q.ziel=landet(g.s.orte,w);if(q.art==='bote'){g.leben--;g.message='Das war der Bote! Er wollte dir nur einen Brief bringen.';sag(g,'falsch',q,'Mein Brief!');ende(g)}else sag(g,'weiter',q,'');return 'weiter'}
function fertig(g,q,punkt){q.wie='fort';if(punkt&&q.art!=='bote')g.gut++}
function ende(g){if(g.status!=='active')return;if(g.leben<=0){g.status='failed';g.message+=' Für heute genug.';return}if(!g.rest.length&&g.leute.every(q=>q.wie==='fort')){g.status=g.gut>=g.s.noetig?'passed':'failed';g.message=g.gut+' von '+g.s.leute.length+' ohne einen Schlag beruhigt, '+g.s.noetig+' waren nötig.'}}
export function handStep(g){
 if(g.status!=='active')return g.status;const n=nah(g);g.ruhig=!!n&&!g.wankt;const h=STEP*(g.ruhig?.5:1);g.t+=h;g.wankt=Math.max(0,g.wankt-STEP);g.faellt=Math.max(0,g.faellt-h);if(g.weicht&&(g.weicht.t-=h)<=0)g.weicht=null;
 const los=g.leute.filter(q=>['kommt','droht'].includes(q.wie)).length;g.naechster-=h;if(g.rest.length&&(g.naechster<=0||!los&&g.leute.every(q=>['fort','liegt'].includes(q.wie))&&g.naechster>.5)){if(los<3){kommt(g,g.rest.shift());g.naechster=g.s.takt*(.85+g.r()*.3)}}
 for(const q of g.leute){const L=LEUTE[q.art];q.t+=q.wie==='liegt'?-h:h;
  if(q.wie==='kommt'){q.r-=L.v*g.s.eile*q.schnell*h;q.w=q.ziel+q.bogen*Math.max(0,q.r-RING);q.x=Math.cos(q.w)*q.r;q.y=Math.sin(q.w)*q.r;
   if(q.art==='zaudert'&&!q.wuetend&&q.r<=.56){q.wie='droht';q.t=0;q.r=.56;sag(g,'droht',q,'')}
   else if(q.r<=NAH){if(q.art==='bote'){q.wie='fort';g.gut++;const v=g.leben<g.s.leben;if(v)g.leben++;g.message=v?'Der Bote bringt einen Brief und einen Schluck Wasser. Das tut gut.':'Der Bote bringt einen Brief. Gut, dass du ihn hast kommen lassen.';sag(g,'brief',q,'Danke!')}
    else{g.leben--;g.faellt=.9;q.wie='liegt';q.t=1.5;q.r=.4;g.message='Er hat dich umgerannt. Wer nichts tut, wird getroffen.';sag(g,'stoss',q,'Rumms!');ende(g)}}}
  else if(q.wie==='droht'){q.r=.5+.1*Math.cos(q.t*3.1);q.x=Math.cos(q.w)*q.r;q.y=Math.sin(q.w)*q.r;if(q.t>3.6){q.wie='geht';q.t=0;g.gut++;g.message='Du hast ihn einfach reden lassen. Er zieht ab.';sag(g,'geht',q,'Pah. Morgen!')}}
  else if(q.wie==='geht'){q.r+=.5*h;q.x=Math.cos(q.w)*q.r;q.y=Math.sin(q.w)*q.r;if(q.r>1.45)fertig(g,q,false)}
  else if(q.wie==='fliegt'){const s=1.45*h;q.weg+=s;q.x+=Math.cos(q.flug)*s;q.y+=Math.sin(q.flug)*s;
   for(const z of g.leute)if(z!==q&&['kommt','droht'].includes(z.wie)&&z.art!=='bote'&&Math.hypot(z.x-q.x,z.y-q.y)<.17){z.wie='fliegt';z.flug=q.flug+(g.r()-.5)*.1;z.weg=q.weg;z.x=q.x;z.y=q.y;z.ziel=q.ziel;z.mit=true;g.zwei++;g.message='Zwei auf einen Streich!';sag(g,'zwei',q,'Zwei auf einen Streich!')}
   const p=q.ziel&&lage(q.ziel),da=p?q.weg+.1>=Math.hypot(p.x,p.y)-.05:q.weg>=L.weit-.42;
   if(da){const P=q.ziel?PLAETZE[q.ziel.art]:null;if(P?.weich){fertig(g,q,true);if(!q.mit&&q.art!=='bote')g.message=q.ziel.art==='heu'?'Im Heu. Niemandem ist etwas geschehen.':'In der Tränke. Das kühlt den Kopf.';g.neu.push({art:'weich',ort:q.ziel,x:p.x,y:p.y,wer:q.art,text:P.sagt[Math.floor(g.r()*P.sagt.length)]})}
    else if(P){fertig(g,q,false);g.leben--;g.message=q.ziel.art==='eier'?'Der ganze Eierkorb! Das gibt Ärger mit der Küche.':'Gegen den Brunnen! Das war nicht der Sinn der Sache.';g.neu.push({art:'hart',ort:q.ziel,x:p.x,y:p.y,wer:q.art,text:P.sagt[0]});ende(g)}
    else if(q.art==='bote')fertig(g,q,false);
    else{q.wie='liegt';q.t=1.2;q.r=Math.hypot(q.x,q.y);q.w=Math.atan2(q.y,q.x);g.message='Nur im Sand gelandet, er steht wieder auf. Lenke ihn ein wenig zum Heu oder zur Tränke.';sag(g,'sand',q,'Uff.')}}}
  else if(q.wie==='liegt'&&q.t<=0){q.mal=(q.mal??0)+1;q.wie='fort';if(q.mal<3){kommt(g,q.art,{mal:q.mal,r:1.42,wuetend:q.wuetend})}else g.message='Einer hat genug und geht zum Essen.'}}
 g.leute=g.leute.filter(q=>q.wie!=='fort');ende(g);return g.status}
