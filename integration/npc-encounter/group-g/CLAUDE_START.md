# Gruppe G · Magie und Kulte (ab NPC-032)

Grundlage: Arbeitsliste `../LISTE_NPC_032_BIS_080.md` und der Bildkatalog des Autors (beide 30.12.2026). Jede Familie wird einzeln abgenommen, bevor sie live geht.

- Werte: `variants.json`, im Spiel `data/app/04p-npc-gruppe-g.js`. Test: `node tests/npc-gruppe-g.cjs`, im Browser `tests/npc-gegner-browser.cjs`.
- Bilder: Alle 392 Porträts der Familien 032 bis 080 liegen zugeschnitten in `img/npc/<Nummer>/<variante>_m1.webp` und `_w1.webp` (384 × 384), Prüfsummen in `portrait-manifest.json`. Im Spiel erscheinen sie erst, wenn die Familie gebaut ist.

## NPC-032 Dämonenbeschwörer

- Der Bannkreis kostet einen ganzen Zug und liegt sichtbar auf dem Feld. Der Dämon kommt im nächsten Zug des Beschwörers. Höchstens einer je Beschwörer, höchstens sechs Gegner auf dem Feld.
- Verliert der Beschwörer zwischen zwei Gegnerphasen mindestens ein Viertel seiner LP oder ist er betäubt oder eingefroren, bricht das Ritual. Das Mana ist verloren. Auch Stille und Nullzone brechen es.
- Steht der Dämon schon, zögert er nach einem solchen Schlag einen Zug.
- Stirbt der Beschwörer, ist der Dämon eine Gegnerphase lang frei und greift den Nächsten an, auch andere Gegner. Danach vergeht er. Bei Flucht oder Aufgabe vergeht er sofort.
- Dämonen geben keine Erfahrung und keine Beute. Licht trifft sie 25 % stärker, Weihwasser wirkt wie auf jeden Dämon. Der Beschwörer selbst ist ein Mensch: Auf ihm ist Weihwasser nur Wasser.

| Variante | Anteil | Dämon | Preis | Besonderheit |
|---|---:|---|---|---|
| Impmeister | 35 % | Glutimp (4 + 2 × Stufe LP, 1W6 Feuer, Bewegung 4) | 3 Mana | billig neu zu rufen |
| Höllenbinder | 30 % | Kettenknecht (8 + 3 × Stufe LP, 1W6, Bewegung 2) | 6 Mana | Ketten halten eine Runde fest, Probe auf Stärke, alle drei Runden |
| Paktopferer | 20 % | Aschefresser (6 + 2 × Stufe LP, 1W8 Schatten, Bewegung 3) | 20 % eigene LP, sonst 6 Mana | opfert den Dämon unter der Hälfte der LP und heilt sich um dessen halbe LP |
| Portalknecht | 15 % | Glutimp | 6 Mana | Tor für drei Runden, das nacheinander Imps bringt; wer hineintritt, schließt es |

## Zu den Bildern

- NPC-044 Evakuierer: Die Frau trägt ein Kind auf dem Arm. Als Gegnerin wird dieses Porträt nicht verwendet; der Evakuierer bekommt nur das andere Bild, bis ein neues da ist.
- NPC-052 Drohnenführer: Hologramm und Funkgerät wirken moderner als der Rest von Valcrest. Frage an den Autor.

## NPC-033 bis 037 (Kernideen vom Autor freigegeben am 30.12.2026, 14:52: „Ja“)

