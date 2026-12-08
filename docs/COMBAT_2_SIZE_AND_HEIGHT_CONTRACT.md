# Combat 2.0 – Größen- und Höhenvertrag (Vertical Warfare, Schritt A und D)

Status 08.12.2026: Größenvertrag im Host verdrahtet (Schritt B, alle Kämpfe weiter 5×5). Höhenregeln nach Entscheidung des Autors (Abschnitt 5) festgelegt, aber noch nicht implementiert. Werte mit „Vorschlag“ sind unbestätigt und werden erst nach Freigabe und Regression festgeschrieben. Grundlage: `docs/COMBAT_2_VERTICAL_WARFARE.md`.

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
- Formatwahl deterministisch aus Ortsprofil und Begegnung, nie durch die KI. Entschieden: zuerst 8×8 nur für große Außenorte, alles andere 5×5. Vorschlag für „große Außenorte“ über die Atmosphäre-Profile: market, forest, farm, cemetery, garden, arena (Bestätigung offen). Bis zur Freigabe nach Regression C bleibt `gArenaFormat()` 5×5; Tests erzwingen 8×8 über `VC_C2_FORCE_ARENA`.
- 8×8 wird erst Standard nach Regression (Schritt C) und deiner Freigabe.

## 3. Höhenvertrag (Vorschlag)

### 3.1 Datenmodell
- Jedes Feld hat `elevation` als ganze Stufe 0–2 (entschieden), Standard 0. `combat-tactical.js` liest `tile.elevation` bereits; Augenhöhe dort +1,5.
- Brücken/Balkone mit begehbarem Untergrund erst später als Knoten `(x,y,z)`; bis dahin eine Höhe je Feld.
- Übergänge als Kanten zwischen Nachbarfeldern: `treppe`, `rampe`, `leiter`. Ohne Übergang ist ein Höhenunterschied ≥1 eine Kante (nicht begehbar).

### 3.2 Bewegung
| Regel | Vorschlag |
|---|---|
| Gleiche Höhe | Kosten wie heute (Wasser doppelt) |
| Treppe/Rampe, ±1 Stufe | +1 Bewegungspunkt (entschieden) |
| Leiter, ±1 Stufe | beendet die Bewegung; Angriff/Aktion bleibt erlaubt (entschieden) |
| Kante ohne Übergang | nicht begehbar; Hinunterspringen nur als eigene Aktion (siehe Sturz) |
| Mehrfeldgegner (2×2) | alle belegten Felder müssen gleiche Höhe haben |

### 3.3 Sicht, Deckung, Reichweite
- Sichtlinie und Deckung über die vorhandene Strahlprüfung in `combat-tactical.js` (Augenhöhe + `elevation`, Objekthöhen). Keine zweite Sichtlinienlogik.
- Kante als Sichthindernis: ein höher liegendes Feld zwischen zwei tieferen blockiert wie ein Objekt mit Höhe = Stufendifferenz (Vorschlag).
- Höhenvorteil Fernkampf: +1 auf Treffer, wenn der Schütze mindestens 1 Stufe über dem Ziel steht (entschieden). Keine Reichweitenänderung.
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

## 5. Entscheidungen des Autors (08.12.2026)
1. Höhenstufen 0–2, Treppe/Rampe +1 Bewegung.
2. Leiter beendet die Bewegung, Angriff bleibt erlaubt.
3. Fernkampf von oben: +1 auf Treffer.
4. Zuerst 8×8 nur für große Außenorte.

5. Große Außenorte (08.12.2026): Atmosphäre-Profile market, arena, forest, garden, farm, cemetery (derzeit 46 Orte; farm ohne Ort).
6. Gegnerstart auf 8×8 relativ zum Helden: Nahkämpfer 3–4 Reihen entfernt, Fernkämpfer 5–6, Nachzügler 4–5. 5×5 unverändert.

