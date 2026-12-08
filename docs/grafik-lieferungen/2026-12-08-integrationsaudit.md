# Valcrest Combat 2.0 – Grafik-Audit und Integrationspaket
Stand: 08.12.2026. **Kandidatenpaket, keine Produktionsfreigabe.** Alle `ready`-Werte bleiben false.

## Inhalt
- 137 einzelne Boden-Texturen (624 × 312 px, exakte 2:1-Rautenmaske mit Alphakanal).
- 32 Richtungs-/Größenvarianten (H-005 bis H-008: je 2 Größen × 4 Richtungen, 624 × 624 px).
- 30 bisherige Einzelmotive (18 Umgebungsobjekte, 12 Höhenmodule).
- 20 Hausgrafiken (7 Originale, 7 neu interpretierte Drehkandidaten, 6 alternative Fassadenreferenzen).
- 18 Quellatlas-Vorschauen zur Kontrolle (auch gemischte bzw. ausgeschlossene Motive).
- Insgesamt 237 WEBP-Dateien: 130 Kandidaten, 83 gesperrte Prüfobjekte, 24 Referenzen.

## Verzeichnisstruktur
`kandidaten/`: optisch plausible Grafiken, für Testintegration nach Manifestprüfung. `pruefen/`: bekannte Abweichungen, nicht automatisch einbinden. `referenzen/`: keine Spiel-Assets. `manifest.json`: vollständige Pfade, IDs, Quellen, Status, Alpha-Boundingboxen, SHA-256, Abmessungen. `audit.csv`: gleiche Daten für Tabellenprüfung. `geometry_contract.json`: Projektions- und Belegungsvorschlag. `docs/`: Sichtprüfungsübersichten, ursprünglicher Rendervertrag (nur relevanter Auszug), alte Paket-MDs.

## Bodenkacheln
| Gruppe | Anzahl |
|---|---:|
| B00_Gemischt | 11 |
| B01_Gosse | 9 |
| B01b_Gosse_Pflaster | 8 |
| B02_Hafen | 10 |
| B03_Messingviertel | 37 |
| B04_Arkanum | 29 |
| B05_Kirchenbezirk | 9 |
| B06_Kronhuegel_Marmor | 8 |
| B09_Hainmauer | 8 |
| B10_Kanalisation | 8 |

B01b, B06, B09 und B10 wurden aus zusätzlich vorhandenen älteren Atlanten zurückgewonnen. B00 ist gemischte Reserve, keine feste Bezirkszuordnung. B06/B09/B10 sind visuelle Zuordnungsvorschläge. Für B07 Gildenring, B08 Steinbezirk, B11 Katakomben und B12 Ruinen der Alten fehlen eigenständige vollständige Bezirksatlanten. Gemischte Alternativatlanten sind als Referenz enthalten, nicht doppelt als Assets eingetragen. Einzelne Hafenkacheln mit Poller/Fischernetz, Industrie-/Arkanum-Objekte, erhöhte Module und Mischmotive wurden bewusst nicht als flache Böden ausgegeben.

Aufbereitung: sichtbare Oberseiten anhand der Atlasgeometrie bzw. Alphasilhouette näherungsweise ausgeschnitten und perspektivisch in eine exakt normierte 2:1-Maske projiziert. Der Export enthält keine separaten seitlichen Sockel. Aufgrund der KI-Perspektive können an einzelnen Rändern noch Teile der ursprünglichen Seitenflächen oder Untergrundfarbe im Texturbild verbleiben. Das ist keine Garantie für Textur-Wiederholung ohne sichtbare Nähte. Goldlinien, Schienen, Gitter, Pfützen und Runen sind zunächst reine Grafik; keine automatische Mechanik, kein Schaden und keine Kollision daraus ableiten. Hafenwasser-Kacheln zunächst gesperrt.

## Richtungsvarianten
| Modell | groß | klein | Richtungen |
|---|---:|---:|---|
| H-005 Steintreppe | 4 | 4 | NE, NW, SE, SW |
| H-006 Holztreppe | 4 | 4 | NE, NW, SE, SW |
| H-007 Steinrampe | 4 | 4 | NE, NW, SE, SW |
| H-008 Holzrampe | 4 | 4 | NE, NW, SE, SW |

NE/NW sind die beiden zum Betrachter offenen Treppen-/Rampenansichten (Aufstieg nach rechts oben bzw. links oben). SE/SW sind rückwärtige Aufstiegsrichtungen. Letztere sind wegen des bereits beanstandeten Winkels gesperrt. Alle Bilder sind KI-Neurenderings, keine echten 3D-Rotationen. Die Paargrößen wurden je Quellatlas mit einem gemeinsamen Skalierungsfaktor aufbereitet, nicht unabhängig auf gleiche Bildgröße gestreckt. Die Breite und halbe Länge/Höhe sind trotzdem nicht exakt geometrisch bestätigt. Bei der Holztreppe sind die Stufen in den Rückansichten teilweise kaum erkennbar. Keine automatische Ersetzung der ursprünglichen H-005–H-008 IDs.

Vorschlag für die neu gewünschten Größen: klein 1 Feld lang × 1 breit, Höhenunterschied 1; groß 2 Felder lang × 1 breit, Höhenunterschied 2. Bei 90° Drehung tauschen Länge/Breite ihre Rasterachsen. Das ist eine neue Integrationsentscheidung zur Bestätigung, weil der ursprüngliche Vertrag ausschließlich einfeldrige Übergänge mit deltaH=1 vorsah. Große Treppen mit sechs, kleine mit drei sichtbaren Stufen sind die spätere Designvorgabe; ursprünglich waren vier Stufen vorgesehen. Für die Spielmechanik zählt deltaH, nicht die Zahl gemalter Stufen.

