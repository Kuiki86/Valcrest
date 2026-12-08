# Combat 2.0 – Größen- und Höhenvertrag (Vertical Warfare, Schritt A und D)

Status 08.12.2026: **Entwurf zur Freigabe.** Nichts davon ist im Spiel aktiv. Werte mit „Vorschlag“ sind unbestätigt und werden erst nach Freigabe und Regression festgeschrieben. Grundlage: `docs/COMBAT_2_VERTICAL_WARFARE.md`.

## 1. Größen-Audit (Ist-Stand Branch `combat/2.0-environment-core`)

Das Raster ist fest 5×5 (`const GN=5` in `index.html`). Fundstellen, die eine variable Arena brauchen:

| Bereich | Stelle | Annahme heute |
|---|---|---|
| Raster | `GN`, `inG`, `btBoard`, `vcC2SpriteLayer`, Gewitterzone-Auswahl | quadratisch, Seitenlänge `GN` |
| Projektion | `gPos` (in `btMenu`), `vcC2LightMap` | `left=50+(x-y)*10 %`, `top=(x+y)*9,25+9,25 %` |
| Feldgröße | CSS `.gt` | 20 % × 18,5 % der Bühne |
| Bühne | CSS `.gb-in` | Seitenverhältnis 2/1,08 |
| Heldenstart | `gInit` | `c.g.h=[2,4]` |
| Gelände | `gInit` | `x=rnd(GN)`, `y=1+rnd(3)`, Abstand zu (2,4) |
| Gegnerstart | `gPlaceEnemy`, `monSetup`, Reihen `[0]`, `[0,1]`, `[2,1]` | Reihen fest aus 5×5 gedacht |
| Flucht | Fluchtprobe | Rand = `h[0]===0`, `h[0]===GN-1`, `h[1]===GN-1` |
| Arena-Adapter | `combat-arena-adapter.js build({size})` | quadratisch (`size`), Ausgänge untere Ecken |
| Persistenz | `combat-environment-persistence.js` | prüft gegen `size` |
| Fernkampf-Item | `masterShot(dHero(t),GN)` | Rasterlänge als Parameter |
| Abstand | `cheb` (Chebyshev) | größenunabhängig |
| Taktik | `combat-tactical.js preview` | größenunabhängig, kennt `elevation` schon |

Keine weiteren 5×5-Literale in den Combat-Modulen gefunden; die Treffer `>=5` in `combat-tactical.js` (Nebel ab Distanz 5) sind Regeln, keine Rastergröße.

## 2. Größenvertrag

Umgesetzt als reines Modul `data/combat-arena-geometry.js` (noch nicht im Host verdrahtet), getestet mit `tests/combat-arena-geometry.cjs`:

- Formate: 5×5, 6×6, 8×8, 8×10, 10×10, 12×12. Breite und Höhe getrennt. Unbekannte Formate werden abgelehnt.
- Alte Spielstände und Arenen ohne Maße gelten als 5×5. Keine globale Umschaltung von `GN`.
- Projektion: `n=Breite+Höhe`, `left=(x−y+Höhe)·100/n %`, `top=(x+y+1)·92,5/n %`, Feld `200/n % × 185/n %`. Für 5×5 exakt die heutigen Werte; Bühne bleibt 2/1,08, Felder bleiben 2:1.
- Heldenstart unten Mitte `[⌊(B−1)/2⌋, H−1]`, Geländereihen `1…H−2`, Ausgänge untere Ecken. Für 5×5 identisch mit heute.
- Formatwahl deterministisch aus Ortsprofil und Begegnung, nie durch die KI. Zuordnungstabelle: **offen**.
- 8×8 wird erst Standard nach Regression (Schritt C) und deiner Freigabe.

## 3. Höhenvertrag (Vorschlag)

