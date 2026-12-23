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
  F({name:'Jägerpfad',seconds:32,v0:9,v1:12,gap:15,text:'Einzelne Hindernisse.'}),F({name:'Dichter Forst',seconds:40,v0:11,v1:15,gap:15,text:'Schneller, oft sind zwei Wege versperrt.'}),F({name:'Auf der Flucht',seconds:48,v0:13,v1:18.5,gap:15.5,text:'Sehr schnell, auch alle drei Wege auf einmal.'})])}),
 // decision 104
 faehrte:F({name:'Fährte lesen',intro:'Fahre mit dem Finger der Spur nach. Dein Licht reicht nicht weit, und andere Tiere kreuzen den Weg. Am Ende sagst du, wer hier ging.',stages:F([
  F({name:'Weicher Boden',seconds:80,cross:1,options:3,text:'Drei Fährten, einzelne Kreuzungen.'}),F({name:'Wildwechsel',seconds:75,cross:2,options:4,text:'Mehrere Tiere kreuzen die Spur.'}),F({name:'Felsiger Grund',seconds:75,cross:3,options:4,gaps:true,twins:true,text:'Ähnliche Fährten und Stellen ohne Abdruck.'})])}),
 korb:F({name:'Sammelkorb',intro:'Wische Essbares nach rechts in den Korb. Was giftig, verdorben oder unsicher ist, lässt du links liegen.',stages:F([
  F({name:'Bekannte Pflanzen',count:12,show:4.5,need:9,text:'12 Funde, mindestens 9 richtig.'}),F({name:'Täuschende Doppelgänger',count:16,show:3.4,need:12,twins:true,text:'16 Funde, viele sehen giftigen ähnlich.'}),F({name:'Schneller Herbst',count:20,show:2.6,need:16,twins:true,spoiled:3,text:'20 Funde, manche sind verdorben.'})])})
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
// ---- reading tracks: a finger follows one trail while others cross it
export const TIERE=F({
 hirsch:F({name:'Hirsch',print:'zwei spitze Klauen nebeneinander',sign:'Von einem jungen Stamm ist die Rinde geschält.'}),
 wildschwein:F({name:'Wildschwein',print:'zwei Klauen und dahinter zwei kleine Abdrücke der Afterklauen',sign:'Der Waldboden ist aufgewühlt.'}),
 hase:F({name:'Hase',print:'zwei lange Abdrücke vorn, zwei kleine hintereinander',sign:'Junge Triebe sind schräg abgebissen.'}),
 fuchs:F({name:'Fuchs',print:'kleine Pfoten mit Krallen, wie an einer Schnur gereiht',sign:'Am Dornbusch hängen rötliche Haare.'}),
 wolf:F({name:'Wolf',print:'große Pfoten mit kräftigen Krallen',sign:'Neben der Spur liegen Reste einer Beute.'}),
 rabe:F({name:'Rabe',print:'drei Zehen nach vorn, eine nach hinten',sign:'Eine schwarze Feder liegt im Moos.'})});
const TWIN={hirsch:'wildschwein',wildschwein:'hirsch',fuchs:'wolf',wolf:'fuchs',hase:'fuchs',rabe:'hase'},shuffle=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function curve(k,n){const out=[];for(let i=0;i<n;i++){const u=i/(n-1)*(k.length-1),j=Math.min(k.length-2,Math.floor(u)),t=u-j,a=k[Math.max(0,j-1)],b=k[j],c=k[j+1],d=k[Math.min(k.length-1,j+2)];
 const f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t);out.push([Math.max(.06,Math.min(.94,f(0))),f(1)])}return out}
