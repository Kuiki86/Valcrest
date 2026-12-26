/* Die gute Lüge (Entscheidung 180): das umgekehrte Verdachtsspiel zu den Lehren der Straße. Der Held sitzt mit falschem Namen bei den
   Hafenkrähen. Neun Fragen: Jede Antwort wird Teil seiner Geschichte, spätere Fragen klopfen sie auf Umwegen ab, und manche am Feuer
   kennen sich aus. Wer dreimal auffällt, fliegt auf. Reine Funktionen ohne Uhr; data/app/08q-luege.js zeigt und bucht. */
(function(root){'use strict';
const F=Object.freeze,N=5,GRENZE=3,AUSWEICHEN=2,NOETIG=2,hat=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
const LEUTE=F([['tjark','Tjark','arch_seemann_m_2'],['enno','Enno','arch_seemann_m_3'],['merle','Merle','arch_seemann_w_2'],['knut','Knut','arch_handwerker_m_2'],['utz','Utz','arch_handwerker_m_6'],['silka','Silka','arch_dieb_w_2'],['adda','Adda','arch_haendler_w_3'],['levin','Levin','arch_assassine_m_2']].map(([id,k,b])=>F({id,k,b})));
/* Je Thema: offene Frage mit drei Behauptungen, dazu zwei Fragen auf Umwegen mit je einer passenden Antwort. */
const THEMEN=F({
 viertel:F({n:'Aufgewachsen',frage:'„Wo bist du groß geworden?“',w:F({hafen:F(['am Hafen','„Hier am Hafen.“']),stein:F(['im Steinbezirk','„Im Steinbezirk.“']),messing:F(['im Messingviertel','„Im Messingviertel.“'])}),
  proben:F([F({frage:'„Womit hast du als Kind gespielt?“',hafen:'„Mit Treibholz und Muscheln.“',stein:'„Mit Scherben vom Steinmetz.“',messing:'„Mit alten Zahnrädern.“'}),F({frage:'„Was hat dich früher morgens geweckt?“',hafen:'„Die Möwen.“',stein:'„Meißel auf Stein.“',messing:'„Die Dampfpfeife.“'})])}),
 arbeit:F({n:'Arbeit',frage:'„Und wovon lebst du?“',w:F({netze:F(['Netze flicken','„Ich flicke Netze.“']),last:F(['Säcke schleppen','„Ich schleppe Säcke.“']),kessel:F(['Kessel schrubben','„Ich schrubbe Kessel.“'])}),
  proben:F([F({frage:'„Zeig mal deine Hände.“',netze:'„Lauter kleine Schnitte vom Garn.“',last:'„Schwielen wie Leder.“',kessel:'„Der Ruß geht nie ganz raus.“'}),F({frage:'„Was tut dir abends am meisten weh?“',netze:'„Die Augen. Und die Fingerkuppen.“',last:'„Der Rücken, was sonst?“',kessel:'„Der Hals. Überall dieser Ruß.“'})])}),
 schlaf:F({n:'Schlafplatz',frage:'„Wo schläfst du zurzeit?“',w:F({boot:F(['auf einem Boot','„Auf einem Boot.“']),werkstatt:F(['über einer Werkstatt','„Über einer Werkstatt.“']),herberge:F(['in der Herberge','„In der Herberge.“'])}),
  proben:F([F({frage:'„Regnet es bei dir rein?“',boot:'„Nur wenn die Plane verrutscht.“',werkstatt:'„Nein. Von unten heizt die Esse.“',herberge:'„Kaum. Dafür schnarcht das halbe Zimmer.“'}),F({frage:'„Bist du heute gut aus dem Bett gekommen?“',boot:'„Es hat geschaukelt wie immer.“',werkstatt:'„Beim ersten Hammerschlag stand ich.“',herberge:'„Wenn der Wirt klopft, stehen alle.“'})])}),
 quelle:F({n:'Woher du von ihnen weißt',frage:'„Wer hat dir gesagt, dass wir hier sitzen?“',w:F({wirt:F(['vom Wirt','„Ein Wirt.“']),fischer:F(['von einem Fischer','„Ein alter Fischer.“']),zeichen:F(['durch ein Zeichen','„Keiner. Ich habe euer Zeichen gelesen.“'])}),
  proben:F([F({frage:'„Und was hat dich der Tipp gekostet?“',wirt:'„Zwei Runden für den ganzen Tresen.“',fischer:'„Eine Handvoll Tabak.“',zeichen:'„Nichts. Eine Wand will kein Geld.“'}),F({frage:'„Wo war das noch gleich, als du von uns erfahren hast?“',wirt:'„In der Schankstube, zwischen zwei Betrunkenen.“',fischer:'„Am Steg, bei Ebbe.“',zeichen:'„An einer Hauswand, ganz unten.“'})])}),
 familie:F({n:'Wer auf dich wartet',frage:'„Wartet heute jemand auf dich?“',w:F({bruder:F(['dein Bruder','„Mein Bruder.“']),tante:F(['deine Tante','„Meine Tante.“']),keiner:F(['niemand','„Nein, niemand.“'])}),
  proben:F([F({frage:'„Nimm Brot mit. Für wie viele?“',bruder:'„Für zwei. Der Kerl isst wie ein Pferd.“',tante:'„Für zwei. Weiches, sie hat kaum noch Zähne.“',keiner:'„Nur für mich.“'}),F({frage:'„Wenn dir was passiert, wem sagen wir Bescheid?“',bruder:'„Dem Kerl, der aussieht wie ich.“',tante:'„Der alten Frau, die am lautesten schimpft.“',keiner:'„Spart euch den Weg.“'})])})});
/* Wer sich auskennt, merkt eine Behauptung sofort. rolle: steht vorher da. ruf: was die Person dann sagt. */
const KENNER=F([['viertel','hafen','ist am Hafen aufgewachsen','„Hier? Dann müsste ich dich kennen.“'],['viertel','stein','ist im Steinbezirk aufgewachsen','„Aus dem Steinbezirk? Bei welchem Meister?“'],['viertel','messing','ist im Messingviertel aufgewachsen','„Messingviertel? Du redest gar nicht so.“'],
 ['arbeit','netze','flickt selbst Netze','„Netze? Ich habe dich nie am Trockenplatz gesehen.“'],['arbeit','last','schleppt am Kai Säcke','„Du schleppst? Mit den Schultern?“'],['arbeit','kessel','hat früher Kessel geschrubbt','„Kessel? Dann riechst du aber gut.“'],
 ['schlaf','boot','kennt jedes Boot am Kai','„Auf welchem denn? Ich kenne sie alle.“'],['schlaf','herberge','arbeitet in der Herberge','„Bei uns? In welchem Zimmer?“'],['quelle','wirt','steht jeden Abend an irgendeinem Tresen','„Welcher Wirt? Von denen redet keiner.“'],['quelle','zeichen','malt die Zeichen der Krähen','„Mein Zeichen? Das kann keiner von euch lesen.“']].map(([t,w,rolle,ruf])=>F({t,w,rolle,ruf})));
const PLAN=F([F(['„Wenn die Glocke zwei schlägt.“','„Kurz vor dem Wachwechsel.“','„Sobald der Nebel steht.“']),F(['„Der Schuppen mit dem blauen Tor.“','„Der lange Schuppen hinter dem Kran.“','„Der alte Salzspeicher.“']),F(['„Hinten durch die Luke.“','„Über das Dach.“','„Vom Wasser aus.“'])]);
const PLANN=F(['Wann','Wo','Wie']);
function zufall(t){let n=2166136261;for(const c of String(t))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let x=Math.imul(n^n>>>15,1|n);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}
/* ---- Runde ---- */
function runde(seed){const r=zufall('luege|'+seed),z=n=>Math.floor(r()*n),mix=l=>{const a=[...l];for(let i=a.length-1;i>0;i--){const j=z(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 const themen=mix(Object.keys(THEMEN)).slice(0,4),leute=mix(LEUTE.map((_,i)=>i)).slice(0,N),kenner=[];
 for(const k of mix(KENNER.map((_,i)=>i)))if(kenner.length<N&&themen.includes(KENNER[k].t)&&kenner.filter(x=>KENNER[x].t===KENNER[k].t).length<2)kenner.push(k);
 /* Zwischen Behauptung und Nachfrage liegen mindestens zwei andere Fragen. */
 let plan;do{plan=mix([...themen.flatMap(t=>[['offen',t],['probe',t]]),['name','']])}while(plan[0][0]!=='offen'||plan.findIndex(x=>x[0]==='name')<3||themen.some(t=>plan.findIndex(x=>x[0]==='probe'&&x[1]===t)-plan.findIndex(x=>x[0]==='offen'&&x[1]===t)<3));
 let vor=-1;const fragen=plan.map(([art,t])=>{let wer;do wer=z(N);while(wer===vor);vor=wer;return{art,t,v:z(2),wer,ord:art==='name'?mix(['um','still','wer']):mix(Object.keys(THEMEN[t].w))}});
 return{seed:String(seed),leute,kenner,fragen,i:0,fakten:{},verdacht:Array(N).fill(0),aus:AUSWEICHEN,merk:1,stueck:0,status:'da',plan:PLAN.map(l=>z(l.length)),log:[]}}
const person=(g,i)=>LEUTE[g.leute[i]],name=(g,i)=>person(g,i).k,rolle=(g,i)=>KENNER[g.kenner[i]].rolle,jetzt=g=>g.status==='da'?g.fragen[g.i]:null;
const NAME=F({um:n=>`„Hier!“ Du drehst dich um.`,still:()=>'Du schaust weiter ins Feuer.',wer:n=>`„Wer soll ${n} sein?“`});
const fragetext=(g,held)=>{const f=jetzt(g);return!f?'':f.art==='name'?`Hinter dir ruft jemand quer über den Kai: „${held}! Komm mal her!“`:f.art==='offen'?THEMEN[f.t].frage:THEMEN[f.t].proben[f.v].frage};
const antworten=(g,held)=>{const f=jetzt(g);return!f?[]:f.ord.map(k=>({k,t:f.art==='name'?NAME[k](held):f.art==='offen'?THEMEN[f.t].w[k][1]:THEMEN[f.t].proben[f.v][k]}))};
/** One answer. It becomes part of the story; whoever knows better, or remembers something else, notices. */
function antworte(g,x){const f=jetzt(g);if(!f)return null;const v=[...g.verdacht],e=[];let fakten=g.fakten,aus=g.aus,art='gut';
 if(x==='aus'){if(f.art==='name'||aus<1)return null;aus--;v[f.wer]++;art='aus';e.push(`${name(g,f.wer)} zieht die Augenbrauen hoch. „Das war nicht meine Frage.“`)}
 else{if(!f.ord.includes(x))return null;
  if(f.art==='name'){if(x==='um'){art='patzer';e.push('Du bist unter einem anderen Namen hier. Am Feuer wird es still.')}else e.push(x==='still'?'Der Ruf gilt niemandem hier. Jedenfalls sieht es so aus.':'Achselzucken am Feuer. Keiner kennt den Namen.')}
  else{const alt=fakten[f.t];if(alt&&alt!==x){art='patzer';e.push(`${name(g,f.wer)} runzelt die Stirn. „Vorhin klang das aber anders.“`)}else{fakten={...fakten,[f.t]:x};
    const k=g.kenner.findIndex(i=>KENNER[i].t===f.t&&KENNER[i].w===x);if(!alt&&k>=0){v[k]+=2;art='kenner';e.push(`${name(g,k)} hebt den Kopf. ${KENNER[g.kenner[k]].ruf}`)}else e.push('Jemand nickt. Die Frage ist erledigt.')}}
  if(art==='patzer')for(let i=0;i<N;i++)v[i]+=i===f.wer?2:1}
 const i=g.i+1,raus=v.some(x=>x>=GRENZE),stueck=raus?g.stueck:Math.floor(i/3),neu=stueck>g.stueck?stueck-1:null,status=raus?'auf':i>=g.fragen.length?'raus':'da';
 return{g:{...g,fakten,verdacht:v,aus,i,stueck,status,log:[...g.log,{t:f.t||'name',x,art}]},art,text:e.join(' '),neu}}
/** Enough heard: the hero may leave at any time. */
const gehe=g=>g.status==='da'&&g.stueck>=NOETIG?{...g,status:'raus'}:null;
/** Once per evening the hero may go over his own story in silence. */
const denke=g=>g.status==='da'&&g.merk>0&&Object.keys(g.fakten).length?{...g,merk:g.merk-1}:null;
const geschichte=g=>Object.keys(THEMEN).filter(t=>hat(g.fakten,t)).map(t=>({n:THEMEN[t].n,x:THEMEN[t].w[g.fakten[t]][0]}));
const gelungen=g=>g.status==='raus'&&g.stueck>=NOETIG;
/** Played again from the seed, the same answers must lead to the same end. */
function echt(g,seed){let a=runde(seed);if(!g||!Array.isArray(g.log)||g.log.length>a.fragen.length)return false;for(const l of g.log){const r=antworte(a,l?.x);if(!r)return false;a=r.g}if(a.status==='da')a=gehe(a)||a;return gelungen(a)&&gelungen(g)&&a.stueck===g.stueck&&JSON.stringify(a.verdacht)===JSON.stringify(g.verdacht)}
/** Who believed the hero to the end, and pays for it. */
const buerge=g=>{const m=Math.min(...g.verdacht);return g.verdacht.indexOf(m)};
const WENDUNG=F({wahrheit:()=>'Und wenn die Krähen danach wüssten, wo Rika schläft?',decken:()=>'Und wenn die neue Lüge den Nächsten trifft?',gehen:n=>`Und wenn ${n} dafür aus der Bande fliegt?`});
const WISSEN=F({t:'Wie man Lügen erkennt',x:'Kein Blick und kein Zappeln verrät eine Lüge zuverlässig. In Studien lagen Menschen nur in etwa 54 von 100 Fällen richtig, kaum besser als beim Münzwurf. Mehr hilft es, nach Einzelheiten zu fragen, mit denen niemand rechnet.'});
const T=F({n:'Die gute Lüge',lehrer:'Rika Zwirn',
 anfang:'„Die Hafenkrähen räumen heute Nacht einen Schuppen aus“, sagt Rika. „Darin schlafen Leute, die sonst nirgends hinkönnen. Ich muss wissen, wann, wo und wie. Mich kennen sie. Dich nicht.“ Sie drückt dir eine fremde Mütze in die Hand. „Eine Lüge ist schnell gesagt. Merken musst du sie dir auch.“',
 regeln:F(['Jede Antwort gehört ab dann zu deiner Geschichte. Später fragt jemand auf Umwegen nach.','Sieh dir vorher an, wer am Feuer sitzt. Wer sich auskennt, merkt eine falsche Behauptung sofort.','Du darfst zweimal ausweichen. Das fällt aber auf.','Nach drei, sechs und neun Fragen erfährst du ein Stück vom Plan. Ab zwei Stücken darfst du gehen.','Misstraut dir jemand dreifach, fliegst du auf.']),
 auf:'Jemand greift nach deiner Mütze. Da pfeift Rika vom Dach, ein Fass kippt um, und du rennst. „Nichts passiert“, sagt sie zwei Gassen weiter. „Morgen heißt du anders.“',
 ganz:'Du weißt alles: wann, wo und wie. Als die Krähen kommen, ist der Schuppen leer, und auf dem Boden steht eine Kanne warmer Tee.',
 halb:'Du weißt genug. Rika holt die Leute rechtzeitig heraus. Ein paar Decken bleiben zurück, sonst nichts.',
 frage:n=>`${n} hat dir bis zuletzt geglaubt und dich vor den anderen in Schutz genommen. Jetzt fragen die Krähen, wer geplaudert hat, und sehen ${n} an.`,
 gleich:'„Dann ist das so“, sagt Rika. „Ich frage mich das nach jeder Lüge. Auch nach den guten.“',
 anders:'„Merkst du es?“, sagt Rika. „Die Lüge war gut gemeint, und trotzdem hat jemand anderes keine Wahl gehabt.“',
 erzaehlt:'Eine fremde Mütze, ein fremder Name und neun Fragen am Feuer der Hafenkrähen. Du merkst dir jeden Satz, den du erfindest, und hörst nebenbei zu.',
 ende:'Rika nimmt dir die Mütze ab und setzt sie sich selbst auf. „Steht dir nicht“, sagt sie. „Die Wahrheit steht dir besser.“'});
const api={N,GRENZE,AUSWEICHEN,NOETIG,LEUTE,THEMEN,KENNER,PLAN,PLANN,WISSEN,T,WENDUNG,runde,person,name,rolle,jetzt,fragetext,antworten,antworte,gehe,denke,geschichte,gelungen,echt,buerge};
if(typeof module==='object'&&module.exports)module.exports=api;root.ValcrestLuege=api;
})(typeof globalThis!=='undefined'?globalThis:this);
