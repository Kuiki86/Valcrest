# Combat Visuals 2.0 – Tempelbezirk Special V0.1
Planungsstand, keine Render- oder Mechanikfreigabe. Bestehende CE-IDs bleiben unverändert.

## Wiederverwendung
CE-013 bench, CE-017 altar, CE-018 candle, CE-019 holyWater, CE-020 pillar, CE-022 statue, CE-024 throne nur bei passendem Ort, CE-027 lantern, CE-032 tombstone, CE-034 chandelier. Bestehende Kristallgrafiken und Lichtengine nutzen.

## Spezialobjekte
| ID | Engine-Kandidat | Motiv | Vorgeschlagene Interaktion |
|---|---|---|---|
| TS-001 | censer | hängendes Weihrauchgefäß auf Standgestell | Rauch, löschbar, keine automatische Giftwirkung |
| TS-002 | votiveStand | mehrarmiger Votivkerzenständer | Licht an/aus, Flammen bei bestätigter Entzündung |
| TS-003 | reliquary | verziertes Reliquiar auf Steinsockel | Deckung, Interaktion; keine automatische Beute |
| TS-004 | prayerScreen | geschnitzte Gebetswand | Sicht/Deckung nach Registry, brennbar |
| TS-005 | templeBell | Tempelglocke mit Traggestell | Klangsignal; keine automatische Betäubung |
| TS-006 | offeringBowl | steinerne Opferschale | Interaktion; Feuer nur bei bestätigtem Zustand |
| TS-007 | healingCot | Hospitalbett mit Leinentuch | Deckung nach Registry; keine automatische Heilung |
| TS-008 | sacredBrazier | sakraler Feuerkorb | dynamisches warmes Licht, löschbar |

## Profile
Tempelhalle: altar, pillar, votiveStand, sacredBrazier.
Kapelle: bench, candle, holyWater, censer, reliquary.
Krypta: tombstone, pillar, reliquary, censer.
Hospital: healingCot, table, curtain, holyWater nur bei passendem Raum.
Glockenturm: templeBell, pillar, lantern.
Gericht/Senat: vorhandene bench, table, pillar, statue; keine religiösen Spezialobjekte pauschal verteilen.
Schreine: offeringBowl, prayerScreen, candle, statue.
Konkrete Orts-IDs und vorhandene Profile vor Aktivierung prüfen; keine globalen Pools blind überschreiben.

## Produktionsatlanten
TS01 TL Weihrauchgefäß, TR Votivkerzenständer, BL Reliquiar, BR Gebetswand.
TS02 TL Tempelglocke, TR Opferschale, BL Hospitalbett, BR sakraler Feuerkorb.
Vier isolierte Objekte je 2×2-Raster, keine Schrift, Rahmen, Statusanzeige, gemeinsame Bodenplatte. Vorhandene 2:1-Isometrie, neutrale Beleuchtung, transparente Einzelobjekte. Gold, heller Stein, dunkles Holz; keine eindeutig realweltlichen Religionssymbole. Flammen, Weihrauch und Licht als separate Engine-Effekte.

## Abnahme
Neue IDs erst nach Registry-, Profil-, Interaktions- und Browsertests aktivieren. Vorhandene Licht-/Rauchmechanik bevorzugen. Keine neue Heilung, Beute, Betäubung oder Religionsmechanik durch bloße Grafik. Reduzierte Bewegung berücksichtigen, keine zusätzlichen KI-Aufrufe.
CE-001–036, AS-001–008, MS-001–008 und TS-001–008 geplant/offen. Kein Main-Merge.
