// Games for the readings on virtue (decision 128): the open hand, the witnesses, the escort, the anchor in the storm.
// Pure rules with a fixed step; tugendspiele-ansicht.mjs draws them.
export const STEP=1/60;
const F=Object.freeze,TAU=Math.PI*2,rng=seed=>{let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const pick=(r,a)=>a[Math.floor(r()*a.length)],mix=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const GAMES=F({
 hand:F({name:'Die offene Hand',intro:'Menschen kommen an die Tempeltür. Sieh hin, frag nach, und gib, was wirklich fehlt.',gain:'Offene Hand: Überzeugen dauerhaft +1.',stages:F([
  F({name:'Ein kalter Morgen',plaetze:3,gaeste:8,noetig:7,geduld:22,pause:3.2,waren:F(['brot','decke','salbe']),vorrat:3,eilig:0}),
  F({name:'Nach dem Sturm',plaetze:4,gaeste:12,noetig:10,geduld:20,pause:2.5,waren:F(['brot','decke','salbe','wasser']),vorrat:2,eilig:.25}),
  F({name:'Die Stadt der offenen Türen',plaetze:6,gaeste:17,noetig:14,geduld:20,pause:2,waren:F(['brot','decke','salbe','wasser']),vorrat:2,eilig:.3})])}),
 zeugen:F({name:'Was weiß ich wirklich?',intro:'Jeder erzählt etwas anderes, und mindestens einer lügt. Nur ein Schluss passt zu allem.',gain:'Prüfender Blick: Nachforschung dauerhaft +1.',stages:F([
  F({name:'Drei Zeugen',n:3,luegen:1,faelle:3,fehler:1}),F({name:'Vier Zeugen',n:4,luegen:2,faelle:3,fehler:1}),F({name:'Fünf Zeugen',n:5,luegen:2,faelle:3,fehler:1})])}),
 eskorte:F({name:'Die Eskorte',intro:'Führe die Pilger durch den Wald. Wer blind angreift, lässt sie allein. Stell dich dazwischen, wenn ein Wolf springt.',gain:'Standhafter Schild: Einschüchtern dauerhaft +1.',stages:F([
  F({name:'Der Waldweg',pilger:3,woelfe:1,lang:26,takt:3.2,leben:3,horn:1}),F({name:'Zwei Schatten',pilger:4,woelfe:2,lang:32,takt:3,leben:3,horn:1}),F({name:'Das Rudel',pilger:5,woelfe:3,lang:38,takt:2.8,leben:3,horn:2})])}),
 anker:F({name:'Der Anker im Sturm',intro:'Wind und Wellen gehorchen dir nicht, nur das Steuer. Dreh den Bug in jede Welle und schöpfe, wenn es ruhig ist.',gain:'Unbewegt: Konzentration dauerhaft +1.',stages:F([
  F({name:'Auffrischender Wind',wellen:9,takt:5,vor:3.4,wind:.12,dunkel:0}),F({name:'Kreuzsee',wellen:12,takt:4.3,vor:3.1,wind:.2,dunkel:0}),F({name:'Nacht ohne Antwort',wellen:14,takt:4,vor:3.2,wind:.26,dunkel:1})])})});
export const LEHREN=F({hand:F(['PH-mercy-1','PH-mercy-3','PH-sacrifice-1','PH-sacrifice-3']),zeugen:F(['PH-wisdom-1','PH-wisdom-2']),eskorte:F(['PH-courage-1','PH-courage-2']),anker:F(['PH-steadfastness-1','PH-steadfastness-3'])});

/* ---------- 1: the open hand ---------- */
export const NOT=F({brot:F({name:'Brot',sagt:F(['Seit zwei Tagen nichts gegessen.','Hast du etwas zu essen?'])}),decke:F({name:'Decke',sagt:F(['Mir ist so kalt.','Mein Mantel ist fort.'])}),salbe:F({name:'Salbe',sagt:F(['Die Wunde brennt.','Ich bin gestürzt.'])}),wasser:F({name:'Wasser',sagt:F(['Nur einen Schluck Wasser.','Meine Kehle ist trocken.'])}),ohr:F({name:'Zuhören',sagt:F(['Ich will nur kurz reden.','Niemand hört mir zu.'])})});
// What one sees fits two needs. Only asking makes sure.
export const ZEICHEN=F([F({text:'zittert',not:F(['decke','brot'])}),F({text:'wankt',not:F(['brot','wasser'])}),F({text:'hustet',not:F(['wasser','decke'])}),F({text:'humpelt',not:F(['salbe','decke'])}),F({text:'ist blass',not:F(['brot','salbe'])}),F({text:'weint',not:F(['ohr','salbe'])}),F({text:'schweigt',not:F(['ohr','wasser'])}),F({text:'sieht zu Boden',not:F(['ohr','brot'])})]);
const GAESTE=['bettler_m','bettler_w','kind_m','kind_w','handwerker_m','handwerker_w','seemann_m','seemann_w','druide_m','druide_w','wache_m','haendler_w'];
export const FRAGEN=.9,HOEREN=2.6,HOLEN=6,HOLT=2;
export function hand(stage,seed){const s=GAMES.hand.stages[stage-1],r=rng(seed),need=mix(r,Array.from({length:s.gaeste},(_,i)=>[...s.waren,'ohr'][i%(s.waren.length+1)])),wer=[];while(wer.length<s.gaeste)wer.push(...mix(r,GAESTE));
 return {game:'hand',stage,s,r,t:0,gaeste:need.map((not,i)=>{const o=ZEICHEN.filter(z=>z.not.includes(not)&&z.not.every(k=>k==='ohr'||s.waren.includes(k)));return {i,wer:wer[i],not,zeichen:pick(r,o),sagt:pick(r,NOT[not].sagt),gefragt:0,eilig:not==='salbe'&&r()<s.eilig*2,geduld:1}}),platz:Array(s.plaetze).fill(null),i:0,naechster:.4,vorrat:Object.fromEntries(s.waren.map(k=>[k,s.vorrat])),bote:null,tun:null,gut:0,fort:0,neu:[],status:'active',message:'Tippe jemanden an, um nachzufragen. Ziehe dann zu ihm, was fehlt.'}}
const da=(g,p)=>{const q=g.platz[p];return q&&!q.geht?q:null};
export function fragen(g,p){const q=da(g,p);if(g.status!=='active'||!q||q.gefragt||g.tun)return false;g.tun={art:'fragen',p,t:FRAGEN};return true}
export function geben(g,p,k){
 const q=da(g,p);if(g.status!=='active'||!q||g.tun)return null;
 if(k==='ohr'){g.tun={art:'ohr',p,t:HOEREN};g.message='Du nimmst dir Zeit.';return true}
 if(!(g.vorrat[k]>0)){g.message=NOT[k].name+': nichts mehr da. Schick jemanden, um Nachschub zu holen.';return null}
 g.vorrat[k]--;return wirkt(g,p,k)}
function wirkt(g,p,k){const q=g.platz[p],ok=q.not===k;if(ok){g.gut++;q.geht=1;q.froh=true;g.message='Das hat geholfen.'}else{q.gefragt=1;q.geduld-=.35;g.message='Gut gemeint, aber das fehlte nicht. „'+q.sagt+'“'}g.neu.push({art:ok?'gut':'falsch',p});return ok}
/** Nobody has to carry everything alone: a helper fetches more. */
export function holen(g,k){if(g.status!=='active'||g.bote||!(k in g.vorrat))return false;g.bote={k,t:HOLEN};g.message='Ein Helfer läuft los.';return true}
export function handStep(g){
 if(g.status!=='active')return g.status;const h=STEP,s=g.s;g.t+=h;
 if(g.bote&&(g.bote.t-=h)<=0){g.vorrat[g.bote.k]+=HOLT;g.neu.push({art:'nachschub',k:g.bote.k});g.bote=null}
 if(g.tun){const q=da(g,g.tun.p);if(!q)g.tun=null;else if((g.tun.t-=h)<=0){const {art,p}=g.tun;g.tun=null;if(art==='fragen'){q.gefragt=1;g.message='„'+q.sagt+'“'}else wirkt(g,p,'ohr')}}
 g.naechster-=h;if(g.i<g.gaeste.length&&g.naechster<=0){const frei=g.platz.map((q,i)=>q?-1:i).filter(i=>i>=0);if(frei.length){g.platz[pick(g.r,frei)]=g.gaeste[g.i++];g.naechster=s.pause*(.8+g.r()*.5)}}
 g.platz.forEach((q,p)=>{if(!q)return;if(q.geht){q.geht-=h*1.4;if(q.geht<=0)g.platz[p]=null;return}if(g.tun?.p!==p)q.geduld-=h/(s.geduld*(q.eilig?.62:1));if(q.geduld<=0){q.geht=1;q.froh=false;g.fort++;g.neu.push({art:'fort',p});g.message='Jemand ist ohne Hilfe gegangen.'}});
 if(g.i>=g.gaeste.length&&g.platz.every(q=>!q)){g.status=g.gut>=s.noetig?'passed':'failed';g.message=g.gut+' von '+s.gaeste+' Menschen geholfen, '+s.noetig+' waren nötig.'}
 return g.status;
}

/* ---------- 2: the witnesses ---------- */
export const LEUTE=F([F({id:'haendler_m',der:'der Händler'}),F({id:'haendler_w',der:'die Händlerin'}),F({id:'seemann_m',der:'der Seemann'}),F({id:'seemann_w',der:'die Matrosin'}),F({id:'wache_m',der:'der Wächter'}),F({id:'wache_w',der:'die Wächterin'}),F({id:'handwerker_m',der:'der Mechaniker'}),F({id:'handwerker_w',der:'die Mechanikerin'}),F({id:'magier_m',der:'der Magier'}),F({id:'magier_w',der:'die Magierin'}),F({id:'adel_m',der:'der Graf'}),F({id:'adel_w',der:'die Gräfin'}),F({id:'druide_m',der:'der Druide'}),F({id:'druide_w',der:'die Druidin'})]);
export const TATEN=F(['Wer hat den Opferstock geleert?','Wer hat das Siegel zerbrochen?','Wer hat den Stall offen gelassen?','Wer hat den Brief geöffnet?','Wer hat die Glocke geläutet?','Wer hat die Lampe umgestoßen?','Wer hat den Schlüssel genommen?','Wer hat die Karte zerrissen?']);
const groß=t=>t[0].toUpperCase()+t.slice(1);
const wahr=(a,i,w)=>({war:()=>w.c===a.j,nicht:()=>w.c!==a.j,ich:()=>w.c!==i,luegt:()=>w.l.has(a.j),ehrlich:()=>!w.l.has(a.j),einer:()=>w.c===a.j||w.c===a.k,gleich:()=>w.l.has(a.j)===w.l.has(a.k)})[a.t]();
export function satz(f,a){const n=i=>f.leute[i].der;return {war:()=>groß(n(a.j))+' war es.',nicht:()=>groß(n(a.j))+' war es nicht.',ich:()=>'Ich war es nicht.',luegt:()=>groß(n(a.j))+' lügt.',ehrlich:()=>groß(n(a.j))+' sagt die Wahrheit.',einer:()=>'Es war '+n(a.j)+' oder '+n(a.k)+'.',gleich:()=>'Von '+dativ(n(a.j))+' und '+dativ(n(a.k))+' lügen beide oder keiner.'}[a.t]()}
const dativ=t=>t.startsWith('die ')?'der '+t.slice(4):'dem '+(t==='der Graf'?'Grafen':t==='der Druide'?'Druiden':t.slice(4));
const auswahl=(n,k)=>{const o=[];const go=(i,a)=>{if(a.length===k){o.push(new Set(a));return}for(let j=i;j<n;j++)go(j+1,[...a,j])};go(0,[]);return o};
/** All ways it can have been: who did it and who lies. */
export function welten(aussagen,luegen){const n=aussagen.length,o=[];for(const l of auswahl(n,luegen))for(let c=0;c<n;c++){const w={c,l};if(aussagen.every((a,i)=>wahr(a,i,w)!==l.has(i)))o.push(w)}return o}
function fall(r,n,luegen){
 for(;;){const c=Math.floor(r()*n),l=new Set(mix(r,Array.from({length:n},(_,i)=>i)).slice(0,luegen)),w={c,l},arten=['war','nicht','nicht','luegt','ehrlich','einer','ich',...(n>3?['gleich','einer']:[])];
  const aus=Array.from({length:n},(_,i)=>{for(let q=0;q<60;q++){const o=mix(r,Array.from({length:n},(_,j)=>j).filter(j=>j!==i)),a={t:pick(r,arten),j:o[0],k:o[1]};if(wahr(a,i,w)!==l.has(i))return a}return null});
  if(aus.some(a=>!a)||new Set(aus.map(a=>a.t)).size<2||aus.filter(a=>a.t==='ich').length>1||aus.filter(a=>a.t==='war').length>1)continue;
  if(welten(aus,luegen).length!==1)continue;return {taeter:c,luegner:l,aussagen:aus,leute:mix(r,LEUTE).slice(0,n)}}
}
export function zeugen(stage,seed){const s=GAMES.zeugen.stages[stage-1],r=rng(seed),taten=mix(r,TATEN).slice(0,s.faelle);return {game:'zeugen',stage,s,r,faelle:taten.map(tat=>({tat,...fall(r,s.n,s.luegen)})),i:0,fehler:0,marke:Array(s.n).fill(0),geprueft:null,richtig:null,status:'active',message:(s.luegen===1?'Genau einer lügt.':'Genau '+(s.luegen===2?'zwei':s.luegen)+' lügen.')+' Eine Aussage darfst du nachprüfen.'}}
export const jetzt=g=>g.faelle[g.i];
export function merken(g,i){if(g.status!=='active'||g.richtig!==null)return;g.marke[i]=(g.marke[i]+1)%3}
export function pruefen(g,i){if(g.status!=='active'||g.geprueft!==null||g.richtig!==null)return null;const l=jetzt(g).luegner.has(i);g.geprueft=i;g.marke[i]=l?2:1;g.message=groß(jetzt(g).leute[i].der)+(l?' lügt nachweislich.':' sagt nachweislich die Wahrheit.');return l}
export function urteil(g,i){if(g.status!=='active'||g.richtig!==null)return null;const f=jetzt(g),ok=f.taeter===i;g.richtig=ok;g.wahl=i;if(!ok)g.fehler++;f.leute.forEach((_,k)=>{g.marke[k]=f.luegner.has(k)?2:1});g.message=ok?'So war es. Alles passt zusammen.':'Das passt nicht zu allen Aussagen. Es war '+f.leute[f.taeter].der+'.';return ok}
export function weiter(g){if(g.richtig===null||g.status!=='active')return g.status;if(g.fehler>g.s.fehler){g.status='failed';g.message='Zu viele falsche Schlüsse. Nimm dir mehr Zeit.'}else if(g.i===g.faelle.length-1){g.status='passed';g.message='Alle Fälle gelöst.'}else{g.i++;g.richtig=null;g.geprueft=null;g.marke=Array(g.s.n).fill(0);g.message='Der nächste Fall.'}return g.status}

/* ---------- 3: the escort ---------- */
export const BREITE=9,SCHILD=.95,RITTER=5;
export const pfad=y=>BREITE/2+Math.sin(y*.32)*1.5+Math.sin(y*.13+1)*.7;
export function eskorte(stage,seed){const s=GAMES.eskorte.stages[stage-1],r=rng(seed);return {game:'eskorte',stage,s,r,t:0,ritter:{x:pfad(3)+.8,y:3,h:Math.PI/2},pilger:Array.from({length:s.pilger},(_,i)=>({i,y:2.4-i*.75,x:0,schreck:0,q:r()*6})).map(p=>({...p,x:pfad(p.y)})),woelfe:Array.from({length:s.woelfe},(_,i)=>({i,x:i%2?BREITE+1:-1,y:7+i*2,h:0,phase:'schleicht',t:s.takt*(.8+i*.75),seite:i%2?1:-1,ziel:null,q:r()*6})),leben:s.leben,horn:s.horn,abwehr:0,allein:false,neu:[],status:'active',message:'Ziehe den Ritter. Bleib nah bei den Pilgern.'}}
export function hornruf(g){if(g.status!=='active'||g.horn<=0)return false;g.horn--;for(const w of g.woelfe){w.phase='flieht';w.t=5;w.ziel=null}g.neu.push({art:'horn'});g.message='Die Wache antwortet. Die Wölfe weichen zurück.';return true}
const nah=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(px-ax-dx*t,py-ay-dy*t)};
export function eskorteStep(g,ziel){
 if(g.status!=='active')return g.status;const h=STEP,s=g.s,K=g.ritter;g.t+=h;
 if(ziel){const dx=ziel[0]-K.x,dy=ziel[1]-K.y,l=Math.hypot(dx,dy),v=Math.min(l,RITTER*h);if(l>.05){K.x=Math.max(.3,Math.min(BREITE-.3,K.x+dx/l*v));K.y+=dy/l*v;K.h=Math.atan2(dy,dx)}K.geht=l>.1}else K.geht=false;
 const mitte=g.pilger[Math.floor(g.pilger.length/2)],fern=Math.hypot(K.x-mitte.x,K.y-mitte.y)>4.4,angst=g.pilger.some(p=>p.schreck>0);if(fern!==g.allein){g.allein=fern;if(fern)g.message='Die Pilger bleiben stehen. Ohne dich gehen sie nicht weiter.'}
 for(const p of g.pilger){p.q+=h;if(p.schreck>0)p.schreck-=h;if(!fern&&!angst){p.y+=.98*h;p.x+=(pfad(p.y)-p.x)*Math.min(1,h*4);p.geht=true}else p.geht=false}
 for(const w of g.woelfe){w.q+=h;w.t-=h;const z=w.ziel===null?null:g.pilger[w.ziel];
  if(w.phase==='schleicht'){const y=mitte.y+Math.sin(g.t*.7+w.i*2.1)*2.4,x=w.seite<0?.35:BREITE-.35,dx=x-w.x,dy=y-w.y,l=Math.hypot(dx,dy)||1,v=Math.min(l,2.3*h);w.x+=dx/l*v;w.y+=dy/l*v;w.h=Math.atan2(dy,dx);
   if(Math.hypot(K.x-w.x,K.y-w.y)<1.9){w.seite=-w.seite;w.phase='flieht';w.t=1.3;w.list=true;continue} // it lures him away and comes from the other side
   if(w.t<=0&&l<1.6&&!g.woelfe.some(o=>o!==w&&o.phase==='lauert')){w.phase='lauert';w.t=1.05;w.ziel=Math.floor(g.r()*g.pilger.length)}}
  else if(w.phase==='lauert'){w.h=Math.atan2(z.y-w.y,z.x-w.x);if(w.t<=0){w.phase='springt';w.t=2}}
  else if(w.phase==='springt'){const dx=z.x-w.x,dy=z.y-w.y,l=Math.hypot(dx,dy)||1,v=7.2*h,nx=w.x+dx/l*v,ny=w.y+dy/l*v;w.h=Math.atan2(dy,dx);
   if(nah(K.x,K.y,w.x,w.y,nx,ny)<SCHILD){w.phase='flieht';w.t=s.takt+g.r()*1.6;w.ziel=null;g.abwehr++;g.neu.push({art:'abwehr',x:nx,y:ny});g.message='Am Schild abgeprallt!'}
   else if(l<.45){w.phase='flieht';w.t=s.takt+1.5;w.ziel=null;g.leben--;for(const p of g.pilger)p.schreck=1.6;g.neu.push({art:'biss',x:z.x,y:z.y});g.message=g.leben>0?'Ein Pilger wurde umgerissen. Bleib näher bei ihnen.':'Die Pilger flüchten zurück ins Dorf.';if(g.leben<=0){g.status='failed';return g.status}}
   else{w.x=nx;w.y=ny}}
  else{const x=w.seite<0?-1.4:BREITE+1.4,dx=x-w.x,dy=mitte.y+2-w.y,l=Math.hypot(dx,dy)||1,v=Math.min(l,5*h);w.x+=dx/l*v;w.y+=dy/l*v;w.h=Math.atan2(dy,dx);if(w.t<=0&&w.list){w.list=false;w.phase='lauert';w.t=.95;w.ziel=Math.floor(g.r()*g.pilger.length)}else if(w.t<=0){w.phase='schleicht';w.t=.5+g.r()*s.takt*.6;w.seite=g.r()<.35?-w.seite:w.seite}}}
 if(g.pilger.at(-1).y>=s.lang){g.status='passed';g.message='Alle sind durch das Tor.'}
 return g.status;
}

