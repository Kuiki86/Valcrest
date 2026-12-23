// Games for hunters' and weapon readings (decision 129): four commands, signs of the sky, the weak spot, the eight schools.
// Pure rules; meisterproben-ansicht.mjs draws them.
export const STEP=1/60;
const F=Object.freeze,rng=seed=>{let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const pick=(r,a)=>a[Math.floor(r()*a.length)],mix=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const GAMES=F({
 befehle:F({name:'Ein Zeichen, vier Befehle',intro:'Allein kommst du hier nicht durch. Führe deinen Wolf mit vier Zeichen: Folgen, Warten, Bewachen, Unterstützen.',gain:'Blindes Vertrauen: Tierkunde dauerhaft +1.',stages:F([F({name:'Zwei auf einem Weg',level:F([0,1,2])}),F({name:'Wache und Kraft',level:F([3,4,5])}),F({name:'Alle vier Zeichen',level:F([6,7,8])})])}),
 himmel:F({name:'Die Zeichen des Himmels',intro:'Lies Wolken, Wind und Vögel. Geh, raste oder nimm den sicheren Umweg, bevor der Vorrat zu Ende ist.',gain:'Wetterauge: Überleben dauerhaft +1.',stages:F([
  F({name:'Der Pass im Frühling',ziel:10,vorrat:12,zeichen:3,treu:.9}),F({name:'Launischer Herbst',ziel:14,vorrat:16,zeichen:3,treu:.8}),F({name:'Der hohe Grat',ziel:18,vorrat:20,zeichen:4,treu:.74})])}),
 bestie:F({name:'Die Schwachstelle der Bestie',intro:'Was im Buch steht, gilt für die Art, nicht für dieses Tier. Weiche aus, prüfe eine Stelle nach der anderen und merke dir, was du siehst.',gain:'Geduldiger Jäger: Natur dauerhaft +1.',stages:F([
  F({name:'Der alte Keiler',tier:'wildschwein',leben:3,treffer:3,vor:1.15,offen:1.7,stellen:4,wechsel:false}),F({name:'Der Grauwolf',tier:'wolf',leben:3,treffer:4,vor:.95,offen:1.45,stellen:5,wechsel:false}),F({name:'Der Schattenwolf',tier:'wolf',leben:3,treffer:6,vor:.82,offen:1.3,stellen:5,wechsel:true})])}),
 schulen:F({name:'Die acht Schulen der Waffe',intro:'Jede Waffe hat ihre Aufgabe. Greif zur richtigen, bevor der Gegner da ist. Wer immer dasselbe tut, lernt nichts dazu.',gain:'Waffenkundig: Athletik dauerhaft +1.',stages:F([
  F({name:'Vier Schulen',schulen:4,zahl:16,takt:2.7,zeit:4.6,leben:3}),F({name:'Sechs Schulen',schulen:6,zahl:22,takt:2.2,zeit:4,leben:3}),F({name:'Alle acht',schulen:8,zahl:28,takt:1.85,zeit:3.6,leben:3})])})});
export const LEHREN=F({befehle:F(['WML-04']),himmel:F(['WILD-L09']),bestie:F(['WILD-L03']),schulen:F(['WML-09','WML-10'])});

/* ---------- 1: four commands ----------
 # rock, . path, ~ water, D you, W wolf, Z goal, p/q plate, P/Q gate it opens, R robber, B trunk */
export const KARTEN=F([
 ['#######','#...PZ#','#p...##','#...WD#','#######'],
 ['#######','#DW..##','#..#..#','##..#P#','#p.#Z.#','#######'],
 ['########','#..#..Z#','##D#.Q.#','#.W.#.##','#p#.P.q#','########'],
 ['#######','#R....#','#...#.#','#.##.Z#','#.DW#.#','#######'],
 ['#######','#.#..D#','#~...W#','#.#.B.#','#Z#...#','#######'],
 ['########','#...#Z.#','#......#','#..~R###','#.B..WD#','########'],
 ['########','#.Z.P#.#','####~.##','#.##DW.#','##.#B.##','###p...#','########'],
 ['########','#RZ~...#','#.#..#.#','##.W#.P#','#.#DB.##','##..p#.#','########'],
 ['#########','#...R#.##','##B....##','#.DW.#p.#','#.P.##R.#','##..~Z#.#','#########']].map(k=>F(k)));
export const MODI=F(['folgen','warten','bewachen','helfen']);
export const RICHTUNG=F({hoch:F([0,-1]),runter:F([0,1]),links:F([-1,0]),rechts:F([1,0])});
export function lade(i){const k=KARTEN[i],s={karte:i,b:k[0].length,h:k.length,held:null,wolf:null,mode:'folgen',wache:-1,staemme:[],bruecken:[],raeuber:[],ziel:null,zuege:0};k.forEach((z,y)=>[...z].forEach((c,x)=>{if(c==='D')s.held=[x,y];if(c==='W')s.wolf=[x,y];if(c==='Z')s.ziel=[x,y];if(c==='B')s.staemme.push([x,y]);if(c==='R')s.raeuber.push([x,y])}));return s}
const gl=(a,b)=>a[0]===b[0]&&a[1]===b[1],dist=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
export const feld=(s,x,y)=>KARTEN[s.karte][y]?.[x]??'#';
export function offen(s,tor){const p=tor.toLowerCase();for(const a of [s.held,s.wolf,...s.staemme])if(feld(s,...a)===p)return true;return false}
const boden=(s,x,y)=>{const c=feld(s,x,y);if(c==='#')return false;if(c==='P'||c==='Q')return offen(s,c);if(c==='~')return s.bruecken.some(b=>gl(b,[x,y]));return true};
/** A robber who is not held at bay watches the fields next to him. */
export const bewacht=(s,x,y)=>s.raeuber.some((r,i)=>i!==s.wache&&dist(r,[x,y])<=1);
const frei=(s,x,y)=>boden(s,x,y)&&!s.staemme.some(b=>gl(b,[x,y]))&&!s.raeuber.some(r=>gl(r,[x,y]));
export function schritt(s,r){
 const [dx,dy]=RICHTUNG[r],[x,y]=[s.held[0]+dx,s.held[1]+dy],o={...s,staemme:s.staemme,bruecken:s.bruecken};if(!boden(s,x,y)||s.raeuber.some(q=>gl(q,[x,y])))return {s,warum:s.raeuber.some(q=>gl(q,[x,y]))?'Dort steht der Räuber.':feld(s,x,y)==='~'?'Zu tief zum Waten.':'PQ'.includes(feld(s,x,y))?'Das Tor ist zu.':'Hier geht es nicht weiter.'};
 if(bewacht(s,x,y))return {s,warum:'Der Räuber sieht dich. Jemand muss ihn in Schach halten.'};
 const i=s.staemme.findIndex(b=>gl(b,[x,y]));
 if(i>=0){if(s.mode!=='helfen'||dist(s.wolf,s.held)>1)return {s,warum:'Der Stamm ist zu schwer für dich allein.'};const n=[x+dx,y+dy],c=feld(s,...n);
  if(c==='~'&&!s.bruecken.some(b=>gl(b,n))){o.staemme=s.staemme.filter((_,k)=>k!==i);o.bruecken=[...s.bruecken,n]}else if(frei(s,...n)&&!gl(n,s.wolf))o.staemme=s.staemme.map((b,k)=>k===i?n:b);else return {s,warum:'Dahinter ist kein Platz.'}}
 if(gl(s.wolf,[x,y])&&s.mode!=='folgen'&&s.mode!=='helfen')o.wolf=[...s.held]; // he lets you pass and takes your place
 else if(s.mode==='folgen'||s.mode==='helfen')o.wolf=[...s.held];
 o.held=[x,y];o.zuege=s.zuege+1;return {s:o,warum:null};
}
const wege=(s,von,bis)=>{const seen=new Map([[von+'',null]]),q=[von];for(const a of q){if(dist(a,bis)===1)return true;for(const [dx,dy] of Object.values(RICHTUNG)){const n=[a[0]+dx,a[1]+dy];if(!seen.has(n+'')&&frei(s,...n)&&!gl(n,s.held)){seen.set(n+'',a);q.push(n)}}}return false};
const nachbar=(s,ziel)=>{const q=[s.wolf],seen=new Set([s.wolf+'']);for(const a of q){if(dist(a,ziel)===1)return a;for(const [dx,dy] of Object.values(RICHTUNG)){const n=[a[0]+dx,a[1]+dy];if(!seen.has(n+'')&&frei(s,...n)&&!gl(n,s.held)){seen.add(n+'');q.push(n)}}}return null};
export function befiehl(s,mode){
 if(mode==='bewachen'){const o=s.raeuber.map((r,i)=>({r,i,d:dist(r,s.wolf)})).filter(q=>q.d<=6&&wege(s,s.wolf,q.r)).sort((a,b)=>a.d-b.d)[0];if(!o)return {s,warum:'Er findet niemanden, den er bewachen könnte.'};return {s:{...s,mode,wache:o.i,wolf:nachbar(s,o.r)},warum:null}}
 if((mode==='folgen'||mode==='helfen')&&s.mode!=='folgen'&&s.mode!=='helfen'){const n={...s,mode,wache:-1};if(bewacht(n,...s.held))return {s,warum:'Wenn er jetzt geht, sieht dich der Räuber.'};if(dist(s.wolf,s.held)>1){const w=nachbar(n,s.held);if(!w)return {s,warum:'Er kommt nicht zu dir durch.'};n.wolf=w}return {s:n,warum:null}}
 return {s:{...s,mode,wache:mode==='warten'?-1:s.wache},warum:s.mode==='bewachen'&&mode==='warten'&&bewacht({...s,wache:-1},...s.held)?'x':null};
}
export const fertig=s=>gl(s.held,s.ziel);
const key=s=>[s.held,s.wolf,s.mode,s.wache,s.staemme.map(String).sort(),s.bruecken.map(String).sort()].join('|');
/** Shortest solution as a list of moves; proof that a map can be solved, and the source of the hint. */
export function loese(s,max=60000,ohne=[]){const seen=new Map([[key(s),null]]),q=[s];for(let i=0;i<q.length&&i<max;i++){const a=q[i];if(fertig(a)){const o=[];let k=key(a);while(seen.get(k)){const e=seen.get(k);o.unshift(e.z);k=e.k}return o}for(const z of [...Object.keys(RICHTUNG),...MODI]){if(ohne.includes(z)||z===a.mode)continue;const n=RICHTUNG[z]?schritt(a,z):befiehl(a,z);if(n.warum)continue;const k=key(n.s);if(!seen.has(k)){seen.set(k,{k:key(a),z});q.push(n.s)}}}return null}
export function befehle(stage,seed){const s=GAMES.befehle.stages[stage-1];return {game:'befehle',stage,s,i:0,feld:lade(s.level[0]),alt:[],rat:null,raete:0,neu:0,status:'active',message:'Wische oder tippe neben dich, um zu gehen.'}}
export function tu(g,z){if(g.status!=='active')return false;const n=RICHTUNG[z]?schritt(g.feld,z):befiehl(g.feld,z);if(n.warum){g.message=n.warum==='x'?'Wenn er jetzt geht, sieht dich der Räuber.':n.warum;return false}g.alt.push(g.feld);if(g.alt.length>200)g.alt.shift();g.feld=n.s;g.rat=null;g.message={folgen:'Er bleibt dicht hinter dir.',warten:'Er rührt sich nicht von der Stelle.',bewachen:'Er knurrt. Der Räuber wagt keinen Schritt.',helfen:'Er stemmt sich mit dir gegen den Stamm.'}[z]??'';
 if(fertig(g.feld)){if(g.i===g.s.level.length-1){g.status='passed';g.message='Ihr seid durch. Gemeinsam.'}else{g.i++;g.neu++;g.feld=lade(g.s.level[g.i]);g.alt=[];g.message='Der nächste Weg.'}}return true}
export function zurueck(g){if(g.status!=='active'||!g.alt.length)return false;g.feld=g.alt.pop();g.rat=null;g.message='Einen Schritt zurück.';return true}
export function neu(g){if(g.status!=='active')return;g.feld=lade(g.s.level[g.i]);g.alt=[];g.rat=null;g.message='Von vorn.'}
export function rat(g){if(g.status!=='active')return null;const l=loese(g.feld);g.raete++;g.rat=l?l[0]:'neu';g.message=l?'Rat: '+{hoch:'Geh nach oben.',runter:'Geh nach unten.',links:'Geh nach links.',rechts:'Geh nach rechts.',folgen:'Gib das Zeichen Folgen.',warten:'Gib das Zeichen Warten.',bewachen:'Gib das Zeichen Bewachen.',helfen:'Gib das Zeichen Unterstützen.'}[l[0]]:'Von hier geht es nicht weiter. Geh zurück oder fang neu an.';return g.rat}

/* ---------- 2: the signs of the sky ---------- */
export const WETTER=F({klar:F({name:'klar',weiter:2,kosten:1}),regen:F({name:'Regen',weiter:1,kosten:2}),sturm:F({name:'Gewitter',weiter:0,kosten:4})});
// How strongly a sign speaks for each weather; every one is true to nature.
export const ZEICHEN=F({
 schwalben_hoch:F({text:'Schwalben jagen hoch oben.',spricht:'klar',regel:'Hohe Schwalben: Insekten steigen in trockener, warmer Luft.'}),schwalben_tief:F({text:'Schwalben fliegen dicht über dem Boden.',spricht:'regen',regel:'Tiefe Schwalben: Feuchte, kühle Luft hält Insekten unten.'}),
 morgenrot:F({text:'Der Morgen glüht rot.',spricht:'regen',regel:'Morgenrot: Die Sonne beleuchtet Wolken, die von Westen kommen.'}),abendrot:F({text:'Gestern Abend war der Himmel im Westen rot.',spricht:'klar',regel:'Abendrot: Im Westen ist die Luft klar, und von dort kommt das Wetter.'}),
 tau:F({text:'Dicker Tau liegt im Gras.',spricht:'klar',regel:'Tau: In klarer, windstiller Nacht kühlt der Boden stark ab.'}),talnebel:F({text:'Nebel liegt nur unten im Tal.',spricht:'klar',regel:'Talnebel: Er zeigt eine ruhige, klare Nacht an.'}),
 hof:F({text:'Ein heller Ring umgibt die Sonne.',spricht:'regen',regel:'Ring um die Sonne: Eiskristalle in hohen Schleierwolken, oft vor Regen.'}),schleier:F({text:'Federwolken werden dichter.',spricht:'regen',regel:'Dichter werdende Federwolken: Eine Warmfront zieht heran.'}),
 turm:F({text:'Wolkentürme wachsen schon früh in die Höhe.',spricht:'sturm',regel:'Türmende Wolken am Vormittag: Warme Luft steigt heftig auf, Gewitter drohen.'}),amboss:F({text:'Eine Wolke hat oben die Form eines Ambosses.',spricht:'sturm',regel:'Ambosswolke: ein ausgewachsenes Gewitter.'}),
 schwuel:F({text:'Es ist drückend schwül.',spricht:'sturm',regel:'Schwüle: viel Wasserdampf, der ein Gewitter nährt.'}),boen:F({text:'Der Wind dreht und kommt in Böen.',spricht:'sturm',regel:'Drehender, böiger Wind: Eine Gewitterfront ist nah.'})});
const gewicht={klar:.5,regen:.29,sturm:.21};
export function himmel(stage,seed){const s=GAMES.himmel.stages[stage-1],r=rng(seed),g={game:'himmel',stage,s,r,tag:1,weit:0,vorrat:s.vorrat,umwege:2,wetter:null,zeichen:[],folge:null,log:[],status:'active',message:'Was sagt der Himmel?'};morgen(g);return g}
function morgen(g){const x=g.r();g.wetter=x<gewicht.klar?'klar':x<gewicht.klar+gewicht.regen?'regen':'sturm';const o=[];while(o.length<g.s.zeichen){const w=g.r()<g.s.treu?g.wetter:pick(g.r,Object.keys(WETTER).filter(k=>k!==g.wetter)),k=pick(g.r,Object.keys(ZEICHEN).filter(k=>ZEICHEN[k].spricht===w&&!o.includes(k)&&!(k==='schwalben_hoch'&&o.includes('schwalben_tief'))&&!(k==='schwalben_tief'&&o.includes('schwalben_hoch'))));if(k)o.push(k)}g.zeichen=o}
/** What the signs together suggest; shows the careful reader's reasoning. */
export function deutung(g){const z={klar:Math.log(gewicht.klar),regen:Math.log(gewicht.regen),sturm:Math.log(gewicht.sturm)};for(const k of g.zeichen)for(const w of Object.keys(z))z[w]+=Math.log(ZEICHEN[k].spricht===w?g.s.treu:(1-g.s.treu)/2);const m=Object.values(z).map(Math.exp),t=m.reduce((a,b)=>a+b,0);return Object.fromEntries(Object.keys(z).map((k,i)=>[k,m[i]/t]))}
export function tag(g,wahl){
 if(g.status!=='active'||g.folge||!['gehen','rasten','umweg'].includes(wahl)||wahl==='umweg'&&g.umwege<=0)return null;const w=WETTER[g.wetter],vor=[g.weit,g.vorrat];
 if(wahl==='gehen'){g.weit+=w.weiter;g.vorrat-=w.kosten}else if(wahl==='rasten')g.vorrat-=1;else{g.umwege--;g.weit+=1;g.vorrat-=1}
 g.weit=Math.min(g.s.ziel,g.weit);g.vorrat=Math.max(0,g.vorrat);g.folge={wahl,wetter:g.wetter,weit:g.weit-vor[0],kosten:vor[1]-g.vorrat,text:{gehen:{klar:'Klare Sicht. Ihr kommt gut voran.',regen:'Regen. Der Weg wird schwer.',sturm:'Ein Gewitter treibt euch in eine Höhle. Ein Teil des Vorrats ist verdorben.'},rasten:{klar:'Es blieb klar. Ein Tag Ruhe.',regen:'Regen trommelt auf das Zelt. Gut, dass ihr geblieben seid.',sturm:'Blitze über dem Grat. Ihr sitzt sicher im Lager.'},umweg:{klar:'Der Umweg war sicher, aber lang.',regen:'Unter den Bäumen stört der Regen kaum.',sturm:'Der Wald schützt euch vor dem Gewitter.'}}[wahl][g.wetter]};g.log.push(g.folge);g.message=g.folge.text;
 if(g.weit>=g.s.ziel){g.status='passed';g.message+=' Ihr habt es geschafft.'}else if(g.vorrat<=0){g.status='failed';g.message+=' Der Vorrat ist aufgebraucht. Ihr müsst umkehren.'}return g.folge}
export function weiterTag(g){if(g.status!=='active'||!g.folge)return false;g.folge=null;g.tag++;morgen(g);g.message='Was sagt der Himmel?';return true}

/* ---------- 3: the weak spot ---------- */
export const STELLEN=F([F({id:'kopf',name:'Schädel'}),F({id:'hals',name:'Hals'}),F({id:'schulter',name:'Schulter'}),F({id:'flanke',name:'Flanke'}),F({id:'lauf',name:'Hinterlauf'})]);
export const SEITEN=F(['links','rechts','unten']);
export function bestie(stage,seed){const s=GAMES.bestie.stages[stage-1],r=rng(seed),st=STELLEN.slice(0,s.stellen).map(q=>q.id),buch=pick(r,st),wahr=r()<.35?buch:pick(r,st.filter(k=>k!==buch));return {game:'bestie',stage,s,r,t:0,stellen:st,buch,wahr,wissen:{},leben:s.leben,treffer:0,phase:'lauert',z:1.4,seite:null,wich:null,neu:[],gewechselt:false,status:'active',message:'Im Buch steht: '+STELLEN.find(q=>q.id===buch).name+'. Aber stimmt das auch für dieses Tier?'}}
export function weiche(g,seite){if(g.status!=='active'||g.phase!=='droht'||g.wich)return null;g.wich=seite;const ok=seite===g.seite;g.neu.push({art:'sprung',seite});return ok}
export function stich(g,id){
 if(g.status!=='active'||g.phase!=='offen'||!g.stellen.includes(id))return null;const ok=id===g.wahr;g.phase='lauert';g.z=.75+g.r()*.7;
 if(ok){g.treffer++;g.wissen[id]='schwach';g.message='Da ist es! Das Tier weicht zurück.';if(g.treffer>=g.s.treffer){g.status='passed';g.message='Die Bestie gibt auf und verschwindet im Wald.'}else if(g.s.wechsel&&!g.gewechselt&&g.treffer===3){g.gewechselt=true;g.wahr=pick(g.r,g.stellen.filter(k=>k!==id));g.wissen={};g.message='Sie schützt die Stelle jetzt! Was du wusstest, gilt nicht mehr.';g.neu.push({art:'wechsel'})}}
 else{g.wissen[id]='hart';g.message=STELLEN.find(q=>q.id===id).name+': Die Klinge gleitet ab.'}g.neu.push({art:ok?'treffer':'hart',id});return ok}
/** The beast draws back to one side; the hero has to jump to the free one. */
export function bestieStep(g){
 if(g.status!=='active')return g.status;g.t+=STEP;g.z-=STEP;if(g.z>0)return g.status;
 if(g.phase==='lauert'){g.phase='droht';g.seite=pick(g.r,SEITEN);g.wich=null;g.z=g.s.vor}
 else if(g.phase==='droht'){if(g.wich===g.seite){g.phase='offen';g.z=g.s.offen;g.message='Jetzt! Wähle eine Stelle.'}else{g.leben--;g.neu.push({art:'biss'});g.phase='lauert';g.z=1.1;g.message=g.leben>0?'Getroffen! Spring dorthin, wohin der Pfeil zeigt.':'Du musst dich zurückziehen.';if(g.leben<=0)g.status='failed'}}
 else{g.phase='lauert';g.z=.6+g.r()*.6;g.message='Zu lange gezögert.'}
 return g.status}

/* ---------- 4: the eight schools ---------- */
export const SCHULEN=F([
 F({id:'klinge',name:'Klinge',gegner:'Leicht gerüstet',warum:'Schnelle Schnitte gegen wenig Rüstung.'}),F({id:'wucht',name:'Wucht',gegner:'Schwere Platte',warum:'Wucht staucht, wo Schneiden abgleiten.'}),
 F({id:'fern',name:'Bogen',gegner:'Weit entfernt',warum:'Bogen und Armbrust reichen bis zum Turm.'}),F({id:'schild',name:'Schild',gegner:'Pfeilhagel',warum:'Hier hilft nur Deckung.'}),
 F({id:'stange',name:'Lanze',gegner:'Reiter',warum:'Die Länge hält das Pferd auf Abstand.'}),F({id:'peitsche',name:'Peitsche',gegner:'Hinter dem Schild',warum:'Die Peitsche schlingt sich um den Schild.'}),
 F({id:'feuer',name:'Feuerwaffe',gegner:'Verschanzt',warum:'Runenkugeln schlagen durch die Barrikade.'}),F({id:'stab',name:'Stab',gegner:'Geisterhaft',warum:'Nur Magie trifft, was keinen Körper hat.'})]);
export function schulen(stage,seed){const s=GAMES.schulen.stages[stage-1],r=rng(seed),k=SCHULEN.slice(0,s.schulen).map(q=>q.id),list=[];while(list.length<s.zahl){const q=mix(r,k);if(q[0]===list.at(-1))q.reverse();list.push(...q)}return {game:'schulen',stage,s,r,t:0,kann:k,list:list.slice(0,s.zahl),i:0,id:0,da:[],naechster:.4,leben:s.leben,gut:0,folge:0,punkte:0,letzte:null,gleich:0,neu:[],status:'active',message:'Tippe die Waffe, die zum vordersten Gegner passt.'}}
export const vorn=g=>g.da.find(q=>!q.weg)??null;
export function greif(g,id){if(g.status!=='active'||!g.kann.includes(id))return null;const q=vorn(g);if(!q)return null;const ok=q.art===id;if(ok){q.weg=.45;q.gut=true;g.gut++;g.folge++;g.punkte+=10+Math.min(5,g.folge)*2+Math.round(8*Math.max(0,1-q.t/g.s.zeit));g.message=SCHULEN.find(s=>s.id===id).warum}else{g.folge=0;q.t+=.7;g.message=SCHULEN.find(s=>s.id===q.art).gegner+' – dagegen hilft '+SCHULEN.find(s=>s.id===id).name+' nicht.'}g.neu.push({art:ok?'gut':'falsch',id,ziel:q.id});return ok}
export function schulenStep(g){
 if(g.status!=='active')return g.status;const h=STEP;g.t+=h;g.naechster-=h;const schnell=1-.28*g.i/g.list.length;
 if(g.i<g.list.length&&(g.naechster<=0||!vorn(g)&&g.naechster<g.s.takt*.55)){g.da.push({id:++g.id,art:g.list[g.i++],t:0,weg:0});g.naechster=g.s.takt*schnell}
 for(const q of g.da){if(q.weg){q.weg-=h;if(q.weg<=0)q.aus=true;continue}q.t+=h;if(q.t>=g.s.zeit){q.weg=.4;g.leben--;g.folge=0;g.neu.push({art:'durch',ziel:q.id});g.message=SCHULEN.find(s=>s.id===q.art).gegner+': Hier hätte '+SCHULEN.find(s=>s.id===q.art).name+' geholfen.'}}
 g.da=g.da.filter(q=>!q.aus);if(g.leben<=0){g.status='failed';g.message='Drei sind durchgekommen. Sieh dir die Schulen noch einmal an.'}else if(g.i>=g.list.length&&!g.da.length){g.status='passed';g.message=g.gut+' von '+g.list.length+' richtig beantwortet, '+g.punkte+' Punkte.'}
 return g.status}
