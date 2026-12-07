# Combat Visuals 2.0 – Masterkatalog V0.1

Status: Planung, keine Renderfreigabe. **V0.2-Bestandsaudit hat Vorrang:** [Bestand und Restliste](COMBAT_VISUALS_2_BESTAND_RESTLISTE.md). Bestehende CE-IDs und 2:1-Projektion sind verbindlich; der untenstehende Testatlas ist durch CE-001–004 ersetzt. IDs stabil; bestehende Assets zuerst inventarisieren. Neun Stadtbezirke plus Tiefe als Untergrund; technische Registry ist maßgeblich.

## Renderstandard

Malerisches High-Fantasy/Hextech, passend zu Valcrest. Orthografisch schräg von oben, feste Kamera (ca. 60 Grad zur Horizontalen), kein perspektivischer Fluchtpunkt, einheitliche Ausrichtung und Skalierung. Objektgrundfläche am unteren Zellanker, kein abgeschnittener Schatten. Neutrales Licht; dynamische farbige Lichtfelder separat durch Engine. Keine Schrift, Rasterlinien oder UI in Assets. 2×2 Atlas, exakt gleich große Zellen; je Zelle 512×512 Arbeitsauflösung, Export transparentes WebP, Ziel 256–512 px nach Sichtprüfung. Bodenkacheln nahtlos, deckend, gleiche Geometrie. Effekte transparent, keine eingebrannten schwarzen Hintergründe. Keine bereits vorhandenen Grafiken neu rendern ohne Abgleich.

## A – Objektregister (46 Basismotive)

| Asset-ID | Engine-ID | Motiv | Material | Deckung | Blockiert | Geplante separate Varianten |
|---|---|---|---|---:|---|---|
| CV-O001 | crate | Kiste | wood | 2 | ja | damaged, destroyed, ash |
| CV-O002 | barrel | Fass | wood | 2 | ja | damaged, destroyed, ash |
| CV-O003 | wall | Mauer | stone | 4 | ja | – |
| CV-O004 | pillar | Säule | stone | 4 | ja | – |
| CV-O005 | hay | Strohballen | straw | 2 | ja | damaged, destroyed, ash |
| CV-O006 | fence | Zaun | wood | 1 | ja | damaged, destroyed, ash |
| CV-O007 | tree | Baum | vegetation | 3 | ja | damaged, destroyed, ash |
| CV-O008 | bush | Busch | vegetation | 1 | nein | damaged, destroyed, ash |
| CV-O009 | rock | Felsen | stone | 3 | ja | – |
| CV-O010 | water | Wasserfläche | water | 0 | nein | – |
| CV-O011 | oil | Öllache | oil | 0 | nein | – |
| CV-O012 | net | Fischernetz | cloth | 0 | nein | damaged, destroyed, ash |
| CV-O013 | lightCrystal | Lichtkristall | crystal | 1 | ja | damaged, destroyed |
| CV-O014 | shadowCrystal | Schattenkristall | crystal | 1 | ja | damaged, destroyed |
| CV-O015 | elementCrystal | Elementarkristall | crystal | 1 | ja | damaged, destroyed |
| CV-O016 | generator | Generator | hextech | 3 | ja | damaged, destroyed, disabled |
| CV-O017 | pipe | Rohrleitung | metal | 1 | ja | damaged, destroyed |
| CV-O018 | valve | Ventil | metal | 0 | nein | damaged, destroyed, disabled |
| CV-O019 | grate | Gitter | metal | 1 | ja | damaged, destroyed |
| CV-O020 | bench | Bank | wood | 2 | ja | damaged, destroyed, ash |
| CV-O021 | altar | Altar | stone | 3 | ja | – |
| CV-O022 | candle | Kerze | cloth | 0 | nein | damaged, destroyed, ash |
| CV-O023 | holyWater | Weihwasserbecken | stone | 2 | ja | – |
| CV-O024 | table | Tisch | wood | 1 | ja | damaged, destroyed, ash, overturned |
| CV-O025 | curtain | Vorhang | cloth | 0 | nein | damaged, destroyed, ash |
| CV-O026 | statue | Statue | stone | 3 | ja | – |
| CV-O027 | bookshelf | Bücherregal | wood | 3 | ja | damaged, destroyed, ash |
| CV-O028 | mirror | Spiegel | glass | 1 | ja | damaged, destroyed |
| CV-O029 | rune | Runenkreis | stone | 0 | nein | – |
| CV-O030 | stall | Marktstand | wood | 2 | ja | damaged, destroyed, ash |
| CV-O031 | cart | Handelskarren | wood | 3 | ja | damaged, destroyed, ash |
| CV-O032 | rubble | Geröll | stone | 1 | nein | – |
| CV-O033 | scaffold | Gerüst | wood | 1 | ja | damaged, destroyed, ash |
| CV-O034 | mushroom | Pilze | vegetation | 0 | nein | damaged, destroyed, ash |
| CV-O035 | tombstone | Grabstein | stone | 2 | ja | – |
| CV-O036 | fountain | Brunnen | stone | 2 | ja | – |
| CV-O037 | lantern | Laterne | metal | 0 | nein | damaged, destroyed |
| CV-O038 | barricade | Barrikade | wood | 3 | ja | damaged, destroyed, ash |
| CV-O039 | firework | Feuerwerk | wood | 0 | nein | damaged, destroyed, ash |
| CV-O040 | ice | Eisfläche | ice | 0 | nein | – |
| CV-O041 | chandelier | Kronleuchter | metal | 0 | nein | damaged, destroyed |
| CV-O042 | throne | Thron | wood | 3 | ja | damaged, destroyed, ash |
| CV-O043 | gallows | Galgen | wood | 1 | ja | damaged, destroyed, ash |
| CV-O044 | workbench | Werkbank | wood | 2 | ja | damaged, destroyed, ash |
| CV-O045 | sluice | Schleuse | metal | 3 | ja | damaged, destroyed, disabled |
| CV-O046 | furnace | Schmelzofen | metal | 3 | ja | – |

