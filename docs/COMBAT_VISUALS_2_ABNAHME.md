# Combat Visuals 2.0 – Abnahme Grafikwelle 1 (08.12.2026)

Quelle: Valcrest_Combat_Grafikpaket.zip (18 Kandidaten aus Atlas 01–05). Status: im Repository, **noch nicht freigegeben** (`ready:false`), bis der Autor die Vorschau abnimmt.

## Technische Nachbearbeitung
- Fußpunkt: Im Paket stand die Unterkante nur wegen fast unsichtbarer Randpixel bei y=524; die sichtbaren Objekte endeten bei 409–520 (Zaun, Generator, Strohballen schwebten bis zu 115 px). Neu ausgerichtet: sichtbare Unterkante (Alpha > 50 %) bei y=552, waagerecht mittig – gleiche Konvention wie die vorhandenen Kisten- und Fassgrafiken (Anker 0,84). Öllache (Bodenebene) mittig.
- Alpha-Rauschen (Alpha < 16, mehrere tausend Pixel je Datei) entfernt, damit keine Halos entstehen.
- WebP verlustbehaftet q90, Alpha verlustfrei: 30–88 KB statt 100–310 KB.
- Größen: Alle Motive füllen ihre Leinwand, deshalb steuert `data/combat-visual.js` die Größe (Skalen kalibriert: 2×1 ≈ 1,5 Felder, 2×2 ≈ 1,25).
- Test: `tests/combat-visual-assets-browser.cjs` prüft jede gelieferte Datei (624×624, transparenter Rand, mittig, Fußpunkt 552 bzw. Bodenebene mittig).

## Kandidaten
hay, fence, bush, rock (01) · oil, net, cart, sluice (02) · generator, pipe, valve, furnace (03) · bench, table, bookshelf, workbench (04) · altar, pillar (05)

Vorschau im echten Brett: `docs/combat2-vorschau-welle1.png`.

## Offen
- Atlas 05: candle, holyWater neu (Abweichungen laut Paket). Säule mit Goldornamenten: gestalterische Abweichung, Abnahme durch Autor.
- Generator mit zusätzlichen blauen Akzenten: im Spiel unauffällig, Abnahme durch Autor.
- Atlas 06–09 und Höhenmodule (Atlas 10–12): offen, Prompts in `docs/COMBAT_VISUALS_2_PROMPTS.md`.
