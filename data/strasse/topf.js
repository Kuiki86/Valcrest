/* Der volle Topf (Entscheidung 198): das Spiel zur ersten Lehre der Straße. Vier Leute, sechs Abende, ein Topf: Jeder legt verdeckt 0 bis 5 Kupfer hinein,
   Rika legt die Hälfte drauf, und alle bekommen gleich viel zurück. Einer knausert, die anderen richten sich nach dem, was sie am Vorabend gesehen haben.
   Reine Funktionen ohne Uhr; data/app/08v-lehren.js zeigt und bucht. */
(function(root){'use strict';
const F=Object.freeze,ABENDE=6,HAND=5,ZIEL=35,klemm=n=>Math.max(0,Math.min(HAND,n));
const LEUTE=F([['lasse','Lasse','arch_handwerker_m_3'],['piet','Piet','arch_handwerker_m_4'],['hein','Hein','arch_handwerker_m_5'],['rolf','Rolf','arch_dieb_m_3'],['gerd','Gerd','arch_bettler_m_2'],['frieda','Frieda','arch_haendler_w_2'],['resi','Resi','arch_druide_w_2'],['nele','Nele','arch_druide_w_5']].map(([id,k,b])=>F({id,k,b})));
function zufall(t){let n=2166136261;for(const c of String(t))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let x=Math.imul(n^n>>>15,1|n);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}
/* ---- Runde ---- */
/** geiz: wer knausert. stimmung: Kränkung (−) je Person. einsicht: ab wann der Knauser mitmacht. */
function runde(seed){const r=zufall('topf|'+seed),z=n=>Math.floor(r()*n),a=LEUTE.map((_,i)=>i);for(let i=a.length-1;i>0;i--){const j=z(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return{seed:String(seed),leute:a.slice(0,3),geiz:z(3),start:[3+z(2),3+z(2),3+z(2)],i:0,rest:0,geld:[0,0,0,0],kalt:[0,0,0],einsicht:false,gelegt:[],gesehen:[],wort:true,status:'da',log:[]}}
const person=(g,i)=>LEUTE[g.leute[i]],name=(g,i)=>person(g,i).k;
/** What the others put in tonight. They follow what the rest gave last time; the miser gives one coin at most until someone talks to him. */
function andere(g){const vor=g.gelegt.at(-1);return[0,1,2].map(i=>{if(i===g.geiz&&!g.einsicht)return g.i===0?1:g.i%2;if(!vor)return g.start[i];const l=vor.filter((_,j)=>j!==i+1),m=l.reduce((a,b)=>a+b,0)/l.length;return klemm(Math.round(m+(i===g.geiz?0:.7))-g.kalt[i])})}
/** One evening: the pot grows by half and is shared evenly; eighths stay in the pot. */
function lege(g,n){if(g.status!=='da'||!Number.isInteger(n)||n<0||n>HAND)return null;const l=[n,...andere(g)],topf=l.reduce((a,b)=>a+b,0),voll=topf*3+g.rest,teil=Math.floor(voll/8),i=g.i+1;
 return{g:{...g,i,rest:voll%8,geld:g.geld.map((x,j)=>x+HAND-l[j]+teil),gelegt:[...g.gelegt,l],wort:true,status:i>=ABENDE?'aus':'da',log:[...g.log,['l',n]]},topf,teil}}
/** Between two evenings the hero may do one thing: look into one hand, or have a word with someone. */
function schau(g,i){if(g.status!=='da'||!g.i||!g.wort||![0,1,2].includes(i))return null;const n=g.gelegt.at(-1)[i+1];return{g:{...g,wort:false,gesehen:[...g.gesehen,[g.i,i,n]],log:[...g.log,['s',i]]},n}}
function rede(g,i){if(g.status!=='da'||!g.i||!g.wort||![0,1,2].includes(i))return null;const recht=i===g.geiz&&!g.einsicht;return{g:{...g,wort:false,einsicht:g.einsicht||recht,kalt:g.kalt.map((x,j)=>j===i&&!recht?x+2:x),log:[...g.log,['r',i]]},recht}}
const gelungen=g=>g.status==='aus'&&g.geld.every(x=>x>=ZIEL);
const letzter=g=>g.gelegt.at(-1),reichster=g=>g.geld.indexOf(Math.max(...g.geld));
function spiel(g,log){for(const [w,n] of log){const r=w==='l'?lege(g,n):w==='s'?schau(g,n):w==='r'?rede(g,n):null;if(!r)return null;g=r.g}return g}
/** Played again from the seed, the same moves must lead to the same purses. */
function echt(g,seed){if(!g||!Array.isArray(g.log)||g.log.length>ABENDE*2||!g.log.every(x=>Array.isArray(x)&&x.length===2))return false;const a=spiel(runde(seed),g.log);return!!a&&gelungen(a)&&JSON.stringify(a.geld)===JSON.stringify(g.geld)}
const FRAGE='Beim Teilen der letzten Kohlen wird es laut. Ole hat doppelt gearbeitet und will den größeren Anteil. Die Neue lag krank und hat nichts beigetragen.';
const WENDUNG=F({gleich:()=>'Und wenn die Neue gar nicht krank war?',arbeit:()=>'Und wenn sie gern gearbeitet hätte, aber nicht aufstehen konnte?',not:()=>'Und wenn die Neue gar nicht krank war?'});
const WISSEN=F({t:'Der gemeinsame Topf',x:'Forscher lassen Leute um einen solchen Topf spielen. Etwa jeder Zweite gibt so viel, wie die anderen geben, ungefähr jeder Dritte gibt nichts. Darum wird der Topf oft von Runde zu Runde leerer. Dürfen alle miteinander reden, bleibt er eher voll.'});
const T=F({n:'Der volle Topf',lehrer:'Rika Zwirn',
 anfang:'Rika stellt einen leeren Topf auf die Kiste. „Es wird kalt, und jeder von euch braucht eine Decke. Eine Decke kostet 35 Kupfer. Allein hat die keiner bis zum Wochenende. Zusammen schon, wenn keiner knausert.“',
 regeln:F(['Jeder bekommt am Abend 5 Kupfer und legt verdeckt 0 bis 5 davon in den Topf.','Rika legt die Hälfte drauf. Dann wird alles gleich geteilt, auch an den, der nichts gegeben hat.','Nach jedem Abend darfst du eine Sache tun: jemanden bitten, die Hand zu öffnen, oder mit jemandem reden.','Einer knausert von Anfang an. Die anderen geben ungefähr so viel, wie sie von den übrigen erwarten.','Wer zu Unrecht angesprochen wird, ist gekränkt und gibt weniger.','Geschafft ist es, wenn nach sechs Abenden alle vier 35 Kupfer haben.']),
 recht:n=>`${n} wird rot. „Ich dachte, es merkt keiner.“ Dann, leiser: „Ist gut. Ab morgen richtig.“`,
 unrecht:n=>`${n} starrt dich an. „Ich? Ich habe gegeben wie alle.“ Den Rest des Abends sagt ${n} nichts mehr.`,
 schon:n=>`${n} nickt. „Das haben wir doch geklärt. Traust du mir immer noch nicht?“`,
 geschafft:'Rika zählt nach und klappt den Topf zu. „Viermal eine Decke. Den Rest bekommt Fips für seine Suppe.“',
 verfehlt:'Rika sieht in den Topf und dann in die Runde. „Das reicht nicht für alle. Noch mal von vorn. Diesmal mit Reden.“',
 gleich:'„Dann ist das deine Rechnung“, sagt Rika. „Sag sie laut, bevor geteilt wird. Nicht danach.“',
 anders:'„Siehst du?“, sagt Rika. „Du teilst nicht nach dem Topf. Du teilst danach, was du über die Leute weißt.“',
 erzaehlt:'Sechs Abende sitzt du mit drei anderen um Rikas Topf. Jeder legt verdeckt hinein, was er geben will, und jeder rechnet im Stillen mit.',
 ende:'Rika drückt dir den leeren Topf in die Hand. „Abwaschen“, sagt sie. „Auch das gehört dazu.“'});
const api={ABENDE,HAND,ZIEL,LEUTE,WISSEN,T,WENDUNG,FRAGE,runde,person,name,andere,lege,schau,rede,gelungen,letzter,reichster,spiel,echt};
if(typeof module==='object'&&module.exports)module.exports=api;root.ValcrestTopf=api;
})(typeof globalThis!=='undefined'?globalThis:this);
