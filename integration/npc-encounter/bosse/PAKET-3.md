# Bosse, Paket 3: Auswahl des Autors (31.12.2026, 07:23)

„Naevyra aund b; paradox ritter alle; 13. Alle 3“

| Boss | Gewählt |
|---|---|
| Naevyra | A Echte Gefühle (Gesichter mit echten Erinnerungen aus dem Spielstand) · B Die goldenen Ketten (alle lösen, dann kann sie gehen) |
| Der Paradoxritter | A Drei Schatten (nur einer passt zum Anker) · B Das Echo (dein eigener Treffer kommt zurück) · C Die Zuordnung (Sieg ohne Kampf) |
| Gefäß des Dreizehnten | A Die Risse (wachsen je Abschnitt) · B Der Mensch darin (kann loslassen) · C Deine Geschichte hilft (Freunde, Wissen von der Tafel) |

## Regeln, wie gebaut

`data/app/04z-bosse-ende.js`, Test `boss-paket-drei`. Es gilt die Technik aus Paket 1 und 2, auch Entscheidung 241. S = Stufe.

**Naevyra** (Nebengeschichte M05, fünf Abschnitte in deren Reihenfolge)
1. Vertraute Gesichter: Sie trägt das Gesicht eines erwachsenen Bekannten und erzählt eine Erinnerung. Stimmt sie (`mem` dieser Person) oder gehört sie zu jemand anderem? Antworten kostet keine Runde. Richtig: 50 % mehr Schaden in dieser Runde. Falsch: 1W8 + S/3, sie heilt sich. Kennt der Held weniger als zwei Personen mit Erinnerungen, zählt eine Weisheitsprobe.
2. Zerbrochene Herzen (80 %): zwei Trugbilder.
3. Goldene Ketten (60 %): Kettenschlag 2W8 auf eine angesagte Reihe. Drei Ketten am Rand lassen sich lösen, jede macht ihre Hiebe 15 % schwächer.
4. Wahre Gestalt (40 %): 15 % härter.
5. Letzte Versuchung (15 %): Sie wartet zwei Runden, solange der Held sie nicht angreift.

Enden: `befreit` (alle Ketten gelöst), `versiegelt` (Probe), sonst `vernichtet`. Das Spiel trägt das Ende selbst in M05 ein. Minderjährige kommen als Gesicht nie vor.

**Der Paradoxritter** (H32-S05, nur falls es zum Kampf kommt)
- Drei gleiche Gestalten. Der Anker leuchtet in einer Himmelsrichtung, der echte Schatten fällt genau davon weg. Treffer auf falsche Gestalten verpuffen. Nach jedem Zug des Ritters mischen sie sich neu.
- Echo: 60 % des letzten Treffers kehren eine Runde später auf das Feld zurück, von dem er kam. Wer noch dort steht, wird getroffen; wer weggeht, lockt den Ritter hinein.
- Zuordnung: dreimal die richtige Gestalt wählen, statt anzugreifen. Ein Fehler nimmt einen Schritt zurück. Ende `zugeordnet`.

**Gefäß des Dreizehnten** (Endkampf, Portal `kanalisiert`)
- 25 % mehr LP. Risse schlagen in einer, dann zwei, dann drei Reihen aus, 2W8 (+2 je Riss). Ein Feld in Reichweite bleibt immer frei. Jeder Riss lässt es 10 % mehr Schaden nehmen.
- Ab dem zweiten Abschnitt den Menschen ansprechen: Er hält das Gefäß eine Runde auf, alle drei Runden möglich. Nach zwei Erfolgen und im letzten Abschnitt „Lass los!“: Ende `gerettet`.
- Bis zu drei Freunde (Beziehung ab 40, oder in früheren Bosskämpfen gerettet: Tamberlin, Kesh, Wurzelkönig), jeder einmal, einer je Runde: heilt 35 %, schirmt 8 + S und nimmt den Riss weg, schlägt 9 % seiner LP, oder lenkt eine Runde ab.
- Wer die Tafel gelesen hat, findet alle vier Runden die Schwachstelle: 60 % mehr Schaden in dieser Runde.
- Nach dem Sieg setzt das Spiel das Portal auf `besiegt`. Name und Herkunft des Dreizehnten werden nie erklärt.

## Gemessen (je 60 Kämpfe, Stufe 10 und 15, Testheld nur mit Langschwert)

| Boss | ignoriert alles | achtet | gerüstet | friedlicher Weg |
|---|---|---|---|---|
| Naevyra | 47–53 % | 67–82 % | 92–95 % | 62–77 % |
| Paradoxritter | 13–38 % | 58–77 % | 90–93 % | 100 %, wenn man die Schatten richtig liest |
| Gefäß | 3–15 % | 83–88 % | 97–98 % | 75–85 %, mit Freunden 98–100 % |
