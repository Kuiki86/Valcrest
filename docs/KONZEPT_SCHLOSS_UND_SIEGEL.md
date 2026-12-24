# Schlösser und Siegel (Lock & Seal Engine)

Stand 24.12.2026. Grundlage ist der Auftrag „Valcrest – Lock & Seal Engine 1.0“ des Autors. Schritt 1 (Entscheidung 147) und die weiteren Runenkreise (Entscheidung 148) sind gebaut.

## Was es im Spiel schon gab

| Bestand | Wo | Umgang |
|---|---|---|
| Zwei Resonanzverschlüsse, geöffnet per Probe mit dem Resonanzschlüssel | `RC11_RESONANCE_LOCKS`, `S.rc11Locks` | weiter die einzige Quelle für „offen“ |
| Dietrich, +2 Fingerfertigkeit | `IT.dietrich` | wirkt über die Fertigkeit auf die Zeitfenster |
| Trick „Schlossknacker“ bei Zinken-Jost | `TRICKS.schloss` | Übungsschloss als zweiter Weg |
| Siegel des Helden, Siegelbrecher bis Rang +1 | Entscheidung 86 | noch nicht verbunden |
| Türzustände und Truhen der Welt | `data/app/02-speicher-dm.js` | noch nicht verbunden |

## Runen

Alle zwölf gewöhnlichen Runen aus dem Entwurf sind im Spiel: `spaltung`, `echo`, `kette`, `umkehr`, `blutzoll`, `siphon`, `weite`, `stille`, `verzoegerung`, `bindung`, `resonanz`, `ueberladung`. „Harmonie“ ist kein eigener Eintrag. Die Meisterrunen heißen Sphärische Verbindung, Brillanz und Cataclym.

Sie verändern Zauber und werden **nicht** zu Schlossprüfungen, sonst hätte eine Rune zwei Bedeutungen. Wächterrune und Arkane Siegelrune (009) sind Zauber. Die Kreise heißen deshalb anders:

| Entwurf | Name im Spiel | Stand |
|---|---|---|
| Bewegungsrune | Gleichlauf | gebaut |
| Spiegelrune | Spiegel | gebaut |
| Gegenpol-Variante | Gegenpol | gebaut |
| Wächterrune | Wächterbahn | gebaut |
| Sphärenrune | Sphärensprung | gebaut |
| Puls, Trägheit, Umkehr, Erinnerung, Schleier, Doppelgänger, Zeit, Resonanz, Chaos | – | nicht freigegeben |

## Ideen für die Ränge IV und V (Autor, 24.12.2026, noch nicht gebaut)

| Idee des Autors | Gilt für | Vorschlag zur Umsetzung |
|---|---|---|
| Höheres Tempo und dazu ein kleinerer Zielbereich | alle Synchronkreise | beides steigt mit dem Rang, aber nie so weit, dass der Bereich schmaler als eine Fingerkuppe wird |
| Außen kreisende Objekte feuern 2 Sekunden lang einen Strahl in eine Bucht | Wächterbahn | „Lauerer“: Die Bucht glüht vor dem Schuss auf, dann ist sie 2 Sekunden lang nicht sicher |
| Bereiche, die an- und ausgehen und verlangsamen | Wächterbahn, Labyrinth | „Schlickrune“: Abschnitt der Bahn, im Takt an und aus, eingeschaltet halbes Tempo |
| Der Kristall in der Mitte wechselt die Farbe, der eigene muss rechtzeitig folgen, ohne den Bereich zu verlassen | Synchronkreise | „Farbwechsel“: Tippen mit dem zweiten Finger oder Leertaste; jede Farbe hat zusätzlich eine eigene Form |

Für alle gilt: Jede Gefahr kündigt sich an, jede erzeugte Bahn wird vorher durchgespielt und ist ohne Treffer zu schaffen, die Bildrate ändert die Schwierigkeit nicht. Farbe ist nie das einzige Zeichen.

## Nächste Schritte, jeweils nach Freigabe

1. Ränge IV und V mit vier und fünf Kreisen und den Ideen oben.
2. Truhen und Türen der Welt, zuerst an festen Orten. Der Spielleiter erfindet keine Schlösser und öffnet keine.
3. Siegelbrecher und eigene Siegel anbinden.

## Offene Entscheidungen

- Sollen Dietriche verschleißen oder brechen?
- Bekommt ein Schloss von sich aus Beute, oder nur, was der Ort schon hat?
- Was passiert bei Fehlern an echten Schlössern: nichts, Lärm und Wache, oder eine Falle?
