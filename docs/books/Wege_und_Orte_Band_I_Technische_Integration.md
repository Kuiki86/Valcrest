# Wege und Orte Valcrestis I – Technische Integration

## Kanonische Buchdaten

| Feld | Wert |
|---|---|
| `id` | `book-itinerarium-valcrestis.01-kirchenviertel` |
| Reihe | `wege-und-orte-valcrestis` |
| Band | `01` |
| Titel | `Das Kirchenviertel – Heilige Hallen, dünne Wände` |
| Status | Manuskript und Aquarelltafel vorbereitet; Spielintegration noch offen |
| Primärfundort | Hafenviertel, Gewinnrunde mit Auswahl „Sachpreis“ |
| Bildtafel | `assets/Kirchenviertel_Ortsaquarelle.png` |

## Bestehende Ortskennungen

Die Stadt-Ortsdatenbank enthält bereits die folgenden benannten Orte. Sie sollen unverändert wiederverwendet werden:

| Buchabschnitt | Orts-ID |
|---|---|
| Badehaus der Pilger | `KIR-001` |
| Hospital der Zwölf | `KIR-010` |
| Hilfsstation | `KIR-011` |
| Pilgerherberge | `KIR-015` |
| Hospiz der Barmherzigen | `KIR-025` |
| Armenspeisung | `KIR-024` |
| Bibliothek der Glaubenslehren | `KIR-023` |
| Klosterschule | `KIR-036` |
| Klosterbrauerei | `KIR-028` |
| Weinhaus am Senat | `KIR-101` |
| Haus der Abschriften | `KIR-029` |
| Der Samtene Schleier | `KIR-002` |

`KIR-002` ist bereits ein geheimer Kulturort mit Kartenkoordinaten `x=471.7, y=511.1`. Die narrative Lage bleibt „hinter dem Kreuzgang“. Den bestehenden Ortsnamen und die Ortskennung nicht duplizieren.

## Empfohlener Datenvertrag

### Bibliotheca-Katalog

- Katalog und Index um genau einen Titel erweitern: `count: 42`.
- Der Titel muss in `index.json` und `catalog.json` dieselbe ID besitzen.
- `pageCount` aus dem vorhandenen Buchprojektor bestimmen; kein manuell geschätzter Wert.
- `series` auf `wege-und-orte-valcrestis` setzen und die Serienbezeichnung „Wege und Orte Valcrestis“ im Renderer ergänzen.
- Die Aquarelltafel als lokales Spielasset ausliefern und über das Buchmanifest referenzieren. Keine externe Bild-URL.
- Bandtext und zwölf Bildfelder in der Reihenfolge des Manuskripts abbilden.

### Sachpreis am Hafen

Der bestehende Würfel-/Münz-/Kelch-Modus ist die Goldene Ratte im Gildenring. Er ist nicht der gewünschte Fundort. Für diesen Band einen separaten, örtlich sichtbaren Hafentisch an der **Taverne zum Ertrunkenen König (`HAF-035`)** oder einem ausdrücklich dafür gewählten Hafenort anbinden.

Ablauf:

1. Spieler wählt Einsatz und ein vorhandenes Hafenglücksspiel.
2. Nach einem Sieg erscheint eine Auswahl zwischen Münzgewinn und Sachpreis.
3. „Sachpreis“ vergibt dieses Buch einmal pro Spielstand über eine persistente Besitzkennung, zum Beispiel `S.libOwned[id] = 1`.
4. Kein Sieg, kein Sachpreis; kein unbeabsichtigtes Duplizieren. Ist der Band bereits im Besitz, wird die Sachpreisoption ausgeblendet oder eine vorhandene Ersatzoption angezeigt.
5. Das Buch kann anschließend über die bestehende Bücheroberfläche geöffnet werden. Es darf nicht bloß als Textfund im DM-Prompt erscheinen.

Einsatz, Gewinnwahrscheinlichkeit und Münzsumme bleiben konfigurierbar; der Band fügt keine unbeabsichtigten Änderungen an den existierenden Casinoquoten hinzu.

### Lektüreabschluss und Belohnung

Der vorhandene Ortsbuchleser markiert `S.libRead[id]` bereits beim Öffnen und zeigt aktuell „Lektüre ohne Spielstandbelohnung“. Das reicht für eine Belohnung nach vollständiger Lektüre nicht.

Ergänzung für diesen Band:

- Einen Abschlussknopf **„Band zu Ende gelesen“** am Ende des Buches darstellen.
- Erst dieser bewusste Abschluss setzt `S.libCompleted[id]`.
- Ein idempotenter Award-Pfad vergibt `Gassenwissen +1` dauerhaft einmalig und speichert zusätzlich `S.libRewards[id] = 1`.
- Den Bonus über den bestehenden zentralen Skill-/Probenbonuspfad einrechnen. Keine temporäre Probe, kein zweiter Basiswert und keine Änderung am Gassenwissen durch bloßes Öffnen.
- Vor jeder Mutation Besitzer, aktiven Spielstand und `run_id` prüfen; nach dem Award genau einmal speichern und eine klare Meldung anzeigen.
- Alte Spielstände ohne `libCompleted` oder `libRewards` behandeln die Felder als leer.

### Kartenfreischaltung

- Bei abgeschlossenem Lesen `KIR-002` zum vorhandenen `S.locationKnowledge.discovered` hinzufügen und die existierende `geoRevealSync()`-Funktion aufrufen.
- Die bereits bestehende Alters-/Mature-Schranke im Karten-Reveal beibehalten. Das Buch darf die Schranke nicht umgehen.
- Kartenmarker, Reisezugang und Einladung zum Samtenen Schleier bleiben getrennte Dinge: Das Buch verrät den Kartenort, gewährt aber keine Einladung und keinen Eintritt.
- Die vorhandene Szene-/Gassenlogik bleibt für Zugang und Besuch zuständig.

## Aquarelltafel

Die generierte Tafel ist ein Raster mit zwölf gleich großen Vignetten, ohne Schrift. Reihenfolge von links nach rechts, oben nach unten:

1. Badehaus der Pilger
2. Hospital der Zwölf
3. Hilfsstation
4. Pilgerherberge
5. Hospiz der Barmherzigen
6. Armenspeisung
7. Bibliothek der Glaubenslehren
8. Klosterschule
9. Klosterbrauerei
10. Weinhaus am Senat
11. Haus der Abschriften
12. Der Samtene Schleier

Für die aktuelle Buchausgabe als eine gemeinsame Pergamenttafel verwenden. Beim technischen Einbau nicht so tun, als seien bereits zwölf einzeln zugeschnittene Dateien vorhanden.

## Abnahmebedingungen

- Der neue Katalogtitel lässt sich laden und vom bestehenden Projektor darstellen; Index- und Projektorseitenzahlen stimmen überein.
- Der Titel ist nach einem Gewinn am Hafen nur über die Sachpreiswahl erhältlich.
- Wiederholte Gewinn- und Abschlussaktionen vergeben weder weitere Exemplare noch wiederholt Gassenwissen.
- Das Abschließen der Lektüre markiert `KIR-002` auf der Karte, wenn die Altersfreigabe aktiv ist.
- Ohne Altersfreigabe bleibt `KIR-002` unsichtbar.
- Der Band verleiht keinen Zutritt zum Samtenen Schleier.
- Bildpfad funktioniert offline im Spielpaket.
- Keine anderen Bücher, Belohnungen, Kartenorte oder Casinogewichte ändern.
