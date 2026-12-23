// The church's examinations (decision 110): banishing seals, true and false relics, sitting in judgement.
// Pure rules; kirchenspiele-ansicht.mjs draws them.
export const STEP=1/60;
const F=Object.freeze,rng=seed=>{let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const pick=(r,a)=>a[Math.floor(r()*a.length)],mix=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const GAMES=F({
 siegel:F({name:'Bannsiegel',intro:'Untote steigen aus der Gruft. Zeichne das Siegel über ihrem Haupt mit dem Finger, und der Bann löst sie.',gain:'Siegelkundig: Arkanes Wissen dauerhaft +1.',stages:F([
  F({name:'Die offene Gruft',foes:14,signs:F(['quer','hoch','tal','berg']),chain:F([1,1,2,2]),every:1.7,walk:12,show:Infinity,dark:0,exact:0}),
  F({name:'Die lange Nacht',foes:20,signs:F(['quer','hoch','tal','berg','blitz','haken']),chain:F([1,2,2,3]),every:2,walk:13,show:2.6,dark:2.4,exact:.5}),
  F({name:'Der Fürst der Gruft',foes:14,signs:F(['quer','hoch','tal','berg','blitz','haken']),chain:F([1,2,2,2]),every:2.3,walk:13.5,boss:12,show:1.5,dark:2.6,exact:.62})])}),
 reliquie:F({name:'Echt oder falsch',intro:'Vergleiche jedes Stück mit dem Eintrag im Register. Stimmt eine Zeile nicht, tippe sie an. Stimmt alles, erkläre es für echt.',gain:'Kundiger Blick: Nachforschung dauerhaft +1.',stages:F([
  F({name:'Die Spendentruhe',cases:6,need:5,seconds:120,rows:F(['metall','stein','zeichen'])}),
  F({name:'Der Händler am Tor',cases:7,need:6,seconds:140,rows:F(['metall','stein','zeichen','gewicht'])}),
  F({name:'Der Nachlass des Bischofs',cases:8,need:7,seconds:170,rows:F(['metall','stein','zeichen','gewicht','weihe','jahr'])})])}),
 gericht:F({name:'Gericht halten',intro:'Schiebe jeden Fall nach links oder rechts. Kein Urteil ist nur richtig. Halte die vier Schalen im Gleichgewicht.',gain:'Gerechtes Ohr: Einblick dauerhaft +1.',stages:F([
  F({name:'Der Markttag',cases:8,force:.85}),F({name:'Der Gerichtstag',cases:11,force:1.05}),F({name:'Das hungrige Jahr',cases:14,force:1.1,drift:1})])})});

/* ---------- 1: seals ---------- */
const L=(...p)=>p;
export const SIEGEL=F({quer:F({name:'Schwelle',path:L([0,0],[1,0])}),hoch:F({name:'Säule',path:L([0,0],[0,1])}),tal:F({name:'Kelch',path:L([0,0],[.5,1],[1,0])}),berg:F({name:'Dach',path:L([0,1],[.5,0],[1,1])}),blitz:F({name:'Blitz',path:L([0,0],[1,0],[0,1],[1,1])}),haken:F({name:'Anker',path:L([0,0],[0,1],[.8,1])}),kreis:F({name:'Kreis',path:Array.from({length:25},(_,i)=>[.5+.5*Math.sin(i/12*Math.PI),.5-.5*Math.cos(i/12*Math.PI)])})});
const N=32;
function sample(p){let len=0;const d=[0];for(let i=1;i<p.length;i++){len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);d.push(len)}if(!len)return null;const o=[];let j=1;for(let k=0;k<N;k++){const t=len*k/(N-1);while(j<p.length-1&&d[j]<t)j++;const u=(t-d[j-1])/((d[j]-d[j-1])||1);o.push([p[j-1][0]+(p[j][0]-p[j-1][0])*u,p[j-1][1]+(p[j][1]-p[j-1][1])*u])}
 const xs=o.map(q=>q[0]),ys=o.map(q=>q[1]),s=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)),cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;return {size:s,p:o.map(([x,y])=>[(x-cx)/s,(y-cy)/s])}}