Varianten sind Produktionskandidaten, keine neuen Spielzustände. Beschädigt aus HP ableiten; destroyed/ash aus state; overturned/disabled aus Flags. Nass, gefroren, brennend, erhitzt, überladen, Licht an/aus als wiederverwendbare Overlay-/Shader-Zustände; erst Engine-Unterstützung prüfen. Keine blockierenden Objekte auf Straßen außer ausdrücklich zugelassenen Engine-IDs. Keine Grafik entscheidet über Kollisionslogik.

## B – Boden (12 Kandidaten)

- CV-G001: grass
- CV-G002: dirt
- CV-G003: cobblestone
- CV-G004: mud
- CV-G005: sand
- CV-G006: woodPlank
- CV-G007: stoneSlab
- CV-G008: marble
- CV-G009: sewerStone
- CV-G010: industrialMetal
- CV-G011: caveRock
- CV-G012: forestFloor

Wege: gerade, Kurve, T, Kreuzung, Ende, Übergang; Rotation statt separater Render pro Richtung. Geometrie erst mit Arena-Adapter abgleichen. Bäume/Mauern nicht auf Wegen. Kleine Gassen, Höfe, Docks und Hallen über modulare Layouts.

## C – Zonen (10 Engine-IDs)

- CV-Z001: fire
- CV-Z002: ice
- CV-Z003: electric
- CV-Z004: arcaneDischarge
- CV-Z005: wet
- CV-Z006: oil
- CV-Z007: smoke
- CV-Z008: steam
- CV-Z009: shards
- CV-Z010: debris

## D – Elementeffekte (11 visuelle Familien)

