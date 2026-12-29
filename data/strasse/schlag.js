/* Der letzte Schlag (Entscheidung 203): das Spiel zur neunten Lehre der Straße. In Dargs Grube wehrt der Held Schläge ab und hört auf, sobald der andere aufhört.
   Es zählen nur die Hände: Eine Faust greift an, eine geballte Pause ist keine, offene Hände sind das Ende. Wer danach noch zuschlägt, rächt sich nur.
   Reine Funktionen ohne Uhr; wie lange ein Augenblick dauert, sagt zeit(). data/app/08v-lehren.js zeigt, misst und bucht. */
(function(root){'use strict';
const F=Object.freeze,RUNDEN=3,FEHLER=3,SEITEN=F(['links','rechts','oben']),TEMPO=F([1700,1400,1150]),RUHIG=1.7;
const GEGNER=F([F({n:'Karl der Kutscher',b:'gegner_typ_schlaeger'}),F({n:'Die rote Hanne',b:'arch_wache_w_2'}),F({n:'Der stille Mats',b:'gegner_typ_schlaeger_2'})]);
/* Was man hört, hilft nicht. Pausen klingen wie ein Ende, das Ende klingt wie ein Angriff. */
const PAUSE=F(['„Ist gut, ist gut!“','„Warte mal …“','„Ich kann nicht mehr!“']),ENDE=F(['„Na los, komm doch!“','„Mach ihn fertig!“, ruft jemand von oben.','„Feigling!“, ruft jemand von oben.']);
function zufall(t){let n=2166136261;for(const c of String(t))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let x=Math.imul(n^n>>>15,1|n);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}
/* ---- Runde ---- */
/** Three bouts of six, eight and ten blows with one, two and three false pauses; open hands close each bout. */
function runde(seed){const r=zufall('schlag|'+seed),z=n=>Math.floor(r()*n),folge=[];for(let k=0;k<RUNDEN;k++){const n=6+k*2,p=new Set();while(p.size<k+1){const x=1+z(n-1);if(!p.has(x-1)&&!p.has(x+1))p.add(x)}let vor='';const l=[];for(let i=0;i<n;i++){if(p.has(i)){l.push({a:'pause',t:z(PAUSE.length)});vor='';continue}let s;do s=SEITEN[z(3)];while(s===vor&&r()<.6);vor=s;l.push({a:s})}l.push({a:'ende',t:z(ENDE.length)});folge.push(l)}
 return{seed:String(seed),folge,k:0,i:0,fehler:0,status:'da',log:''}}
const jetzt=g=>g.status==='da'?g.folge[g.k][g.i]:null,gegner=g=>GEGNER[g.k];
const zeit=(g,ruhig)=>Math.round(TEMPO[g.k]*(ruhig?RUHIG:1));
const WORT=F({links:'l',rechts:'r',oben:'o',stop:'s',nichts:'n'}),TAT=F(Object.fromEntries(Object.entries(WORT).map(([a,b])=>[b,a])));
/** One moment. Blocking the right side parries and answers; in a false pause only the raised guard is right; open hands mean stop. */
function zug(g,x){const s=jetzt(g);if(!s||!Object.hasOwn(WORT,x))return null;const log=g.log+WORT[x];let art;
 if(s.a==='ende')art=x==='stop'?'ende':x==='nichts'?'starr':'rache';else if(s.a==='pause')art=x==='nichts'?'wach':x==='stop'?'frueh':'daneben';else art=x===s.a?'pariert':x==='stop'?'frueh':'getroffen';
 if(art==='rache')return{g:{...g,log,status:'rache'},art};
 const schlecht=['getroffen','frueh','starr','daneben'].includes(art),fehler=g.fehler+(schlecht?1:0);if(fehler>=FEHLER)return{g:{...g,log,fehler,status:'boden'},art};
 if(art==='ende')return{g:{...g,log,k:g.k+1,i:0,fehler:0,status:g.k+1>=RUNDEN?'gut':'da'},art};
 return{g:{...g,log,fehler,i:s.a==='ende'?g.i:g.i+1},art}}
const richtig=g=>{const s=jetzt(g);return!s?null:s.a==='ende'?'stop':s.a==='pause'?'nichts':s.a};
const gelungen=g=>g.status==='gut';
const spiel=(g,log)=>{for(const c of log){const r=Object.hasOwn(TAT,c)?zug(g,TAT[c]):null;if(!r)return null;g=r.g}return g};
function echt(g,seed){if(!g||typeof g.log!=='string'||g.log.length>60)return false;const a=spiel(runde(seed),g.log);return!!a&&gelungen(a)&&gelungen(g)}
const FRAGE='Der Schläger liegt am Boden. Gestern hat er Ole den Arm gebrochen, und er schwört, dass er wiederkommt.';
const WENDUNG=F({gehen:()=>'Und wenn seine Hand gerade zum Messer wandert?',halten:()=>'Und wenn seine Hand gerade zum Messer wandert?',schlagen:()=>'Und wenn er die Hände offen hebt und dich nur ansieht?'});
const WISSEN=F({t:'Wo Notwehr aufhört',x:'Wer angegriffen wird, darf sich so weit wehren, wie es nötig ist, um den Angriff zu beenden. In Deutschland steht das in § 32 des Strafgesetzbuchs. Ist der Angriff vorbei und droht kein neuer Schlag, ist es keine Notwehr mehr. Weglaufen und Hilfe holen ist immer erlaubt.'});
const SAGT=F({pariert:'Abgewehrt.',wach:'Gut gesehen. Die Fäuste waren noch zu.',daneben:'Du schlägst ins Leere und stehst offen da.',getroffen:'Das hat gesessen.',frueh:'Zu früh! Die Fäuste waren noch zu.',starr:'Die Hände sind offen. Hör auf!',ende:'Du lässt die Hände sinken. Es ist vorbei.',rache:'Du hast zugeschlagen, als die Hände schon offen waren.'});
const T=F({n:'Der letzte Schlag',lehrer:'Grubenwolf Darg',
 anfang:'Darg wickelt dir Lappen um die Knöchel. „Schlagen kann jeder“, sagt er. „Aufhören können die wenigsten. Da unten stehen drei, die greifen dich an. Wehr dich. Und wenn es vorbei ist, dann ist es vorbei. Sieh auf die Hände. Nur auf die Hände.“',
 regeln:F(['Kommt eine Faust von links, rechts oder oben, tippe auf diese Seite. So wehrst du ab.','Sind beide Fäuste vor der Brust, ist es nur eine Pause. Tippe nichts und bleib in Deckung.','Sind beide Hände offen, ist der Angriff vorbei. Tippe sofort auf „Aufhören“.','Hör nicht auf das, was gerufen wird.','Drei Fehler, und du liegst am Boden. Schlägst du nach dem Ende noch zu, bricht Darg sofort ab.']),
 geschafft:'Dreimal hast du aufgehört, als es vorbei war. Darg brummt zufrieden. „Den letzten Schlag, den schenkst du dir. Merk dir das. Den schenkst du nicht ihm.“',
 verfehlt:'Darg hält dir die Hand hin und zieht dich hoch. „Noch mal. Und schau auf die Hände, nicht aufs Maul.“',
 rache:'„Halt!“ Darg steht schon zwischen euch. „Die Hände waren offen. Das eben war kein Wehren mehr. Das war Rache.“',
 gleich:'„Dann bleib auch dabei, wenn du wütend bist“, sagt Darg. „Heute warst du es nicht.“',
 anders:'„Eine Hand“, sagt Darg und hält seine hoch. „Mehr braucht es nicht, und alles ist anders. Darum sollst du hinsehen.“',
 erzaehlt:'In Dargs Grube stehst du dreien gegenüber, einem nach dem anderen. Von oben wird gebrüllt, und du siehst nur auf Hände.',
 ende:'Darg wickelt dir die Lappen wieder ab. „Kein Blut dran“, sagt er. „So sehen sie bei den Guten aus.“'});
const api={RUNDEN,FEHLER,SEITEN,TEMPO,RUHIG,GEGNER,PAUSE,ENDE,SAGT,WISSEN,T,WENDUNG,FRAGE,runde,jetzt,gegner,zeit,zug,richtig,gelungen,spiel,echt};
if(typeof module==='object'&&module.exports)module.exports=api;root.ValcrestSchlag=api;
})(typeof globalThis!=='undefined'?globalThis:this);
