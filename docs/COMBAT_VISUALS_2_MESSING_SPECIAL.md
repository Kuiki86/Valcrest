# Combat Visuals 2.0 – Messingviertel Special V0.1
Planungsstand, keine Render- oder Mechanikfreigabe. Bestehende CE-IDs bleiben unverändert.

## Wiederverwendung
CE-009 generator, CE-010 pipe, CE-011 valve, CE-012 furnace, CE-016 workbench, CE-028 fountain nur bei passendem Ort, CE-026 scaffold, CE-029 grate, CE-008 sluice, bestehende Kisten/Fässer. Vorhandene Kristalle für Energiequellen verwenden. Keine parallelen IDs für gleiche Objekte.

## Neue Spezialobjekte
| ID | Engine-Kandidat | Motiv | Vorgeschlagene Interaktion |
|---|---|---|---|
| MS-001 | steamBoiler | Messing-Dampfkessel | Ventil öffnen, Dampfzone; Druckmechanik nur nach Spezifikation |
| MS-002 | teslaCoil | Hextech-Entladungsspule | Ladung, elektrische Zone, deaktivierbar |
| MS-003 | flywheel | Schwungrad mit Schutzrahmen | mechanisch deaktivierbar; keine automatische Trefferzone |
| MS-004 | industrialLamp | industrielle Hextech-Hängelampe | Lichtquelle, an/aus, beschädigbar |
| MS-005 | crane | Kettenzug mit Traggestell | gezielte Interaktion, Last nur nach bestätigter Engine-Aktion |
| MS-006 | slagTrough | Schlackenrinne | Hitzezone nur nach bestätigter Mechanik |
| MS-007 | controlConsole | Runen-Schaltpult | kontrolliertes Abschalten einer verbundenen Maschine |
| MS-008 | capacitorBank | Kristall-Kondensatorbank | Ladung/Überladung als geplante Erweiterung |

## Profile
Werkstatt: workbench, crate, generator, pipe, industrialLamp, controlConsole.
Maschinenhalle: generator, pipe, valve, steamBoiler, flywheel, capacitorBank.
Gießerei: furnace, workbench, slagTrough, crane.
Kraftwerk: generator, teslaCoil, capacitorBank, controlConsole, pipe.
Lager: crate, barrel, cart, crane, industrialLamp.
Vor Aktivierung konkrete Orts-IDs und vorhandene Profile prüfen, keine globalen Pools blind überschreiben.

## Produktionsatlanten
MS01 TL Dampfkessel, TR Entladungsspule, BL Schwungrad, BR Industrielampe.
MS02 TL Kettenzug, TR Schlackenrinne, BL Schaltpult, BR Kondensatorbank.
Reine vier isolierte Objekte in 2×2-Raster, kein Text, keine Rahmen, kein Dashboard, keine gemeinsame Bodenplatte. Vorhandene 2:1-Isometrie, neutrale Beleuchtung, transparenter Hintergrund; Glühen und Pulsieren separat durch Engine. Referenz assets/kampfgelaende-wege.
## Abnahme
Neue IDs erst nach Registry/Profil/Interaktionsprüfung aktivieren. Vorhandene materialbasierte Mechaniken bevorzugen. Kein zusätzliches KI-Request. Licht- und Dampfanimationen rein visuell, reduzierte Bewegung beachten. Keine erfundenen Schäden durch Grafik.
CE-001–036 sowie AS-001–008 weiterhin offen; MS-001–008 geplant. Kein Main-Merge.
