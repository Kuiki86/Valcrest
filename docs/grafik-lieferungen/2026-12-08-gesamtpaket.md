# Valcrest Combat – Gesamtpaket

30 neue Combat-Motive + 20 Hausgrafiken (7 Originale, 7 Drehkandidaten, 6 Referenzen). Alle Grafiken sind Kandidaten, nicht spielabgenommen.

Die 18 älteren Bestandsobjekte (Atlas 01–04, CE-017 und CE-020) sind nicht enthalten, da ihre Dateien hier nicht vorliegen. Das Hauspaket wurde unverändert übernommen.

## Neue Combat-Grafiken

| ID | Datei | logische Grundfläche |
|---|---|---|
| CE-018 | `Umgebungsobjekte/candle.webp` | 1×1 |
| CE-019 | `Umgebungsobjekte/holyWater.webp` | 1×1 |
| CE-021 | `Umgebungsobjekte/curtain.webp` | 2×1 |
| CE-022 | `Umgebungsobjekte/statue.webp` | 1×1 |
| CE-023 | `Umgebungsobjekte/mirror.webp` | 1×1 |
| CE-024 | `Umgebungsobjekte/throne.webp` | 1×1 |
| CE-025 | `Umgebungsobjekte/stall.webp` | 2×2 |
| CE-026 | `Umgebungsobjekte/scaffold.webp` | 2×2 |
| CE-027 | `Umgebungsobjekte/lantern.webp` | 1×1 |
| CE-028 | `Umgebungsobjekte/fountain.webp` | 2×2 |
| CE-029 | `Umgebungsobjekte/grate.webp` | 1×1 |
| CE-030 | `Umgebungsobjekte/rubble.webp` | 1×1 |
| CE-031 | `Umgebungsobjekte/mushroom.webp` | 1×1 |
| CE-032 | `Umgebungsobjekte/tombstone.webp` | 1×1 |
| CE-033 | `Umgebungsobjekte/rune.webp` | 1×1 |
| CE-034 | `Umgebungsobjekte/chandelier.webp` | 1×1 |
| CE-035 | `Umgebungsobjekte/gallows.webp` | 2×1 |
| CE-036 | `Umgebungsobjekte/firework.webp` | 1×1 |
| H-001 | `Hoehenmodule/podium-stone-1.webp` | 1×1 |
| H-002 | `Hoehenmodule/podium-stone-2.webp` | 1×1 |
| H-003 | `Hoehenmodule/platform-wood-1.webp` | 1×1 |
| H-004 | `Hoehenmodule/platform-wood-2.webp` | 1×1 |
| H-005 | `Hoehenmodule/stairs-stone.webp` | 1×1 |
| H-006 | `Hoehenmodule/stairs-wood.webp` | 1×1 |
| H-007 | `Hoehenmodule/ramp-stone.webp` | 1×1 |
| H-008 | `Hoehenmodule/ramp-wood.webp` | 1×1 |
| H-009 | `Hoehenmodule/ladder-wood-1.webp` | 1×1 |
| H-010 | `Hoehenmodule/ladder-iron-1.webp` | 1×1 |
| H-011 | `Hoehenmodule/edge-rail.webp` | 1×1 |
| H-012 | `Hoehenmodule/edge-broken.webp` | 1×1 |

## Technische Hinweise
- Einzelgrafiken auf 624×624 px zentriert; Bodenanker und exakte isometrische Geometrie noch nicht kalibriert.
- Alpha aus Render übernommen, nicht vollständig bereinigt; insbesondere Einzelrenders der Rampen, Leitern, Steintreppe und Abbruchkante prüfen.
- H-001/H-003 Höhe 1; H-002/H-004 Höhe 2; Treppen, Rampen und Leitern verbinden jeweils benachbarte Höhenstufen. H-011/H-012 sind Kantenmodule.
- CE-033 Bodenanker mittig, CE-034 overhead mittig, sonst Fußpunkt gemäß Manifest.
- Bekannte Abweichungen: Steintreppe sechs statt vier Stufen, Brunnen mit fließendem Wasser, Radleuchter lange Kette, Feuerwerk mehr als drei Raketen, Podeste mit Randdetails; Atlas 07 und 09 auf Anschnitt prüfen.
- Keine automatische ready:true-Freigabe.
- Gossenhäuser: Höhe 2, unzerstörbar, ausschließlich Gosse-Arenen; Grundflächen und Rotationen siehe Gossenhaeuser/README.md.
