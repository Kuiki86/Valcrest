// The spoils of the forest, and the courage to disagree (decision 131). Pure rules; beutewort-ansicht.mjs draws them.
export const STEP=1/60;
const F=Object.freeze,rng=seed=>{let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const pick=(r,a)=>a[Math.floor(r()*a.length)],mix=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const GAMES=F({
 beute:F({name:'Die Beute des Waldes',intro:'Bring jeden Fund an seinen Platz, bevor er verdirbt. Und sieh genau hin: Nicht alles, was rot leuchtet, gehört in den Vorrat.',gain:'Nichts verschwendet: Überleben dauerhaft +1.',stages:F([
  F({name:'Nach der ersten Jagd',zahl:14,noetig:11,takt:3.1,platz:4,leben:3,gut:F(['fleisch','fisch','fell','geweih','federn','honig','haselnuss','heidelbeere','hagebutte']),gift:F([]),anteil:0}),
  F({name:'Der volle Korb',zahl:18,noetig:13,takt:2.7,platz:5,leben:3,gut:F(['fleisch','fisch','fell','geweih','federn','honig','heidelbeere','hagebutte','steinpilz','baerlauch']),gift:F(['eibe','tollkirsche','fliegenpilz','maigloeckchen']),anteil:.32}),
  F({name:'Herbst im Hochwald',zahl:24,noetig:17,takt:2.3,platz:6,leben:3,gut:F(['fleisch','fisch','fell','geweih','federn','honig','heidelbeere','hagebutte','walderdbeere','steinpilz','champignon','baerlauch','brennnessel']),gift:F(['eibe','tollkirsche','fliegenpilz','maigloeckchen','knollenblaetterpilz','fingerhut']),anteil:.36})])}),
 widerspruch:F({name:'Mut zum Widerspruch',intro:'Der Waffenmeister irrt sich. Verbinde deine Fähigkeiten zu einer guten Antwort, bis er es einsieht, ohne sein Gesicht zu verlieren.',gain:'Aufrechtes Wort: Überzeugen dauerhaft +1.',stages:F([
  F({name:'Unter vier Augen',zuege:7,rueck:4,druck:1}),F({name:'Vor den Knappen',zuege:7,rueck:6,druck:4}),F({name:'Am Rand des Eises',zuege:7,rueck:8,druck:5})])})});
export const LEHREN=F({beute:F(['WML-02']),widerspruch:F(['PH-courage-3'])});

/* ---------- 1: the spoils ---------- */
export const ORTE=F({rauch:F({name:'Räuchern',plaetze:2,dauer:5.5}),rahmen:F({name:'Spannen',plaetze:1,dauer:6.5}),leine:F({name:'Trocknen',plaetze:2,dauer:4.5}),truhe:F({name:'Truhe',plaetze:99,dauer:0}),grube:F({name:'Grube',plaetze:99,dauer:0})});
const f=(name,ort,frisch,merkmal,gift)=>F({name,ort,frisch,merkmal,gift:gift??null});
export const FUNDE=F({
 fleisch:f('Wildbret','rauch',17,'Rotes Fleisch, das schnell verdirbt.'),fisch:f('Forelle','rauch',14,'Fisch hält am kürzesten.'),fell:f('Fell','rahmen',27,'Muss gespannt werden, sonst wird es hart.'),geweih:f('Geweih','truhe',0,'Horn und Bein halten von selbst.'),federn:f('Federn','truhe',0,'Trocken und sauber, gut für Pfeile.'),honig:f('Honigwabe','truhe',0,'Honig verdirbt nicht.'),haselnuss:f('Haselnüsse','truhe',0,'Nüsse in gezackten Hüllen.'),
 heidelbeere:f('Heidelbeeren','leine',22,'Matt bereifte blaue Beeren, kleine gesägte Blätter.'),hagebutte:f('Hagebutten','leine',24,'Längliche, geschlossene Früchte mit dürrem Krönchen, gezähnte Blätter.'),walderdbeere:f('Walderdbeeren','leine',18,'Rote Früchte mit Nüsschen außen, dreiteilige Blätter.'),
 steinpilz:f('Steinpilz','leine',20,'Brauner Hut, dicker Stiel, unten Röhren statt Lamellen.'),champignon:f('Champignon','leine',20,'Weißer Hut, rosa Lamellen, keine Hülle am Fuß.'),baerlauch:f('Bärlauch','leine',18,'Jedes Blatt am eigenen Stiel, riecht nach Knoblauch.'),brennnessel:f('Brennnessel','leine',22,'Gesägte Blätter mit Brennhaaren.'),
 eibe:f('Eibe','grube',0,'Flache, weiche Nadeln. Rote Becher, vorn offen, mit dunklem Kern.','Eibe! Kern und Nadeln sind stark giftig, nur der rote Mantel nicht.'),tollkirsche:f('Tollkirsche','grube',0,'Glänzend schwarze Beeren, jede einzeln auf einem grünen Stern.','Tollkirsche! Schon wenige Beeren sind lebensgefährlich.'),
 fliegenpilz:f('Fliegenpilz','grube',0,'Roter Hut mit weißen Flocken.','Fliegenpilz! Giftig.'),maigloeckchen:f('Maiglöckchen','grube',0,'Zwei Blätter aus einem Stiel, kein Knoblauchgeruch, weiße Glöckchen.','Maiglöckchen! Alle Teile sind giftig fürs Herz.'),
 knollenblaetterpilz:f('Grüner Knollenblätterpilz','grube',0,'Grünlicher Hut, weiße Lamellen, Ring und eine Hülle am Fuß.','Grüner Knollenblätterpilz! Tödlich, auch getrocknet oder gekocht.'),fingerhut:f('Fingerhut','grube',0,'Rosa Glocken an einer langen Traube.','Fingerhut! Alle Teile sind giftig fürs Herz.')});
export function beute(stage,seed){const s=GAMES.beute.stages[stage-1],r=rng(seed),ng=Math.round(s.zahl*s.anteil),q=[];while(q.length<s.zahl-ng)q.push(...mix(r,s.gut));q.length=s.zahl-ng;const g=[];while(g.length<ng)g.push(...mix(r,s.gift));g.length=ng;
 const list=mix(r,[...q,...g]);if(s.gift.includes('eibe')&&!list.includes('eibe'))list[list.findIndex(k=>s.gift.includes(k))]='eibe';
 return {game:'beute',stage,s,r,t:0,list,i:0,id:0,tisch:Array(s.platz).fill(null),arbeit:{rauch:[],rahmen:[],leine:[]},naechster:.5,rest:Math.round(s.zahl*s.takt+26),gut:0,verloren:0,leben:s.leben,neu:[],status:'active',message:'Ziehe jeden Fund an seinen Platz. Antippen zeigt, woran du ihn erkennst.'}}
export const faul=q=>q.frisch<=0&&FUNDE[q.art].frisch>0;
export function besehen(g,p){const q=g.tisch[p];if(!q||g.status!=='active')return null;g.message=faul(q)?FUNDE[q.art].name+': verdorben. Weg damit!':(FUNDE[q.art].gift?'':FUNDE[q.art].name+': ')+FUNDE[q.art].merkmal;q.besehen=true;return g.message}
export function bringe(g,p,ort){
 const q=g.tisch[p];if(g.status!=='active'||!q||!ORTE[ort])return null;const d=FUNDE[q.art],schlecht=faul(q)||d.gift;
 if(ort==='grube'){g.tisch[p]=null;if(schlecht){g.neu.push({art:'weg',ort});if(d.gift)g.gut++;g.message=d.gift?'Gut erkannt: '+d.name+'. Weg damit.':'Verdorben. Gut, dass es weg ist.';if(!d.gift)g.verloren++;return true}g.verloren++;g.neu.push({art:'schade',ort});g.message=d.name+' in die Grube? Das hätte man noch gebraucht.';return false}
 if(ORTE[ort].plaetze<99&&g.arbeit[ort].length>=ORTE[ort].plaetze){g.message=ORTE[ort].name+': gerade alles belegt.';return null}
 if(d.gift){g.tisch[p]=null;g.leben--;g.neu.push({art:'gift',ort});if(g.arbeit[ort]){g.verloren+=g.arbeit[ort].length;g.arbeit[ort]=[]}g.message=d.gift+' Alles daneben muss mit weg.';ende(g);return false}
 if(faul(q)){g.message='Das ist verdorben und steckt alles andere an.';return null}
 if(d.ort!==ort){q.frisch-=d.frisch*.15;g.neu.push({art:'falsch',ort});g.message=d.name+' gehört nicht dorthin. '+d.merkmal;return false}
 g.tisch[p]=null;if(ORTE[ort].dauer)g.arbeit[ort].push({art:q.art,t:ORTE[ort].dauer});else{g.gut++;g.neu.push({art:'gut',ort})}g.message=d.name+': gut versorgt.';return true}
function ende(g){const s=g.s;if(g.rest<=0){g.status=g.gut>=s.noetig?'passed':'failed';g.message='Es wird dunkel. '+g.gut+' Funde richtig behandelt, '+s.noetig+' waren nötig.'}else if(g.leben<=0){g.status='failed';g.message+=' Der ganze Vorrat ist unsicher geworden.'}else if(g.i>=g.list.length&&g.tisch.every(q=>!q)&&Object.values(g.arbeit).every(a=>!a.length)){g.status=g.gut>=s.noetig?'passed':'failed';g.message=g.gut+' von '+s.zahl+' Funden richtig behandelt, '+s.noetig+' waren nötig.'}}
export function beuteStep(g){
 if(g.status!=='active')return g.status;const h=STEP;g.t+=h;g.rest-=h;g.naechster-=h;const stinkt=g.tisch.filter(q=>q&&faul(q)).length,frei=g.tisch.findIndex(q=>!q);
 if(g.i<g.list.length&&g.naechster<=0&&frei>=0){const art=g.list[g.i++];g.tisch[frei]={id:++g.id,art,frisch:FUNDE[art].frisch,da:0};g.naechster=g.s.takt*(1-.15*g.i/g.list.length)}
 for(const q of g.tisch){if(!q)continue;q.da+=h;if(FUNDE[q.art].frisch&&q.frisch>0){q.frisch-=h*(1+.6*stinkt);if(q.frisch<=0){g.neu.push({art:'faul'});g.message=FUNDE[q.art].name+' ist verdorben und steckt den Rest an!'}}}
 for(const k of Object.keys(g.arbeit)){for(const q of g.arbeit[k])if((q.t-=h)<=0){g.gut++;g.neu.push({art:'gut',ort:k})}g.arbeit[k]=g.arbeit[k].filter(q=>q.t>0)}
 ende(g);return g.status}

/* ---------- 2: the courage to disagree ---------- */
export const LAUNEN=F({ruhig:F({name:'ruhig',text:'Er hört zu.'}),gereizt:F({name:'gereizt',text:'Jeder Seitenhieb trifft doppelt schwer.'}),denkt:F({name:'nachdenklich',text:'Gründe wirken jetzt besonders gut.'}),stolz:F({name:'stolz',text:'Respekt öffnet ihn, Druck prallt ab.'})});
// atem: cost, e: insight, g: face; nach: which skill before it makes it stronger, and how
export const KARTEN=F({
 einblick:F({skill:'Einblick',tat:'Seine Stimmung lesen',atem:1,e:2,g:1,nach:F({})}),
 etikette:F({skill:'Etikette',tat:'Respekt zeigen',atem:1,e:0,g:9,nach:F({einblick:F({g:1.5})})}),
 wahrnehmung:F({skill:'Wahrnehmung',tat:'Den Moment abwarten',atem:1,e:3,g:0,nach:F({})}),
 nachforschung:F({skill:'Nachforschung',tat:'Einen Beleg zeigen',atem:1,e:12,g:-6,nach:F({wahrnehmung:F({e:1.6}),etikette:F({g:.4})})}),
 geschichte:F({skill:'Geschichte',tat:'Ein Beispiel erzählen',atem:1,e:10,g:-3,nach:F({etikette:F({e:1.7,g:0}),einblick:F({e:1.3})})}),
 ueberzeugen:F({skill:'Überzeugen',tat:'Den Punkt machen',atem:2,e:20,g:-9,nach:F({einblick:F({e:1.5}),nachforschung:F({e:1.6}),geschichte:F({e:1.6}),etikette:F({g:.4})})}),
 auftreten:F({skill:'Auftreten',tat:'Einen Scherz wagen',atem:1,e:5,g:5,nach:F({einblick:F({e:1.8,g:1.8})})}),
 einschuechtern:F({skill:'Einschüchtern',tat:'Auf den Tisch hauen',atem:2,e:27,g:-30,nach:F({etikette:F({g:.5}),wahrnehmung:F({e:1.2})})}),
 athletik:F({skill:'Athletik',tat:'Es selbst vormachen',atem:2,e:19,g:-12,nach:F({nachforschung:F({e:1.5}),auftreten:F({e:1.2,g:0}),wahrnehmung:F({e:1.3})})})});
export const ATEM=4,GRUND=F(['nachforschung','geschichte','ueberzeugen','athletik']);
export const THEMEN=F([
 F({behauptung:'„Ein Schwert hält man mit der ganzen Faust. Wie einen Hammer!“',sagt:F({einblick:'Er knetet sein Handgelenk. Es tut ihm wohl selbst weh.',etikette:'„Meister, von Euch habe ich gelernt, wie man steht.“',wahrnehmung:'Du wartest, bis er Luft holt.',nachforschung:'„Seht die Blasen an unseren Händen. Alle an derselben Stelle.“',geschichte:'„Dame Ysolde führt ihre Klinge mit drei Fingern.“',ueberzeugen:'„Mit lockerem Griff folgt die Spitze dem Blick.“',auftreten:'„Mit der Faust schlage ich höchstens Nägel ein.“',einschuechtern:'„So bricht sich hier noch jemand die Hand!“',athletik:'Du lässt die Klinge locker kreisen. Sie pfeift.'})}),
 F({behauptung:'„Regen macht die Bogensehne geschmeidig. Lasst sie draußen!“',sagt:F({einblick:'Er schielt zu den Knappen. Er will nicht dumm dastehen.',etikette:'„Niemand hier hat mehr Schlachten gesehen als Ihr, Meister.“',wahrnehmung:'Du wartest, bis das Lachen der Knappen verebbt.',nachforschung:'Du hältst eine nasse Sehne hoch. Sie hängt wie ein Schnürsenkel.',geschichte:'„Nach dem letzten Regen fielen unsere Pfeile vor dem Graben ins Gras.“',ueberzeugen:'„Trocken und gewachst schießt sie morgen noch genauso weit.“',auftreten:'„Geschmeidig ist sie. Man kann damit Wäsche aufhängen.“',einschuechtern:'„Dann stehen wir morgen ohne einen einzigen Bogen da!“',athletik:'Du spannst den nassen Bogen. Der Pfeil plumpst dir vor die Füße.'})}),
 F({behauptung:'„Wir nehmen die Abkürzung übers Eis. Im März hält das immer!“',sagt:F({einblick:'Sein Blick geht zur Sonne. Er weiß, dass die Zeit drängt.',etikette:'„Ihr habt uns noch jedes Mal heil nach Hause gebracht.“',wahrnehmung:'Du wartest. Das Eis knackt ganz von selbst.',nachforschung:'Du zeigst auf das Wasser, das am Ufer über dem Eis steht.',geschichte:'„Im letzten März ist der Wagen des Müllers hier eingebrochen.“',ueberzeugen:'„Der Umweg kostet eine Stunde. Das Eis kostet vielleicht einen von uns.“',auftreten:'„Baden wollte ich eigentlich erst im Sommer.“',einschuechtern:'„Ich führe niemanden auf dieses Eis!“',athletik:'Du wirfst einen Stein. Er verschwindet mit einem Platschen.'})})]);
export const BRUMMT=F({ruhig:F(['„Hm. Red weiter.“','„So? Meinst du.“','„Ich höre.“']),gereizt:F(['„Willst du mir das Handwerk erklären?“','„Pass auf, Bürschchen!“','„Ich war schon Waffenmeister, da hast du noch Holzpferde geritten!“']),denkt:F(['Er kratzt sich am Bart. Lange.','„Hm. Das ist mir auch schon aufgefallen.“','„Moment. Sag das noch mal.“']),stolz:F(['„Vierzig Jahre mache ich das so.“','„Mich hat noch keiner entwaffnet!“','„Ein Brakk irrt sich nicht. Selten. Fast nie.“'])});
const naechste=(g)=>pick(g.r,Object.keys(LAUNEN).filter(k=>k!==g.laune&&(g.gesicht>45||k!=='ruhig')));
export function widerspruch(stage,seed,werte={}){const s=GAMES.widerspruch.stages[stage-1],r=rng(seed),g={game:'widerspruch',stage,s,r,werte,thema:THEMEN[stage-1],zug:1,einsicht:0,gesicht:70,laune:'stolz',folgt:'gereizt',hand:[],stapel:[],kette:[],letzte:null,verlauf:[],status:'active',message:THEMEN[stage-1].behauptung};ziehe(g);return g}
function ziehe(g){g.hand=[];while(g.hand.length<5){if(!g.stapel.length)g.stapel=mix(g.r,Object.keys(KARTEN).filter(k=>!g.hand.includes(k)));g.hand.push(g.stapel.pop())}if(!g.hand.some(k=>GRUND.includes(k)||k==='einschuechtern')){const i=g.hand.length-1;g.stapel.unshift(g.hand[i]);g.hand[i]=pick(g.r,GRUND.filter(k=>!g.hand.includes(k)));g.stapel=g.stapel.filter(k=>k!==g.hand[i])}}
export const atem=g=>ATEM-g.kette.reduce((a,k)=>a+KARTEN[k].atem,0);
export function waehle(g,k){if(g.status!=='active'||!g.hand.includes(k))return false;const i=g.kette.indexOf(k);if(i>=0){g.kette.splice(i);return true}if(atem(g)<KARTEN[k].atem)return false;g.kette.push(k);return true}
/** What a chain does now: every skill may support the next one. The preview and the result use the same sum. */
export function rechne(g,kette=g.kette,takt=1){
 let laune=g.laune,e=0,f=0;const glieder=[];kette.forEach((k,i)=>{const c=KARTEN[k],vor=kette[i-1],n=(vor&&c.nach[vor])||{},w=1+.025*Math.max(-1,Math.min(8,g.werte[c.skill]??0));let a=c.e*w*(n.e??1),b=c.g>0?c.g*w*(n.g??1):c.g*(n.g??1);
  if(laune==='gereizt'){if(b<0)b*=1.7;if(k==='auftreten'&&vor!=='einblick'){a*=.3;b=-9}}if(laune==='denkt'&&GRUND.includes(k))a*=1.35;if(laune==='stolz'){if(k==='etikette')b*=1.6;if(k==='geschichte')a*=1.3;if(['einschuechtern','nachforschung'].includes(k))a*=.55}
  glieder.push({k,hilft:!!c.nach[vor],e:a,g:b});e+=a;f+=b;if(k==='wahrnehmung')laune=g.folgt});return {einsicht:e*takt,gesicht:f<0?f*(2-takt):f,glieder,laune}}
/** takt: how well the moment was met, 0.8 to 1.2. */
export function sprich(g,takt=1){
 if(g.status!=='active'||!g.kette.length)return null;takt=Math.max(.8,Math.min(1.2,takt));const w=rechne(g,g.kette,takt),s=g.s;g.einsicht=Math.max(0,Math.min(100,g.einsicht+w.einsicht));g.gesicht=Math.max(0,Math.min(100,g.gesicht+w.gesicht));g.letzte={kette:g.kette,...w,takt,saetze:g.kette.map(k=>g.thema.sagt[k])};g.verlauf.push(g.letzte);g.kette=[];
 if(g.gesicht<=0){g.status='failed';g.message='Er wird rot, dann laut, dann geht er. So hört niemand mehr zu.';return w}
 if(g.einsicht>=100){g.status=g.gesicht>=20?'passed':'failed';g.message=g.status==='passed'?'„Hm. Genau das wollte ich gerade vorschlagen“, brummt er und zwinkert dir zu.':'Er gibt nach, aber alle haben ihn klein gesehen. Das vergisst er dir nicht.';return w}
 if(g.zug>=s.zuege){g.status='failed';g.message='„Genug geredet!“ Er bleibt dabei. Vielleicht findest du morgen bessere Worte.';return w}
 g.zug++;g.einsicht=Math.max(0,g.einsicht-s.rueck);g.gesicht=Math.max(1,g.gesicht-s.druck);g.laune=w.laune===g.laune?g.folgt:naechste({...g,laune:w.laune});g.folgt=naechste(g);g.message=pick(g.r,BRUMMT[g.laune]);ziehe(g);return w}
