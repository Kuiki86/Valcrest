# Combat 2.0 – Vertical Warfare
Status: Designrichtung vom Nutzer bestätigt, technische Implementierung offen.

## Arenaformate
5×5 kleine Räume/Duelle (Legacy kompatibel), 6×6 Innenräume, 8×8 neuer Standard, 8×10 längliche Schauplätze, 10×10 große Plätze, 12×12 Bossarenen. Auswahl deterministisch nach Ortsprofil und Begegnung, keine KI-Entscheidung über Geometrie. Formate und Balancing vor Freigabe prüfen.

## Architektur
1. Alle hartcodierten GN-, Spawn-, Koordinaten-, Straßenmasken-, Lichtkarten-, Replay- und Zielwahl-Annahmen inventarisieren. Breite und Höhe getrennt als validierte Arenaeigenschaften; alte Spielstände standardmäßig 5×5. Keine globale GN-Umschaltung, die Simulationen oder gespeicherte Kämpfe beeinflusst.
2. Rechteckige Arena und adaptive isometrische Projektion, inklusive Mehrfeldgegner, Pfadsuche, Reichweite, Deckung, Flucht, persistente Umgebungen und Replay. 8×8 erst als Standard aktivieren, wenn Regression bestanden.
3. Höhe zunächst als diskrete Ebene je begehbarer Oberfläche. Für Brücken/Balkone mit begehbarem Untergrund später explizite Knoten (x,y,z), nicht nur eine Höhe je x/y. Verbindungen über Treppe, Rampe, Leiter; Sichtlinie und Bewegungsbudget getrennt. Sturz, Höhenbonus, Levitation, Wasserabfluss, Rauchaufstieg, Erdmagie erst nach eigener mechanischer Spezifikation. Keine frei erfundenen Schadenswerte.
4. Touch-Zoom/Pan, Kamerazentrierung, klare Zielwahl; keine versehentliche Aktion beim Verschieben. Reduzierte Bewegung respektieren.
5. Grafik: bestehende 2:1-Isometrie und 28 WebP erhalten. Modulare Treppen, Rampen, Podestkanten, Balkone, Brücken, Absturzkanten nach Geometrievertrag. Größere Objekte benötigen definierte Grundfläche und Anker, nicht künstlich auf ein Feld schrumpfen. CE- und Bezirksatlas-IDs unverändert.
6. Engine berechnet Bewegung, Sicht, Reaktionen, Konsequenzen. DM erhält nur bestätigte dramaturgisch relevante Ergebnisse; keine vollständige Arenamatrix in Prompts, keine zusätzlichen KI-Aufrufe.
7. Regression: Legacy 5×5, 6×6, 8×8, 8×10, 10×10, 12×12; Randfelder, Mehrfeldbosse, Pfadverbindungen, Höhenwechsel, Save/Reload, Replay, Wetter, Lichtmischung, Touch; Chromium/WebKit Desktop/Mobil. Performance anhand Messungen bewerten, keine unbelegten Garantien.

## Reihenfolge
A: Größen-Audit und Größenvertrag. B: Adapter/Host/Renderer variabel. C: Regression und 8×8-Freigabe. D: Höhen- und Mehrschichtenvertrag. E: taktische Regeln und Grafikmodule. F: Browser-/Performanceabnahme.
Parallel Bezirkskataloge vervollständigen: Steinbezirk, Hain, Tiefe. Keine Renderduplikate. Main/Live unverändert bis ausdrücklicher Freigabe.
