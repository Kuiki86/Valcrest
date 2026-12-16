'use strict';
const kit=typeof module==='object'?require('../hextech/circuit'):globalThis.Hextech;
const books=[
 ['LEIFIphysik · Kennlinien','https://www.leifiphysik.de/elektrizitaetslehre/ohmsches-gesetz-kennlinien/grundwissen/kennlinien-von-widerstaenden'],
 ['LEIFIphysik · Reihenschaltung','https://www.leifiphysik.de/elektrizitaetslehre/komplexere-schaltkreise/grundwissen/reihenschaltung-von-widerstaenden'],
 ['LEIFIphysik · Parallelschaltung','https://www.leifiphysik.de/elektrizitaetslehre/komplexere-schaltkreise/grundwissen/parallelschaltung-von-widerstaenden']];
const chapters=[
 {id:'ELE-003',title:'Die stumme Glocke',voice:'Jorin · Glockengießer',sources:[0],
 story:'„Hörst du das? Ich auch nicht. Die Glocke am Lesesaal wartet auf genau 1,5 A. Die Zelle liefert 6 V. Such mir den passenden Inhibitor aus der Schublade.“',
 goal:'Erreiche 1,5 A bei 6 V.',u:6,target:1.5,
 hint:'„Ich schreibe U = R · I in den Gussstaub. Teile beide Seiten durch I. Welche Zahl bleibt für R übrig?“',
 low:'„Die Nadel bleibt vor der Kerbe stehen. Bei gleichem Sphärendruck lässt eine kleinere Inhibition mehr Ätherfluss zu.“',
 high:'„Zu weit! Versuch es mit einer größeren Inhibition. Lass die Zelle, wie sie ist.“',
 win:'„Ein einziger klarer Ton. Jetzt weißt du, warum ich auf jedes Stück seinen Wert ritze.“',
 fact:'Für den idealen ohmschen Inhibitor ist R konstant. Aus U = R · I folgt bei I ≠ 0 die Rechnung R = 6 V / 1,5 A = 4 Ω. Reale Bauteile können sich beim Erwärmen anders verhalten.'},
 {id:'ELE-005',title:'Die zweite Fassung',voice:'Mira · Meisterin der Electrica',sources:[0,1],
 story:'„Jorin hat uns seinen Kristall geliehen. Er verträgt in dieser Prüfung genau 6 V. Hier oben speist die Zelle aber 12 V ein. Setze einen Inhibitor vor den Kristall.“',
 goal:'Am Lichtkristall sollen 6 V anliegen.',u:12,target:6,
 hint:'„Der Kristall hat 4 Ω. Welche Stromstärke braucht er für 6 V? Durch beide Fassungen fließt derselbe Strom.“',
 low:'„Ich messe zu wenig Spannung am Kristall. Am Inhibitor fällt zu viel ab. Verkleinere seinen Widerstand.“',
 high:'„Noch zu viel am Kristall. Der Inhibitor muss einen größeren Anteil der Spannung übernehmen.“',
 win:'„Siehst du die beiden gleichen Anzeigen? Jetzt schreib die Stromstärke neben jede Fassung. Du brauchst dafür nur eine Zahl.“',
 fact:'In der Reihenschaltung fließen durch beide Bauteile je 1,5 A. Die beiden Teilspannungen ergeben zusammen 12 V. Bei gleichen Widerständen entfallen auf jeden 6 V.'},
 {id:'ELE-006',title:'Zwei Wege ins Archiv',voice:'Jorin · Glockengießer',sources:[0,2],
 story:'„Mira will ihre Leselampe zurück. Die Lampe bleibt am ersten Zweig. Für mein Siegel hast du den zweiten. Das Messwerk an der Quelle muss genau 2,25 A anzeigen.“',
 goal:'Stelle den Gesamtstrom auf 2,25 A ein. Die Quelle liefert 6 V.',u:6,target:2.25,
 hint:'„Schau zuerst auf die Lampe. Zieh ihren Strom vom Zielwert ab. Am zweiten Zweig liegen ebenfalls die vollen 6 V an.“',
 low:'„Die Lampe bekommt ihren Anteil. Nur mein Zweig führt noch zu wenig Strom. Welches Stück lässt mehr durch?“',
 high:'„Die Lampe hängt noch an denselben 6 V. Verringere den Strom in meinem Zweig, indem du dort die Inhibition erhöhst.“',
 win:'„Das Siegel springt auf, und Mira liest einfach weiter. Sie hat nicht einmal aufgeblickt.“',
 fact:'Bei der idealen Spannungsquelle liegen an beiden parallelen Zweigen 6 V an. Durch 4 Ω fließen 1,5 A und durch 8 Ω fließen 0,75 A. Die Quelle liefert insgesamt 2,25 A.'}
];
const choices=[2,4,8,12];
function measure(i,r){
 if(!choices.includes(r)||!Number.isInteger(i)||!chapters[i])throw Error('Ungültiger Versuch');
 const c=chapters[i],b=i===2?{...kit.parallel,'2-7':'r'+r}:{...kit.series,'1-2':'r'+r,...(i===0?{'2-7':'wire'}:{})};
 const v=kit.solve(b,c.u),a=v.parts[i===2?'2-7':'1-2'],lamp=i?v.parts[i===2?'1-6':'2-7']:null;
 const value=i===1?Math.abs(lamp.voltage):v.sourceCurrent;
 const result=Math.abs(value-c.target)<1e-8&&v.status==='ok'?'win':value<c.target?'low':'high';
 return {result,limit:v.status==='overload',total:v.sourceCurrent,u:Math.abs(a.voltage),i:Math.abs(a.current),lampU:lamp&&Math.abs(lamp.voltage),lampI:lamp&&Math.abs(lamp.current)};
}
if(typeof module==='object')module.exports={chapters,measure,choices,books};
