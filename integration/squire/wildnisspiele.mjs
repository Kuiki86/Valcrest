// The wilderness examinations (decision 111): shelter before the storm, an animal companion, special arrows.
// Pure rules; wildnisspiele-ansicht.mjs draws them.
export const STEP=1/60;
const F=Object.freeze,rng=seed=>{let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const pick=(r,a)=>a[Math.floor(r()*a.length)],mix=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const GAMES=F({
 lager:F({name:'Vor dem Sturm',intro:'Wähle einen Platz, ziehe Äste von Punkt zu Punkt und decke sie mit Laub. Dann kommt der Regen.',gain:'Sicheres Lager: Überleben dauerhaft +1.',stages:F([
  F({name:'Landregen',seconds:75,aeste:3,laub:3,wind:F([0]),fire:false,text:'Der Regen fällt gerade.'}),
  F({name:'Westwind',seconds:85,aeste:5,laub:4,wind:F([.55]),fire:true,text:'Der Regen kommt schräg, und das Feuer will auch leben.'}),
  F({name:'Der große Sturm',seconds:100,aeste:6,laub:5,wind:F([.6,-.6]),fire:true,text:'Der Wind dreht in der Nacht.'})])}),
 gefaehrte:F({name:'Tiergefährte',intro:'Halte den Finger, um dich anzuschleichen. Hebt das Tier den Kopf, bleib still. Danach lernt ihr vier Zeichen.',gain:'Freund der Tiere: Tierkunde dauerhaft +1.',stages:F([
  F({name:'Der Fuchs',tier:'fuchs',pace:.075,calm:F([1.5,3]),warn:.62,look:F([1.1,1.9]),seconds:70,signs:5,need:4,time:7}),
  F({name:'Der Rabe',tier:'rabe',pace:.07,calm:F([1.1,2.6]),warn:.5,look:F([1,1.8]),seconds:75,signs:6,need:5,time:6}),
  F({name:'Der Wolf',tier:'wolf',pace:.066,calm:F([.9,2.4]),warn:.42,look:F([1.1,2.3]),seconds:85,signs:7,need:6,time:5})])}),
 pfeile:F({name:'Der richtige Pfeil',intro:'Schau, was da kommt, und setze den Pfeil zusammen: Spitze, Zusatz, Feder.',gain:'Pfeilmacher: Wahrnehmung dauerhaft +1.',stages:F([
  F({name:'Die Werkbank',count:8,need:6,time:14,tags:true,zusatz:F(['ohne','feuer','weihwasser'])}),
  F({name:'Am Waldrand',count:10,need:8,time:11,tags:true,zusatz:F(['ohne','feuer','weihwasser','netz'])}),
  F({name:'Die Nacht der Schatten',count:12,need:10,time:9.5,tags:false,zusatz:F(['ohne','feuer','weihwasser','netz'])})])})});

/* ---------- 1: shelter ---------- */
export const PLAETZE=F({mulde:F({name:'Mulde am Schilf',sign:'Weicher, dunkler Boden. Hier steht oft Wasser.',bad:'Die Mulde läuft voll Wasser.'}),totholz:F({name:'Unter dem toten Baum',sign:'Die Äste knarren schon ohne Wind.',bad:'Ein morscher Ast bricht herab und reißt dein Lager ein.'}),stein:F({name:'Beim Findling',sign:'Der Boden ist fest und liegt etwas höher.'})});
export const COLS=9,ROWS=5,BED=F([3,5]),FIRE=F([6.2,6.8]),MAXLEN=3.7,STORM=13;
export function camp(stage,seed){const s=GAMES.lager.stages[stage-1],r=rng(seed);return {game:'lager',stage,s,r,t:0,phase:'platz',places:mix(r,Object.keys(PLAETZE)),place:null,sticks:[],drops:[],wet:0,fire:100,fallen:false,first:r()<.5?1:-1,status:'active',message:'Welcher Platz ist der beste? Schau dir den Boden an.'}}
export const windAt=(g,t)=>{const w=g.s.wind,i=Math.min(w.length-1,Math.floor(t/STORM*w.length));return w[i]*g.first};
export function choosePlace(g,id){if(g.status!=='active'||g.phase!=='platz'||!g.places.includes(id))return false;g.place=id;g.phase='bauen';g.t=0;g.message='Ziehe Äste von Punkt zu Punkt. Tippe einen Ast an, um ihn mit Laub zu decken.';return true}
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1],node=n=>Array.isArray(n)&&n.every(Number.isInteger)&&n[0]>=0&&n[0]<COLS&&n[1]>=0&&n[1]<ROWS;
export function addStick(g,a,b){
 if(g.status!=='active'||g.phase!=='bauen'||!node(a)||!node(b)||same(a,b))return false;if(g.sticks.length>=g.s.aeste){g.message='Du hast keinen Ast mehr.';return false}if(Math.hypot(a[0]-b[0],a[1]-b[1])>MAXLEN){g.message='So lang ist kein Ast.';return false}if(a[1]===0&&b[1]===0)return false;
 if(g.sticks.some(s=>same(s.a,a)&&same(s.b,b)||same(s.a,b)&&same(s.b,a)))return false;g.sticks.push({a:[...a],b:[...b],leaf:false,load:0});return true;
}
export const leafUsed=g=>g.sticks.filter(s=>s.leaf).length;
export function toggleLeaf(g,i){const s=g.sticks[i];if(g.phase!=='bauen'||!s)return false;if(!s.leaf&&leafUsed(g)>=g.s.laub){g.message='Du hast kein Laub mehr.';return false}s.leaf=!s.leaf;return true}
export function removeStick(g,i){if(g.phase!=='bauen'||!g.sticks[i])return false;g.sticks.splice(i,1);return true}
// A stick stands when it is joined to the ground through other sticks at both ends or leans with its foot on the earth and its head on another.
export function standing(list){let ok=list.map(()=>true),again=true;while(again){again=false;list.forEach((s,i)=>{if(!ok[i])return;const held=p=>p[1]===0||list.some((o,j)=>j!==i&&ok[j]&&(same(o.a,p)||same(o.b,p)));if(!held(s.a)||!held(s.b)){ok[i]=false;again=true}});
  // every group needs two feet on the ground
  const group=list.map((_,i)=>i),find=i=>group[i]===i?i:find(group[i]);list.forEach((s,i)=>list.forEach((o,j)=>{if(ok[i]&&ok[j]&&i<j&&[o.a,o.b].some(p=>same(p,s.a)||same(p,s.b)))group[find(j)]=find(i)}));const feet={};list.forEach((s,i)=>{if(ok[i])for(const p of [s.a,s.b])if(p[1]===0)(feet[find(i)]??=new Set).add(p[0])});list.forEach((s,i)=>{if(ok[i]&&(feet[find(i)]?.size??0)<2){ok[i]=false;again=true}})}return ok}