const FORMS=Object.entries(SIEGEL).map(([id,s])=>{const p=sample(s.path).p;return {id,forms:id==='kreis'?Array.from({length:12},(_,k)=>{const q=Array.from({length:N},(_,i)=>{const a=(i/(N-1)+k/12)*Math.PI*2;return [.5*Math.sin(a),-.5*Math.cos(a)]});return [q,[...q].reverse()]}).flat():[p,[...p].reverse()]}});
// points in picture parts with equal scale on both axes; null when nothing fits
export const readSeal=points=>drawn(points).id;
// which seal, and how exact from 0 to 1: a calm hand reaches about .7 to .8, a hasty one about .5
export function drawn(points){const s=points.length>1?sample(points):null;if(!s||s.size<.04)return {id:null,exact:0};let best=null,m=.2;for(const f of FORMS)for(const q of f.forms){let d=0;for(let i=0;i<N;i++)d+=Math.hypot(q[i][0]-s.p[i][0],q[i][1]-s.p[i][1]);d/=N;if(d<m){m=d;best=f.id}}return {id:best,exact:best?Math.max(0,Math.min(1,1-(m-.03)/.17)):0}}
// In the later stages a seal only flares up for a moment and must be kept in mind until it flares again.
export const visible=(g,o)=>(g.t-(o.since??0))%(g.s.show+g.s.dark)<g.s.show||g.s.show===Infinity;
export const FULL=6;
export function crypt(stage,seed){const s=GAMES.siegel.stages[stage-1];return {game:'siegel',stage,s,r:rng(seed),t:0,next:.6,sent:0,list:[],id:0,lives:3,banned:0,power:0,boss:null,fx:[],status:'active',message:'Zeichne das Siegel über dem vordersten Untoten.'+(s.dark?' Es flammt nur kurz auf: Merke es dir, bis es wiederkehrt.':'')}}
const chain=(g,n)=>{const o=[];while(o.length<n){const q=pick(g.r,g.s.signs);if(q!==o.at(-1))o.push(q)}return o};
function rise(g,kind,x){g.list.push({id:++g.id,kind,x:x??.1+g.r()*.8,z:0,signs:chain(g,kind==='fuerst'?g.s.boss:pick(g.r,g.s.chain)),since:g.t,v:kind==='geist'?1.18:kind==='fuerst'?.32:kind==='ghul'?.86:1,way:g.r()*6})}
export function cryptStep(g){
 if(g.status!=='active')return g.status;const h=STEP;g.t+=h;g.fx=[];
 if(g.sent<g.s.foes&&(g.next-=h)<=0){const lane=g.list.slice(-2).map(o=>o.x);let x;do x=.1+g.r()*.8;while(lane.some(q=>Math.abs(q-x)<.2));rise(g,pick(g.r,['skelett','skelett','geist','ghul']),x);g.sent++;g.next=g.s.every*(.8+g.r()*.4)*(1-.22*g.sent/g.s.foes);if(g.s.boss&&!g.boss&&g.sent===4){rise(g,'fuerst',.5);g.boss=g.list.at(-1);g.message='Der Fürst der Gruft erwacht. Löse sein Band, Siegel für Siegel.'}}
 for(const o of g.list){o.back=Math.max(0,(o.back??0)-h);o.z+=(o.back?-.5:o.v/g.s.walk)*h;o.z=Math.max(0,o.z);if(o.z>=1){o.gone=true;g.lives--;g.fx.push({kind:'reached',o});g.message='Ein Untoter hat deinen Kreis durchbrochen.';if(o.kind==='fuerst'||g.lives<=0){g.status='failed';g.message=o.kind==='fuerst'?'Der Fürst der Gruft steht vor dir. Der Bann ist gebrochen.':'Dein Schutzkreis ist erloschen.';break}}}
 g.list=g.list.filter(o=>!o.gone);if(g.status==='active'&&g.sent>=g.s.foes&&!g.list.length){g.status='passed';g.message='Die Gruft schweigt. Der Bann hält.'}return g.status;
}
export function castSeal(g,id,exact=1){ // one seal strikes every undead that shows it next
 if(g.status!=='active'||!Object.hasOwn(SIEGEL,id))return 0;
 if(exact<g.s.exact){g.message='Zu ungenau: '+Math.round(exact*100)+' von '+Math.round(g.s.exact*100)+' Prozent. Zeichne ruhiger.';return 0}
 if(id==='kreis'){if(g.power<FULL){g.message='Der Schutzkreis braucht noch Kraft.';return 0}g.power=0;for(const o of g.list)o.back=o.kind==='fuerst'?.35:.8;g.fx.push({kind:'circle'});g.message='Der Schutzkreis wirft sie zurück!';return g.list.length}
 let n=0;for(const o of g.list)if(o.signs[0]===id){n++;o.signs.shift();o.hit=o.since=g.t;if(o.kind==='fuerst')o.back=.12;if(!o.signs.length){o.gone=true;g.banned++;g.power=Math.min(FULL,g.power+1);g.fx.push({kind:'banned',o})}else g.fx.push({kind:'hit',o})}
 g.list=g.list.filter(o=>!o.gone);if(!n)g.message='Kein Untoter trägt dieses Siegel.';else if(n>1)g.message=n+' auf einen Streich!';
 if(g.sent>=g.s.foes&&!g.list.length){g.status='passed';g.message='Die Gruft schweigt. Der Bann hält.'}return n;
}

