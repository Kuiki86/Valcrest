/* Wer für dich kommt (Entscheidung 208): der Höhepunkt zu den Lehren der Straße. Jede gemeisterte Lehre bringt einen Menschen in die Gasse.
   Hier steht nur, wer kommt, in welcher Reihenfolge und mit welchen Worten; den Kampf führt data/app/08x-kommt.js. Fips holt Hilfe und kämpft nie. */
(function(root){'use strict';
const F=Object.freeze,PLATZ=3,RUNDEN=3,WELLEN=F([3,4,4]);
/* lehre: Schlüssel in S.gasse.lehren. tat: was er tut, wenn er ankommt. b: Bild, falls die Person noch kein eigenes hat. */
const H=(id,b,lehre,n,tat,kommt,mehr={})=>F({id,b,lehre,n,tat,kommt,hp:1,w:F([1,8]),...mehr});
const HELFER=F([
 H('ratte','arch_bettler_w','brot','Mutter Ratte','guertel','Mutter Ratte schlurft aus dem Dunkeln, als ginge sie zum Markt. „Vier Finger“, sagt sie, und dann rutscht jemandem die Hose.',{hp:.7,w:F([1,6])}),
 H('rika','arch_dieb_w_2','luege','Rika Zwirn','luege','„Die Wache! Hinter euch!“, brüllt Rika. Da ist keine Wache. Da ist nur Rika.'),
 H('ole','arch_seemann_m_3','wieder','Ole Kettenbrecher','schild','Ole stellt sich vor dich, breit wie ein Tor. „Man sieht sich wieder“, sagt er.',{hp:1.4}),
 H('jost','arch_bettler_m_2','nest','Zinken-Jost','zeigen','„Der da hinkt links“, sagt Zinken-Jost hinter dir, als säße er noch am Feuer.',{hp:.7,w:F([1,6])}),
 H('lin','arch_dieb_w','fallen','Krähe Lin','ziegel','Oben auf der Dachkante hockt Krähe Lin. Der erste Ziegel fällt, dann sie selbst.',{hp:.8}),
 H('topf','arch_bettler_m','topf','Einer vom Topf','decke','Einer, der mit dir um den Topf saß, drückt dir einen heißen Becher in die Hand. „Heute legen wir für dich ein.“'),
 H('karren','arch_handwerker_m_6','helfen','Der Mann vom Karren','karren','Räder rumpeln. Der Mann vom Lumpenmarkt schiebt seinen Karren mitten in die Plünderer. „Du hast damals angefangen“, keucht er.'),
 H('brann','arch_handwerker_m','streit','Meister Brann','hammer','Meister Brann kommt mit dem Hammer aus der Werkstatt. „Geredet haben wir schon“, sagt er. „Jetzt wird gearbeitet.“',{hp:1.3,w:F([1,10])}),
 H('darg','arch_handwerker_m_2','schlag','Grubenwolf Darg','doppelt','Grubenwolf Darg lässt die Knöchel knacken. „Wehren“, sagt er. „Und aufhören, wenn es vorbei ist. In der Reihenfolge.“',{hp:1.2})]);
const kennt=id=>HELFER.find(x=>x.id===id)||null;
/** Who comes: one person for every mastered lesson, in a fixed order. „brot“ counts once all three cases are done. */
const wer=(lehren,brotFertig)=>HELFER.filter(h=>h.lehre==='brot'?!!brotFertig:!!lehren&&Object.prototype.hasOwnProperty.call(lehren,h.lehre)&&lehren[h.lehre]===1).map(h=>h.id);
/** The next one for a free place; never more than three at once. „da“ are those standing on the field. */
const naechster=(warten,da)=>da<PLATZ&&warten.length?warten[0]:null;
/** With people waiting, whoever stood three rounds makes room, the longest first and only one a round. */
const abloesen=(da,warten,runde)=>warten.length&&da.length>=PLATZ?da.filter(x=>runde-x.seit>=RUNDEN).sort((a,b)=>a.seit-b.seit)[0]?.id??null:null;
const werte=(id,stufe)=>{const h=kennt(id),L=Math.max(1,Math.floor(stufe)||1);return h&&{hp:Math.max(6,Math.round((16+L*3)*h.hp)),ac:12,atk:4+Math.floor(L/2),plus:Math.floor(L/3),w:h.w}};
const T=F({n:'Allein in der Gasse',
 anfang:'Oben am Platz brennt eine Barrikade. Hier unten ist es dunkel, und wo alle fort sind, kommen die Plünderer. Du hörst sie, bevor du sie siehst: ein Dutzend, vielleicht mehr. Hinter dir sind die Türen der Leute, die nicht weglaufen konnten. Vor dir ist niemand.',
 warnung:'Das wird ein schwerer Kampf gegen drei Gruppen hintereinander. Unterliegst du, stirbst du nicht und verlierst nichts. Du kannst es an einem anderen Abend wieder versuchen.',
 ruf:'Irgendwo hinter den Dächern ruft eine helle Stimme deinen Namen. Fips. Er rennt von Tür zu Tür.',
 leer:'Irgendwo ruft Fips deinen Namen von Tür zu Tür. Keine geht auf.',
 welle:F(['','Aus der Seitengasse kommen die Nächsten.','Jetzt kommt der, auf den sie gewartet haben.']),
 geht:n=>`${n} tritt zurück und macht den Nächsten Platz.`,
 faellt:n=>`${n} geht zu Boden und wird in einen Hauseingang gezogen. Es ist nichts Schlimmes.`,
 verloren:'Du gehst zu Boden. Als du die Augen aufmachst, sitzt Fips neben dir und hält deinen Kopf. Die Plünderer sind weitergezogen, und in der Gasse hat keiner etwas Schlimmeres als blaue Flecken.',
 gewonnen(l){const n=l.length;return n===0?'Der Letzte rennt. Dann ist es still. Niemand ist gekommen, und du hast trotzdem gestanden. Hinter dir geht eine Tür auf, nur einen Spalt.':`Der Letzte rennt. Dann ist es still. Du drehst dich um, und da ${n===1?'steht noch jemand: '+l[0]:'stehen sie: '+l.slice(0,-1).join(', ')+' und '+l.at(-1)}. ${n>=7?'Die Gasse ist voll. Keiner sagt, warum er gekommen ist. Du weißt es.':'Keiner sagt etwas Großes. Fips grinst nur und hält sich die Seite vom Laufen.'}`}});
const api={PLATZ,RUNDEN,WELLEN,HELFER,T,kennt,wer,naechster,abloesen,werte};
if(typeof module==='object'&&module.exports)module.exports=api;root.ValcrestKommt=api;
})(typeof globalThis!=='undefined'?globalThis:this);