export function startStorm(g){if(g.status!=='active'||g.phase!=='bauen')return false;const ok=standing(g.sticks);g.lost=g.sticks.filter((_,i)=>!ok[i]);g.sticks=g.sticks.filter((_,i)=>ok[i]);g.phase='sturm';g.t=0;g.next=0;g.message=g.lost.length?'Was nicht abgestützt ist, fällt.':'Der Sturm ist da!';return true}
const cross=(x0,y0,x1,y1,s)=>{const [ax,ay]=s.a,[bx,by]=s.b,d=(x1-x0)*(by-ay)-(y1-y0)*(bx-ax);if(!d)return null;const t=((ax-x0)*(by-ay)-(ay-y0)*(bx-ax))/d,u=((ax-x0)*(y1-y0)-(ay-y0)*(x1-x0))/d;return t>=0&&t<=1&&u>=0&&u<=1?t:null};
export const WETMAX=18;
export function campStep(g){
 if(g.status!=='active')return g.status;const h=STEP;g.t+=h;if(g.phase==='platz'){if(g.t>25)choosePlace(g,g.places[1]);return g.status}if(g.phase==='bauen'){if(g.t>=g.s.seconds)startStorm(g);return g.status}
 const w=windAt(g,g.t);for(g.next+=h*26;g.next>=1&&g.t<STORM;g.next--)g.drops.push({x:-3+g.r()*(COLS+5)-w*3,y:6.2,w});
 for(const d of g.drops){const y1=d.y-9*h,x1=d.x+d.w*9*h;let hit=null,m=2;if(!d.drip||d.free<=0)for(const s of g.sticks){const t=cross(d.x,d.y,x1,y1,s);if(t!==null&&t<m){m=t;hit=s}}d.free=(d.free??0)-h;
  if(hit&&(hit.leaf||g.r()<.25)){const flat=Math.abs(hit.a[1]-hit.b[1])<Math.abs(hit.a[0]-hit.b[0])*.2;
   if(flat){hit.load++;d.gone=true;if(hit.load>=4){hit.load=0;const x=(hit.a[0]+hit.b[0])/2;(g.leaks??=[]).push({x,y:hit.a[1]-.05,w:0,drip:true,free:.1})}}
   else{const low=hit.a[1]<hit.b[1]?hit.a:hit.b;d.gone=true;if(low[1]>0)(g.leaks??=[]).push({x:low[0]+(low[0]<(hit.a===low?hit.b:hit.a)[0]?-.08:.08),y:low[1]-.05,w:0,drip:true,free:.1})}continue}
  d.x=x1;d.y=y1;if(d.y<=.25&&d.x>BED[0]&&d.x<BED[1]){d.gone=true;g.wet++;d.splash='bed'}else if(g.s.fire&&d.y<=.3&&d.x>FIRE[0]&&d.x<FIRE[1]){d.gone=true;g.fire=Math.max(0,g.fire-9);d.splash='fire'}else if(d.y<=0){d.gone=true;d.splash='ground'}}
 g.splash=g.drops.filter(d=>d.splash);g.drops=g.drops.filter(d=>!d.gone);if(g.leaks?.length){g.drops.push(...g.leaks);g.leaks=[]}
 const bad=PLAETZE[g.place].bad;if(bad&&g.t>5&&!g.fallen){g.fallen=true;g.status='failed';g.message=bad;return g.status}
 if(g.wet>=WETMAX){g.status='failed';g.message='Dein Schlafplatz ist durchnässt.'}else if(g.fire<=0){g.status='failed';g.message='Das Feuer ist erloschen.'}else if(g.t>STORM+.8){g.status='passed';g.message='Der Morgen ist da, und du bist trocken.'}return g.status;
}