/* ---------- 4: the anchor in the storm ---------- */
const winkel=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
export const SAUBER=.38,SCHRAEG=.85;
export function anker(stage,seed){const s=GAMES.anker.stages[stage-1],r=rng(seed),wellen=[];let w=-Math.PI/2+(r()-.5)*.8;for(let i=0;i<s.wellen;i++){w+=(r()<.5?-1:1)*(.55+r()*(stage===1?.8:1.35));wellen.push({von:w,t:2.6+s.takt*(i+1)-s.takt*.4,fertig:null})}
 return {game:'anker',stage,s,r,t:0,h:-Math.PI/2,w:0,steuer:0,schoepft:false,wasser:8,wellen,boe:0,boeZiel:0,neu:[],blitz:0,naechsterBlitz:2,sauber:0,status:'active',message:'Ziehe am Steuerrad, bis der Bug zur Welle zeigt.'}}
export function ankerStep(g,steuer,schoepfen){
 if(g.status!=='active')return g.status;const h=STEP,s=g.s;g.t+=h;g.schoepft=!!schoepfen;g.steuer+=((schoepfen?0:Math.max(-1,Math.min(1,steuer||0)))-g.steuer)*Math.min(1,h*9);
 if(g.r()<h*.5)g.boeZiel=(g.r()*2-1)*s.wind;g.boe+=(g.boeZiel-g.boe)*h*1.5;g.w+=(g.steuer*1.9+g.boe-g.w)*Math.min(1,h*4.5);g.h+=g.w*h;
 if(schoepfen)g.wasser=Math.max(0,g.wasser-9*h);if(g.blitz>0)g.blitz-=h;if(s.dunkel&&(g.naechsterBlitz-=h)<=0){g.blitz=.9;g.naechsterBlitz=1.5+g.r()*1.1}
 for(const q of g.wellen)if(q.fertig===null&&g.t>=q.t){const d=Math.abs(winkel(g.h,q.von)),art=d<=SAUBER?'sauber':d<=SCHRAEG?'schraeg':'breit';q.fertig=art;g.wasser+={sauber:1,schraeg:13,breit:30}[art];if(art==='sauber')g.sauber++;g.neu.push({art,von:q.von});g.message={sauber:'Sauber durch die Welle.',schraeg:'Schräg getroffen. Wasser an Deck.',breit:'Breitseite! Das Schiff läuft voll.'}[art]}
 if(g.wasser>=100){g.wasser=100;g.status='failed';g.message='Zu viel Wasser. Das Schiff treibt zurück in den Hafen.'}
 else if(g.wellen.every(q=>q.fertig)&&g.t>g.wellen.at(-1).t+1){g.status='passed';g.message='Der Sturm ist durch. '+g.sauber+' von '+g.wellen.length+' Wellen sauber genommen.'}
 return g.status;
}
export const naechsteWelle=g=>g.wellen.find(q=>q.fertig===null)??null;
export const sichtbar=(g,q)=>{const d=q.t-g.t;return q.fertig===null&&d<=g.s.vor&&(!g.s.dunkel||g.blitz>0||d<.8)};
export {winkel};
