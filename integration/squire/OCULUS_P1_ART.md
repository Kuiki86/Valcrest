# P1 / I04b – Oculus Venatoris: erste Rastergrafik-Ebene

Status: separater Draft auf #221; keine Freigabe vor dessen vollständiger P0-Abnahme.
Die erste Änderung ersetzt vier provisorische Baum-Silhouetten durch vorhandene transparente Valcrest-WebP-Grafiken aus `assets/kampfgelaende-wege` (Eiche, Fichte, Birke, Totholz). Keine neuen Dateien oder Kopien dieser Grafiken. Szenenebene liegt hinter dem unveränderten 720×480-Suchraster, ist nicht klickbar und wird vor dem Start der Uhr vorgeladen. Alle vier WebPs sind in der Offline-Liste. Keine Spielregeln, Belohnungen, Zeitkosten oder Save-Felder verändert.

## Noch ausstehende final gemalte Art

| Motivgruppe | Noch benötigte Originalgrafiken | Anforderung |
|---|---|---|
| Waldlichtung | 1 | 3:2, dezente Naturfarben, keine eingebrannten Suchobjekte, keine Schrift |
| Tiere | Wolf, Rabe, Bär | je transparent, natürliche Pose und Proportion, keine Plaketten |
| Pflanzen | Farn, Grasbüschel | je transparent, erkennbare botanische Merkmale, keine Essbarkeitsbehauptung |
| Ablenkung | Baumstumpf, Ast | je transparent, glaubwürdige Materialstruktur |

Die drei vorhandenen Objektbilder Strauch, Pilz und Stein bleiben erhalten, solange die Sichtprüfung die Eignung bestätigt. Für I04c weitere Tier- und Pflanzenmotive erst nach Bestandsabgleich; keine neuen kanonischen Kreaturen oder Item-IDs. I04d folgt als eigenes Profilpaket, ohne neue Fortschrittsregeln.

## Abnahme
- Native Chromium-/WebKit-Prüfungen prüfen zusätzlich Dekorationsbilder, Pointer-Events, Screenshot und Offline-Cache.
- Alle 1024 bestehenden Seeds und die bestehende Zeit-/Trefferlogik bleiben erhalten.
- Sichtprüfung der realen Szene ist zwingend; nicht mit erfolgreich geladenen Bildern verwechseln.
- Diese erste Rastergrafik-Ebene ist nicht das fertige Wimmelbild. Finale Hintergrund- und Suchobjektgrafiken bleiben offen.
