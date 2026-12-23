// Games for the church readings (decision 130): echo or spirit, the canopy, the blessing of water, the hidden script.
// Pure rules; kirchenproben-ansicht.mjs draws them.
export const STEP=1/60;
const F=Object.freeze,TAU=Math.PI*2,rng=seed=>{let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const pick=(r,a)=>a[Math.floor(r()*a.length)],mix=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const GAMES=F({
 echo:F({name:'Echo oder Geist',intro:'Ein Echo wiederholt sich, ein Geist antwortet, und manchmal ist es nur der Wind. Beobachte, bevor du urteilst.',gain:'Stilles Ohr: Einblick dauerhaft +1.',stages:F([
  F({name:'Die leere Kapelle',faelle:5,noetig:4,zeit:26,arten:F(['echo','geist']),scheu:0,proben:F({rufen:2,weg:1})}),F({name:'Die Krypta',faelle:6,noetig:5,zeit:24,arten:F(['echo','geist','wind']),scheu:0,proben:F({rufen:2,weg:1,fenster:1})}),F({name:'Das Sterbezimmer',faelle:7,noetig:6,zeit:24,arten:F(['echo','geist','wind']),scheu:.6,proben:F({rufen:2,weg:2,fenster:1})})])}),
 aura:F({name:'Der Schutz der anderen',intro:'Ein Schild schützt dich, eine Aura die Gruppe. Stell dich zu den Pilgern und werde ruhig, dann weitet sich dein Licht.',gain:'Bergendes Licht: Medizin dauerhaft +1.',stages:F([
  F({name:'Der erste Segen',pilger:4,zahl:12,takt:2.9,vor:2.9,schwer:0,doppelt:0,leben:3}),F({name:'Schweres Dunkel',pilger:5,zahl:16,takt:2.6,vor:2.7,schwer:.35,doppelt:0,leben:3}),F({name:'Die lange Vesper',pilger:6,zahl:22,takt:2.3,vor:2.6,schwer:.35,doppelt:.3,leben:3})])}),
 weihe:F({name:'Die Weihe des Wassers',intro:'Ein unvollständiges Ritual ist keines. Bring die Schritte in die rechte Folge und führe sie dann mit ruhiger Hand aus.',gain:'Kundige Hand: Religion dauerhaft +1.',stages:F([
  F({name:'Die kleine Weihe',schritte:4,leben:3,zeit:11}),F({name:'Die Weihe am Morgen',schritte:5,leben:3,zeit:9.5}),F({name:'Die große Weihe',schritte:6,leben:3,zeit:8.5})])}),
 schrift:F({name:'Die verborgene Schrift',intro:'Zwischen den Zeilen steht mehr. Führe das rechte Licht über die Seite und prüfe dann, wessen Hand die Randnotiz schrieb.',gain:'Belesen: Geschichte dauerhaft +1.',stages:F([
  F({name:'Das lose Blatt',seiten:1,worte:5,zeit:75,lichter:F(['kerze','schraeg']),notizen:3}),F({name:'Der alte Foliant',seiten:2,worte:6,zeit:135,lichter:F(['kerze','schraeg','mond']),notizen:3}),F({name:'Das versiegelte Buch',seiten:3,worte:7,zeit:200,lichter:F(['kerze','schraeg','mond']),notizen:4})])})});
export const LEHREN=F({echo:F(['CH-soul-1','CH-soul-2']),aura:F(['CH-liturgy-2','CH-theology-2','CH-philosophy-2']),weihe:F(['CH-ritual-1','CH-ritual-2']),schrift:F(['CH-relics-2'])});

/* ---------- 1: echo or spirit ---------- */
export const ARTEN=F({echo:'Ein Echo',geist:'Ein Geist',wind:'Nur der Wind'});
export const PROBEN=F({rufen:F({name:'Ansprechen',sagt:F({echo:'Es geht weiter, als hättest du nichts gesagt.',geist:'Die Gestalt wendet sich dir zu.',wind:'Das Flüstern ändert sich nicht.'})}),weg:F({name:'In den Weg treten',sagt:F({echo:'Es geht durch dich hindurch.',geist:'Die Gestalt weicht dir aus.',wind:'Da ist niemand, der ausweichen könnte.'})}),fenster:F({name:'Fenster schließen',sagt:F({echo:'Nichts ändert sich.',geist:'Nichts ändert sich.',wind:'Sofort ist es still.'})})});
const SAETZE=F(['Ist die Lampe noch an?','Ich komme zu spät.','Hast du das gehört?','Die Tür war offen.','Es ist so kalt.','Wo habe ich es hingelegt?','Gleich läutet die Glocke.','Bist du es?','Ich habe gewartet.','Einmal noch.','Es war im Winter.','Vergiss den Schlüssel nicht.']);
export const RUNDE=5.6;
function erscheinung(r,s,art){const st=mix(r,SAETZE),p=Array.from({length:4},(_,i)=>[.14+.24*i+(r()-.5)*.1,.42+r()*.32]);return {art,saetze:art==='echo'?[st[0]]:st.slice(0,5),weg:r()<.5?p:p.reverse(),wort:.25+r()*.4,scheu:art==='geist'&&r()<s.scheu,abw:Array.from({length:8},()=>[r(),r(),r()]),fenster:r()<.5?.12:.88}}
export function echo(stage,seed){const s=GAMES.echo.stages[stage-1],r=rng(seed),a=[];while(a.length<s.faelle)a.push(...mix(r,s.arten));return {game:'echo',stage,s,r,faelle:a.slice(0,s.faelle).map(k=>erscheinung(r,s,k)),i:0,t:0,rest:s.zeit,proben:{...s.proben},befund:[],probe:null,richtig:null,gut:0,status:'active',message:'Achte auf Worte und Schritte. Wiederholt sich alles genau?'}}
export const fallJetzt=g=>g.faelle[g.i];
/** Where the figure is, where it looks and what it says; an echo is the same in every round. */
export function gestalt(f,t){
 if(f.art==='wind')return {x:f.fenster<.5?.2:.8,y:.5,dir:0,wort:null,wehen:Math.sin(t*1.3)*.5+Math.sin(t*2.9+f.wort*9)*.35+Math.sin(t*.47)*.3,blick:false};
 const n=Math.floor(t/RUNDE),u=t/RUNDE-n,lebt=f.art==='geist'&&(!f.scheu||n%2===1),v=f.abw[n%f.abw.length];let z=u;if(lebt){const halt=.25+v[0]*.4;z=u<halt?u:u<halt+.14?halt:halt+(u-halt-.14)*(1-halt)/(1-halt-.14)}
 const k=Math.min(2.999,z*3),i=Math.floor(k),q=k-i,e=q*q*(3-2*q),[a,b]=[f.weg[i],f.weg[i+1]],dy=lebt?Math.sin(z*Math.PI)*(v[1]-.5)*.16:0,w0=f.wort+(lebt?(v[2]-.5)*.2:0),spricht=u>w0&&u<w0+.34;
 return {x:a[0]+(b[0]-a[0])*e,y:a[1]+(b[1]-a[1])*e+dy,dir:Math.sign(b[0]-a[0]),wort:spricht?f.saetze[f.art==='echo'?0:lebt?(n+1)%f.saetze.length:0]:null,wehen:0,blick:lebt&&u>.25+v[0]*.4&&u<.39+v[0]*.4,sicht:Math.min(1,u*7,(1-u)*7)};
}
export function probe(g,k){const f=fallJetzt(g);if(g.status!=='active'||g.richtig!==null||!(g.proben[k]>0))return null;g.proben[k]--;const zag=f.scheu&&k==='rufen',text=zag?'Die Schritte werden kaum merklich langsamer.':PROBEN[k].sagt[f.art];g.befund.push({k,text});g.probe={k,t:2.2};g.message=text;return text}
export function deute(g,art){if(g.status!=='active'||g.richtig!==null||!g.s.arten.includes(art))return null;const f=fallJetzt(g),ok=f.art===art;g.richtig=ok;if(ok)g.gut++;g.message=(ok?'Richtig. ':'Nein. ')+{echo:'Ein Echo: dieselben Worte, dieselben Schritte, Runde um Runde.',geist:'Ein Geist: Er wählt neue Worte und nimmt dich wahr.',wind:'Nur der Wind: ein Vorhang am offenen Fenster.'}[f.art];return ok}
export function weiterEcho(g){if(g.status!=='active'||g.richtig===null)return false;const offen=g.faelle.length-g.i-1;if(g.gut+offen<g.s.noetig||!offen){g.status=g.gut>=g.s.noetig?'passed':'failed';g.message=g.gut+' von '+g.faelle.length+' richtig gedeutet, '+g.s.noetig+' waren nötig.';return true}g.i++;g.t=0;g.rest=g.s.zeit;g.richtig=null;g.befund=[];g.probe=null;g.message='Die nächste Erscheinung.';return true}
export function echoStep(g){if(g.status!=='active')return g.status;g.t+=STEP;if(g.probe&&(g.probe.t-=STEP)<=0)g.probe=null;if(g.richtig===null&&(g.rest-=STEP)<=0){g.rest=0;g.richtig=false;g.message='Zu lange gezögert. Es war '+{echo:'ein Echo.',geist:'ein Geist.',wind:'nur der Wind.'}[fallJetzt(g).art]}return g.status}

/* ---------- 2: the canopy ---------- */
export const FELD=9,KERN=.55,TRIFFT=.95;
export const weite=g=>1.05+1.75*g.ruhe;
export function aura(stage,seed){const s=GAMES.aura.stages[stage-1],r=rng(seed);return {game:'aura',stage,s,r,t:0,x:FELD/2,y:FELD/2+1,ruhe:.4,pilger:Array.from({length:s.pilger},(_,i)=>({i,x:2+r()*5,y:2+r()*5,zx:2+r()*5,zy:2+r()*5,rast:r()*2,schreck:0,h:0,q:r()*6})),schlaege:[],n:0,id:0,naechster:1.4,leben:s.leben,gehalten:0,neu:[],status:'active',message:'Geh zu den Pilgern und bleib stehen. In der Ruhe wächst dein Licht.'}}
export const haelt=(g,q)=>Math.hypot(q.x-g.x,q.y-g.y)<=weite(g)*(q.schwer?KERN:1);
export function auraStep(g,ziel){
 if(g.status!=='active')return g.status;const h=STEP,s=g.s;g.t+=h;let geht=false;if(ziel){const dx=Math.max(.5,Math.min(FELD-.5,ziel[0]))-g.x,dy=Math.max(.5,Math.min(FELD-.5,ziel[1]))-g.y,l=Math.hypot(dx,dy);if(l>.12){const v=Math.min(l,4.6*h);g.x+=dx/l*v;g.y+=dy/l*v;g.h=Math.atan2(dy,dx);geht=true}}g.geht=geht;g.ruhe=Math.max(0,Math.min(1,g.ruhe+(geht?-1.5:.72)*h));
 for(const p of g.pilger){p.q+=h;if(p.schreck>0){p.schreck-=h;p.geht=false;continue}if(p.rast>0){p.rast-=h;p.geht=false;continue}const dx=p.zx-p.x,dy=p.zy-p.y,l=Math.hypot(dx,dy);if(l<.1){p.rast=1+g.r()*2.5;const o=pick(g.r,g.pilger);p.zx=Math.max(1,Math.min(FELD-1,(g.r()<.6?o.x:FELD/2)+(g.r()-.5)*4));p.zy=Math.max(1,Math.min(FELD-1,(g.r()<.6?o.y:FELD/2)+(g.r()-.5)*4));continue}p.x+=dx/l*.75*h;p.y+=dy/l*.75*h;p.h=Math.atan2(dy,dx);p.geht=true}
 if(g.n<s.zahl&&(g.naechster-=h)<=0){const m=g.r()<s.doppelt&&g.n<s.zahl-1?2:1,erst=pick(g.r,g.pilger);for(let i=0;i<m;i++){const p=i?g.pilger.filter(q=>q!==erst).sort((a,b)=>Math.hypot(a.x-erst.x,a.y-erst.y)-Math.hypot(b.x-erst.x,b.y-erst.y))[0]:erst;g.n++;g.schlaege.push({id:++g.id,x:p.x+Math.cos(p.h)*.4*(p.geht?1:0),y:p.y+Math.sin(p.h)*.4*(p.geht?1:0),t:s.vor,schwer:m===1&&g.r()<s.schwer})}g.naechster=s.takt*(1-.22*g.n/s.zahl)*(m===2?1.35:1)}
 for(const q of g.schlaege){q.t-=h;if(q.t>0)continue;q.aus=true;const ok=haelt(g,q),da=g.pilger.filter(p=>Math.hypot(p.x-q.x,p.y-q.y)<=TRIFFT);if(ok){g.gehalten++;g.neu.push({art:'gehalten',x:q.x,y:q.y,schwer:q.schwer});g.message='Dein Licht hält.'}else if(da.length){g.leben--;for(const p of da)p.schreck=2;g.neu.push({art:'getroffen',x:q.x,y:q.y});g.message=q.schwer&&Math.hypot(q.x-g.x,q.y-g.y)<=weite(g)?'Am Rand ist dein Licht zu dünn für schweres Dunkel.':'Ein Pilger stand im Dunkeln.';if(g.leben<=0){g.status='failed';g.message='Die Pilger flüchten in die Kapelle.'}}else g.neu.push({art:'leer',x:q.x,y:q.y})}
 g.schlaege=g.schlaege.filter(q=>!q.aus);if(g.status==='active'&&g.n>=s.zahl&&!g.schlaege.length){g.status='passed';g.message='Das Dunkel weicht. Alle sind geborgen.'}
 return g.status}

/* ---------- 3: the blessing of water ---------- */
export const SCHRITTE=F({
 reinigen:F({name:'Schale reinigen',tun:'Wische mit dem Finger über die Schale.'}),salz:F({name:'Salz einstreuen',tun:'Halte gedrückt und lass im hellen Bereich los.'}),ruehren:F({name:'Wasser rühren',tun:'Führe den Finger im Kreis.'}),
 zeichen:F({name:'Zeichen ziehen',tun:'Fahre die Punkte der Reihe nach ab.'}),stille:F({name:'Stille halten',tun:'Nimm die Hand vom Wasser.'}),glocke:F({name:'Glocke läuten',tun:'Tippe, wenn sie in der Mitte hängt. Dreimal.'})});
const NAME=k=>'„'+SCHRITTE[k].name+'“';
export const REGELN=F({vor:F({sagt:(a,b)=>NAME(a)+' kommt vor '+NAME(b)+'.',ok:(p,a,b)=>p.indexOf(a)<p.indexOf(b)}),direkt:F({sagt:(a,b)=>NAME(b)+' folgt unmittelbar auf '+NAME(a)+'.',ok:(p,a,b)=>p.indexOf(b)===p.indexOf(a)+1}),getrennt:F({sagt:(a,b)=>NAME(a)+' und '+NAME(b)+' stehen nicht nebeneinander.',ok:(p,a,b)=>Math.abs(p.indexOf(a)-p.indexOf(b))>1}),erst:F({sagt:a=>NAME(a)+' eröffnet das Ritual.',ok:(p,a)=>p[0]===a}),zuletzt:F({sagt:a=>NAME(a)+' beschließt es.',ok:(p,a)=>p.at(-1)===a}),
 zwischen:F({sagt:(a,b,c)=>NAME(b)+' liegt irgendwo zwischen '+NAME(a)+' und '+NAME(c)+'.',ok:(p,a,b,c)=>{const [x,y,z]=[a,b,c].map(k=>p.indexOf(k));return x<y&&y<z||z<y&&y<x}})});
export function folgen(list){if(list.length<2)return [list];return list.flatMap((k,i)=>folgen([...list.slice(0,i),...list.slice(i+1)]).map(p=>[k,...p]))}
export const passt=(p,h)=>REGELN[h.r].ok(p,...h.a);
function hinweise(r,p){const alle=folgen([...p].sort()),o=[],n=p.length;for(const a of p)for(const b of p)if(a!==b){for(const k of ['vor','direkt','getrennt'])if(REGELN[k].ok(p,a,b)&&!(k==='getrennt'&&a>b))o.push({r:k,a:[a,b],w:k==='direkt'?2.4:k==='vor'?1:1.2});for(const c of p)if(c>a&&c!==b&&REGELN.zwischen.ok(p,a,b,c))o.push({r:'zwischen',a:[a,b,c],w:1.1})}o.push({r:r()<.5?'erst':'zuletzt',a:[],w:1.6});for(const h of o)if(!h.a.length)h.a=[h.r==='erst'?p[0]:p[n-1]];
 for(;;){let rest=alle,l=[];for(const h of mix(r,o)){if(l.length>=n+1)break;if(l.filter(q=>q.r===h.r).length>=(h.r==='direkt'?1:2))continue;const q=rest.filter(p=>passt(p,h));if(q.length<rest.length){rest=q;l.push(h)}if(rest.length===1)break}if(rest.length!==1)continue;l=l.filter((h,i)=>{const ohne=l.filter((q,j)=>j!==i&&!q.weg),e=alle.filter(p=>ohne.every(q=>passt(p,q))).length===1;if(e)h.weg=true;return !e});for(const h of o)delete h.weg;return l.map(h=>({r:h.r,a:h.a}))}}
export const satz=h=>REGELN[h.r].sagt(...h.a);
export const STERN=F([0,2,4,1,3].map(i=>F([Math.cos(-Math.PI/2+i*TAU/5),Math.sin(-Math.PI/2+i*TAU/5)])));
export function weihe(stage,seed){const s=GAMES.weihe.stages[stage-1],r=rng(seed),p=mix(r,s.schritte===4?['reinigen','salz','ruehren','stille']:s.schritte===5?['reinigen','salz','ruehren','stille','glocke']:Object.keys(SCHRITTE));return {game:'weihe',stage,s,r,folge:p,hinweise:hinweise(r,p),karten:mix(r,p),wahl:[],phase:'ordnen',i:0,akt:null,leben:s.leben,neu:[],status:'active',message:'Lies die Hinweise und tippe die Schritte in der rechten Folge an.'}}
export function lege(g,k){if(g.status!=='active'||g.phase!=='ordnen')return false;const i=g.wahl.indexOf(k);if(i>=0)g.wahl.splice(i);else g.wahl.push(k);return true}
export function pruefe(g){if(g.status!=='active'||g.phase!=='ordnen'||g.wahl.length!==g.folge.length)return null;const f=g.hinweise.find(h=>!passt(g.wahl,h));if(f){g.leben--;g.message='So nicht: '+satz(f);g.verletzt=f;if(g.leben<=0){g.status='failed';g.message='Das Ritual ist abgebrochen. '+satz(f)}return false}g.phase='tun';beginne(g);return true}
function beginne(g){const k=g.folge[g.i];g.akt={k,t:g.s.zeit,wert:0,ziel:k==='salz'?.45+g.r()*.35:0,letzte:null,punkt:0,sinn:0,pause:.7,ruhe:0};g.message=SCHRITTE[k].tun}
const TOL=.085;
export const pendel=a=>Math.sin((a.uhr??0)*3.1);
/** touch: null or [x,y] with the bowl as unit circle around 0,0. */
export function weiheStep(g,touch){
 if(g.status!=='active'||g.phase!=='tun')return g.status;const h=STEP,a=g.akt,war=a.war;a.uhr=(a.uhr??0)+h;if(a.pause>0){a.pause-=h;a.war=touch;return g.status}a.t-=h;const tipp=touch&&!war;let fertig=false,fehl=null;
 if(a.k==='reinigen'){if(touch&&war&&Math.hypot(...touch)<1.15)a.wert+=Math.min(.2,Math.hypot(touch[0]-war[0],touch[1]-war[1]))/9;fertig=a.wert>=1}
 else if(a.k==='salz'){if(touch){a.wert+=h/2.4;a.haelt=true;if(a.wert>1.02)fehl='Zu viel Salz.'}else if(a.haelt){if(Math.abs(a.wert-a.ziel)<=TOL)fertig=true;else fehl=a.wert<a.ziel?'Zu wenig Salz.':'Zu viel Salz.'}}
 else if(a.k==='ruehren'){if(touch&&war){const l=Math.hypot(...touch);if(l>.18&&l<1.35){let d=Math.atan2(touch[1],touch[0])-Math.atan2(war[1],war[0]);if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;if(Math.abs(d)<1){if(!a.sinn&&Math.abs(d)>.01)a.sinn=Math.sign(d);a.wert=Math.max(0,a.wert+d*a.sinn/(TAU*3))}}}fertig=a.wert>=1}
 else if(a.k==='zeichen'){if(touch){const q=STERN[a.punkt%5],l=Math.hypot(touch[0]-q[0]*.78,touch[1]-q[1]*.78);if(l<.24){a.punkt++;g.neu.push({art:'punkt',i:a.punkt-1})}}a.wert=a.punkt/6;fertig=a.punkt>=6}
 else if(a.k==='stille'){if(touch){a.ruhe=0}else a.ruhe+=h;a.wert=a.ruhe/3.2;fertig=a.ruhe>=3.2}
 else if(a.k==='glocke'){if(tipp){if(Math.abs(pendel(a))<.38){a.punkt++;g.neu.push({art:'klang'})}else fehl='Aus dem Takt.'}a.wert=a.punkt/3;fertig=a.punkt>=3}
 a.war=touch?[...touch]:null;if(!fertig&&!fehl&&a.t<=0)fehl='Die Zeit ist verstrichen.';
 if(fehl){g.leben--;g.neu.push({art:'fehl'});if(g.leben<=0){g.status='failed';g.message=fehl+' Das Wasser bleibt gewöhnliches Wasser.'}else{beginne(g);g.message=fehl+' Noch einmal: '+SCHRITTE[a.k].tun}}
 else if(fertig){g.neu.push({art:'schritt',k:a.k});g.i++;if(g.i>=g.folge.length){g.status='passed';g.message='Das Ritual ist vollendet. Das Wasser leuchtet von selbst.'}else beginne(g)}
 return g.status}

/* ---------- 4: the hidden script ---------- */
export const LICHTER=F({kerze:F({name:'Kerze',sagt:'Wärme bräunt unsichtbare Tinte. Nicht zu lange an einer Stelle!'}),schraeg:F({name:'Streiflicht',sagt:'Schräges Licht zeigt eingedrückte Linien.'}),mond:F({name:'Mondglas',sagt:'Mondlicht lässt verblasste Tinte leuchten.'})});
export const SPRUECHE=F(['Wer das Licht sucht, trage zuerst selbst eine Lampe.','Nicht das Gold macht den Kelch, sondern die Hand.','Was du verschweigst, hört der Stein dennoch mit.','Die Tür steht offen, doch keiner fragt danach.','Zähle nicht die Kerzen, zähle die Nächte dazwischen.','Ein Name genügt, wenn ihn jemand noch kennt.','Schreib es klein, damit nur Geduldige es finden.','Der Schlüssel liegt dort, wo niemand mehr betet.'].map(t=>F(t.split(' '))));
export const NOTIZEN=F(['Siehe auch das dritte Blatt.','Hier irrt der Schreiber.','Noch einmal prüfen.','Gekauft auf dem Markt.','Vom Großvater geerbt.','So hat er es mir gesagt.']);
const hand=(r)=>({neigung:pick(r,[-.28,0,.28]),farbe:pick(r,['braun','schwarz','blau']),bogen:pick(r,['rund','spitz']),druck:pick(r,['fein','kraeftig'])});
function seite(r,s){const w=pick(r,SPRUECHE),n=Math.min(s.worte,w.length),teile=[];for(let i=0;i<n;i++)teile.push(w.slice(Math.round(i*w.length/n),Math.round((i+1)*w.length/n)).join(' '));const platz=mix(r,Array.from({length:12},(_,i)=>i)).slice(0,n),hd=hand(r),noten=mix(r,NOTIZEN).slice(0,s.notizen),echt=Math.floor(r()*s.notizen),haende=[];
 for(let i=0;i<s.notizen;i++){if(i===echt){haende.push({...hd});continue}let h;do{h={...hd};for(const k of mix(r,Object.keys(hd)).slice(0,1+Math.floor(r()*2)))while(h[k]===hd[k])h[k]=hand(r)[k]}while(haende.some(q=>JSON.stringify(q)===JSON.stringify(h))||JSON.stringify(h)===JSON.stringify(hd));haende.push(h)}
 return {hand:hd,worte:teile.map((text,i)=>({i,text,licht:s.lichter[i%s.lichter.length],x:.2+.3*(platz[i]%3)+(r()-.5)*.08,y:.13+.215*Math.floor(platz[i]/3)+(r()-.5)*.05,sicht:0,da:false})),noten:noten.map((text,i)=>({text,hand:haende[i]})),echt}}
export const LINSE=.17;
export function schrift(stage,seed){const s=GAMES.schrift.stages[stage-1],r=rng(seed);return {game:'schrift',stage,s,r,seiten:Array.from({length:s.seiten},()=>seite(r,s)),i:0,licht:s.lichter[0],rest:s.zeit,phase:'suchen',fehler:0,hitze:0,brand:null,neu:[],richtig:null,status:'active',message:'Führe das Licht langsam über die Seite.'}}
export const blatt=g=>g.seiten[g.i];
export function nimm(g,k){if(g.status!=='active'||g.phase!=='suchen'||!g.s.lichter.includes(k))return false;g.licht=k;g.hitze=0;g.message=LICHTER[k].sagt;return true}
export function schriftStep(g,p){
 if(g.status!=='active')return g.status;const h=STEP;if(g.richtig===null)g.rest-=h;if(g.phase==='suchen'){const b=blatt(g);if(g.brand)g.brand=null;
  if(p&&g.licht==='kerze'){const l=g.wo?Math.hypot(p[0]-g.wo[0],p[1]-g.wo[1]):1;if(l<.07)g.hitze+=h;else{g.hitze=Math.max(0,g.hitze-.5);g.wo=[...p]}if(g.hitze>=2){g.hitze=0;g.rest-=6;g.brand=[...p];g.neu.push({art:'brand',x:p[0],y:p[1]});g.message='Das Blatt versengt! Halte die Kerze in Bewegung.'}}else g.hitze=Math.max(0,g.hitze-h*2);
  for(const w of b.worte){if(w.da)continue;const nah=p&&w.licht===g.licht&&Math.hypot(p[0]-w.x,p[1]-w.y)<LINSE;w.sicht=Math.max(0,Math.min(1,w.sicht+(nah?h/.55:-h*.35)));if(w.sicht>=1){w.da=true;g.neu.push({art:'wort',x:w.x,y:w.y})}}
  if(b.worte.every(w=>w.da)){g.phase='hand';g.message='Wer schrieb die Randnotiz? Nur eine stammt vom Verfasser der Seite.'}}
 if(g.rest<=0){g.rest=0;g.status='failed';g.message='Die Glocke ruft. Das Buch muss zurück ins Archiv.'}return g.status}
export function zuordnen(g,i){if(g.status!=='active'||g.phase!=='hand'||g.richtig!==null)return null;const b=blatt(g),ok=i===b.echt;g.wahl=i;g.richtig=ok;if(!ok){g.fehler++;const a=b.noten[i].hand,u=[['neigung','Neigung'],['farbe','Tinte'],['bogen','Bogen'],['druck','Druck']].filter(([k])=>a[k]!==b.hand[k]).map(q=>q[1]);g.message='Eine fremde Hand: '+u.join(' und ')+(u.length>1?' passen':' passt')+' nicht.'}else g.message='Dieselbe Hand: Neigung, Tinte, Bogen und Druck stimmen überein.';return ok}
export function blaettern(g){if(g.status!=='active'||g.richtig===null)return false;if(g.fehler>1||g.fehler>0&&g.seiten.length===1){g.status='failed';g.message='Du hast eine fremde Notiz für das Wort des Verfassers gehalten.'}else if(g.i===g.seiten.length-1){g.status='passed';g.message='Gelesen und geprüft.'}else{g.i++;g.phase='suchen';g.richtig=null;g.hitze=0;g.message='Die nächste Seite.'}return true}
