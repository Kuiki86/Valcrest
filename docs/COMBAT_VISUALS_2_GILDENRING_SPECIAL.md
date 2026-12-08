# Combat Visuals 2.0 – Gildenring Special V0.1
Planungsstand, keine Render- oder Mechanikfreigabe. Bestehende CE-IDs bleiben unverändert.

## Wiederverwendung
CE-025 stall, CE-007 cart, CE-016 workbench, CE-014 table, CE-013 bench, CE-027 lantern, CE-036 firework, CE-021 curtain, bestehende Kisten/Fässer/Kristalle. AS-002 orbLamp und TS-002 votiveStand nur bei passendem Ort; keine Doppelproduktion.

## Spezialobjekte
| ID | Engine-Kandidat | Motiv | Vorgeschlagene Interaktion |
|---|---|---|---|
| GS-001 | spiceSacks | gestapelte offene Gewürzsäcke | Staubwolke durch bestätigten Stoß/Wind; keine automatische Vergiftung |
| GS-002 | textileRack | Verkaufsständer mit farbigen Stoffballen | brennbar, umstoßbar nach expliziter Regel |
| GS-003 | merchantScale | große Messingwaage auf Handelssockel | physische Interaktion; keine Preisänderung durch Grafik |
| GS-004 | potteryDisplay | Verkaufsregal mit Tonkrügen und Keramik | Zerbrechen, Scherben nur bei bestätigter Reaktion |
| GS-005 | obscuraLantern | exotische mehrfarbige Hängelaterne auf Stand | dynamische RGB-Lichtquelle, an/aus |
| GS-006 | illusionCabinet | verhüllte Kuriositätenvitrine mit arkanem Glaskern | Glasbruch, Illusionsreaktion erst nach Spezifikation |
| GS-007 | festivalCanopy | festlicher Stoffbaldachin auf Pfosten | brennbar; Mehrfeld- und Sichtgeometrie separat prüfen |
| GS-008 | performancePlatform | kleine hölzerne Gauklerbühne | erhöhte Fläche erst nach bestätigter Höhenmechanik; zunächst Dekor |

## Profile
Großer Marktplatz: stall, cart, spiceSacks, textileRack, merchantScale, potteryDisplay.
Kleine Märkte: stall, crate, barrel, textileRack.
Gildenhäuser: table, bench, bookshelf, merchantScale.
Handwerksläden: workbench, crate, potteryDisplay.
Midnight Obscura: obscuraLantern, illusionCabinet, lightCrystal, shadowCrystal, firework, stall.
Festveranstaltungen: festivalCanopy, performancePlatform, stall, lantern, firework.
Allgemeiner Markt und Veranstaltungszustand getrennt halten; Midnight Obscura nur bei bestätigtem Event-/Ortskontext. Konkrete Orts-IDs und vorhandene Profile vor Aktivierung prüfen.

## Produktionsatlanten
GS01 TL Gewürzsäcke, TR Stoffballenständer, BL Handelswaage, BR Keramikregal.
GS02 TL Obscura-Laterne, TR Kuriositätenvitrine, BL Festbaldachin, BR Gauklerbühne.
Je vier isolierte Objekte in gleich großen 2×2-Zellen, keine Schrift/Rahmen/Dashboards, keine gemeinsame Bodenplatte. Vorhandene 2:1-Isometrie, transparente Einzelobjekte, neutrale Beleuchtung. Warme Handelsfarben, dunkles Holz, Messing; Obscura mit violett-blauen Akzenten, Lichtmischung dynamisch. Große Objekte vor Integration auf Mehrfeldkompatibilität prüfen.

## Abnahme
Registry, Profile, Materialreaktionen, Interaktionen, Kollision, Ereigniskontext und Browserdarstellung testen. Keine Beute, Preise, Questfreigaben, Schaden oder Status durch bloße Grafik. Keine zusätzlichen KI-Aufrufe.
CE-001–036 sowie AS/MS/TS/KS/GS jeweils 001–008 geplant/offen. Kein Main-Merge.
