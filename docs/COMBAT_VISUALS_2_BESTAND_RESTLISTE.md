# Combat Visuals 2.0 – Bestandsaudit und Restliste V0.2

Basis: Entwicklungsbranch combat/2.0-environment-core. Verifiziert: Verzeichnislisting der 28 WebP-Dateien, VC_TERRAIN, VC_ROADS, combat-visual.js, combat-asset-manifest.js, combat-atmosphere.js, combat-arena-adapter.js und Host-Renderer. Keine erneute visuelle Bildprüfung der Binärdateien; bestehendes LIESMICH dokumentiert Alphakanal und Maße. Nicht mit Main/Live gleichsetzen.

## Verbindliche ID-Regel

Die bereits implementierten CE-IDs bleiben Produktions- und Integrationsschlüssel für 36 fehlende Objekte. CV-O-IDs aus V0.1 sind nur Katalogalias. Keine neue parallele Renderfolge. 10 Engine-Objekttypen haben 8 unterschiedliche vorhandene Basisbilder (drei Kristalle teilen ein Bild). Schatten-/Elementarkristall zunächst per Farbvariation differenzieren; eigene Render nur nach visueller Prüfung. Vier vorhandene Baumvarianten erhalten keine neuen Renderaufträge.

| CV-Alias | Engine-ID | Produktion / Wiederverwendung | Status |
|---|---|---|---|
| CV-O001 | crate | ux-cand-009.webp | vorhanden, Kristalle ggf. differenzieren |
| CV-O002 | barrel | ux-cand-010.webp | vorhanden, Kristalle ggf. differenzieren |
| CV-O003 | wall | ux-cand-011.webp | vorhanden, Kristalle ggf. differenzieren |
| CV-O004 | pillar | CE-020 | offen (ready:false) |
| CV-O005 | hay | CE-001 | offen (ready:false) |
| CV-O006 | fence | CE-002 | offen (ready:false) |
| CV-O007 | tree | baum_eiche.webp | vorhanden, Kristalle ggf. differenzieren |
| CV-O008 | bush | CE-003 | offen (ready:false) |
| CV-O009 | rock | CE-004 | offen (ready:false) |
| CV-O010 | water | ux-cand-013.webp | vorhanden, Kristalle ggf. differenzieren |
| CV-O011 | oil | CE-005 | offen (ready:false) |
| CV-O012 | net | CE-006 | offen (ready:false) |
| CV-O013 | lightCrystal | ux-cand-017.webp | vorhanden, Kristalle ggf. differenzieren |
| CV-O014 | shadowCrystal | ux-cand-017.webp | vorhanden, Kristalle ggf. differenzieren |
| CV-O015 | elementCrystal | ux-cand-017.webp | vorhanden, Kristalle ggf. differenzieren |
| CV-O016 | generator | CE-009 | offen (ready:false) |
| CV-O017 | pipe | CE-010 | offen (ready:false) |
| CV-O018 | valve | CE-011 | offen (ready:false) |
| CV-O019 | grate | CE-029 | offen (ready:false) |
| CV-O020 | bench | CE-013 | offen (ready:false) |
| CV-O021 | altar | CE-017 | offen (ready:false) |
| CV-O022 | candle | CE-018 | offen (ready:false) |
| CV-O023 | holyWater | CE-019 | offen (ready:false) |
| CV-O024 | table | CE-014 | offen (ready:false) |
| CV-O025 | curtain | CE-021 | offen (ready:false) |
| CV-O026 | statue | CE-022 | offen (ready:false) |
| CV-O027 | bookshelf | CE-015 | offen (ready:false) |
| CV-O028 | mirror | CE-023 | offen (ready:false) |
| CV-O029 | rune | CE-033 | offen (ready:false) |
| CV-O030 | stall | CE-025 | offen (ready:false) |
| CV-O031 | cart | CE-007 | offen (ready:false) |
| CV-O032 | rubble | CE-030 | offen (ready:false) |
| CV-O033 | scaffold | CE-026 | offen (ready:false) |
| CV-O034 | mushroom | CE-031 | offen (ready:false) |
| CV-O035 | tombstone | CE-032 | offen (ready:false) |
| CV-O036 | fountain | CE-028 | offen (ready:false) |
| CV-O037 | lantern | CE-027 | offen (ready:false) |
| CV-O038 | barricade | ux-cand-012.webp | vorhanden, Kristalle ggf. differenzieren |
| CV-O039 | firework | CE-036 | offen (ready:false) |
| CV-O040 | ice | ux-cand-015.webp | vorhanden, Kristalle ggf. differenzieren |
| CV-O041 | chandelier | CE-034 | offen (ready:false) |
| CV-O042 | throne | CE-024 | offen (ready:false) |
| CV-O043 | gallows | CE-035 | offen (ready:false) |
| CV-O044 | workbench | CE-016 | offen (ready:false) |
| CV-O045 | sluice | CE-008 | offen (ready:false) |
| CV-O046 | furnace | CE-012 | offen (ready:false) |

