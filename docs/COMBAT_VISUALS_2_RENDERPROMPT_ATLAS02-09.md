# Combat Visuals 2.0 – Renderbrief CE-Atlanten 02–09

Status: vorbereitet, keine Freigabe. Ergänzt [Atlas 01](COMBAT_VISUALS_2_RENDERPROMPT_ATLAS01.md); Masterprompt, Stilregeln und Abnahme von dort gelten unverändert. Motive, Materialien und Geometrie stammen aus `docs/COMBAT_VISUALS_2_MASTERKATALOG.md`, `data/combat-asset-manifest.js` und `data/combat-visual.js` (Stand Branch `combat/2.0-environment-core`). IDs, Atlasnummern, Zeilen und Spalten nicht umnummerieren.

Ergänzend zu Atlas 01:
- Objekte mit Grafik-Geometrie 2×1 oder 2×2 dürfen breiter gezeichnet werden; die mechanische Belegung bleibt 1 Feld (keine Mehrfeldregel aus Grafik ableiten).
- `ground`-Objekte (Öllache, Weihwasser nur falls flach, Runenkreis, Gitter, Geröll) flach auf der 2:1-Raute ohne Sockel; Anker 0,5/0,5.
- `overhead` (Kronleuchter): von unten lesbar, ohne Kette bis zum Bildrand; schwebt über dem Feld.
- Keine eingebrannten Lichtkegel; Licht kommt aus `combat-lighting.js`.
- Arkanum-Priorität laut Übergabe: Atlas 04 (Bücherregal), 05 (Altar, Kerze), 07 (Laterne), 03 (Generator), 09 (Runenkreis). Die Produktion kann in dieser Reihenfolge erfolgen; die Manifest-Reihenfolge bleibt.

## Atlas 02 · Hafen
| Zelle | CE-ID | Engine-ID | Motiv (Katalog) | Material | Grafik-Geometrie | Zielpfad |
|---|---|---|---|---|---|---|
| TL | CE-005 | oil | Öllache | oil | 1×1, ground, Anker 0.5/0.5 | assets/combat2/objects/oil.webp |
| TR | CE-006 | net | Fischernetz | cloth | 1×1, object, Anker 0.5/0.84 | assets/combat2/objects/net.webp |
| BL | CE-007 | cart | Handelskarren | wood | 2×1, object, Anker 0.5/0.84 | assets/combat2/objects/cart.webp |
| BR | CE-008 | sluice | Schleuse | metal | 2×1, object, Anker 0.5/0.84 | assets/combat2/objects/sluice.webp |

## Atlas 03 · Hextech
| Zelle | CE-ID | Engine-ID | Motiv (Katalog) | Material | Grafik-Geometrie | Zielpfad |
|---|---|---|---|---|---|---|
| TL | CE-009 | generator | Generator | hextech | 2×2, object, Anker 0.5/0.84 | assets/combat2/objects/generator.webp |
| TR | CE-010 | pipe | Rohrleitung | metal | 2×1, object, Anker 0.5/0.84 | assets/combat2/objects/pipe.webp |
| BL | CE-011 | valve | Ventil | metal | 1×1, object, Anker 0.5/0.84 | assets/combat2/objects/valve.webp |
| BR | CE-012 | furnace | Schmelzofen | metal | 2×2, object, Anker 0.5/0.84 | assets/combat2/objects/furnace.webp |

## Atlas 04 · Mobiliar
| Zelle | CE-ID | Engine-ID | Motiv (Katalog) | Material | Grafik-Geometrie | Zielpfad |
|---|---|---|---|---|---|---|
| TL | CE-013 | bench | Bank | wood | 2×1, object, Anker 0.5/0.84 | assets/combat2/objects/bench.webp |
| TR | CE-014 | table | Tisch | wood | 2×1, object, Anker 0.5/0.84 | assets/combat2/objects/table.webp |
| BL | CE-015 | bookshelf | Bücherregal | wood | 1×1, object, Anker 0.5/0.84 | assets/combat2/objects/bookshelf.webp |
| BR | CE-016 | workbench | Werkbank | wood | 2×1, object, Anker 0.5/0.84 | assets/combat2/objects/workbench.webp |