export const TRAIL=100,NEAR=.075,FAR=.15;
function trail(r,s,kind){
 const k=[[.3+r()*.4,.95]];for(let i=1;i<=6;i++){let x;do x=.12+r()*.76;while(Math.abs(x-k[i-1][0])<.12||Math.abs(x-k[i-1][0])>.5);k.push([x,.95-i*.145])}
 const path=curve(k,TRAIL),others=shuffle(r,Object.keys(TIERE).filter(t=>t!==kind)),cross=[];if(s.twins){others.splice(others.indexOf(TWIN[kind]),1);others.unshift(TWIN[kind])}
 for(let i=0;i<s.cross;i++){const at=path[Math.round(TRAIL*(.2+.6*(i+.3+r()*.4)/s.cross))],q=r()<.5?-1:1,b=(r()-.5)*.24;cross.push({kind:others[i%others.length],path:curve([[at[0]-q*.6,at[1]+b],[at[0]-q*.25,at[1]+b*.6],at,[at[0]+q*.25,at[1]-b*.7],[at[0]+q*.6,at[1]-b]].map(([x,y])=>[x,y]),50)})}
 const gap=s.gaps?[Math.round(TRAIL*(.3+r()*.1)),Math.round(TRAIL*(.62+r()*.1))].map(a=>[a,a+9]):[];
 const pick=[kind,...others.slice(0,s.options-1)];return {kind,path,cross,gap,options:shuffle(r,pick)};
}
export function tracking(stage,seed){const r=rng(seed),s=GAMES.faehrte.stages[stage-1];return {game:'faehrte',stage,s,t:0,trails:shuffle(r,Object.keys(TIERE)).slice(0,3).map(k=>trail(r,s,k)),at:0,p:0,off:0,held:false,phase:'folgen',bad:0,out:[],status:'active',message:'Setze den Finger auf den hellen Punkt und folge der Spur.'}}
const wrong=(g,text)=>{g.bad++;g.message=text;if(g.bad>=FAILS){g.status='failed';g.message=text+' Das war der dritte Fehler.'}};
// finger: [x,y] in the field, or null while it is lifted
export function trackStep(g,finger){
 if(g.status!=='active')return g.status;g.t+=STEP;const T=g.trails[g.at];
 if(!finger){g.held=false;g.off=0}else if(g.phase==='folgen'&&!g.held){
  const d=i=>Math.hypot(T.path[i][0]-finger[0],T.path[i][1]-finger[1]);let best=1e9;
  for(let i=g.p;i<=Math.min(TRAIL-1,g.p+8);i++){const q=d(i);best=Math.min(best,q);if(q<NEAR)g.p=i}for(let i=Math.max(0,g.p-14);i<g.p;i++)best=Math.min(best,d(i));
  if(best>FAR){if(g.p===0){g.held=true;g.message='Beginne am hellen Punkt.'}else if((g.off+=STEP)>.3){g.off=0;g.held=true;const o=T.cross.find(c=>c.path.some(q=>Math.hypot(q[0]-finger[0],q[1]-finger[1])<.09));wrong(g,o?'Das ist die Fährte eines anderen Tieres.':'Du hast die Spur verloren.');if(g.status==='active')g.message+=' Setze am hellen Punkt neu an.'}}
  else{g.off=0;if(g.p>4&&g.t%4<STEP)g.message='Gut. Achte auf die Form der Abdrücke.'}
  if(g.p>=TRAIL-1){g.phase='raten';g.out=[];g.message=TIERE[T.kind].sign+' Wer ging hier?'}
 }
 if(g.status==='active'&&g.t>=g.s.seconds){g.status='failed';g.message='Die Dämmerung hat die Spuren verschluckt.'}
 return g.status;
}
export function nameTrack(g,kind){
 const T=g.trails[g.at];if(g.status!=='active'||g.phase!=='raten'||!T.options.includes(kind)||g.out.includes(kind))return null;
 if(kind!==T.kind){g.out.push(kind);wrong(g,'Nein. '+TIERE[kind].name+': '+TIERE[kind].print+'.');return false}
 const text='Richtig, '+TIERE[kind].name+': '+TIERE[kind].print+'.';g.at++;g.p=0;g.phase='folgen';g.held=true;g.message=text+' Weiter zur nächsten Fährte.';if(g.at>=g.trails.length){g.at=g.trails.length-1;g.status='passed';g.message=text+(g.trails.length>1?' Alle drei Fährten gelesen.':'')}return true;
}
// ---- the basket: every find is taken or left
export const FUNDE=F({
 heidelbeere:F({name:'Heidelbeere',good:true,hint:'bläulich bereifte Beeren mit kleiner Krone'}),tollkirsche:F({name:'Tollkirsche',good:false,hint:'glänzend schwarze Beeren in einem grünen Kelchstern, hochgiftig',twin:'heidelbeere'}),
 steinpilz:F({name:'Steinpilz',good:true,hint:'brauner Hut, dicker heller Stiel ohne Ring'}),fliegenpilz:F({name:'Fliegenpilz',good:false,hint:'roter Hut mit weißen Flocken, giftig',twin:'steinpilz'}),
 baerlauch:F({name:'Bärlauch',good:true,hint:'jedes Blatt hat einen eigenen Stiel, Blüten als Sternkugel'}),maigloeckchen:F({name:'Maiglöckchen',good:false,hint:'zwei Blätter an einem Stiel, hängende Glöckchen, giftig',twin:'baerlauch'}),
 brennnessel:F({name:'Brennnessel',good:true,hint:'gezähnte Blätter mit Brennhaaren, gekocht ein gutes Gemüse'}),fingerhut:F({name:'Fingerhut',good:false,hint:'rosa Glocken an hoher Kerze, hochgiftig'}),
 walderdbeere:F({name:'Walderdbeere',good:true,hint:'kleine rote Früchte unter dreiteiligen Blättern'}),sauerampfer:F({name:'Sauerampfer',good:true,hint:'schmale Blätter, rötlicher Blütenstand'}),haselnuss:F({name:'Haselnuss',good:true,hint:'braune Nüsse in grüner Hülle'})});
