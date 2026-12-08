# Combat Visuals 2.0 – Arkanum Special V0.1
Planung; keine neuen Mechaniken oder Renderfreigaben behauptet. Bestehende CE-IDs bleiben unverändert.
| Motiv | Engine-Zuordnung | Produktion | Mechanik |
|---|---|---|---|
| Bücherregal | bookshelf | CE-015 | vorhandene Deckung, Holz, HP; Umsturz separat prüfen |
| Magiespiegel | mirror | CE-023 | vorhandene Reflexion |
| Runensäule | pillar | CE-020 als Basis | Deckung vorhanden; Runen zunächst Dekor |
| Magisterstatue | statue | CE-022 als Basis | Deckung vorhanden |
| Kristallresonator | lightCrystal / elementCrystal | vorhandenes Kristallbild, später Variante | vorhandene Resonanz; keine neue Verstärkung behaupten |
| Fackelständer | lantern als Referenz, torchStand geplant | AS-001 | Licht, an/aus, Zerstörung; Umstoß und Entzündung prüfen |
| Hextech-Kugellampe | orbLamp geplant | AS-002 | Lichtfarbe, an/aus, arkane Ladung; Überladung separat testen |
| Magisches Lesepult | lectern geplant | AS-003 | Holz, Deckung, brennbar; keine automatische Wissensbelohnung |
| Arkanes Planetarium | armillary geplant | AS-004 | Metall, Resonanz optional |
| Alchemietisch | alchemyTable geplant | AS-005 | Materialkombination und Gefäßbruch separat spezifizieren |
| Eindämmungskammer | containmentChamber geplant | AS-006 | Hextech-Ladung und sichere Entladung separat spezifizieren |
| Schwebende Folianten | floatingBooks geplant | AS-007 | Dekor zuerst; keine Kollision ohne Engine-Regel |
| Versiegeltes Archivpult | sealedLectern geplant | AS-008 | Dekor zuerst; keine automatische Freischaltung |

## Raumprofile
Bibliothek: bookshelf, lectern, orbLamp, lantern. Unterricht: table, bench, lectern, torchStand. Labor: workbench, alchemyTable, containmentChamber, elementCrystal. Astronomie: armillary, orbLamp, elementCrystal. Spiegelhalle: mirror, lightCrystal, shadowCrystal. Duellhalle: pillar, orbLamp, rune. Eingangshalle: statue, torchStand, pillar. Archiv: bookshelf, sealedLectern, shadowCrystal. Neue IDs erst nach Registry-, Profil- und Regressionserweiterung aktivieren. Keine bestehenden ortsspezifischen Pools blind überschreiben.

## Renderfolge
AS-Atlas 01: TL Fackelständer, TR Hextech-Kugellampe, BL Lesepult, BR Planetarium. AS-Atlas 02: TL Alchemietisch, TR Eindämmungskammer, BL schwebende Folianten, BR versiegeltes Archivpult. Beide als reine 2×2-Produktionsatlanten ohne Schrift, Rahmen, Status oder gemeinsame Bodenplatte. Vorhandene 2:1-Isometrie, transparente Einzelobjekte, neutrale Beleuchtung, gleiche Anker und Maßstäbe. Kugellampe neutraler Glaskern; RGB-Gradient und Puls aus Engine statt sechs Farb-Rendern. Reduzierte Bewegung respektieren. Lichtfarben dürfen keine Elementschäden vortäuschen.
## Technische Abnahme
Registry und konkrete Profile, Interaktionsberechtigungen, Licht an/aus und Zerstörung, Überladung nur bei explizit bestätigter Mechanik, kein KI-Aufruf, keine Änderung alter Speicherstände, Browserprüfung Chromium/WebKit. CE-Atlas 01 bleibt offen; fehlerhaftes Übersichtsblatt ist kein Produktionsasset.