## Atlas 05 · Tempel
| Zelle | CE-ID | Engine-ID | Motiv (Katalog) | Material | Grafik-Geometrie | Zielpfad |
|---|---|---|---|---|---|---|
| TL | CE-017 | altar | Altar | stone | 1×1, object, Anker 0.5/0.84 | assets/combat2/objects/altar.webp |
| TR | CE-018 | candle | Kerze | cloth | 1×1, object, Anker 0.5/0.84 | assets/combat2/objects/candle.webp |
| BL | CE-019 | holyWater | Weihwasserbecken | stone | 1×1, object, Anker 0.5/0.84 | assets/combat2/objects/holyWater.webp |
| BR | CE-020 | pillar | Säule | stone | 1×1, object, Anker 0.5/0.84 | assets/combat2/objects/pillar.webp |

## Atlas 06 · Adel
| Zelle | CE-ID | Engine-ID | Motiv (Katalog) | Material | Grafik-Geometrie | Zielpfad |
|---|---|---|---|---|---|---|
| TL | CE-021 | curtain | Vorhang | cloth | 2×1, object, Anker 0.5/0.84 | assets/combat2/objects/curtain.webp |
| TR | CE-022 | statue | Statue | stone | 1×1, object, Anker 0.5/0.84 | assets/combat2/objects/statue.webp |
| BL | CE-023 | mirror | Spiegel | glass | 1×1, object, Anker 0.5/0.84 | assets/combat2/objects/mirror.webp |
| BR | CE-024 | throne | Thron | wood | 1×1, object, Anker 0.5/0.84 | assets/combat2/objects/throne.webp |

## Atlas 07 · Stadt
| Zelle | CE-ID | Engine-ID | Motiv (Katalog) | Material | Grafik-Geometrie | Zielpfad |
|---|---|---|---|---|---|---|
| TL | CE-025 | stall | Marktstand | wood | 2×2, object, Anker 0.5/0.84 | assets/combat2/objects/stall.webp |
| TR | CE-026 | scaffold | Gerüst | wood | 2×2, object, Anker 0.5/0.84 | assets/combat2/objects/scaffold.webp |
| BL | CE-027 | lantern | Laterne | metal | 1×1, object, Anker 0.5/0.84 | assets/combat2/objects/lantern.webp |
| BR | CE-028 | fountain | Brunnen | stone | 2×2, object, Anker 0.5/0.84 | assets/combat2/objects/fountain.webp |

## Atlas 08 · Untergrund
| Zelle | CE-ID | Engine-ID | Motiv (Katalog) | Material | Grafik-Geometrie | Zielpfad |
|---|---|---|---|---|---|---|
| TL | CE-029 | grate | Gitter | metal | 1×1, object, Anker 0.5/0.84 | assets/combat2/objects/grate.webp |
| TR | CE-030 | rubble | Geröll | stone | 1×1, object, Anker 0.5/0.84 | assets/combat2/objects/rubble.webp |
| BL | CE-031 | mushroom | Pilze | vegetation | 1×1, object, Anker 0.5/0.84 | assets/combat2/objects/mushroom.webp |
| BR | CE-032 | tombstone | Grabstein | stone | 1×1, object, Anker 0.5/0.84 | assets/combat2/objects/tombstone.webp |

## Atlas 09 · Besonderheiten
| Zelle | CE-ID | Engine-ID | Motiv (Katalog) | Material | Grafik-Geometrie | Zielpfad |
|---|---|---|---|---|---|---|
| TL | CE-033 | rune | Runenkreis | stone | 1×1, ground, Anker 0.5/0.5 | assets/combat2/objects/rune.webp |
| TR | CE-034 | chandelier | Kronleuchter | metal | 1×1, overhead, Anker 0.5/0.5 | assets/combat2/objects/chandelier.webp |
| BL | CE-035 | gallows | Galgen | wood | 2×1, object, Anker 0.5/0.84 | assets/combat2/objects/gallows.webp |
| BR | CE-036 | firework | Feuerwerk | wood | 1×1, object, Anker 0.5/0.84 | assets/combat2/objects/firework.webp |

## Wiederverwendung geprüft (07.12.2026)
- Vorhandene 28 Bilder in `assets/kampfgelaende-wege/` decken die 10 Legacy-Typen ab (`combat-visual.js`). Für die 36 CE-Typen gibt es kein passendes vorhandenes Objektbild.
- `magisches_feld` (ux-cand-018) ist als Zonenbild in Gebrauch und wird nicht als Runenkreis-Objekt umgewidmet.

## Restliste
CE-001–036 offen (ready:false). Keine Grafik in dieser Sitzung erzeugt, weil kein Bildgenerator mit Transparenz und Stilreferenz verfügbar ist.
