# Combat Visuals 2.0 – Hafenviertel Special V0.1
Planungsstand, keine Render- oder Mechanikfreigabe. Bestehende CE-IDs bleiben unverändert.

## Wiederverwendung
CE-005 oil, CE-006 net, CE-007 cart, CE-008 sluice, CE-010 pipe, CE-016 workbench, CE-025 stall, CE-027 lantern, bestehende Kisten, Fässer, Wasser und Barrikaden. MS-005 crane für Werften und Handelskais wiederverwenden. KS-001 royalBanner für königliche Anlagen wiederverwenden.

## Spezialobjekte
| ID | Engine-Kandidat | Motiv | Vorgeschlagene Interaktion |
|---|---|---|---|
| HS-001 | mooringBollard | massiver eiserner Hafenpoller mit Tau | Deckung nach Registry, Tauinteraktion separat prüfen |
| HS-002 | fishBasket | geflochtene Körbe mit Fisch und Eis | verschiebbar, keine automatische Beute |
| HS-003 | shipAnchor | großer eiserner Schiffsanker | massive Deckung, leitfähiges Metall |
| HS-004 | ropeCoil | aufgewickelte Schiffstaue | brennbar, Hindernis nur nach expliziter Regel |
| HS-005 | royalGangway | verzierte königliche Schiffsplanke mit Messinggeländer | Durchgang, keine automatische Reiseaktion |
| HS-006 | dockWinch | mechanische Hafenwinde | Tau- und Lastinteraktion nach bestätigter Mechanik |
| HS-007 | fishingBoat | kleines hölzernes Fischerboot | Mehrfeld-Geometrie und Wasserplatzierung separat prüfen |
| HS-008 | smugglerCache | halbverdecktes Versteck unter alten Segeltüchern | Sichtschutz, keine automatische Beute oder Entdeckung |

## Profile
Königlicher Anleger: royalGangway, royalBanner, mooringBollard, lantern, pillar.
Fischereihafen: fishBasket, ropeCoil, net, barrel, fishingBoat nur auf geeigneten Wasserfeldern.
Handelskai: crate, barrel, cart, crane, dockWinch, mooringBollard.
Werft: workbench, shipAnchor, ropeCoil, crane, scaffold.
Schmuggleranleger: smugglerCache, crate, net, lantern, water.
Schiffsdeck: ropeCoil, barrel, crate, shipAnchor nur bei passendem Schiffstyp.
Konkrete Orts-IDs und vorhandene Profile vor Aktivierung prüfen. Schiffsplanken und Stege nicht als blockierende Objekte behandeln, wenn sie als Durchgang dienen. Keine Wasser- oder Schiffsgeometrie allein aus der Grafik ableiten.

## Produktionsatlanten
HS01 TL Hafenpoller, TR Fischkörbe, BL Schiffsanker, BR Schiffstaue.
HS02 TL königliche Gangway, TR Hafenwinde, BL Fischerboot, BR Schmugglerversteck.
Je vier isolierte Objekte in gleich großen 2×2-Zellen, keine Schrift/Rahmen/Dashboards, keine gemeinsame Bodenplatte. Vorhandene 2:1-Isometrie, transparente Einzelobjekte, neutrale Beleuchtung. Salzverwittertes Holz, Eisen, Taue und Segeltuch; königlicher Anleger mit antikgoldenen Beschlägen und gepflegtem Holz. Größere Objekte vor Integration auf Mehrfeldkompatibilität prüfen.

## Abnahme
Registry, Profile, Materialreaktionen, Wegfreiheit, Wasserplatzierung, Kollision, Interaktionen und Browserdarstellung testen. Keine Beute, Reise, Questfreigabe oder Schaden allein durch Grafik. Keine zusätzlichen KI-Aufrufe.
CE-001–036 sowie AS/MS/TS/KS/GS/HS jeweils 001–008 geplant/offen. Kein Main-Merge.