/* ---------- 2: companion ---------- */
export const BEFEHLE=F({folgen:F({name:'Folgen',gesture:'nach unten wischen'}),warten:F({name:'Warten',gesture:'den Finger ruhig halten'}),bewachen:F({name:'Bewachen',gesture:'einen Kreis ziehen'}),helfen:F({name:'Unterstützen',gesture:'nach oben wischen'})});
export const LAGEN=F([['Ihr brecht auf, und es soll bei dir bleiben.','folgen'],['Vor euch ist eine dünne Eisdecke. Du prüfst sie zuerst allein.','warten'],['Du schläfst, und das Lager darf niemand betreten.','bewachen'],['Ein Keiler bricht aus dem Gebüsch und greift dich an.','helfen'],['Der Weg gabelt sich, und du gehst nach links.','folgen'],['Eine Falle liegt im Laub. Kein Schritt weiter!','warten'],['Ein verletztes Kind sitzt am Weg, und du holst Hilfe.','bewachen'],['Räuber umringen dich.','helfen'],['Der Nebel wird dicht, und du willst es nicht verlieren.','folgen'],['Eine Wache lauscht. Nur du schleichst vorbei.','warten'],['Dein Pferd und das Gepäck bleiben zurück.','bewachen'],['Du ringst mit einem Ghul und kommst nicht frei.','helfen']]);
export function tame(stage,seed){const s=GAMES.gefaehrte.stages[stage-1],r=rng(seed);return {game:'gefaehrte',stage,s,r,t:0,phase:'schleichen',dist:1,trust:50,mood:'frisst',left:s.calm[0]+r()*(s.calm[1]-s.calm[0]),moving:false,offer:0,list:mix(r,LAGEN).slice(0,s.signs),i:0,right:0,clock:0,rest:0,last:null,status:'active',message:'Halte den Finger auf den Wald, um zu schleichen.'}}
const between=(g,a)=>a[0]+g.r()*(a[1]-a[0]);
export function tameStep(g,hold){
 if(g.status!=='active')return g.status;const h=STEP;g.t+=h;
 if(g.phase==='schleichen'){
  if(g.t>=g.s.seconds){g.status='failed';g.message='Es dämmert. Das Tier zieht weiter.';return g.status}g.moving=hold;g.left-=h;
  if(g.left<=0){if(g.mood==='frisst'){g.mood='horcht';g.left=g.s.warn;g.message='Es hebt den Kopf …'}else if(g.mood==='horcht'){g.mood='schaut';g.left=between(g,g.s.look);g.message='Es schaut dich an. Nicht bewegen!'}else{g.mood='frisst';g.left=between(g,g.s.calm);g.message='Es hat sich beruhigt.'}}
  if(hold){if(g.mood==='schaut'){g.trust-=62*h;g.message='Es hat dich gesehen!';if(g.trust<=0){g.status='failed';g.message='Das Tier ist geflohen. Es war nicht bereit.';return g.status}}else g.dist=Math.max(0,g.dist-g.s.pace*h)}else if(g.mood==='schaut')g.trust=Math.min(100,g.trust+7*h);
  if(g.dist<=.12){g.phase='futter';g.t=0;g.offer=0;g.message='Lege das Futter hin: Halte den Finger ruhig, bis es frisst.'}return g.status}
 if(g.phase==='futter'){g.offer=hold?g.offer+h:Math.max(0,g.offer-h*2);if(g.offer>=2){g.phase='zeichen';g.t=0;g.clock=g.s.time;g.message='Es vertraut dir. Nun die vier Zeichen.'}else if(g.t>20){g.status='failed';g.message='Das Tier verliert die Geduld.'}return g.status}
 if(g.rest>0){g.rest-=h;if(g.rest<=0){if(g.status==='active'&&g.i>=g.s.signs){g.status=g.right>=g.s.need?'passed':'failed';g.message=g.status==='passed'?'Es legt sich neben dich. Du hast einen Gefährten.':'Ihr versteht euch noch nicht.'}else g.clock=g.s.time}return g.status}
 g.clock-=h;if(g.clock<=0)command(g,null);return g.status;
}
export const situation=g=>g.phase==='zeichen'&&g.list[g.i]||null;
export function command(g,id){const q=situation(g);if(g.status!=='active'||!q||g.rest>0)return null;const ok=id===q[1];if(ok)g.right++;g.last={ok,want:q[1],got:id};g.i++;g.rest=1.3;g.message=ok?'Verstanden: '+BEFEHLE[id].name+'.':id?'Es legt den Kopf schief. Gemeint war: '+BEFEHLE[q[1]].name+'.':'Zu spät. Richtig wäre: '+BEFEHLE[q[1]].name+'.';return ok}
// path in parts of the picture, seconds: which of the four signs was given
export function readSign(p,seconds){if(!p.length)return null;let len=0;for(let i=1;i<p.length;i++)len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);const dx=p.at(-1)[0]-p[0][0],dy=p.at(-1)[1]-p[0][1],d=Math.hypot(dx,dy);if(len<.06)return seconds>=.45?'warten':null;if(len>.3&&d<len*.45){let a=0;const cx=p.reduce((s,q)=>s+q[0],0)/p.length,cy=p.reduce((s,q)=>s+q[1],0)/p.length;for(let i=1;i<p.length;i++){let k=Math.atan2(p[i][1]-cy,p[i][0]-cx)-Math.atan2(p[i-1][1]-cy,p[i-1][0]-cx);a+=Math.atan2(Math.sin(k),Math.cos(k))}return Math.abs(a)>4?'bewachen':null}if(d>.12&&Math.abs(dy)>Math.abs(dx)*1.1)return dy>0?'folgen':'helfen';return null}

