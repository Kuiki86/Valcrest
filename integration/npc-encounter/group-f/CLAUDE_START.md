# NPC-031 · Barde und Schallschaden

Dieser Entwurf baut auf NPC-030 auf. Er ergänzt die regulären Spielpfade direkt. Die vier Varianten tragen ein Lederwams, eine Waffe und ein Instrument. Die Variante wird einmal beim Auftritt gezogen. Die beiden Präfixe und das Porträt bleiben im Kampfstand erhalten.

| Variante | Anteil | Ausrüstung | Aktionen und Passive |
|---|---:|---|---|
| Minnesänger | 35 % | Laute, Dolch | Erholung heilt verletzte Verbündete innerhalb von drei Feldern drei Runden lang um je 1W4 für insgesamt 5 Mana. Harmonische Resonanz gibt pro Heilung 2 Schild. Mut entfernt Furcht für 3 Mana. |
| Kriegstrommler | 30 % | Kriegstrommel, Kurzschwert | Kriegsmarsch gibt für 6 Mana zwei Runden lang +2 auf Waffenangriffe und +1 Bewegung. Donnerwirbel kostet 5 Mana und verursacht 2W6 Schall im Radius 2. Blutiger Takt gibt nach dem Tod eines Gefährten den übrigen Verbündeten zwei Runden +2 Waffenschaden. |
| Klagensänger | 20 % | Geige, Dolch | Totenklage kostet 5 Mana und bewirkt mit 30 % für zwei Runden Furcht. Dissonanz kostet 4 Mana, verursacht 2W6 Schall und senkt Angriff zwei Runden um 2. Seelenschmerz erhöht eigenen Schaden gegen verängstigte Ziele um 20 %. |
| Narr | 15 % | Flöte, Rapier | Verwirrung, Trugzwilling und Spott. Letztes Lachen erzeugt bei erfolgreichem Ausweichen mit 20 % Ausweichchance ein Trugbild. |

## Freigaben und Auslegung

- Diebisch und romantisch haben unabhängig jeweils 15 % Chance. Beide zusammen treten mit 2,25 % auf. Jeder romantische Barde macht in jedem eigenen Aktionszug ein Kompliment. Musikalische Treffer senken die gespeicherte Initiative des Helden pro Barde um höchstens 5. Der Kampf verwendet weiterhin die reguläre Zugfolge. Kombiniert erschweren die eigenen Stapel die Wahrnehmungsprobe beim Diebstahl dieses Barden. Kein Bewegungsabzug.
- Ätherische Hand verwendet Kern 006 auf Rang I. Diebische Barden zahlen 5 Mana. Diebe mit Taschendiebstahl erhalten einmal pro Kampf 5 reservierte Mana allein für diese Hand. Das normale Mana bleibt unverändert. Die Hand erscheint neben ihrem Besitzer und tut in dieser Runde nichts. Danach muss sie erst zum Helden schweben, bevor sie stehlen kann (Autor 30.12.2026). Sie stiehlt für den Besitzer, dessen Beute nach Niederlage zurückkehrt. Der Kampf gegen eine beschworene Hand bringt keine Ausrüstung.
- Das Gossenkind kann eine erlernte Hand vor dem echten Taschendiebstahl wirken. Als Auslegung gilt volle Griffgeschwindigkeit beim nächsten Versuch innerhalb der Kerndauer. Das Minispiel entscheidet weiterhin. Einmal täglich und nur in den bisherigen Bezirken.
- Schall umgeht magische Schilde einschließlich Reflexion und Lebensbastion, verwendet physische Resistenz und keine zusätzliche Rüstungsreduktion. Sonic Boom bewahrt Kegel, Schub und Desorientierungsprobe. Schallweben bleibt ein Signal.
- Die Instrumente sind tragbare Werkzeuge mit zwei Inventarfeldern und Basiswert 15. Spott senkt als Auslegung den Angriff für einen Zug um 2. Instrumente nehmen an der bestehenden 35-Prozent-Beuteauswahl teil.
- Die 16 Porträts und vier Inventarbilder stehen mit Prüfsummen in portrait-manifest.json. Die Prüfung umfasst die tatsächlichen Laufzeitpfade, die Gewichte, Ausrüstung, Zustände, Beute und Rückkehr nach Laden.

## Prüfungen ab Projektwurzel

```sh
node tests/npc-familien.cjs
node tests/npc-schall.cjs
node tests/npc-barde.cjs
node tests/npc-barde-synergie.cjs
node tests/rc11-host-regression.cjs
node tests/rc11-economy-host-integration.cjs
node --test integration/spellcraft/ports/rank-v.contract.cjs
```

Der Workflow NPC opponents startet zusätzlich den echten Browserlauf in Chromium und WebKit mit allen 124 Varianten und Bildprüfung. Den Entwurf offen lassen. Kein automatischer Merge oder Deployment.
