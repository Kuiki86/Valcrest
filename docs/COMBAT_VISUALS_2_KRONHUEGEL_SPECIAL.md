# Combat Visuals 2.0 – Kronhügel Special V0.1
Planungsstand, keine Render- oder Mechanikfreigabe. Bestehende CE-IDs bleiben unverändert.

## Wiederverwendung
CE-020 pillar, CE-021 curtain, CE-022 statue, CE-023 mirror, CE-024 throne, CE-028 fountain, CE-034 chandelier, CE-014 table, CE-013 bench, CE-003 bush, vorhandene Bäume, Mauern und Wasserflächen. AS-001 torchStand bei passendem Raum wiederverwenden, keine Doppelproduktion.

## Spezialobjekte
| ID | Engine-Kandidat | Motiv | Vorgeschlagene Interaktion |
|---|---|---|---|
| KS-001 | royalBanner | königliche Standarte mit freistehendem Sockel | Stoff brennbar, umstoßbar nach expliziter Regel |
| KS-002 | nobleDivan | gepolsterte höfische Chaiselongue | Deckung und brennbares Mobiliar |
| KS-003 | marbleBalustrade | verziertes Marmor-Balustradensegment | Deckung, Bewegungssperre nach Registry |
| KS-004 | rosePlanter | steinernes Pflanzgefäß mit Rosen | Deckung, Vegetation; kein automatischer Giftschaden |
| KS-005 | royalDisplay | verglaste höfische Vitrine mit Kunstobjekten | Glasbruch, Scherben nur nach bestätigter Reaktion |
| KS-006 | banquetTable | prachtvoll gedeckter Banketttisch | Tisch umstoßen; keine automatische Beute oder Nahrung |
| KS-007 | gardenPavilion | schlanker offener Gartenpavillon | Mehrfeld-Geometrie prüfen; zunächst kein neuer Kollisionstyp |
| KS-008 | armorDisplay | dekorative historische Ritterrüstung auf Stand | Deckung, umstoßbar nach Regel; keine automatische Belebung |

## Profile
Thronsaal: throne, pillar, royalBanner, chandelier, armorDisplay.
Bankettsaal: banquetTable, candle, chandelier, curtain, nobleDivan.
Adelsgemach: nobleDivan, mirror, curtain, royalDisplay.
Galerie: statue, royalDisplay, armorDisplay, pillar.
Palastgarten: fountain, tree, bush, rosePlanter, marbleBalustrade.
Pavillon/Garten: gardenPavilion nur nach Platzprüfung, bench, rosePlanter.
Kasernen/Stallungen: vorhandene hay, fence, crate, barrel, workbench; keine höfische Dekoration pauschal verteilen.
Konkrete Orts-IDs und vorhandene Profile vor Aktivierung prüfen.

## Produktionsatlanten
KS01 TL königliche Standarte, TR Chaiselongue, BL Marmorbalustrade, BR Rosenpflanzgefäß.
KS02 TL Kunstvitrine, TR Banketttisch, BL Gartenpavillon, BR Rüstungsständer.
Je vier isolierte Objekte in gleich großen 2×2-Zellen. Keine Beschriftung, Rahmen, Statusanzeigen, gemeinsame Bodenplatte. Vorhandene 2:1-Isometrie, transparente Einzelobjekte, antikes Gold, heller Stein, dunkles Edelholz, königliche Stoffe. Neutrale Beleuchtung; Glanz und Lichtfarben separat durch Engine. Pavillon und Banketttisch im Maßstab prüfen, Mehrfeldobjekte nicht ohne technische Freigabe aktivieren.

## Abnahme
Registry, Profile, Kollisionsregeln, Materialreaktionen, Interaktionen und Browserdarstellung testen. Keine Beute, Nahrung, Rufänderung oder animierte Rüstung allein durch Grafik. Keine neuen KI-Aufrufe. CE-001–036, AS-001–008, MS-001–008, TS-001–008, KS-001–008 geplant/offen. Kein Main-Merge.