## 6. Schritt B umgesetzt (08.12.2026)
- `index.html`: `gDims/gW/gH` (Maße je Kampf aus `c.g.aw/ah`, fehlend = 5×5), `gArenaFormat` (5×5, Testüberschreibung), alle `GN`-Stellen ersetzt (Grenzen, Gelände, Gegnerplatzierung, MON-02, Flucht, Meisterschuss, Gewitterzone, Brett, Sprite-Ebene, Lichtkarte, Projektion). Felder und Figuren skalieren über CSS-Variablen `--gt-w/--gt-h/--gt-k` (5×5 ohne Variablen, Werte wie bisher). Arena-Adapter bekommt `size=gW()` (nur quadratische Formate in Gebrauch).
- 5×5-Kämpfe speichern keine neuen Felder; Zufallsfolge der Geländeplatzierung identisch.

## 7. Regression C, erster Lauf (08.12.2026)
| Format | Siege | Niederlagen | Timeouts | Runden | Fehler |
|---|---|---|---|---|---|
| 5×5 (identisch mit Stand vor Schritt B) | 38 | 22 | 0 | 286 | 0 |
| 8×8 (erzwungen) | 44 | 16 | 0 | 336 | 0 |

8×8 ist technisch stabil, aber leichter und länger. Ursache vermutlich die Startreihen der Gegner. Vor Freischaltung festlegen.

## 8. 8×8 auf dem Branch aktiv (08.12.2026)
- `gArenaFormat(c)`: 8×8, wenn der Kampfort (aus `S.scene.ort`) ein großes Außenprofil hat; Duelle, Visionen, Simulationen und alle anderen Orte 5×5. Testschalter `VC_C2_FORCE_ARENA` bleibt.
- Gespeicherte Ortsumgebungen anderer Größe werden nicht wiederhergestellt; der Kampf startet frisch und überschreibt den Ortsstand danach.
- Simulation 60 erweitert: 5×5 unverändert 38/22, 286 Runden. 8×8 mit relativen Startreihen 47/13, 335 Runden; Diagnose mit sehr nahem Start 43/17. 8×8 bleibt also leichter, unabhängig vom Startabstand. Wahrscheinliche Ursache: mehr Platz, weniger Gelände je Feld (4 Geländefelder auf 64 statt 25), weniger Gegner gleichzeitig am Helden. Entscheidung des Autors (08.12.2026): so lassen. Große Plätze dürfen leichter sein; die Schwierigkeit soll vom Gegner abhängen, enge Räume bleiben schwerer.

## 9. Höhenregeln umgesetzt (08.12.2026)
- Modul `data/combat-elevation.js`: Stufen je Feld in `c.g.z` (0–2), Übergänge in `c.g.links` (`treppe`, `rampe`, `leiter`), `sanitize` für Arena-Erzeugung.
- Host: `gStepCost` in Heldenreichweite (`gReach`) und Gegnerbewegung (`gMoveEnemyToward`): Treppe/Rampe +1, Leiter beendet die Bewegung, Kante ohne Übergang und zwei Stufen nicht begehbar. Mehrfeldgegner nur auf ebenem Grund.
- Fernkampf mit Waffe von mindestens einer Stufe über dem Ziel +1 auf Treffer, für Held und Gegner.
- Zauber (Entscheidung 08.12.2026): Fernkampfzauber (Geschoss, Strahl, Kegel; nicht Berührung) von mindestens einer Stufe über dem Ziel +5 % Kritchance. Zauber hatten bisher keine Krits; umgesetzt als natürliche 20 auf den Zaubertrefferwurf: trifft unabhängig von der RK und verdoppelt den Schaden am Hauptziel. Flächenzauber ohne Trefferwurf unverändert.
- Sichtlinie: `combat-tactical.js` bekommt die Stufe je Feld (vorhandene Strahlprüfung, keine zweite Logik).
- Sturz (Entscheidung 08.12.2026): 1W6 Schaden je Ebene. Ein Stoß nach unten über eine Kante bewegt das Ziel und verursacht den Sturzschaden; ein Stoß nach oben wird gestoppt.
- Brett: Felder mit Stufe heller, Marke ▲1/▲2, „Höhe n“ in der Feldbeschreibung. Eigene Grafiken für Treppen, Rampen, Kanten fehlen.
- Ohne `c.g.z` verhält sich alles wie vorher (Simulation 5×5 unverändert 38/22, 286 Runden).
- Noch keine Arena erzeugt Höhen. Nächster Schritt: Höhen je Ortsprofil (z. B. Arena-Tribüne, Friedhof-Gruft, Marktpodest) festlegen und mit `sanitize` in `gInit` erzeugen.

