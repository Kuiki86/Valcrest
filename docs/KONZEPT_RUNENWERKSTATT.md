# Konzept: Runenwerkstatt (Siegelmaschine)

Stand: 23.12.2026. **Nur eine Idee für später, nichts davon ist gebaut oder freigegeben.** Der Autor hat zugestimmt, sie festzuhalten (23:38). Alle Zahlen, Namen und Regeln sind Vorschläge.

## Idee

Der Spieler baut auf Sechseckfeldern eine kleine Maschine aus Hextech-Armen und gibt jedem Arm eine Befehlsfolge. Die Arme greifen Runenzeichen, drehen sie, legen sie auf Runenkreise und setzen daraus ein Siegel zusammen. Danach läuft die Maschine, und der Spieler sieht ihr zu.

Vorbild für das Prinzip ist „Opus Magnum“ (Zachtronics). Übernommen wird nur das Prinzip „Abläufe programmieren“. Regeln, Rätsel, Namen, Bilder und Klänge sind eigene.

## Wofür

- Runen haben bisher kein eigenes Spiel. Vorhanden sind der Runenring (kurzes Rätsel), eine Arcana-Lehre mit Runenlaternen (ARC-011) und die Würfelprobe beim Herstellen.
- Abläufe programmieren kommt in keinem anderen Minispiel vor. Die Hextech-Maschine dreht sich um Impuls, das Molekülgitter um Bindungen.
- Heimat ist der **Beruf Runenschreiber**, nicht ein weiteres Extra für Magier. Jede Herkunft kann ihn am Arkanum oder in Messing lernen.

## Bausteine

| Baustein | Wirkung |
|---|---|
| Hextech-Arm | greift, dreht, legt ab; steht fest auf einem Feld |
| Quelle | liefert ein Runenzeichen nach |
| Runenkreis Verbinden | fügt zwei benachbarte Zeichen zusammen |
| Runenkreis Trennen | löst eine Verbindung |
| Runenkreis Umkehren | macht aus einem Zeichen sein Gegenstück |
| Runenkreis Verstärken | hebt ein Zeichen eine Stufe an |
| Ablage | nimmt das fertige Siegel auf |

Befehle: Greifen, Ablegen, links drehen, rechts drehen, warten.

## Handy zuerst

- Ein bis zwei Arme, höchstens acht Befehle je Arm, kleines Feld.
- Spielbar bei 320 und 390 Pixel Breite, Tippziele mindestens 44 Pixel. Alles geht durch Antippen, Ziehen ist nur eine zweite Möglichkeit.
- Start, Pause und Einzelschritt. Bleibt etwas hängen, hält die Maschine an und markiert die Stelle.

## Erster Umfang

Sechs Rätsel in zwei Kammern:

1. **Ein Arm:** drei Rätsel mit Greifen, Drehen, Ablegen und dem ersten Runenkreis.
2. **Zwei Arme:** drei Rätsel, in denen sich die Arme abstimmen müssen.

Jede funktionierende Lösung zählt. Takte und Zahl der Bauteile werden angezeigt und dürfen verbessert werden, bringen aber keine Belohnung. Scheitern kostet nichts.

## Belohnung und Regeln

- Einmal je Rätsel, keine doppelte Belohnung. Vor der Belohnung rechnet das Spiel die Maschine noch einmal nach.
- Vorschlag: Fortschritt im Beruf Runenschreiber und einmalig etwas Runentinte. Das normale Herstellen bleibt, das Minispiel ist nie Pflicht.
- Das Rätsel ersetzt keine praktische Prüfung und schaltet keine Zauber oder neuen Runen frei.
- Keine neue Engine für Runen im Kampf. `rune_permission` bleibt unverändert.
- Der Spielleiter bekommt nur das Ergebnis.

## Technik

Eigenes, reines Rechenmodul nach dem Muster der Hextech-Maschine: gleicher Aufbau und gleiche Befehle ergeben immer denselben Ablauf. Dazu ein Prüfer, der für jedes Rätsel eine bekannte Lösung durchrechnet. Bilder erst nach Freigabe der Rätsel.

## Offene Entscheidungen

1. Belohnung: Berufsfortschritt und Tinte, oder etwas anderes?
2. Zugang: ab Berufsstufe 1, oder erst später?
3. Name: „Runenwerkstatt“ oder „Siegelmaschine“?
4. Sollen Magier ohne den Beruf auch hinein, zum Beispiel über den Unterricht in Runenmagie?

## Wann

Erst wenn die offenen PRs mit neuen Spielinhalten fertig sind. Dann als eigener PR mit Tests und eigener Freigabe.
