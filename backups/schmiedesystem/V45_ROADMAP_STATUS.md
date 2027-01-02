# V45 – Korrektur Originalschmieden direkt im Geschichtsmodul
02.01.2027 · Backup-Kandidat · V35–V44 vorausgesetzt. Main-Audit 9182e916fa5ec6d78e25408d504839cf3f8e3c4d, vorheriger Draft-Head 761fdd14032dd469745242833e8f87680fe68801.
## Autorenkorrektur
- Keine neu gerenderten Werkstätten im Spiel. Die drei ursprünglich interaktiven V18-Werkstattbilder (1672 × 941 px) werden direkt im Geschichtsmodul angezeigt. Gosse / Steinbezirk / Kronhügel / Gildenring wie bisher. V43-Wolke als vorgeschalteter Klick entfernt.
- Die drei Originaldateien sind mit V35 bytegleich, unverändert. Drei getrennte Alpha-Randmasken verwenden nur die unregelmäßige Silhouette des V43-Aquarellatlas, auf eine schmale Randzone komprimiert. Die Farbe der neuen V43-Motive wird nicht verwendet; keine Skalierung, Verzerrung, neue Bildkomposition oder Neupositionierung der Arbeitsplätze. Die CSS-Maske betrifft ausschließlich das Originalbild, nicht die Hotspot-Schaltflächen. Originalseitenverhältnis und alle 3/4/5 Rechtecke unverändert.
- Direktklick auf arbeitsplatzabhängige native Minispiele, zugängliche Liste weiterhin erreichbar; beim Rückweg ist die Originalschmiede wieder direkt in der Geschichte sichtbar. Story-View, Rolle, Revision, Ort, aktive Jobs und Werkbankscope werden erneut geprüft. V44-Dienste (Händler, Aufträge, Sammeln, Bücher) bleiben erhalten. Keine neuen Berufsrechte, keine Zustands-/Speicheränderungen.
- Alte V43-Grafik bleibt nur als Referenz im Archiv und als offline Maskenquelle; sie wird nicht mehr von der aktiven UI geladen.
- Sichtprüfung: previews/v45-story-originals-proof.webp, statischer Darstellungsnachweis aus Originalgrafiken/Masken und Hotspotbeschriftung (kein Browser-Screenshot).
## Zehn Punkte (Stand V45)
| Nr. | Stand |
|---|---|
| 1 Register | V44 Audit unverändert. |
| 2 Waffenformen | Unverändert. |
| 3 Renderer | Drei organische Alpha-Randmasken; originale interaktive Werkstätten ohne Voransicht. |
| 4 Berufsgrenzen | Unverändert; alle Werkbank- und Ortsrechte erhalten. |
| 5 Montage/Stats | Unverändert. |
| 6 Kampf/Status | Weitere Freigaben offen. |
| 7 Minispiele | Direkte native Hotspots, keine neue Spielmechanik. |
| 8 Welt | V45 korrigiert V43: Original-Szene direkt in Story statt neuer Vignette; V44-Dienste unverändert. |
| 9 Tests | Vollständiges npm test und native Staging-Syntaxprüfung grün. V45 prüft Originale, alle Hotspotkoordinaten, Alpha/Deckkraft, Story-/Run-/Rollen-/Revisions-/Jobsperren, Rückkehr; V44 Dienste Regression geprüft. Browser-Harness erstellt, Start scheitert wegen fehlendem Chromium-Binary (/usr/lib/chromium/chromium); echte Browser-/Mobilgeräte-/PWA-Abnahme offen. |
| 10 Backup | Getrenntes V45-Delta mit Masken, Proof, Code, Tests, Roadmap. |
Staging: V35–V45 nacheinander entpacken; npm test; npm run stage:v42 -- /pfad/zum/verifizierten/main /neuer/overlay-ordner. Kumulativer V45_NATIVE_SOURCE.patch ersetzt V44. enabled:false. Nur Draft-PR #553, kein Merge/Deployment.
