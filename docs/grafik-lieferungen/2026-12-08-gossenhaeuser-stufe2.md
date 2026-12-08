# Valcrest – Combat 2: Gossenhäuser, Höhenstufe 2
Stand: 08.12.2026 | Grafiklieferung zur technischen Abnahme

## Umfang
7 Originalmodelle + 7 neu gerenderte Drehkandidaten + 6 ergänzende Referenzansichten aus den Paar-Rendern. Die Referenzen sind keine zusätzlichen Spielobjekte. Alle WEBP-Dateien besitzen einen Alphakanal.

## Verbindliche Zuordnung (Kachelbelegung)
Die Größen sind logische Footprints, keine aus dem Bild gemessenen Abmessungen. Die IDs sind neu vorgeschlagen, noch nicht im Repository registriert.

| ID | Modell | 0° | 90° im Uhrzeigersinn | Höhe | Original | Drehkandidat |
|---|---|---|---|---:|---|---|
| G-201 | Wohnhaus | 2×2 | 2×2 | 2 | `originale/G-201_r000.webp` | `drehvarianten/G-201_r090_candidate.webp` |
| G-202 | Mietshaus | 2×2 | 2×2 | 2 | `originale/G-202_r000.webp` | `drehvarianten/G-202_r090_candidate.webp` |
| G-203 | Reihenhaus | 2×1 | 1×2 | 2 | `originale/G-203_r000.webp` | `drehvarianten/G-203_r090_candidate.webp` |
| G-204 | Werkstatt | 2×1 | 1×2 | 2 | `originale/G-204_r000.webp` | `drehvarianten/G-204_r090_candidate.webp` |
| G-205 | Schmales Stadthaus | 1×1 | 1×1 | 2 | `originale/G-205_r000.webp` | `drehvarianten/G-205_r090_candidate.webp` |
| G-206 | Eckhütte | 1×1 | 1×1 | 2 | `originale/G-206_r000.webp` | `drehvarianten/G-206_r090_candidate.webp` |
| G-207 | Lehmziegelhütte | 1×1 | 1×1 | 2 | `originale/G-207_r000.webp` | `drehvarianten/G-207_r090_candidate.webp` |

## Verbindliche Spielregeln
- Einsatz ausschließlich in Gossen-Arenen; als optionale feste Umgebungsobjekte im Arena-Generator.
- Alle sieben Modelle: Höhenstufe 2 relativ zum normalen Boden (Stufe 0); unzerstörbar, nicht verschiebbar, keine Schadenszustände, keine strukturelle Entzündung oder Zerstörung durch Angriffe, Magie, Explosionen oder Umwelteffekte.
- 0° und 90° sind die vorgesehenen Ausrichtungen. Bei 2×1 wird der Footprint zu 1×2; die Belegung muss mitgedreht werden, nicht nur das Sprite.

## Vorgeschlagene Integrationsregeln (noch nicht implementiert)
- Auf Bodenebene blockieren die belegten Felder Bewegung und Sichtlinien entsprechend dem Höhenvertrag. Keine Platzierung auf Pflichtwegen, Spawnfeldern, Ausgängen oder anderen belegten Feldern. Mindestens einen gültigen Weg zwischen den Spawnzonen erhalten.
- Flachdächer können nach technischer Freigabe als begehbare Flächen der Höhe 2 dienen; Zugang ausschließlich über zulässige Höhenübergänge (z. B. 0→1→2). Kein automatischer Sprung von 0 auf 2. Dachaufbauten und Brüstungen bei der Zugangsplanung berücksichtigen; dekorative Einbauten zunächst nicht als separate interaktive Gegenstände behandeln.
- Für die 2:1-Isometrie gemeinsame Weltkoordinaten, Fußpunkt und Dachhöhe verwenden. Eine Rautenbreite von 624 px im Referenzmaßstab und eine Höheneinheit von 156 px sind im bestehenden Grafikprompt vorgesehen; die tatsächliche Skalierung muss gegen das Spielbrett geprüft werden. Keine unabhängige Skalierung auf identische sichtbare Sprite-Breite.
- Dach- und Bodenebenen getrennt in Kollisions-, Bewegungs-, Sichtlinien- und Renderlogik behandeln.

## Abnahme / bekannte Einschränkungen
- Die 90°-Bilder sind generative Neuinterpretationen, keine geometrisch exakten Drehungen der ursprünglichen Häuser. Die Zuordnung nach Grundform und Stil ist ein Vorschlag. Fassaden, Schornsteine, Anbauten und Dachdetails können abweichen; insbesondere G-207 hat keine passende Paar-Referenz und seine Drehrichtung ist nicht verifiziert.
- Sechs Paar-Referenzen in `paar_referenzen/` zeigen die jeweils im gleichen Render erzeugte Ausgangsansicht. Bei Bedarf können diese nach Sichtfreigabe als konsistenteres Paar mit dem Drehkandidaten verwendet werden. Die sieben ursprünglichen, vom Nutzer gelobten Motive bleiben unverändert in `originale/` erhalten (nur WEBP-Konvertierung).
- Die Ausschnitte der Paar-Render wurden an der Bildmitte getrennt. Randkontakt, tatsächliche Grundflächen, Dachanker, 90°-Richtung, Alpha-Säume und passende Höhe müssen in der Arena kontrolliert werden.
- Nicht live, keine Änderung an Manifest oder Engine, kein `ready:true` vor Sicht- und Spielabnahme.
- Die beschriftete Übersichts-Fehlproduktion mit 28 behaupteten Ansichten ist nicht Bestandteil dieses Pakets.

## Dateiformat
Originale und einzelner Kandidat: 1254×1254 px; aus Paaren getrennte Ansichten: 887×887 px. WEBP RGBA. Keine erzwungene Größen-Normalisierung, um die spätere Footprint-Kalibrierung nicht vorwegzunehmen.
