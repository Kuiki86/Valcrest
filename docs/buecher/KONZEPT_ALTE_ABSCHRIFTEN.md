# Designkonzept: Alte Abschriften

Vorgabe des Autors vom 23.12.2026, gilt für alle späteren Bücher mit Belohnung. Umgesetztes Vorbild: „Flora Venenata – alte Abschrift“ (Herbarium VIII, Echo Giftzahn).

## Grundidee

Die Belohnung wird im Buch erzählt, bevor man sie bekommt. Jede Sonderausgabe trägt am Ende ein eigenes Nachwort, das nur in ihr steht. Es verrät ein Geheimnis zum Thema des Bandes und macht so verständlich, warum der Leser danach etwas Neues kann. Wer das Echo erhält, soll denken: „Natürlich, das stand ja da.“

## Ablauf

1. Die gewöhnliche Ausgabe nennt ein Gerücht über den Fundort der Abschrift.
2. Die Abschrift liegt an einem Ort, der zu Inhalt und Echo passt.
3. Der Leser blättert das ganze Buch durch. Das Nachwort ist das letzte Kapitel.
4. Direkt nach dem letzten Satz folgt „Lektüre abschließen“ und damit das Echo, genau einmal.

## Das Nachwort

- **Stimme:** eine fremde Hand, nicht der Verfasser des Bandes. Sie hat das Wissen selbst gebraucht und darf dem Buch widersprechen.
- **Einstieg:** ein kursiver Satz, der die Seiten als nachträglich hinzugefügt zeigt (andere Tinte, angesengter Rand, loses Blatt).
- **Bild:** ein greifbarer Vergleich trägt die Wirkung. Beim Giftzahn ist es der Zahn der Viper, der zur feinen Rille in der Klinge wird, in der der Pflanzenauszug wartet.
- **Wirkung andeuten:** Jeder Teil des Echos kommt erzählerisch vor, auch der Zufall. „Jeder Treffer kann ein giftiger Biss sein“ steht für eine Chance, nicht für eine Gewissheit.
- **Schluss:** Der Leser wird direkt angesprochen und spürt die Veränderung schon.
- **Umfang:** sechs bis neun kurze Absätze, etwa zwei bis drei Buchseiten auf dem Handy.
- **Stil:** passend zum Band, gut geschrieben, kein Regeltext.

## Beute statt Echo

Eine Abschrift kann statt eines Echos Materialien geben. Dann erzählt das Nachwort, wer sie zwischen die Seiten gelegt hat und warum der Leser sie nehmen darf. Kleine Mengen, passend zum Ort, nie von einem Wesen aus dem Buch erbeutet. Für Bestiarium und Herbarium gilt: Fundstücke, keine Jagd.

## Grenzen

- Keine Spielwerte, Prozente, Echo- oder Skillnamen im Text.
- Der Text verspricht nichts, was das Echo nicht kann. Vor dem Schreiben die gültige Wirkung im Spiel nachsehen, nicht in alten Listen.
- Bekannte Figuren und ihr Schicksal nicht verändern.
- Keine Anleitung, die außerhalb des Spiels brauchbar wäre: keine echten Rezepte, Mengen oder Zubereitungen.
- Skills bleiben an eine praktische Prüfung gebunden (`INTEGRATIONSREGELN.md`).

## Checkliste für eine neue Abschrift

- [ ] Echo gewählt, gültige Wirkung geprüft
- [ ] Fundort passt und steht im Ortsregister
- [ ] Gerücht für die gewöhnliche Ausgabe geschrieben
- [ ] Nachwort nach diesem Konzept geschrieben
- [ ] Eintrag in `special-editions.json` (`rumor`, `rewards`, `locationId`, `afterword`)
- [ ] `tests/sonderausgaben-browser.cjs` angepasst und grün
- [ ] Text und Belohnung dem Autor zur Freigabe vorgelegt

Technik: `integration/squire/BOOK_SPECIAL_EDITIONS.md`.