- CV-E001: fire – Vorbereitung, Entladung, Treffer/Nachwirkung; Familien sind visuell, nicht neue Mechaniken.
- CV-E002: frost – Vorbereitung, Entladung, Treffer/Nachwirkung; Familien sind visuell, nicht neue Mechaniken.
- CV-E003: lightning – Vorbereitung, Entladung, Treffer/Nachwirkung; Familien sind visuell, nicht neue Mechaniken.
- CV-E004: wind – Vorbereitung, Entladung, Treffer/Nachwirkung; Familien sind visuell, nicht neue Mechaniken.
- CV-E005: earth – Vorbereitung, Entladung, Treffer/Nachwirkung; Familien sind visuell, nicht neue Mechaniken.
- CV-E006: nature – Vorbereitung, Entladung, Treffer/Nachwirkung; Familien sind visuell, nicht neue Mechaniken.
- CV-E007: light – Vorbereitung, Entladung, Treffer/Nachwirkung; Familien sind visuell, nicht neue Mechaniken.
- CV-E008: shadow – Vorbereitung, Entladung, Treffer/Nachwirkung; Familien sind visuell, nicht neue Mechaniken.
- CV-E009: arcane – Vorbereitung, Entladung, Treffer/Nachwirkung; Familien sind visuell, nicht neue Mechaniken.
- CV-E010: physical – Vorbereitung, Entladung, Treffer/Nachwirkung; Familien sind visuell, nicht neue Mechaniken.
- CV-E011: water – Vorbereitung, Entladung, Treffer/Nachwirkung; Familien sind visuell, nicht neue Mechaniken.

## E – Boss-Effekte

- CV-B001: klinge – Schattenvorbereitung, Schattenstich, Gift
- CV-B002: pirat – Sturmfrucht, Blitzentladung, Verstärkung
- CV-B003: blob – Regeneration, Schleimteilung, Ätzung
- CV-B004: mech – Mech-Ausstieg, Kanonensalve
- CV-B005: orc – Raserei, Verstärkung

## F – Wetter und Beleuchtung

klar, bewoelkt, regen, gewitter, nebel, schnee, hitze, sturm. Regen/Schnee/Wind/Rauch als prozedurale Partikel; keine Innenraum-Wettereffekte. Rot+Blau überlappen als violetter Gradient, dynamisch aus vorhandener Lichtengine. Kein permanentes farbiges Licht in Objektgrafiken.

## G – Produktionsreihenfolge

1. Bestehende Grafiken und tatsächliche Renderpfade inventarisieren; Reuse/Fehlt pro ID dokumentieren.
2. Kameralock und Maßstab mit vier Testobjekten (Kiste, Fass, Mauer, Baum) bestätigen.
3. Boden und Wege, danach Bezirksobjekte, dann Zustände, Zonen und Boss-VFX.
4. Integration mit sichtbarem Fallback; versteckte Objekte bleiben verborgen; zerstörte Objekte ohne Deckung, sofern Engine dies festlegt.
5. Chromium/WebKit, Mobil/Desktop, reduzierte Bewegung, Performance, kein zusätzlicher KI-Aufruf.

## Atlas 01 – Entwurf, noch nicht zum Rendern freigegeben

TL CV-O001 crate: geschlossene mittelalterliche Holzkiste, Eisenbänder; TR CV-O002 barrel: stehendes Holzfass, Eisenreifen; BL CV-O003 wall: einzelnes massives mittelalterliches Steinmauersegment; BR CV-O007 tree: kompakte Eiche, Stamm und Krone gut lesbar. Keine Beschriftung. Gleiche Kamera und Bodenanker; vier getrennte Motive, keine gemeinsame Szene. Vor Rendern vorhandene Assets prüfen.

## Roadmap-Ergänzung

Visuals parallel zur Mechanik: Masterkatalog → Reuse-Audit → Kameralock → Renderatlanten → Extraktion/Kompression → Engine-Mapping → Animation/Shader → Browserabnahme. Keine Live-Freigabe vor Abnahme. Die bisherige Schätzung 363 Motive ist kein verbindlicher Produktionsumfang.
