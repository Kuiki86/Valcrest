'use strict';
// Decision 21: three mentor dialogues, never a fourth or a numerical solution.
// Prompts stay in the original shared solver; these are teaching explanations.
const levels=Object.freeze(['Denkanstoß','Erkenntnis','Lösungsweg']);
const lines=Object.freeze({
 weigh:Object.freeze([
  'Schau auf den Abstand zur Drehachse. Ein leichtes Gewicht kann weit außen stärker wirken als ein schweres nahe der Mitte.',
  'Für das Gleichgewicht müssen die Drehmomente links und rechts gleich sein. Jedes Drehmoment ist Gewichtskraft mal Hebelarm.',
  'Berechne zuerst das linke Drehmoment. Teile es dann durch die rechte Gewichtskraft und wähle den Haken mit diesem Hebelarm.'
 ]),
 mirror:Object.freeze([
  'Achte auf die Senkrechte zur Spiegelfläche, nicht allein auf die Fläche selbst.',
  'Einfallswinkel und Ausfallswinkel sind gegenüber dem Lot gleich groß. Der einfallende Strahl zeigt entlang der positiven x-Achse.',
  'Zeichne den einfallenden und den gewünschten reflektierten Strahl. Halbiere den Winkel zwischen dem rückwärts verlängerten einfallenden Strahl und der Zielrichtung, um das Lot zu finden. Vergleiche die möglichen Spiegelstellungen.'
 ]),
 nodeRead:Object.freeze([
  'Verfolge die beiden Zweige am Knoten. Der Strom teilt sich dort auf.',
  'Die Ladung verschwindet am Knoten nicht. Die Summe der abfließenden Ströme entspricht dem zufließenden Gesamtstrom.',
  'Ziehe den angegebenen Lampenstrom vom Gesamtstrom ab. Gib den verbleibenden Strom in denselben Skalenstrichen an.'
 ])
});
function dialogue(trial,level,mentorName){
 if(!Object.hasOwn(lines,trial)||!Number.isInteger(level)||level<1||level>3||typeof mentorName!=='string'||!mentorName.trim())throw Error('WORKSHOP_HELP_LEVEL');
 return {level,title:levels[level-1],mentorName,text:lines[trial][level-1]};
}
module.exports={dialogue};