## Verbindliche 2×2-Atlasfolge (bestehendes Manifest)

| Atlas | TL | TR | BL | BR |
|---|---|---|---|---|
| 1 Natur | CE-001 hay | CE-002 fence | CE-003 bush | CE-004 rock |
| 2 Hafen | CE-005 oil | CE-006 net | CE-007 cart | CE-008 sluice |
| 3 Hextech | CE-009 generator | CE-010 pipe | CE-011 valve | CE-012 furnace |
| 4 Mobiliar | CE-013 bench | CE-014 table | CE-015 bookshelf | CE-016 workbench |
| 5 Tempel | CE-017 altar | CE-018 candle | CE-019 holyWater | CE-020 pillar |
| 6 Adel | CE-021 curtain | CE-022 statue | CE-023 mirror | CE-024 throne |
| 7 Stadt | CE-025 stall | CE-026 scaffold | CE-027 lantern | CE-028 fountain |
| 8 Untergrund | CE-029 grate | CE-030 rubble | CE-031 mushroom | CE-032 tombstone |
| 9 Besonderheiten | CE-033 rune | CE-034 chandelier | CE-035 gallows | CE-036 firework |

## Boden, Wege, Effekte: bereits vorhanden / offen

- 1 Gras + 11 Erdweg-Orientierungen + 4 Bäume + 12 UX-CAND-Grafiken = 28 WebP. Feuer, Eis und magisches Feld bereits als Zonenbilder eingebunden. Weitere Grafikschlüssel Wurzeln, Abgrund, Ausgang vorhanden, nicht automatisch mit neuer Mechanik gleichsetzen.
- 12 Atmosphärenprofile verwenden engine-eigene Boden-IDs: marble, arcaneStone, metal, cobble, mud, dock, grass, sewer, earth, wood, rock, tile. Grass hat Bild; übrige 11 aktuell primär CSS-Farbpaletten. Frühere CV-G-Liste daran anpassen, keine doppelte Grasproduktion. Zusätzliche Wegbeläge erst bei Bedarf.
- Wegmasken 1/2/4/8 (Sackgassen) fehlen; 0 und elf bestehende Mehranschlussmasken wiederverwenden. Host liest g.roadMasks, schreibt sie aktuell nicht im untersuchten Host. Arena-Adapter markiert keine road-Tiles. Vor neuen Rendern muss ein konsistenter Layoutvertrag Wege an die tatsächliche Platzierungsengine übergeben. Konflikt: altes Paket erlaubt Fässer auf Wegen, aktuelle Registry nicht; Entscheidung offen. Baum/Mauer bleiben verboten.
- 10 Bodenzonen: fire, ice, arcaneDischarge mit Bild; electric, wet, oil, smoke, steam, shards, debris mit CSS-Farbe/Badge. Sieben visuelle Lücken, nicht zwingend sieben Renderbilder (Partikel/CSS zuerst prüfen).
- Objektzustände: HP, destroyed/ash, wet, frozen, burning, heated, overloaded; Flags overturned, disabled, lit. Vorhandene CSS-Filter für damaged/disabled/frozen; dead als ×. Keine 89 Varianten pauschal rendern; nach Basisatlanten materialbasierte Trümmer/Asche und echte Geometrieänderungen (Tisch umgestürzt) priorisieren. Visual-Projektion übergibt overturned, Host nutzt Flag bisher nicht sichtbar.
- Beleuchtung: berechnete RGB-Mischung, SVG-Weichzeichnung, Feuerlicht, Kristalle, Dunkelheit bereits vorhanden; beibehalten. Wetter: Weltwetter-Mechanik, Regen/Schnee/Nebel/Hitze-Farbüberlagerungen und Badge vorhanden; animierte Wetterpartikel offen. Kein Renderauftrag für bloße Farbtönung.
- Figuren: vorhandene Portrait-Tokens, Bossgröße 2×2 und Zielwahl beibehalten. Kein Ersatz durch neue Figuren ohne gesonderte Entscheidung.

## Nächste Schritte

1. Atlas CE-001 bis CE-004 Natur als erste echte fehlende Motive: Strohballen, Zaun, Busch, Felsen. Referenzkamera vorhandenes Paket (isometrisch 2:1, Bodenkachel 624×312, Baumanker .50/.84), nicht pauschal neue 60°-Kamera. Kein erneuter Kisten/Fass/Mauer/Baum-Testatlas. Vor tatsächlichem Render visuelle Originalreferenz prüfen.
2. Neun vorhandene CE-Atlanten produzieren, extrahieren, prüfen und ready nur nach vorhandener Datei setzen.
3. Layoutvertrag Straße/Objekte korrigieren; getrennte Bodenkacheln und Zonen; Zustandsdarstellung, VFX und Browserabnahme.

Keine neuen Renderbilder erzeugt. Keine Live-Änderung. Die früheren 363 Motive und 89 Varianten sind unverbindliche Obergrenzen/Planungskandidaten, nicht die offene Produktionsliste.