## 10. Nachbesserungen nach Review (08.12.2026)
- **Balancetabelle** `data/combat-balance.js` (eingefroren): Formatwahl, große Außenorte, Startreihen, Zoom, Höhenstufen, Übergangskosten, Fernkampf +1, Zauber-Krit 5 %, Sturz W6, KI-Suchweite, Legacy-Deckung +2. Host und `combat-elevation.js` lesen nur noch dort.
- **Zoom für große Arenen**: Bis 900 px Bildschirmbreite zeigt 8×8 einen vergrößerten Ausschnitt (Faktor 1,6) in einem scrollbaren Rahmen; Held wird zentriert, die Position bleibt über Neuzeichnen erhalten, Verschieben löst keine Aktion aus; Schalter ⤢/⤡ am Brett. Desktop zeigt das ganze Feld. 5×5 unverändert.
- **KI und Höhe**: Fernkämpfer ohne erhöhte Position klettern zu einem erreichbaren höheren Feld (Suchweite 2 Bewegungspunkte) mit Abstand und Sichtlinie zum Helden, und schießen danach.
- **Eine Deckungsregel**: Mit Combat-2-Arena entscheidet die Sichtlinienprüfung, ohne Arena die alte Regel (+2 RK neben Deckungsfeld). Nie beides. Die RK-Anzeige zeigt die alte Deckung nur noch, wenn sie tatsächlich gilt (vorher irreführend bei Combat-2-Arenen).
- **Branch aktualisiert**: `main` (370 Commits) eingemischt; 5 Tests, die auf dem Branch schon vorher scheiterten, laufen wieder.
- Offen: viele ältere Tests prüfen weiterhin Quelltext; die neuen Höhen-, Deckungs- und KI-Regeln sind zusätzlich mit Verhaltenstests an den echten Host-Funktionen abgesichert. Legacy-Gelände und Combat-2-Objekte bleiben zwei Datenquellen, aber mit einer eindeutigen Regel.

## 11. Eine Datenquelle für Gelände, vorerst nur 5×5 (08.12.2026)
- **Altes Gelände überführt:** Die drei alten Geländearten werden beim Kampfstart zu typisierten Combat-2-Objekten: Deckung → Kiste (`crate`, Deckung 2, 8 LP, zerstörbar), Fass → Ölfass (`barrel`, `contents:"oil"`), Wasser → Wasserfläche (`water`). Platzierung und Zufallsfolge wie bisher; zusätzliche Objekte werden nur noch bis zur bisherigen Dichte (4) ergänzt und nie auf belegte Felder gelegt.
- **Einzige Quelle:** `arena.objects`. `c.g.t` ist nur noch die Projektion daraus (`ValcrestEnvironment.terrain`), dieselbe Funktion in Adapter, Reaktionen, Persistenz und Fassexplosion. Tote, zerstörte, zerbrochene Objekte und gefrorenes Wasser projizieren nichts.
- **Jeder Kampf hat eine Arena**, auch ohne zusätzlich erzeugte Objekte. Laufende Kämpfe aus alten Spielständen werden beim nächsten Zug einmalig überführt (`gMigrateLegacyGrid`, ohne neue Objekte).
- Die alte +2-Deckungsregel greift damit praktisch nicht mehr; Deckung kommt über die Sichtlinienprüfung (Kiste Deckung 2). Sie bleibt nur als Rückfall, falls die Module fehlen.
- **Vorerst nur 5×5:** `balance.arena.largeArenasEnabled=false`. Größere Formate, Zoom und Startreihen bleiben getestet, werden aber nicht ausgewählt. Wie andere Arenen aussehen, wird später entschieden.
- Simulation 60 erweitert 5×5: 41 Siege / 19 Niederlagen, 303 Runden (vorher 38/22, 286). Ursache: Deckung jetzt als zerstörbare Kisten und Sichtlinienregel statt pauschal +2.
