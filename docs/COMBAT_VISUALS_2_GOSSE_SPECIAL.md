# Combat Visuals 2.0 – Gosse Special V0.1
Planungsstand, keine Render- oder Mechanikfreigabe. Bestehende CE-IDs bleiben unverändert.

## Wiederverwendung
CE-025 stall, CE-026 scaffold, CE-027 lantern, CE-030 rubble, CE-029 grate, CE-005 oil, CE-021 curtain, vorhandene Kisten/Fässer/Barrikaden/Mauern/Wasserflächen. GS-002 textileRack und HS-004 ropeCoil bei passendem Kontext wiederverwenden. Keine Doppelproduktion.

## Spezialobjekte
| ID | Engine-Kandidat | Motiv | Vorgeschlagene Interaktion |
|---|---|---|---|
| GO-001 | scrapHeap | Haufen aus Holzresten und Altmetall | Deckung; Materialreaktionen getrennt prüfen |
| GO-002 | refuseCart | schadhafter Abfallkarren | verschiebbar, umstoßbar nach bestätigter Regel |
| GO-003 | laundryLine | Wäscheleine zwischen improvisierten Pfosten | brennbarer Stoff, Sichtschutz nur nach expliziter Regel |
| GO-004 | patchedShelter | niedriges improvisiertes Planendach mit Holzstützen | brennbar, Mehrfeldgeometrie separat prüfen |
| GO-005 | drainChannel | offene schmutzige Abwasserrinne | Wasser-/Nässemechanik wiederverwenden, keine automatische Krankheit |
| GO-006 | scrapBrazier | improvisierter Feuerkorb aus altem Metallfass | dynamisches Feuerlicht, löschbar |
| GO-007 | alleyLadder | verwitterte Leiter an freistehendem Holzgestell | Höhenwechsel erst mit freigegebener Mechanik |
| GO-008 | concealedHatch | getarnte Bodenluke aus Holz und Eisen | Durchgang nur bei bestätigtem Orts-/Entdeckungszustand |

## Profile
Enge Gassen: scrapHeap, crate, barrel, drainChannel, lantern; Wege nicht unpassierbar machen.
Hinterhöfe: laundryLine, refuseCart, scrapBrazier, patchedShelter.
Improvisierte Behausungen: patchedShelter, curtain, bench, scrapBrazier.
Schrottplätze: scrapHeap, refuseCart, rubble, workbench.
Verstecke: concealedHatch, crate, curtain, lantern; keine versteckten Informationen vor Entdeckung anzeigen.
Zugang zur Kanalisation: grate, drainChannel, water, concealedHatch nur bei bestätigter Ortsverbindung.
Dachnahe Gassen: alleyLadder, scaffold, laundryLine; keine automatische Höhenmechanik.
Konkrete Orts-IDs und vorhandene Profile vor Aktivierung prüfen. Architektur organisch und dicht, inspiriert von gewachsenen Hang- und Armutsvierteln, ohne moderne Baustoffe oder stereotype Bewohnerdarstellung. Mehrstöckige Architektur als Hintergrund/Geometrie getrennt von taktischen Einzelfeldobjekten.

## Produktionsatlanten
GO01 TL Schrotthaufen, TR Abfallkarren, BL Wäscheleine, BR improvisiertes Planendach.
GO02 TL Abwasserrinne, TR improvisierter Feuerkorb, BL Leiter, BR getarnte Bodenluke.
Vier isolierte Objekte je 2×2-Raster, keine Schrift/Rahmen/Dashboards, keine gemeinsame Bodenplatte. Vorhandene 2:1-Isometrie, transparente Einzelobjekte, neutrale Beleuchtung. Verwittertes Holz, dunkler Stein, rostiges Metall, geflicktes Leinen; warme Feuerakzente und kühles Umgebungslicht erst durch Engine. Rinne als Bodenelement geometrisch prüfen; Dach/Leiter nicht als pauschale Einzelfeldblockade integrieren.

## Abnahme
Registry, Profile, Materialreaktionen, Wegfreiheit, Sichtschutz, Kollision, Interaktionen und Browserdarstellung testen. Versteckte Objekte erst nach Entdeckung darstellen. Keine Beute, Krankheit, Reise, Höhenänderung, Questfreigabe oder Schaden allein durch Grafik. Keine zusätzlichen KI-Aufrufe.
CE-001–036 sowie AS/MS/TS/KS/GS/HS/GO jeweils 001–008 geplant/offen. Kein Main-Merge.