/* ---------- 2: relics ---------- */
export const STUECKE=F([F({id:'kelch',name:'Kelch'}),F({id:'amulett',name:'Amulett'}),F({id:'schrein',name:'Schrein'}),F({id:'stab',name:'Hirtenstab'}),F({id:'buch',name:'Buchdeckel'})]);
export const WERTE=F({metall:F(['Gold','Silber','Kupfer']),stein:F(['Rubin','Saphir','Smaragd','Bernstein']),zeichen:F(['Sonne','Krone','Turm','Stern','Mond'])});
export const MEISTER=F({Sonne:F([310,345]),Krone:F([352,390]),Turm:F([401,438]),Stern:F([444,480]),Mond:F([491,530])});
export const ZEILE=F({metall:'Metall',stein:'Stein',zeichen:'Meisterzeichen',gewicht:'Gewicht',weihe:'Im Weihlicht',jahr:'Jahr'});
export function relicCase(r,rows,fake,avoid){
 const piece=pick(r,STUECKE.filter(p=>p.id!==avoid)),is={metall:pick(r,WERTE.metall),stein:pick(r,WERTE.stein),zeichen:pick(r,WERTE.zeichen),gewicht:3+Math.floor(r()*14),weihe:'leuchtet'};is.jahr=MEISTER[is.zeichen][0]+Math.floor(r()*(MEISTER[is.zeichen][1]-MEISTER[is.zeichen][0]+1));
 const says={...is},wrong=fake?pick(r,rows):null;
 if(wrong==='gewicht')says.gewicht=Math.max(1,is.gewicht+(r()<.5&&is.gewicht>5?-1:1)*(2+Math.floor(r()*3)));else if(wrong==='weihe')is.weihe='bleibt dunkel';else if(wrong==='jahr'){const o=pick(r,WERTE.zeichen.filter(z=>z!==is.zeichen));says.jahr=is.jahr=MEISTER[o][0]+Math.floor(r()*(MEISTER[o][1]-MEISTER[o][0]+1))}else if(wrong)says[wrong]=pick(r,WERTE[wrong].filter(v=>v!==is[wrong]));
 return {piece:piece.id,name:piece.name,is,says,wrong,spot:[.2+r()*.6,.2+r()*.6]};
}
export function relics(stage,seed){const s=GAMES.reliquie.stages[stage-1],r=rng(seed),n=s.cases,fakes=mix(r,Array.from({length:n},(_,i)=>i<Math.ceil(n*.6))),list=[];for(const f of fakes)list.push(relicCase(r,s.rows,f,list.at(-1)?.piece));return {game:'reliquie',stage,s,list,i:0,right:0,answers:[],t:0,status:'active',message:'Prüfe das Stück und vergleiche es mit dem Register.'}}
export const relicNow=g=>g.list[g.i]??null;
export function relicStep(g){if(g.status!=='active')return g.status;g.t+=STEP;if(g.t>=g.s.seconds){g.status='failed';g.message='Die Glocke läutet. Die Zeit ist um.'}return g.status}
export function judge(g,row){ // null: genuine; otherwise the row of the register that does not fit
 const c=relicNow(g);if(g.status!=='active'||!c||row!==null&&!g.s.rows.includes(row))return null;const ok=c.wrong===row;g.answers.push(ok);if(ok)g.right++;g.i++;
 g.message=ok?row===null?'Richtig. Das Stück ist echt.':'Richtig erkannt: '+ZEILE[row]+' passt nicht.':c.wrong===null?'Das Stück war echt.':'Es war eine Fälschung: '+ZEILE[c.wrong]+' passt nicht.';
 if(g.i-g.right>g.s.cases-g.s.need)g.status='failed';else if(g.i>=g.s.cases)g.status='passed';return ok;
}