- **Kultist** (ab Stufe 1): Ab zwei Kultisten, beim Maskenprediger schon mit einem beliebigen Gefährten, beginnt ein Gesang. Sänger greifen nicht an. Nach zwei Runden haben alle Kultisten +2 Schaden bis zum Ende. Ein Treffer auf einen Sänger bricht ihn für drei Runden; neben einem Sektenwächter braucht es ein Viertel der LP. Akolyth: 15 % weniger körperlicher Schaden. Opferträger: gibt 3 LP und heilt einen anderen Kultisten.
- **Hextech-Psycho** (ab Stufe 3): Jeder Zug bringt eine Ladung mit +1 Schaden. Bei vier leuchten die Felder ringsum, im nächsten Zug entlädt er sich dort (3W6 + halbe Stufe Blitz, Probe auf Geschick halbiert). Er verliert dabei ein Viertel seiner LP und setzt danach aus. Der Überladene beginnt mit zwei Ladungen, trifft zwei Felder weit und mit 4W6.
- **Mönch** (ab Stufe 2): Wechselt alle zwei Züge. Stein: 40 % weniger Schaden. Welle: Wer ihn im Nahkampf trifft, bekommt einmal je Runde einen halben Gegenschlag. Atemmeister heilt sich in der Steinhaltung, der Schweigegriff kostet Mana.
- **Nonne** (ab Stufe 1): Ein Gebet je Zug für 3 Mana, abwechselnd Schutz und Heilung; das nächste steht an ihr. Hospizschwester heilt 2 mehr, Bußschwester zahlt 2 LP für anderthalbfache Wirkung, Glockenschwester betet für bis zu drei mit halber Wirkung, Ordensschwester nimmt Gift, Brand, Blutung, Furcht und Verlangsamung.
- **Feldscher** (ab Stufe 2): Geht zu einem Verwundeten (höchstens 60 % LP) und versorgt ihn bis zu seinem nächsten Zug. Der Verwundete hält still. Schaden am Feldscher bricht ab. Der Amputationschirurg braucht keine Zeit, heilt aber weniger. Der Schienenleger gibt einen Schild dazu, der Seuchenarzt vergiftet.
- Mitläufer in großen Gruppen haben keine eigenen Fähigkeiten, zeigen aber ein Bild ihrer Familie. Mitläufer-Kultisten zählen für den Gesang und bekommen den Bonus.

## NPC-038, 040 und 041 (Kernideen vom Autor freigegeben am 30.12.2026, 15:38: „Ja“)

- **Geistermedium** (ab Stufe 3): Für 4 Mana fährt ein Geist in den stärksten Verbündeten: +2 Schaden. Fällt der Wirt, wechselt der Geist in den nächsten (höchstens vier Felder weit), sonst verweht er. Lichtschaden treibt ihn für drei Runden aus. Stirbt das Medium, verweht er, außer beim Seelenanker. Der Ahne heilt den Wirt um 1W4 je Runde, der Spuk erschreckt beim Einfahren, der Totenlauscher gibt +1 je Gefallenem (höchstens +3), der Seelenanker einen Schild. Ohne Gefährten nimmt das Medium den Geist selbst auf.
- **Zeitwirker** (ab Stufe 4): Der Zeitschlag (4 Mana, 3W6 + halbe Stufe Arkan) markiert das Feld des Helden und die vier daneben und trifft erst in der nächsten Gegnerphase. Es gibt keinen Wurf und keine Probe, Weggehen genügt. Taktbrecher verlangsamt, beim Nachhallrufer trifft er dieselben Felder noch einmal halb, der Augenblickdieb sperrt Waffentechniken für einen Zug, der Sanduhrträger dreht einmal je Kampf seine LP zurück.
- **Gravitationswirker** (ab Stufe 5): Sog zieht den Helden aus drei bis fünf Feldern zwei Felder heran, Abstoß wirft ihn aus der Nähe zwei Felder zurück (3 Mana, 1W8 + Drittel der Stufe, Probe auf Stärke halbiert und lässt nur ein Feld zu). Endet der Stoß an einem Hindernis oder am Rand, kommen 2W6 dazu. Schweremacher verlangsamt, der Schweber weicht jedem fünften Angriff aus, der Impulslenker stößt drei Felder, beim Fallmeister stürzt man.
- **NPC-039 Traumweber** ist zurückgestellt: zu nah am Geheimnis der Hauptgeschichte, eigener Vorschlag an den Autor.