/* ---------- 3: arrows ---------- */
export const TEILE=F({spitze:F({blatt:F({name:'Blattspitze',use:'gegen Ungeschützte'}),nadel:F({name:'Nadelspitze',use:'durch Rüstung'}),stumpf:F({name:'Stumpfe Spitze',use:'wenn niemand sterben soll'})}),zusatz:F({ohne:F({name:'Ohne',use:'wenn nichts nötig ist'}),feuer:F({name:'Pechflamme',use:'gegen Stroh und Holz'}),weihwasser:F({name:'Weihwasser',use:'gegen Untote'}),netz:F({name:'Netzgarn',use:'gegen Schnelle'})}),feder:F({kurz:F({name:'Kurze Feder',use:'für nahe Ziele'}),lang:F({name:'Lange Feder',use:'für weite Ziele'})})});
export const ZIELE=F([F({id:'quintana',name:'Strohfigur',tags:F(['Stroh','ungeschützt']),spitze:'blatt',zusatz:'feuer'}),F({id:'skelett',name:'Skelettkrieger',tags:F(['untot','ungeschützt']),spitze:'blatt',zusatz:'weihwasser'}),F({id:'fuerst',name:'Gruftfürst',tags:F(['untot','Rüstung']),spitze:'nadel',zusatz:'weihwasser'}),F({id:'dorian',name:'Dorian im Übungskampf',tags:F(['lebend lassen']),spitze:'stumpf',zusatz:'ohne'}),F({id:'wildschwein',name:'Keiler',tags:F(['ungeschützt']),spitze:'blatt',zusatz:'ohne'}),F({id:'wolf',name:'Rasender Wolf',tags:F(['schnell','lebend lassen']),spitze:'stumpf',zusatz:'netz'}),F({id:'ghul',name:'Ghul',tags:F(['untot','ungeschützt']),spitze:'blatt',zusatz:'weihwasser'})]);
export function fletcher(stage,seed){const s=GAMES.pfeile.stages[stage-1],r=rng(seed),pool=ZIELE.filter(z=>s.zusatz.includes(z.zusatz)),list=[];while(list.length<s.count){const z=pick(r,pool);if(z.id!==list.at(-1)?.id)list.push({...z,far:r()<.5})}return {game:'pfeile',stage,s,list,i:0,right:0,t:0,arrow:{spitze:null,zusatz:null,feder:null},rest:0,last:null,status:'active',message:'Setze Spitze, Zusatz und Feder ein. Sind alle drei da, fliegt der Pfeil.'}}
export const target=g=>g.list[g.i]??null;
export const wanted=z=>({spitze:z.spitze,zusatz:z.zusatz,feder:z.far?'lang':'kurz'});
export function arrowStep(g){if(g.status!=='active')return g.status;if(g.rest>0){g.rest-=STEP;if(g.rest<=0){g.arrow={spitze:null,zusatz:null,feder:null};g.t=0;if(g.i-g.right>g.s.count-g.s.need){g.status='failed';g.message='Zu viele Pfeile gingen fehl.'}else if(g.i>=g.s.count){g.status='passed';g.message='Jeder Pfeil hatte seinen Zweck.'}}return g.status}g.t+=STEP;if(g.t>=g.s.time)loose(g);return g.status}
function loose(g){const z=target(g),w=wanted(z),bad=Object.keys(w).filter(k=>g.arrow[k]!==w[k]);g.last={ok:!bad.length,bad,z,arrow:{...g.arrow},late:Object.values(g.arrow).includes(null)};if(!bad.length)g.right++;g.i++;g.rest=1.5;g.message=!bad.length?'Treffer! '+z.name+'.':g.last.late?'Zu langsam.':'Es fehlte: '+bad.map(k=>TEILE[k][w[k]].name).join(', ')+'.'}
export function setPart(g,kind,id){if(g.status!=='active'||g.rest>0||!TEILE[kind]?.[id]||kind==='zusatz'&&!g.s.zusatz.includes(id))return false;g.arrow[kind]=g.arrow[kind]===id?null:id;if(Object.values(g.arrow).every(Boolean))loose(g);return true}
