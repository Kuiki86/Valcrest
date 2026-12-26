/* Die Ratte im Nest (Entscheidung 179): das Verdachtsspiel zur Lehre „Keine Verpfeifer?“.
   Fünf Leute, drei Nächte. Eine Person lügt jede Nacht, eine irrt sich ehrlich in genau einer Nacht, die anderen sagen die Wahrheit.
   Jede Runde wird durchgerechnet: Genau ein Paar aus Ratte und Irrendem passt zu allen Aussagen. Reine Funktionen ohne Uhr;
   data/app/08p-nest.js zeigt und bucht. */
(function(root){'use strict';
const F=Object.freeze,N=5,NAECHTE=3,GEDULD=3;
const ORTE=F([F({n:'Brücke',wo:'an der Brücke'}),F({n:'Kai',wo:'am Kai'}),F({n:'Markt',wo:'auf dem Markt'})]);
/* Erfundene Mitesser am Feuer. Rika, Ole, Fips und Brann sind nie dabei. b: Bild aus dem Spiel. */
const LEUTE=F([
 ['falk','Falk','Falk Dreifinger','lebt vom Kartenspiel','arch_dieb_m'],['sela','Sela','Sela Aschgrau','kennt jedes Fenster im Viertel','arch_dieb_w'],
 ['veit','Veit','Veit Leisetritt','redet nur, wenn man ihn fragt','arch_assassine_m'],['runa','Runa','Runa Halbmond','schläft tagsüber','arch_assassine_w'],
 ['grimm','Grimm','Der alte Grimm','bettelt an der Tempeltreppe','arch_bettler_m'],['trude','Trude','Lumpen-Trude','sammelt, was andere wegwerfen','arch_bettler_w'],
 ['bodo','Bodo','Bodo Pfannkuch','bringt manchmal Reste vom Stand','arch_haendler_m'],['marta','Marta','Marta Zwiebel','lässt bei sich anschreiben','arch_haendler_w'],
 ['hannes','Hannes','Hannes Nagel','flickt der Bande die Bude','arch_handwerker_m'],['fenja','Fenja','Fenja Schraube','repariert alles außer sich selbst','arch_handwerker_w'],
 ['klaas','Klaas','Klaas Anker','wartet auf ein Schiff, das nie kommt','arch_seemann_m'],['swantje','Swantje','Die rote Swantje','schmuggelt nur sonntags','arch_seemann_w']
].map(([id,k,n,r,b])=>F({id,k,n,r,b})));
/* Die Ratte hat einen Grund. an: die Wendung danach, je nachdem, wie der Spieler entschieden hat. */
const GRUENDE=F([
 F({t:w=>`„Die Wache hat meinen Bruder“, sagt ${w}. „Für jeden Namen lassen sie ihn einen Tag früher raus. Was hättest du getan?“`,hart:'Und wenn der Bruder morgen freikäme und beide aus der Stadt verschwinden würden?',mild:'Und wenn wegen dieser Namen ein Unschuldiger im Kerker säße?'}),
 F({t:w=>`„Ich hatte Schulden“, sagt ${w}. „Sie wollten mir die Hand brechen. Da habe ich geredet.“`,hart:'Und wenn niemand von euch deswegen erwischt worden wäre?',mild:'Und wenn es gar keine Schulden gäbe, nur einen Beutel Silber?'}),
 F({t:w=>`„Ihr habt mich nie gefragt, ob ich dazugehöre“, sagt ${w}. „Die Wache schon.“`,hart:'Und wenn das stimmt und du es gewusst hättest?',mild:'Und wenn morgen Nacht der Nächste dafür büßen müsste?'})]);
function zufall(t){let n=2166136261;for(const c of String(t))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let x=Math.imul(n^n>>>15,1|n);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}
/* ---- Aussagen: {a,p,o}. a: ich | er | wir | nicht | allein, p: Person, über die geredet wird, o: Ort ---- */
const WELTEN=[];for(let i=0;i<3**N;i++){const w=[];for(let j=0,x=i;j<N;j++,x=Math.floor(x/3))w.push(x%3);WELTEN.push(w)}
/** Was eine Aussage festlegt: [Person, Ort, war dort?]. Alles davon muss stimmen, sonst ist sie falsch. */
function teile(s,wer){return s.a==='ich'?[[wer,s.o,true]]:s.a==='er'?[[s.p,s.o,true]]:s.a==='wir'?[[wer,s.o,true],[s.p,s.o,true]]:s.a==='nicht'?[[s.p,s.o,false]]:[[wer,s.o,true],...[0,1,2,3,4].filter(p=>p!==wer).map(p=>[p,s.o,false])]}
const stimmt=(s,wer,w)=>teile(s,wer).every(([p,o,da])=>(w[p]===o)===da);
/** Which speakers can be wrong together in one night? Bit i of the index: speaker i is wrong. */
function moeglich(nacht){const l=new Uint8Array(32);for(const w of WELTEN){if(w[nacht.fest.p]!==nacht.fest.o)continue;let m=0;for(let i=0;i<N;i++)if(!stimmt(nacht.s[i],i,w))m|=1<<i;l[m]=1}return l}
/** Every pair of rat and honest mistake that fits all nights shown so far. While nights are missing, the mistake may still come. */
function loesungen(naechte,alle=NAECHTE){const m=naechte.map(moeglich),l=[];for(let r=0;r<N;r++)for(let i=0;i<N;i++){if(i===r)continue;const nie=m.every(x=>x[1<<r]);let einmal=false;for(let k=0;k<m.length&&!einmal;k++)einmal=m[k][1<<r|1<<i]===1&&m.every((x,j)=>j===k||x[1<<r]);if(einmal||naechte.length<alle&&nie)l.push([r,i])}return l}
/** Two statements that cannot both be true: the person it hangs on, or null. „fest“ is the certain fact of the night. */
function widerspruch(nacht,a,b){const t=x=>x==='fest'?[[nacht.fest.p,nacht.fest.o,true]]:teile(nacht.s[x],x);for(const [p,o,d] of t(a))for(const [q,u,e] of t(b))if(p===q&&(d&&e?o!==u:d!==e&&o===u))return{p,zwei:d&&e?[o,u]:null,o};return null}
const STELLEN=['fest',0,1,2,3,4];
const faeden=nacht=>{const l=[];for(let i=0;i<STELLEN.length;i++)for(let j=i+1;j<STELLEN.length;j++)if(widerspruch(nacht,STELLEN[i],STELLEN[j]))l.push([STELLEN[i],STELLEN[j]]);return l};
/* ---- Runde ---- */
function runde(seed){const r=zufall('nest|'+seed),z=n=>Math.floor(r()*n);
 for(let v=0;v<4000;v++){const frei=LEUTE.map((_,i)=>i),leute=[];while(leute.length<N)leute.push(frei.splice(z(frei.length),1)[0]);
  const ratte=z(N);let irrt=z(N-1);if(irrt>=ratte)irrt++;const wann=z(NAECHTE),naechte=[];
  for(let n=0;n<NAECHTE;n++){const w=Array.from({length:N},()=>z(3)),s=[];
   for(let i=0;i<N;i++){const falsch=i===ratte||i===irrt&&n===wann;let x,t=0;do{let p=z(N-1);if(p>=i)p++;const a=['ich','er','er','wir','wir','nicht','allein'][z(7)];x={a,p:a==='ich'||a==='allein'?i:p,o:z(3)}}while(stimmt(x,i,w)===falsch&&++t<60);if(t>=60)break;s.push(x)}
   if(s.length<N)break;const p=z(N);naechte.push({s,fest:{p,o:w[p]}})}
  if(naechte.length<NAECHTE)continue;
  /* Jede falsche Aussage hängt sichtbar an einem Widerspruch, und Jost überführt die Ratte höchstens einmal direkt. */
  const f=naechte.map(faeden);if(!f.every((l,n)=>l.length>=(n===wann?2:1)&&l.length<=5&&l.some(x=>x.includes(ratte))&&(n!==wann||l.some(x=>x.includes(irrt)))))continue;
  if(f.filter(l=>l.some(x=>x[0]==='fest'&&x[1]===ratte)).length>1)continue;
  if(new Set(naechte.flatMap(x=>x.s.map(y=>y.a))).size<4)continue;
  const l=loesungen(naechte);if(l.length!==1)continue;
  if(new Set(loesungen(naechte.slice(0,1)).map(x=>x[0])).size<3||new Set(loesungen(naechte.slice(0,2)).map(x=>x[0])).size<2)continue;
  return{seed:String(seed),leute,naechte,ratte,irrt,wann,grund:z(GRUENDE.length),nacht:0,offen:0,geduld:[GEDULD,GEDULD,GEDULD],faeden:[[],[],[]],gefragt:[null,null,null],marken:{}}}
 return null}
const person=(g,i)=>LEUTE[g.leute[i]],name=(g,i)=>person(g,i).k;
function satz(g,s,wer){const n=name(g,s.p),wo=ORTE[s.o].wo;return s.a==='ich'?`Ich war die ganze Nacht ${wo}.`:s.a==='er'?`${n} war ${wo}.`:s.a==='wir'?`${n} und ich waren zusammen ${wo}.`:s.a==='nicht'?`${n} war nicht ${wo}.`:`Ich war ${wo}, und sonst keiner von uns.`}
const fest=(g,n)=>{const f=g.naechte[n].fest;return`${name(g,f.p)} war ${ORTE[f.o].wo}.`};
/** Lay two statements side by side. A real contradiction becomes a thread, a wrong guess costs patience. */
function lege(g,a,b){const n=g.nacht;if(a===b||![a,b].every(x=>STELLEN.includes(x)))return null;const k=STELLEN.indexOf(a)<STELLEN.indexOf(b)?[a,b]:[b,a];if(g.faeden[n].some(x=>x[0]===k[0]&&x[1]===k[1]))return{g,schon:true,w:widerspruch(g.naechte[n],a,b)};if(g.geduld[n]<1)return null;
 const w=widerspruch(g.naechte[n],a,b);return w?{g:{...g,faeden:g.faeden.map((l,i)=>i===n?[...l,k]:l)},w}:{g:{...g,geduld:g.geduld.map((x,i)=>i===n?x-1:x)},w:null}}
const warum=(g,w)=>{const n=name(g,w.p);return w.zwei?`${n} kann nicht ${ORTE[w.zwei[0]].wo} und ${ORTE[w.zwei[1]].wo} gewesen sein.`:`Entweder war ${n} ${ORTE[w.o].wo} oder nicht.`};
/** One question a night. Who was honestly mistaken admits the doubt; the rat never does. */
function frage(g,i){const n=g.nacht;return Number.isInteger(i)&&i>=0&&i<N&&g.gefragt[n]===null?{...g,gefragt:g.gefragt.map((x,j)=>j===n?i:x)}:null}
const zweifel=(g,n,i)=>i===g.irrt&&n===g.wann;
function geh(g,n){return Number.isInteger(n)&&n>=0&&n<NAECHTE&&n<=g.offen+1?{...g,nacht:n,offen:Math.max(g.offen,n)}:null}
function marke(g,i){if(!Number.isInteger(i)||i<0||i>=N)return null;const m={...g.marken},x=m[i];if(!x)m[i]='gut';else if(x==='gut')m[i]='arg';else delete m[i];return{...g,marken:m}}
const trefferNaechte=(g,i)=>g.faeden.map((l,n)=>l.some(x=>x.includes(i))?n:-1).filter(n=>n>=0);
/** The verdict needs both names. */
const werte=(g,ratte,irrt)=>({ratte:ratte===g.ratte,irrt:irrt===g.irrt,ok:ratte===g.ratte&&irrt===g.irrt});
function echt(g,seed){const a=runde(seed);return!!a&&!!g&&a.ratte===g.ratte&&a.irrt===g.irrt&&g.offen===NAECHTE-1&&JSON.stringify(a.naechte)===JSON.stringify(g.naechte)}
const RN=['I','II','III'];
/** Proof by contradiction for one innocent: what would have to be true if this one were the rat? */
function entlastet(g,c){if(c===g.ratte)return null;const m=g.naechte.map(moeglich),n=name(g,c),allein=m.map(x=>x[1<<c]===1),mit=m.map(x=>[0,1,2,3,4].some(i=>i!==c&&x[1<<c|1<<i])),wahr=m.findIndex(x=>!x.some((v,k)=>v&&k>>c&1)),schlecht=[0,1,2].filter(k=>!allein[k]);
 if(wahr>=0)return`In Nacht ${RN[wahr]} sagt ${n} beweisbar die Wahrheit. Die Ratte lügt aber jede Nacht.`;
 const doppelt=schlecht.find(k=>!mit[k]);if(doppelt!==undefined)return`Angenommen, ${n} wäre die Ratte. Dann müssten in Nacht ${RN[doppelt]} noch mindestens zwei andere falschliegen. Es irrt sich aber nur einer.`;
 if(schlecht.length>1)return`Angenommen, ${n} wäre die Ratte. Dann müsste in ${schlecht.length>2?'allen drei Nächten':'Nacht '+schlecht.map(k=>RN[k]).join(' und in Nacht ')} noch jemand falschliegen. Geirrt hat sich aber nur einer, und nur in einer Nacht.`;
 return`Angenommen, ${n} wäre die Ratte. Dann hätte sich in keiner Nacht jemand geirrt. Einer hat sich aber geirrt.`}
const wendung=(g,u)=>GRUENDE[g.grund][u==='jagen'?'hart':'mild'];
const WISSEN=F({t:'Beweis durch Widerspruch',x:'Man nimmt etwas an und prüft, was daraus folgt. Kommt dabei ein Widerspruch heraus, war die Annahme falsch. So beweist man in der Mathematik zum Beispiel, dass die Wurzel aus 2 kein Bruch ist.'});
const T=F({n:'Die Ratte im Nest',lehrer:'Zinken-Jost',
 anfang:'Zinken-Jost wirft einen Ast ins Feuer. „Dreimal war die Wache vor uns da. Jemand hier isst unser Brot und verkauft unsere Namen. Ich habe alle fünf gefragt, wo sie waren. Hör zu, und leg die Sätze nebeneinander.“',
 regeln:F(['Eine Person ist die Ratte. Sie lügt jede Nacht.','Eine Person irrt sich, ehrlich und nur in einer der drei Nächte.','Die anderen drei sagen immer die Wahrheit.','Jeder war in einer Nacht nur an einem Ort: Brücke, Kai oder Markt.']),
 rat:'„Schreien kann jeder“, sagt Jost. „Such die Sätze, die nicht zusammenpassen.“',
 zweifel:n=>`${n} zögert. „Es war dunkel. Beschwören würde ich es nicht.“`,sicher:n=>`${n} sieht dich an. „So war es. Frag, wen du willst.“`,
 geschafft:'Jost nickt langsam. „Du hast nicht geraten. Du hast die Sätze reden lassen.“',
 falsch:n=>`${n} steht auf und geht, ohne ein Wort. Jost flucht leise. „Das war niemand von denen, die lügen. Bei einem Verdacht reicht dein Gefühl nicht.“`,
 halb:n=>`„Die Ratte hast du“, sagt Jost. „Aber ${n} hat sich nicht geirrt. Wer die Lüge findet und den Irrtum nicht, hängt irgendwann den Falschen.“`,
 frage:'Jost hat die Ratte in die Bogennische gezogen, weg von den anderen. Noch weiß es keiner außer euch dreien.',
 gleich:'„Bleibst dabei“, sagt Jost. „Gut. Wer schweigt, soll wissen, warum. Und wer redet, auch.“',
 anders:'„Siehst du“, sagt Jost. „Keine Verpfeifer, das sagt sich leicht. Bis du weißt, wen das Schweigen schützt.“',
 erzaehlt:'Fünf Leute sitzen am Feuer unter der Brücke, und einer davon hat euch verkauft. Du legst ihre Sätze nebeneinander, bis zwei nicht mehr zusammenpassen, und dann noch zwei.',
 ende:'Jost ritzt ein Zeichen in den Brückenpfeiler: ein offenes Auge. „Das bist jetzt du“, sagt er.'});
const api={N,NAECHTE,GEDULD,ORTE,LEUTE,GRUENDE,STELLEN,RN,WISSEN,T,WELTEN,teile,stimmt,moeglich,loesungen,widerspruch,faeden,runde,person,name,satz,fest,lege,warum,frage,zweifel,geh,marke,trefferNaechte,werte,echt,entlastet,wendung};
if(typeof module==='object'&&module.exports)module.exports=api;root.ValcrestNest=api;
})(typeof globalThis!=='undefined'?globalThis:this);
