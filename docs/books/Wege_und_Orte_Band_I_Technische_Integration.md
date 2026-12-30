# Wege und Orte Valcrestis – Technische Integration der Reihe

## Umfang

Zehn Bände decken alle zehn benannten Stadtbezirke aus der Ortsdatenbank ab. Jeder Band enthält zehn konkrete Orte mit Sterneurteil und Reisendenkommentar. Band I enthält zwölf Orte und den zusätzlichen Eintrag zum Samtenen Schleier. Die neun neuen Bände II–X verwenden zehn jeweils vorhandene Ortskennungen.

## Bände, Fundorte und Buch-IDs

| Band | Bezirk | Buch-ID | Geplanter Fundort | Orts-ID |
|---:|---|---|---|---|
| I | Kirchenviertel | `book-wege-und-orte-valcrestis.01-kirchenviertel` | Hafen-Glücksspiel, Sachpreis nach Sieg | `HAF-035` als Spieltisch-Anker |
| II | Kronhügel | `book-wege-und-orte-valcrestis.02-kronhuegel` | Königliches Museum | `KRH-050` |
| III | Arkanum | `book-wege-und-orte-valcrestis.03-arkanum` | Turmbibliothek | `ARK-013` |
| IV | Gildenring | `book-wege-und-orte-valcrestis.04-gildenring` | Haus der Kartografen | `GIL-023` |
| V | Messingviertel | `book-wege-und-orte-valcrestis.05-messing` | Druckerei der Kronstädter Zeitung | `MES-030` |
| VI | Steinbezirk | `book-wege-und-orte-valcrestis.06-steinbezirk` | Öffentliche Bibliothek | `STE-016` |
| VII | Hafenviertel | `book-wege-und-orte-valcrestis.07-hafen` | Kartenhaus der Kapitäne | `HAF-034` |
| VIII | Hain | `book-wege-und-orte-valcrestis.08-hain` | Haus der Wildhüter | `HAI-102` |
| IX | Gosse | `book-wege-und-orte-valcrestis.09-gosse` | Schreiberwerkstatt | `GOS-013` |
| X | Tiefe | `book-wege-und-orte-valcrestis.10-tiefe` | Archiv der Alten | `TIE-030` |

## Katalogvertrag

- `index.json` und `catalog.json` enthalten dieselben 51 Titel (41 bestehende + alle 10 Bände der neuen Reihe); `count` wird entsprechend angepasst.
- Für die Reihe `wege-und-orte-valcrestis` einen eigenen Reihenlabel und ein Kartografie-Piktogramm registrieren.
- Die `pageCount`-Werte müssen exakt der Seitenzahl im Katalog entsprechen. Seitenabschnitte bleiben im Markdown nachvollziehbar; technische Notizen gehören nicht in die Spielerlektüre.
- Die Aquarelltafeln der Bände II–X liegen lokal unter `assets/books/bibliotheca/42.jpg` bis `50.jpg`, werden in `index.json` als `art` referenziert und in `sw.js` in die Bücher-Assetliste aufgenommen.
- Band I verwendet `assets/books/bibliotheca/wege-orte-01-kirchenviertel.jpg` im Spiel. Das hochauflösende PNG bleibt als Mastergrafik erhalten.

## Hafenglücksspiel und Besitz von Band I

Der bestehende Würfel-/Münz-/Kelch-Modus ist die Goldene Ratte im Gildenring und darf nicht als Hafenfundort umetikettiert werden. Band I benötigt einen separaten Hafentisch, empfohlen an der Taverne zum Ertrunkenen König (`HAF-035`). Nach einer gewonnenen Runde muss die Auswahl zwischen Geld- und Sachpreis erscheinen. Nur die Sachpreiswahl vergibt Band I.

Besitz wird persistent und idempotent erfasst, beispielsweise unter `S.libOwned[bookId]`. Ein erneut gewonnener Band darf weder dupliziert werden noch eine zweite Belohnung auslösen. Einsatz, Chancen und Geldbetrag bleiben konfigurierbar, ohne die Quoten der Goldenen Ratte zu verändern.

Band I darf erst nach Besitz in der Bücheroberfläche auswählbar sein. Die anderen Bände II–X erscheinen an ihren jeweiligen Fundorten über den bestehenden Ortsbuch-Picker.

## Lektüreabschluss und Belohnung für Band I

Der aktuelle Ortsleser markiert `S.libRead[id]` beim Öffnen. Das ist kein verlässlicher Abschluss einer vollständigen Lektüre. Daher für Band I einen Abschlussknopf „Band zu Ende gelesen“ am Ende ergänzen und erst dann `S.libCompleted[id]` setzen.

Ein idempotenter Award-Pfad vergibt `Gassenwissen +1` dauerhaft einmalig und speichert zusätzlich `S.libRewards[id] = 1`. Den Bonus in den bestehenden zentralen Skill-/Probenbonuspfad einspeisen. Alte Spielstände behandeln fehlende Felder als leer. Besitz, Spielstand und `run_id` vor Änderungen prüfen, danach einmal speichern.

Band II–X enthalten Reiseinformationen, Sterne und Kommentare. Sie vergeben keine zusätzlichen Werte, Belohnungen, Einladungen oder Zugangsrechte.

## Kartenfreischaltung für den Samtenen Schleier

Band I führt zum bestehenden geheimen Ort `KIR-002 – Der Samtene Schleier` (Koordinaten `x=471.7, y=511.1`), hinter dem Kreuzgang. Nach abgeschlossenem Lesen `KIR-002` zu `S.locationKnowledge.discovered` hinzufügen und `geoRevealSync()` aufrufen.

Die vorhandene Mature-Schranke bleibt erhalten. Der Marker gewährt keine Einladung, keinen Eintritt und keine Änderung an den bestehenden Besuchsregeln. Ohne Mature-Freigabe bleibt der Ort unsichtbar.

## Aquarelltafeln

- Band I: zwölf Vignetten, eine für jeden der zwölf Buchorte.
- Bände II–X: je zehn Vignetten, in der Reihenfolge der Ortsabschnitte von links nach rechts und oben nach unten.
- Die Bildtafeln werden als zusammenhängende Manuskriptseiten eingebunden; sie sind keine einzeln zugeschnittenen Dateien.
- Bildpfade sind lokal und müssen offline funktionieren.

## Abnahmebedingungen

- Alle neun neuen Bände II–X lassen sich am vorgesehenen Ort über „Bücher ansehen“ öffnen.
- Index- und Projektorkatalog enthalten 51 übereinstimmende Titel; Seitenzahlen stimmen.
- Jede Tafel lädt offline und erscheint im Buch sowie in der Piktogrammauswahl.
- Band I ist nur nach Gewinn und Sachpreiswahl im Besitz.
- Die Abschlussaktion von Band I vergibt Gassenwissen und KIR-002-Freischaltung jeweils einmal.
- KIR-002 bleibt ohne Mature-Freigabe unsichtbar; keine Buchlektüre erteilt Eintritt.
- Keine vorhandenen Spiele, Casinogewichte oder Fremd-Buchbelohnungen ändern.