export function basket(stage,seed){
 const r=rng(seed),s=GAMES.korb.stages[stage-1],ids=Object.keys(FUNDE),bad=ids.filter(i=>!FUNDE[i].good),good=ids.filter(i=>FUNDE[i].good),n=Math.round(s.count*.45),pool=[];
 while(pool.length<n)pool.push(...shuffle(r,s.twins?bad.filter(b=>FUNDE[b].twin):bad));pool.length=n;const mates=s.twins?['heidelbeere','steinpilz','baerlauch',...good]:good,g2=[];while(g2.length<s.count-n)g2.push(...shuffle(r,mates));g2.length=s.count-n;
 const finds=shuffle(r,[...pool.map(id=>({id,spoiled:false,take:false})),...g2.map((id,i)=>({id,spoiled:i<(s.spoiled??0),take:i>=(s.spoiled??0)}))]);
 return {game:'korb',stage,s,t:0,card:0,at:0,finds,right:0,bad:0,status:'active',message:'Rechts in den Korb, links liegen lassen.'};
}
export function sortFind(g,take){
 if(g.status!=='active')return null;const f=g.finds[g.card],d=FUNDE[f.id];let res;
 if(take===null){res='late';g.message='Zu langsam. '+d.name+': '+d.hint+'.'}
 else if(take===f.take){res='right';g.right++;g.message=f.spoiled?'Richtig, das ist verdorben.':'Richtig: '+d.name+'.'}
 else if(take){res=d.good?'spoiled':'poison';g.bad++;g.message=(d.good?'Verdorben! ':'Giftig! ')+d.name+(d.good?'.':': '+d.hint+'.')}
 else{res='left';g.message='Das war essbar. '+d.name+': '+d.hint+'.'}
 g.card++;g.at=g.t;if(g.bad>=FAILS){g.status='failed';g.message='Drei gefährliche Funde im Korb. '+g.message}
 else if(g.card>=g.finds.length){g.status=g.right>=g.s.need?'passed':'failed';g.message=g.right+' von '+g.finds.length+' richtig, '+g.s.need+' waren verlangt.'}
 return res;
}
export function basketStep(g){if(g.status!=='active')return g.status;g.t+=STEP;if(g.t-g.at>=g.s.show)sortFind(g,null);return g.status}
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