/* ---------- 3: judgement ---------- */
export const SCHALEN=F([F({id:'recht',name:'Recht'}),F({id:'gnade',name:'Gnade'}),F({id:'frieden',name:'Frieden'}),F({id:'vertrauen',name:'Vertrauen'})]);
const A=(name,recht,gnade,frieden,vertrauen,after)=>F({name,w:F([recht,gnade,frieden,vertrauen]),after}),C=(id,pic,who,text,links,rechts)=>F({id,pic,who,text,links,rechts});
export const FAELLE=F([
 C('brot','npc_baeckerin','Die Bäckerin','„Sie hat mein Brot gestohlen.“ Die Diebin sagt nur, dass ihre Kinder drei Tage nichts hatten.',A('Sie arbeitet es ab',14,-10,4,6,'Die Backstube hat eine Hilfe, die Kinder sehen ihre Mutter abends kaum.'),A('Die Kirche zahlt das Brot',-14,16,-4,2,'Am nächsten Tag stehen drei weitere Mütter vor der Tür.')),
 C('grenze','npc_lagermeister','Ein Bauer','Der Grenzstein ist über Nacht gewandert. Er und sein Nachbar schwören, der andere sei es gewesen.',A('Das alte Kirchenbuch gilt',16,-6,-8,4,'Der Stein steht wieder. Gegrüßt wird sich nicht mehr.'),A('Das Feld wird geteilt',-12,6,14,-4,'Beide sind halb zufrieden und ganz verstimmt.')),
 C('soldat','npc_soldat','Ein junger Soldat','„Ich bin vom Posten gelaufen, weil meine Schwester im Fieber lag.“ Sein Hauptmann fordert Härte.',A('Er verliert seinen Rang',16,-12,2,6,'Die Wache steht nachts wieder vollzählig.'),A('Er darf bleiben',-12,15,2,-8,'Der Hauptmann nickt knapp. Vergessen wird er es nicht.')),
 C('heiler','npc_heiler','Ein Heilkundiger','Er heilt ohne Erlaubnis der Gilde. Die Leute lieben ihn, die Gilde klagt.',A('Er muss aufhören',15,-12,-4,-8,'Die Gilde dankt. Vor seiner Tür liegen Blumen.'),A('Er bekommt eine Probezeit',-10,8,6,10,'Ein Meister schaut ihm nun auf die Finger und lernt selbst etwas.')),
 C('schulden','npc_pfandleiher','Ein Pfandleiher','„Der Schmied zahlt nicht. Also nehme ich seinen Amboss.“ Ohne Amboss steht die Schmiede still.',A('Der Amboss wird gepfändet',14,-15,-4,2,'Die Schuld ist getilgt, die Schmiede kalt.'),A('Er bekommt ein Jahr Aufschub',-12,12,6,-6,'Der Hammer klingt wieder. Der Pfandleiher gibt nun keinem mehr Kredit.')),
 C('fremde','npc_quartiermeisterin','Die Quartiermeisterin','Vor dem Tor sucht eine Familie Schutz. Die Stadt ist voll und die Speicher sind halb leer.',A('Das Tor bleibt zu',4,-16,10,-4,'Es bleibt ruhig. In der Nacht hörst du Regen.'),A('Sie dürfen hinein',-4,16,-12,4,'Am Brunnen wird gemurrt. Ein Kind lacht zum ersten Mal seit Tagen.')),
 C('zeuge','npc_zeuge','Ein ängstlicher Zeuge','„Ich weiß, wer es war. Aber wenn ich rede, brennt mein Haus.“',A('Er muss öffentlich aussagen',14,-12,-6,8,'Der Täter ist gefasst. Der Zeuge schläft bei Verwandten.'),A('Er darf schweigen',-14,10,6,-8,'Er küsst dir die Hand. Der Täter grinst vom Marktrand.')),
 C('lehrling','npc_schreiber','Ein Lehrling','Er hat Wein verschüttet und es dem Stallburschen angehängt. Nun bereut er.',A('Er zahlt und entschuldigt sich offen',12,-4,2,8,'Der Stallbursche nimmt die Hand an, nach einer Weile.'),A('Du klärst es unter vier Augen',-10,12,6,-8,'Er lernt daraus. Der Stallbursche erfährt nie, warum man ihn wieder grüßt.')),
 C('fest','npc_hofmeister','Der Bürgermeister','Er will das Erntefest feiern, obwohl das Nachbardorf trauert.',A('Das Fest wird verschoben',2,12,-12,4,'Die Musikanten packen ein. Das Nachbardorf schickt einen Boten mit Dank.'),A('Das Fest findet statt',0,-13,14,-2,'Es wird getanzt. Aus dem Nachbardorf kommt niemand.')),
 C('spende','arch_haendler_m','Ein reicher Händler','Er schenkt der Kirche viel Gold und bittet, dass eine Klage gegen ihn ruht.',A('Du nimmst das Gold für die Armen',-18,14,4,-12,'Hundert Schalen Suppe. Und ein Flüstern auf dem Markt.'),A('Du lehnst ab',14,-8,-6,14,'Die Klage geht weiter. Die Suppe wird dünner.')),
 C('schwur','npc_buchhalterin','Eine Verlobte','Sie hat die Ehe versprochen und will nun gehen. Ihr Verlobter pocht auf ihr Wort.',A('Das Versprechen wird gelöst',-10,14,-6,-4,'Sie atmet auf. Er verlässt den Saal ohne Gruß.'),A('Beide sollen noch einmal reden',6,-6,10,2,'Nach drei Abenden gehen sie getrennte Wege, aber ohne Groll.')),
 C('wald','npc_natursprecherin','Die Försterin','Ein Wilderer hat ein Reh geschossen. Es war mitten im Winter, und seine Hütte ist leer.',A('Er dient einen Monat im Forst',12,-6,6,4,'Er kennt jeden Pfad. Die Försterin hat jetzt einen guten Gehilfen.'),A('Er geht straffrei aus',-14,14,-4,-2,'Im Wald fallen in dieser Woche mehr Schüsse.')),
 C('bruder','npc_gesandter','Ein älterer Bruder','Der Vater ist tot. Er will den ganzen Hof. Sein jüngerer Bruder hat den Alten bis zuletzt gepflegt.',A('Der Ältere erbt nach altem Recht',14,-12,2,-4,'Der Jüngere packt sein Bündel. Der Hof bleibt groß.'),A('Der Jüngere bekommt die Hälfte',-12,10,-4,8,'Zwei halbe Höfe, und an Festtagen ein gemeinsamer Tisch.')),
 C('geruecht','npc_ratsschreiberin','Eine Ratsfrau','„Draußen nennt die Menge eine alte Frau Hexe. Beweise hat niemand, Fackeln schon.“',A('Du stellst dich vor sie',10,14,-18,4,'Die Fackeln sinken langsam. Zwei Fenster gehen in dieser Nacht zu Bruch.'),A('Du nimmst sie in Schutzhaft',-6,-6,12,-4,'Die Straße wird leer. Die Alte fragt, was sie getan hat.')),
 C('muehle','arch_haendler_w','Die Müllerin','Ihr Wehr nimmt den Bauern flussab das Wasser. Ohne Wehr steht die Mühle.',A('Das Wehr wird tageweise geöffnet',4,6,8,-4,'Alle mahlen und gießen weniger, als sie wollten.'),A('Das Wehr bleibt',8,-12,-10,4,'Das Mehl ist billig. Flussab werden die Felder gelb.')),
 C('beichte','npc_vermittler','Ein Mann im Schatten','Er gesteht dir allein, dass er vor Jahren ein Feuer gelegt hat. Ein anderer sitzt dafür ein.',A('Du drängst ihn vor Gericht',18,-8,-6,8,'Eine Zellentür geht auf, eine andere zu.'),A('Du gibst ihm eine Frist',-12,8,6,-10,'Er verspricht es für morgen. Morgen verspricht er es wieder.')),
 C('bote','npc_bote','Ein Bote','Er bringt eine schlechte Nachricht für die Stadt. Der Rat will sie verschweigen.',A('Alle sollen es erfahren',8,4,-16,14,'Es wird laut auf dem Platz. Danach packen viele mit an.'),A('Du schweigst bis nach dem Markt',-6,-4,14,-14,'Der Markttag verläuft ruhig. Am Abend wissen es trotzdem alle.')),
 C('kind','npc_parlamentaer','Ein Reisender','Ein Straßenkind hat seine Börse gestohlen und von selbst zurückgebracht. „Sie war so schwer“, sagt es.',A('Es bekommt einen Platz im Stift',-6,14,2,4,'Es lernt lesen und stiehlt nur noch Äpfel.'),A('Es muss sich entschuldigen',10,-6,2,2,'Der Bestohlene nickt. Das Kind schläft wieder unter der Brücke.'))]);
