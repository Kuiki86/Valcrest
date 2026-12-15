'use strict';
const kit=typeof module==='object'?require('../hextech/circuit'):globalThis.Hextech;
const books=[
 ['LEIFIphysik · Kennlinien','https://www.leifiphysik.de/elektrizitaetslehre/ohmsches-gesetz-kennlinien/grundwissen/kennlinien-von-widerstaenden'],
 ['LEIFIphysik · Reihenschaltung','https://www.leifiphysik.de/elektrizitaetslehre/komplexere-schaltkreise/grundwissen/reihenschaltung-von-widerstaenden'],
 ['LEIFIphysik · Parallelschaltung','https://www.leifiphysik.de/elektrizitaetslehre/komplexere-schaltkreise/grundwissen/parallelschaltung-von-widerstaenden']];
const chapters=[
  {
    "title": "Die stumme Glocke",
    "voice": "Jorin, Glockengießer",
    "story": "„Leise, Lehrling. Seit gestern schläft ein Geist in meiner Glocke. Weck ihn mit einem einzigen klaren Ton, dann verrät er uns, wo Mira steckt.“",
    "goal": "Die Glocke singt bei sechs Funken. Teile die 24 Funken des Siegels gleichmäßig auf die Ringe deines Steins. Wie viele Ringe brauchst du für sechs Funken je Ring?",
    "hint": "„Versuch es mit zwei Ringen. Jeder bekommt zwölf Funken. Das ist doppelt so viel, wie die Glocke braucht. Was passiert, wenn du doppelt so viele Ringe nimmst?“",
    "low": "„Hörst du das tiefe Brummen? Der Kleine schnarcht noch. Löse ein paar Bannringe.“",
    "high": "„Au, meine Ohren! Gleich springt uns das Erz. Binde den Äther mit mehr Ringen.“",
    "win": "Ein silberheller Ton schwebt zwischen den Regalen. Aus der Glocke gähnt eine winzige Stimme. „Mira? Die ist hinter dem Buch, das keinen Schatten wirft.“",
    "id": "ELE-003",
    "sources": [
      0
    ],
    "u": 6,
    "target": 1.5,
    "fact": "Für den idealen ohmschen Inhibitor ist R konstant. Aus U = R · I folgt bei I ≠ 0 die Rechnung R = 6 V / 1,5 A = 4 Ω. Reale Bauteile können sich beim Erwärmen anders verhalten."
  },
  {
    "title": "Das Buch ohne Schatten",
    "voice": "Mira, Hüterin des Archivs",
    "story": "„Da bist du ja. Halt das Buch offen. Die Tinte hier ist aus Mondlicht. Ist der Kristall zu dunkel, bleibt sie unsichtbar. Ist er zu hell, flieht sie ins Pergament.“",
    "goal": "Der Kristall trägt vier Ringe. Jeder Ring bindet den gleichen Anteil am Zauber. Wähle den Stein, mit dem Kristall und Stein je die Hälfte erhalten.",
    "hint": "„Zähl die Ringe beider Fassungen. Hat der Stein weniger Ringe als der Kristall, bekommt der Kristall mehr als die Hälfte.“",
    "low": "„Kaum ein Schimmer. Dein Stein bindet zu viel. Lass dem Mondkristall mehr vom Zauber.“",
    "high": "„Die Buchstaben kriechen schon an den Seitenrand. Wir brauchen einen stärkeren Bannstein.“",
    "win": "Die Tinte kehrt zurück. Ein kleiner, gezeichneter Fuchs schüttelt sich, setzt eine Pfote auf den Rand und springt aus dem Buch. Zwischen seinen Zähnen funkelt ein Schlüssel.",
    "id": "ELE-005",
    "sources": [
      0,
      1
    ],
    "u": 12,
    "target": 6,
    "fact": "In der Reihenschaltung fließen durch beide Bauteile je 1,5 A. Die beiden Teilspannungen ergeben zusammen 12 V. Bei gleichen Widerständen entfallen auf jeden 6 V."
  },
  {
    "title": "Die Spur aus Tinte",
    "voice": "Mira, Hüterin des Archivs",
    "story": "„Der Fuchs hat zwei Spuren gezogen. Die eine nährt das Leselicht, die andere führt zum Schlüsselloch. Der Schlüssel dreht sich erst, wenn durch seine Spur halb so viel Äther fließt wie durch die des Lichts.“",
    "goal": "Das Leselicht trägt vier Ringe und leuchtet mit sechs Funken je Ring. Der Schlüssel braucht die halbe Stärke. Auf seinem Pfad kannst du wieder 24 Funken verteilen.",
    "hint": "„Die Hälfte von sechs sind drei. Wie oft passen drei Funken in den Vorrat von 24? Jede Gruppe braucht einen Ring.“",
    "low": "„Der Schlüssel rührt sich kaum. Weniger Ringe lassen mehr Äther zu ihm durch.“",
    "high": "„Der Schlüssel dreht sich über die Kerbe hinaus. Zügle seinen Ätherfluss mit mehr Ringen.“",
    "win": "Der Schlüssel dreht sich einmal. Hinter dem Bücherregal tut sich ein Tor auf. Der Fuchs sträubt den Schwanz. Von der alten Schutzschrift ist nur ein einzelner goldener Punkt geblieben.",
    "id": "ELE-006",
    "sources": [
      0,
      2
    ],
    "u": 6,
    "target": 2.25,
    "fact": "Bei der idealen Spannungsquelle liegen an beiden parallelen Zweigen 6 V an. Durch 4 Ω fließen 1,5 A und durch 8 Ω fließen 0,75 A. Die Quelle liefert insgesamt 2,25 A."
  }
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
