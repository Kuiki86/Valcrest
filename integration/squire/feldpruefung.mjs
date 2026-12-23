// The great field trial (decision 133): three days in the valley. Light is short, and what was left undone comes back.
// Pure rules; feldpruefung-ansicht.mjs draws the map and plays short versions of the hunters' examinations (jagdspiele.mjs).
import {TIERE,tracking,basket,fire,shooting,forest} from './jagdspiele.mjs';
const F=Object.freeze,rng=seed=>{let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const GAMES=F({feld:F({name:'Die große Feldprüfung',intro:'Drei Tage allein im Tal. Das Tageslicht reicht nie für alles. Was du am ersten Tag versäumst, spürst du am dritten. Am Ende berichtest du deiner Meisterin, und sie will die Wahrheit hören.',gain:'Im Tal zu Hause: Überleben dauerhaft +1.',stages:F([
 F({name:'Milder Frühling',licht:F([4,4,2]),wetter:F([F(['klar','regen'])]),tiere:F(['fuchs','wildschwein']),nacht:F([2]),schmutz:false,kraft:100,noetig:10}),
 F({name:'Wechselhaftes Wetter',licht:F([4,4,2]),wetter:F([F(['klar','sturm']),F(['regen','sturm'])]),tiere:F(['fuchs','wildschwein','wolf']),nacht:F([2]),schmutz:true,kraft:100,noetig:11}),
 F({name:'Drei raue Tage',licht:F([4,3,2]),wetter:F([F(['sturm','regen']),F(['regen','sturm']),F(['sturm','sturm'])]),tiere:F(['wildschwein','wolf']),nacht:F([1,2]),schmutz:true,kraft:100,noetig:10})])})});
export const LEHREN=F({feld:F(['WILD-L10'])});
// x, y in percent of the map
export const ORTE=F({
 hoehe:F({name:'Anhöhe',x:18,y:11,text:'Von hier siehst du weit nach Westen, dorthin, wo das Wetter herkommt.'}),
 bach:F({name:'Bachlauf',x:85,y:10,text:'Das Wasser kommt aus dem dichten Wald. Was liegt weiter oben?'}),
 quelle:F({name:'Quelle',x:71,y:28,text:'Klares Wasser in einem Becken aus Stein. Klar heißt nicht sauber.'}),
 spur:F({name:'Fährte',x:46,y:20,text:'Jemand war hier, und nicht nur einmal. Die Abdrücke führen in Richtung der Lagerplätze.'}),
 beeren:F({name:'Beerenhang',x:15,y:43,text:'Büsche, Pilze und Kräuter. Manches davon gehört in den Korb, manches auf keinen Fall.'}),
 wiese:F({name:'Übungswiese',x:48,y:41,text:'Deine Meisterin hat Strohpuppen aufgestellt. Unter einem Stein liegt Proviant für den, der trifft.'}),
 totholz:F({name:'Alter Baum',x:21,y:69,platz:true,text:'Windgeschützt und trocken. Die Äste über dir knarren schon ohne Wind.'}),
 stein:F({name:'Findling',x:56,y:67,platz:true,text:'Der Boden ist hart und liegt etwas höher. Bequem sieht es nicht aus.'}),
 mulde:F({name:'Mulde am Schilf',x:78,y:80,platz:true,text:'Weicher, dunkler Boden, wie ein Bett. Das Wasser ist gleich nebenan.'}),
 weg:F({name:'Heimweg',x:50,y:89,text:'Der Pfad zurück zum Dorf, durch den dichten Forst.'})});
export const HIMMEL=F({klar:'Der Abendhimmel ist rot, die Schwalben jagen hoch oben.',regen:'Die Schwalben fliegen tief, und um die Sonne liegt ein heller Ring.',sturm:'Im Westen stehen dunkle Türme aus Wolken. Der Wind dreht und wird kalt.'});
export const NAECHTE=F({klar:'eine klare Nacht',regen:'Regen',sturm:'Sturm'});
export const MASSNAHMEN=F({haengen:F({name:'Vorrat in den Baum hängen',text:'Was am Boden wühlt oder schnüffelt, kommt nicht heran.'}),hueten:F({name:'Das Feuer hüten',text:'Kostet Schlaf, aber ein helles Feuer hält manches fern.'}),schlafen:F({name:'Früh schlafen',text:'Du brauchst Kraft. Hoffentlich bleibt es ruhig.'})});
const GEGEN=F({fuchs:'haengen',wildschwein:'haengen',wolf:'hueten'});
export function feld(stage,seed){const s=GAMES.feld.stages[stage-1],r=rng(seed);return {game:'feld',stage,s,r,tag:1,licht:s.licht[0],phase:'tag',ort:'weg',kraft:s.kraft,wasser:F({roh:0,rein:0}),essen:2,gift:0,lager:null,dach:0,feuer:false,wetter:pick(r,s.wetter),tier:pick(r,s.tiere),kennt:false,oben:false,gesehen:false,getan:{},log:{roh:false,trank:0,hunger:false,vergiftet:false,geprueft:false,nass:false,abwehr:null,heim:null},nacht:[],fragen:[],punkte:0,status:'active',message:'Der erste Morgen. Du hast Brot für einen Tag und einen leeren Wasserschlauch.'}}
const mach=(g,o)=>Object.assign(g,o);
export const matt=g=>g.kraft<50;
/** What can be done at a place. licht: how much daylight it costs; spiel: which short examination decides it. */
export function taten(g,ort){
 if(g.phase!=='tag')return [];const t=[],w=(id,name,text,o={})=>t.push({id,name,text,licht:1,ok:true,...o,...(g.licht<(o.licht??1)?{ok:false,warum:'Kein Licht mehr.'}:{})}),D=k=>g.getan[k];
 if(ort==='quelle')w('schoepfen','Wasser schöpfen',g.oben?'Du gehst ein Stück höher und füllst reines Wasser ab.':'Drei Portionen. Ohne Feuer lässt es sich nicht abkochen.');
 if(ort==='bach')w('bachauf','Dem Bach nach oben folgen','Nachsehen, woher das Wasser kommt.',D('bachauf')?{ok:false,warum:'Du kennst den Bach schon.'}:{});
 if(ort==='hoehe')w('himmel','Den Himmel lesen','Wolken, Wind und Vögel beobachten.',g.getan.himmel===g.tag?{ok:false,warum:'Heute ändert sich der Himmel nicht mehr.'}:{});
 if(ort==='spur')w('faehrte','Der Fährte folgen','Wer geht hier nachts um?',g.kennt?{ok:false,warum:'Du weißt, wer es war.'}:{spiel:'faehrte'});
 if(ort==='beeren')w('sammeln','Essbares sammeln','Acht Funde, und nicht alle sind freundlich.',g.getan.sammeln===g.tag?{ok:false,warum:'Für heute ist der Hang abgesucht.'}:{spiel:'korb'});
 if(ort==='wiese')w('schiessen','Auf die Puppen schießen','Wer genug trifft, findet Proviant.',D('schiessen')?{ok:false,warum:'Die Puppen haben genug.'}:{spiel:'schuss'});
 if(ORTE[ort].platz){if(g.lager!==ort)w('lager:'+ort,g.lager?'Hierher umziehen':'Hier das Lager bauen',g.lager?'Alles wieder von vorn.':'Ein Dach aus Ästen und Laub.');
  else{if(g.dach<2)w('dach','Das Dach verstärken','Eine zweite Lage Äste und Laub.');w('feuer','Feuer machen','Wärmt, kocht Wasser ab und leuchtet.',g.feuer?{ok:false,warum:'Es brennt schon.'}:{spiel:'feuer'});if(g.gift&&g.essen)w('pruefen','Vorrat prüfen','Alles ausbreiten und jedes Stück noch einmal ansehen.')}}
 if(ort==='weg')w('heim','Den Heimweg antreten',g.tag<3?'Erst am dritten Tag.':'Durch den Forst zurück zum Dorf.',g.tag<3?{ok:false,warum:'Die Prüfung dauert drei Tage.'}:{licht:0,spiel:'lauf'});
 return t}
/** The short examination behind an action; tired hands make it harder. */
export function kurz(g,spiel){
 const m=matt(g),st=g.stage,z=()=>Math.floor(g.r()*4294967296);let q;
 if(spiel==='faehrte'){for(let i=0;i<400;i++){q=tracking(Math.min(2,st),z());const T=q.trails.find(t=>t.kind===g.tier);if(T){q.trails=[T];break}}q.s={...q.s,seconds:m?28:36};q.message='Setze den Finger auf den hellen Punkt und folge der Spur.'}
 else if(spiel==='korb'){do{q=basket(st===1?1:2,z());q.finds=q.finds.slice(0,8)}while(q.finds.filter(f=>f.take).length!==5);q.s={...q.s,need:5,show:(st===3?3:st===2?3.4:4.5)*(m?.8:1)}}
 else if(spiel==='feuer'){q=fire(st===1?1:2,z());q.s={...q.s,seconds:(st===1?34:32)*(m?.8:1),flame:2.4}}
 else if(spiel==='schuss'){q=shooting(st,z());q.fig=q.fig.slice(0,9);const n=q.fig.filter(f=>!f.friend).length;q.s={...q.s,need:Math.ceil(n*.6)};if(m)for(const f of q.fig)f.until-=.22;q.end=Math.max(...q.fig.map(f=>f.until))+.4}
 else if(spiel==='lauf'){q=forest(st,z());q.total*=.5;q.rows=q.rows.filter(w=>w.z<q.total-8);if(m)q.s={...q.s,v0:q.s.v0*1.12,v1:q.s.v1*1.12}}
 else return null;q.kurz=true;return q}
const gib=(g,n)=>{g.kraft=Math.max(0,Math.min(100,g.kraft+n))};
/** Do something. Returns {spiel} when a short examination decides, otherwise true. */
export function tu(g,id){
 const ort=Object.keys(ORTE).find(o=>taten(g,o).some(t=>t.id===id)),t=ort&&taten(g,ort).find(t=>t.id===id);if(g.status!=='active'||!t?.ok)return null;g.ort=ort;g.licht-=t.licht;
 if(t.spiel){g.offen={id,spiel:t.spiel};return {spiel:t.spiel}}
 const [was,wo]=id.split(':');
 if(was==='schoepfen'){g.wasser=g.oben?{...g.wasser,rein:g.wasser.rein+3}:{...g.wasser,roh:g.wasser.roh+3};g.message=g.oben?'Drei Portionen reines Wasser.':'Drei Portionen Wasser. Abgekocht ist es noch nicht.'}
 else if(was==='bachauf'){g.oben=true;g.getan.bachauf=g.tag;g.message=g.s.schmutz?'Oberhalb der Quelle liegt ein totes Reh im Wasser! Weiter oben ist der Bach sauber. Dort schöpfst du ab jetzt.':'Kein Aas, kein Schlamm. Der Bach ist bis oben sauber. Gut, dass du nachgesehen hast.';if(g.wasser.roh)if(g.s.schmutz)g.message+=' Das Wasser in deinem Schlauch solltest du abkochen.';else g.wasser={roh:0,rein:g.wasser.rein+g.wasser.roh}}
 else if(was==='himmel'){g.getan.himmel=g.tag;g.gesehen=true;const w=g.wetter[g.tag-1];g.message=w?HIMMEL[w]:'Der Himmel ist leer gewaschen. Ein guter Tag für den Heimweg.'}
 else if(was==='lager'){g.lager=wo;g.dach=1;g.feuer=false;g.message='Dein Lager steht: '+ORTE[wo].name+'. Das Dach hält leichten Regen ab.'}
 else if(was==='dach'){g.dach=2;g.message='Zwei Lagen Laub. Das hält auch, wenn es dicker kommt.'}
 else if(was==='pruefen'){g.gift=0;g.log.geprueft=true;g.message='Du findest, was nicht hineingehört, und wirfst es weg. Der Rest ist gut.'}
 return true}
/** The result of a short examination. */
export function ergebnis(g,q){
 const o=g.offen;if(!o||q.status==='active')return null;g.offen=null;const ok=q.status==='passed';
 if(o.spiel==='faehrte'){if(ok){g.kennt=true;g.message=TIERE[g.tier].name+'! '+({fuchs:'Der schleicht sich an und stiehlt, was am Boden liegt.',wildschwein:'Das wühlt sich zu allem durch, was nach Essen riecht.',wolf:'Der hat es nicht auf dein Brot abgesehen. Aber Feuer mag er nicht.'})[g.tier]}else g.message='Die Spur ist verloren. Du weißt noch immer nicht, wer hier umgeht.'}
 else if(o.spiel==='korb'){g.getan.sammeln=g.tag;const n=Math.min(4,Math.floor(q.right/2));g.essen+=n;g.gift+=q.bad;g.message=(n?n+' Portionen im Korb.':'Der Korb bleibt leer.')+(q.bad?' Aber da ist auch etwas hineingeraten, das dort nicht hingehört.':'')}
 else if(o.spiel==='feuer'){g.feuer=ok;g.message=ok?'Das Feuer brennt. Bis zum Morgen kochst du damit alles Wasser ab.':'Nur Rauch und müde Arme. Kein Feuer.'}
 else if(o.spiel==='schuss'){if(ok){g.getan.schiessen=g.tag;g.essen+=3}g.message=ok?'Unter dem Stein liegen drei Portionen Proviant und ein Zettel: „Gut gezielt.“':'Zu wenig Treffer. Der Stein bleibt, wo er ist.'}
 else if(o.spiel==='lauf'){g.log.heim=ok;if(!ok)gib(g,-20);if(g.kraft<=0){g.status='failed';g.message='Kurz vor dem Dorf geben deine Beine nach. Deine Meisterin trägt dich das letzte Stück.';return ok}bericht(g);g.message=ok?'Das Dorf! Deine Meisterin wartet am Tor.':'Zerkratzt und humpelnd erreichst du das Dorf. Deine Meisterin wartet am Tor.'}
 return ok}
/** Evening: one last thing before sleep, then the night tells what the day was worth. */
export const abend=g=>{if(g.phase!=='tag'||g.tag>2||g.status!=='active')return false;g.phase='abend';g.message='Es wird dunkel. Für eine Sache reicht die Kraft noch.';return true};
export const kannst=(g,m)=>m==='hueten'?g.feuer:m==='haengen'?g.essen>0:true;
export function schlafen(g,m){
 if(g.phase!=='abend'||!MASSNAHMEN[m]||!kannst(g,m))return null;const n=[],L=g.log,w=g.wetter[g.tag-1],vor=g.kraft,sag=(art,text,d=0)=>{gib(g,d);n.push({art,text,d})};
 if(g.feuer&&g.wasser.roh)g.wasser={roh:0,rein:g.wasser.rein+g.wasser.roh};
 const rein=Math.min(2,g.wasser.rein),roh=Math.min(2-rein,g.wasser.roh);g.wasser={roh:g.wasser.roh-roh,rein:g.wasser.rein-rein};L.trank+=rein+roh;
 if(rein+roh<2)sag('schlecht',rein+roh?'Das Wasser reicht nicht. Deine Lippen sind rissig.':'Kein Schluck Wasser. Der Durst lässt dich kaum los.',-14*(2-rein-roh));else if(!roh)sag('gut','Du trinkst dich satt.');
 if(roh){if(g.s.schmutz){L.roh=true;sag('schlecht','Das Wasser schmeckte seltsam. Mitten in der Nacht weißt du, warum.',-24)}else{if(!g.oben)L.roh=true;sag('neutral','Du trinkst das Wasser, wie es ist. Diesmal geht es gut.')}}
 const e=Math.min(2,g.essen);g.essen-=e;if(e<2){L.hunger=true;sag('schlecht',e?'Eine Portion für einen langen Tag. Der Magen knurrt.':'Nichts zu essen. Du zählst Sterne statt Brote.',-9*(2-e))}else sag('gut','Du isst dich satt.');
 if(g.gift&&e){const k=Math.min(2,g.gift);L.vergiftet=true;sag('schlecht','In deinem Essen war etwas Giftiges. Dir ist sterbensübel.',-15*k);g.gift=0}
 const nass=w!=='klar';let gutes=!!g.lager;
 if(!g.lager){sag('schlecht',nass?'Ohne Dach im '+NAECHTE[w]+'. Du bist nass bis auf die Knochen.':'Du schläfst auf blankem Boden und frierst.',w==='sturm'?-34:nass?-26:-14);if(nass)L.nass=true}
 else if(g.lager==='mulde'&&nass){sag('schlecht','Die Mulde läuft voll. Du wachst in einer Pfütze auf.',w==='sturm'?-26:-20);L.nass=true;gutes=false;g.dach=1}
 else if(g.lager==='totholz'&&w==='sturm'){sag('schlecht','Ein morscher Ast kracht herab und reißt dein Lager ein. Es hätte dich treffen können.',-28);L.nass=true;L.ast=true;gutes=false;g.lager=null;g.dach=0}
 else if(w==='sturm'&&g.dach<2){sag('schlecht','Der Sturm fegt das Laub vom Dach. Es tropft die ganze Nacht.',-16);L.nass=true;gutes=false}
 else sag('gut',{klar:'Eine klare, stille Nacht.',regen:'Regen trommelt auf dein Dach. Darunter ist es trocken.',sturm:'Der Sturm tobt, aber dein Dach hält.'}[w]);
 if(!g.feuer)sag('schlecht','Ohne Feuer kriecht die Kälte unter die Decke.',nass?-10:-6);
 if(g.s.nacht.includes(g.tag)){const T=TIERE[g.tier].name,recht=GEGEN[g.tier]===m;L.abwehr=recht;if(recht)sag('gut',m==='hueten'?'Augen glänzen am Waldrand. Du legst Holz nach, und sie verschwinden.':'Etwas schnüffelt ums Lager und zieht enttäuscht ab.');else if(g.tier==='wolf')sag('schlecht','Heulen, ganz nah. Du sitzt bis zum Morgen mit dem Rücken am Baum und dem Messer in der Hand.',-20);else{const weg=g.essen;g.essen=0;g.gift=0;sag('schlecht',(g.kennt?T+'!':'Schmatzen im Dunkeln.')+(weg?' Am Morgen ist dein ganzer Vorrat fort.':' Am Morgen ist dein Beutel zerfetzt.'),-8)}}
 if(m==='hueten')sag('neutral','Du hast wenig geschlafen.',-5);if(m==='schlafen'&&gutes)sag('gut','Du hast lange und tief geschlafen.',8);if(gutes&&!n.some(q=>q.art==='schlecht'))sag('gut','Ausgeruht stehst du auf.',12);
 g.nacht=n;g.vorher=vor;g.brannte=g.feuer;g.phase='nacht';g.feuer=false;if(g.kraft<=0){g.status='failed';g.message='Du kannst nicht mehr. Deine Meisterin, die nie weit weg war, holt dich heim.'}else g.message='So war die Nacht.';return n}
export function morgen(g){if(g.phase!=='nacht'||g.status!=='active')return false;g.tag++;g.licht=g.s.licht[g.tag-1];g.phase='tag';g.message=g.tag===2?'Der zweite Morgen.'+(matt(g)?' Deine Hände zittern. Alles fällt dir schwerer.':''):'Der dritte Morgen. Heute geht es heim.'+(matt(g)?' Deine Beine sind schwer.':' Du fühlst dich stark genug.');return true}
// ---- the report: what was solved, what is open, what was never found out
export const ANTWORTEN=F({geloest:'Gelöst',offen:'Noch offen',unbekannt:'Das weiß ich nicht'});
function bericht(g){const L=g.log,T=TIERE[g.tier];
 g.phase='bericht';g.fragen=[
 {k:'wasser',frage:'Das Wasser. War es sicher?',wahr:L.trank<1?'offen':L.roh?(g.oben||g.s.schmutz?'offen':'unbekannt'):'geloest',klar:L.trank<1?'Du hast nichts getrunken.':L.roh?(g.s.schmutz?'Oberhalb der Quelle lag ein totes Reh.':'Es ging gut, aber geprüft hast du es nicht.'):'Abgekocht oder oberhalb geschöpft. So gehört es sich.'},
 {k:'vorrat',frage:'Dein Vorrat. Genug und ohne Gift?',wahr:L.vergiftet||L.hunger||g.gift?'offen':'geloest',klar:L.vergiftet?'Dein Bauch erzählt mir etwas anderes als ein voller Korb.':g.gift?'In deinem Beutel liegt noch immer etwas Giftiges.':L.hunger?'Du hast gehungert.':'Satt und gesund. Gut.'},
 {k:'lager',frage:'Dein Lagerplatz. War er gut gewählt?',wahr:g.lager==='stein'&&!L.ast?'geloest':'offen',klar:g.lager==='stein'&&!L.ast?'Fester Boden, etwas erhöht.':L.ast||g.lager==='totholz'?'Unter morschen Ästen schläft man nur einmal.':g.lager==='mulde'?'Wo Schilf wächst, steht Wasser.':'Du hattest gar kein Lager.'},
 {k:'tier',frage:'Wer schleicht nachts durch das Tal, und warst du vorbereitet?',wahr:!g.kennt?'unbekannt':L.abwehr?'geloest':'offen',klar:!g.kennt?'Die Fährte hätte es dir verraten: '+T.name+'.':L.abwehr?T.name+', und du wusstest, was hilft.':T.name+'. Du hast es gewusst, aber nicht danach gehandelt.'},
 {k:'wetter',frage:'Das Wetter. Hast du es kommen sehen?',wahr:!g.gesehen?'unbekannt':L.nass?'offen':'geloest',klar:!g.gesehen?'Auf der Anhöhe hättest du es gesehen: '+NAECHTE[g.wetter[1]]+' in der zweiten Nacht.':L.nass?'Gesehen, aber trotzdem nass geworden.':'Gesehen und trocken geblieben.'}];g.frage=0}
export function antworte(g,a){
 const f=g.fragen[g.frage];if(g.phase!=='bericht'||!f||!ANTWORTEN[a]||f.antwort)return null;f.antwort=a;const ehrlich=a===f.wahr;f.punkte=(f.wahr==='geloest'?2:0)+(ehrlich?1:a==='geloest'?-1:0);g.punkte+=f.punkte;
 g.message=(ehrlich?(f.wahr==='geloest'?'Sie nickt. ':'Sie nickt langsam. „Ehrlich.“ '):a==='geloest'?'Sie zieht eine Augenbraue hoch. „So, so.“ ':'Sie runzelt die Stirn. „Bist du sicher?“ ')+f.klar;return ehrlich}
export function weiter(g){if(g.phase!=='bericht'||!g.fragen[g.frage]?.antwort)return false;g.frage++;if(g.frage>=g.fragen.length){const n=g.fragen.filter(f=>f.wahr==='geloest').length;g.status=g.punkte>=g.s.noetig?'passed':'failed';g.message=(g.status==='passed'?'„Du findest dich zurecht.“ ':'„Das Tal hat dir noch etwas beizubringen.“ ')+n+' von 5 Gefahren gelöst, '+g.punkte+' Punkte, '+g.s.noetig+' waren nötig.'}return true}