export const MITTE=50;
export function court(stage,seed){const s=GAMES.gericht.stages[stage-1],r=rng(seed);return {game:'gericht',stage,s,r,list:mix(r,FAELLE).slice(0,s.cases),i:0,m:[MITTE,MITTE,MITTE,MITTE],log:[],after:null,status:'active',message:'Schiebe die Karte nach links oder rechts.'}}
export const caseNow=g=>g.list[g.i]??null;
// what a choice moves, before it is made: the size is shown, the direction is not
export const weight=(g,w)=>w.w.map(v=>Math.round(v*g.s.force*1.35));
export function verdict(g,side){
 const f=caseNow(g);if(g.status!=='active'||!f||!['links','rechts'].includes(side))return null;const w=f[side];weight(g,w).forEach((v,i)=>{g.m[i]=Math.max(0,Math.min(100,g.m[i]+v-(g.s.drift??0)))});g.log.push(f.id+':'+side);g.after=w.after;g.i++;g.message=w.after;
 const low=g.m.findIndex(v=>v<=0),high=g.m.findIndex(v=>v>=100);
 if(low>=0||high>=0){g.status='failed';g.message=low>=0?{recht:'Niemand achtet mehr das Gesetz.',gnade:'Vor deinem Stuhl herrscht nur noch Furcht.',frieden:'Auf den Straßen wird gekämpft.',vertrauen:'Niemand bringt dir mehr einen Fall.'}[SCHALEN[low].id]:{recht:'Das Gesetz erdrückt die Menschen.',gnade:'Jeder tut, was er will, denn alles wird verziehen.',frieden:'Es ist still. Zu still. Niemand wagt mehr zu klagen.',vertrauen:'Sie halten dich für unfehlbar und denken nicht mehr selbst.'}[SCHALEN[high].id]}
 else if(g.i>=g.s.cases){g.status='passed';g.message=w.after+' Der Gerichtstag ist vorüber.'}return w;
}