### 3.1 Datenmodell
- Jedes Feld hat `elevation` als ganze Stufe 0–3 (Vorschlag), Standard 0. `combat-tactical.js` liest `tile.elevation` bereits; Augenhöhe dort +1,5.
- Brücken/Balkone mit begehbarem Untergrund erst später als Knoten `(x,y,z)`; bis dahin eine Höhe je Feld.
- Übergänge als Kanten zwischen Nachbarfeldern: `treppe`, `rampe`, `leiter`. Ohne Übergang ist ein Höhenunterschied ≥1 eine Kante (nicht begehbar).

### 3.2 Bewegung
| Regel | Vorschlag |
|---|---|
| Gleiche Höhe | Kosten wie heute (Wasser doppelt) |
| Treppe/Rampe, ±1 Stufe | +1 Bewegungspunkt |
| Leiter, ±1 Stufe | gesamte restliche Bewegung, nicht im selben Zug angreifen? **offen** |
| Kante ohne Übergang | nicht begehbar; Hinunterspringen nur als eigene Aktion (siehe Sturz) |
| Mehrfeldgegner (2×2) | alle belegten Felder müssen gleiche Höhe haben |

### 3.3 Sicht, Deckung, Reichweite
- Sichtlinie und Deckung über die vorhandene Strahlprüfung in `combat-tactical.js` (Augenhöhe + `elevation`, Objekthöhen). Keine zweite Sichtlinienlogik.
- Kante als Sichthindernis: ein höher liegendes Feld zwischen zwei tieferen blockiert wie ein Objekt mit Höhe = Stufendifferenz (Vorschlag).
- Höhenvorteil Fernkampf: **offen** (Vorschlag zur Diskussion: +1 Reichweite oder +1 Treffer ab 1 Stufe darüber, nicht beides).
- Nahkampf über eine Kante nur bei Höhenunterschied ≤1 (Vorschlag).
- Reichweite bleibt Chebyshev in der Ebene; Höhe zählt nicht zur Distanz (Vorschlag, einfach und lesbar).

### 3.4 Offen ohne Zahlen (eigene Spezifikation nötig)
Sturzschaden, Stoßen über Kanten, Levitation/Flug, Wasserabfluss, Rauchaufstieg, Erdmagie, Höhenbezug von Flächenzaubern.

### 3.5 KI und Zielwahl
- KI bewertet Höhenfelder nur über die bestehenden Profile (`combat-ai.js`: Deckung, Reichweite, Risiko); Fernkämpfer bevorzugen höhere Felder mit Sicht auf den Helden, Tiere ignorieren Höhe (Vorschlag).
- Zielwahl im UI: Felder anderer Höhe bekommen eine Stufenmarke; Klickflächen bleiben die Rauten.

### 3.6 Grafik und DM
- Modulare Treppen, Rampen, Podestkanten, Absturzkanten über den Geometrievertrag; Ebene `ground`, Höhe als vertikaler Versatz der Raute (Vorschlag: 6 % der Feldhöhe je Stufe).
- Der DM bekommt nur bestätigte Ergebnisse („steht erhöht“, „stürzt“), nie die Höhenmatrix.

## 4. Umsetzungsschritte nach Freigabe
1. B: Host liest Maße aus `combat-arena-geometry.js` (5×5 unverändert), Adapter und Persistenz mit Breite/Höhe. Tests: alle Formate, alte Saves.
2. C: Regression aller Formate, Simulation, Browser; dann 8×8 zur Freigabe.
3. D-Umsetzung: `elevation` in Arena-Erzeugung und Bewegung, Übergänge, Kanten-Sichtlinie.
4. E: Taktikregeln und Grafikmodule nach freigegebenen Zahlen.

## 5. Entscheidungen, die ich von dir brauche
1. Höhenstufen 0–3 und Bewegung +1 für Treppe/Rampe: so übernehmen?
2. Leiter: kostet die restliche Bewegung; darf man danach noch angreifen?
3. Höhenvorteil Fernkampf: +1 Reichweite, +1 Treffer oder nichts?
4. Welche Orte bekommen welches Format (oder erst nur 8×8 für große Außenorte)?