## Geometrievertrag
Orthografische 2:1-Projektion: Kamera-Azimut 45° und Elevation 30°, keine perspektivische Flucht. Ein Feld 624 × 312 px, eine Höhenstufe 156 px. Referenzprojektion x_screen = 312*(x-y), y_screen = 156*(x+y-z), wobei z in Höhenstufen angegeben ist. Die sichtbare Rautenmaske ist für alle Bodenexporte exakt gleich. Ziel-Fußpunkt Standardobjekt (0,5; 0,84), Boden und overhead (0,5; 0,5). Diese Anker sind für die technische Prüfung vorgesehen, nicht als bereits pixelgenau vermessen zu verstehen. Keine Bildschirmrotation um 90° auf fertige isometrische Sprites anwenden. Horizontale Spiegelung kann nur die jeweilige Gegenansicht approximieren, keine Rückseite erzeugen.

## Bekannte offene Punkte
- H-001–004 Podeste/Plattformen: Oberflächen nicht vollständig schlicht, Randbewuchs, Pfostenüberstände, tatsächliche Höhen und Nahtanschlüsse noch kalibrieren.
- H-005–008: Rückansichten und Größenverhältnis wie oben; Einzelgrafiken behalten, Varianten separat registrieren.
- H-009 Holzleiter: nur einzelner freistehender Kandidat, kein freigegebener Satz aus 4 Richtungen. Die gemischten Plattform-Leiter-Render sind nur Referenz. Farbton gegen H-003/004 prüfen.
- H-010 Eisenleiter: nur Einzelgrafik, Hintergrundreste und Zwischenräume kontrollieren. Kein Satz aus 4 Richtungen.
- H-011/012: Kantenanker und Anschlusslänge kontrollieren; Abbruchkante gesperrt.
- CE-026 Gerüst möglicher Randanschnitt; CE-028 Brunnen mit Wasserstrahlen; CE-033 Runenkreis zu dick; CE-034 Radleuchter Kette/Perspektive; CE-036 Feuerwerk mehr als drei Raketen. Alte Quellen enthalten teils Randfragmente; Freistellung wurde per Alpha-/Komponentenfilter verbessert, feine Konturen benötigen dennoch Sichtprüfung.
- 18 ältere Bestandsobjekte (Atlas 01–04 sowie CE-017 und CE-020) fehlen als Originaldateien in diesem Paket; nicht überschreiben, nicht erneut rendern.
- Keine vorhandenen Engine-Dateien oder Main verändert. Die tatsächlichen Repository-Manifeste und eine lauffähige Arena standen für diesen Dateiaudit nicht zur Verfügung.

## Gossenhäuser
G-201/202 2×2; G-203/204 2×1 (gedreht 1×2); G-205/206/207 1×1. Alle Höhe 2, unzerstörbar, ausschließlich Gosse-Arenen. Hauswände blockieren Bewegung/Sicht gemäß Höhenengine. Dachbegehbarkeit ist vorgesehen, aber nur nach geprüftem Zugang über Treppe/Leiter. Keine Spawnpunkte, Ausgänge oder notwendige Wege blockieren. Drehkandidaten sind neu interpretierte Ansichten; Fassade und Details können sich ändern. Die ursprüngliche README bleibt unter docs/alt erhalten.

## Integrationsreihenfolge (für Claude/Codex)
1. Manifest gegen `data/combat-asset-manifest.js`, `data/combat-visual.js`, `docs/COMBAT_2_SIZE_AND_HEIGHT_CONTRACT.md` abgleichen. Nur existierende IDs zuordnen; keine unaufgeforderten Änderungen an Main. Neue Boden-IDs zunächst als separate Testgruppe anlegen.
2. In einem Testbranch 624×312-Rautengitter, 3×3-Wiederholungen, alle vier Drehungen, Höhe 0/1/2, mehrere benachbarte Podeste und Weg-/Schienenübergänge prüfen. Anker anhand tatsächlicher Boden-/Dachkanten korrigieren.
3. Testfälle: Ein-/Ausstieg jeder Richtung; korrekter Höhenwechsel, Fußpunkt, Layer-/Z-Reihenfolge, Sichtlinie, Bewegung und Deckung; Gebäude-Footprints bei Rotation; keine automatische Änderung der Kollision durch Grafikwechsel. Kleine/große Übergänge erst nach Festlegung ihrer logischen Maße registrieren.
4. Screenshots auf Desktop und Touch-Gerät, visuelle Regression und Vergleich mit Bestandskacheln. Kein `ready:true` für eine nicht explizit abgenommene Grafik; `pruefen/` und `referenzen/` nicht in den produktiven Loader aufnehmen.

## Nachweis dieses Audits
Alle enthaltenen WEBP-Dateien wurden geöffnet und auf Maße/Alphakanal geprüft. Bodenmasken wurden pixelweise gegen die Sollraute verglichen. Sichtkontrolle der Kontaktbögen und Korrektur der Arkanum-Zuschnitte; der ursprüngliche Steinrampen-Atlas wurde nach einer Dateinamenskollision wiederhergestellt. Das beweist Dateiintegrität und Maskengeometrie, nicht nahtlose Texturen, korrektes 3D-Modell oder Spielintegration.
