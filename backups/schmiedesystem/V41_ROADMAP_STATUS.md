# Valcrest Schmiede V41 – Wicklung, Fusionsgravur und magische Waffenlayer
02.01.2027 · Backup-Kandidat · V35 + V36 + V37 + V38 + V39 + V40 vorausgesetzt.
Referenz main: 9182e916fa5ec6d78e25408d504839cf3f8e3c4d; vorheriger Draft-Head: 05c7f9f41d06967200d30c6475f242f15df885a3.
V40 ZIP SHA256 244262728340c2d13eb71bdd73819e33c7ec4578b5a81cd992e1ad7e2aed5f90.

## Spielmechanik und Recherche
- Kontinuierliche Wicklung: Zug über 25/33 Checkpoints, 6/8 Umdrehungen je Stil; Zeit, Spannung, Rücklauf und überhastete Bewegungen beeinflussen die Qualität. Reale Griff-/Materiallos-IDs binden die Herausforderung. Eine erfolgreiche optionale Vorarbeit vor der weiterhin spielarmen Montage; kein Montage-Minispiel. Erst die atomare Montage verbraucht eine Einheit des gewählten Materials. Keine neuen Werteboni.
- Fusionsgravur: drei Resonanzabschnitte, Frequenz und zyklische Phase einstellen, über rangabhängige Zeit halten. Beide Wellen sind sichtbar, Abweichung und Fortschritt direkt lesbar. Keine Übernahme konkreter kommerzieller Spielregeln. 144 bestehende Profile, 4 gelernte Ränge, native permanente nicht-experimentelle Ownership und Runentitan obligatorisch; qualitäts-/rangabhängiger vorhandener Deckel unverändert. Tinte und Bindungsessenz nach bestehendem Plan; keine neuen Zauber oder Kosten.
- Inspiration: OpenStax College Physics, Superposition and Interference (https://openstax.org/books/college-physics-ap-courses/pages/16-10-superposition-and-interference), Überlagerung, Phase und Schwebung; Vancouver Film School, Game Mechanics (https://vfs.edu/resources/games/game-mechanics?tpdq6d=), verständliche Aktion/Rückmeldung. Eigenständiges Fantasy-Handwerk.
- Werkbank-Farbwahl (Messing, warmes Holz, Goldsignal, Türkis) und Runenbrett aus vorhandenen V28/V31-Szenen; V37-Griff, V36-Wickelraster, Materialatlas Holz verwendet. Holzformgebung zeigt bestehenden Abtrag mit tatsächlicher Materialtextur, zwei Richtungen unverändert.
- Animation: V35-Atlanten für Axt/Speer/Hammer samt V38-Anschlüssen, material- und edelsteinbasierte Emission auf Bauteilmaske, horizontaler Kopf/vertikale Spitze oder Schaft, farbliche Affinitäten, Partikel, Runenpuls. Nullzone und Haltbarkeit 0 unterdrücken Emission, reducedMotion hält Frame fest. V36/37-Schwertdarstellung weiterverwendet. PixiJS v8 Adapter mit tick/dispose; keine neue Kampfkalkulation.

## Zehn Punkte (Stand V41)
| Nr. | Stand / nächste Abnahme |
|---|---|
| 1 Register | Vor V41 unveränderter main-Base und V40-Registeraudit geprüft. 30 tatsächliche MATS-IDs; 16 GEMS / 12 RUNES / 203 Nexus / 144 Fusionsprofile. Keine neuen IDs, keine Preis-/Wirkungsänderung. Separate Supplementdateien nicht nachgewiesen. |
| 2 Waffenformen | Vorhandene V35-Langfamilienformen und V38-Verbindungen beibehalten; hochwertige neu gezeichnete Kopfvarianten bleiben offen. |
| 3 Renderer | Gemeinsamer V41-Canvas-Renderer und Pixi-v8-Adapter für alle vier Familien. 12 reale Rasterkombinationen incl. deaktivierter Emission/Bewegungsprüfung. Finale Kunst und GPU-Geräteprüfung offen. |
| 4 Juwelier / Runenschreiber | Fusionsgravur mit 144 echten Profilen und nativer Ownership; getrenntes Werkbank-Übungsmodul. Bestehende Berufsgrenzen, Abzüge, Gem-Schutz bleiben. Keine Juwelenerzeugung oder Fusionserlernung durch Schmied. |
| 5 Montage/Stats | Optionale Schwertwicklung fordert vollständige Spur; tatsächlich gefertigter Griff und reales Los. Bestehende Montage ohne Spiel und ohne neue Werteboni, Ersatzbank unverändert. |
| 6 Kampf/Status | Keine neuen mechanischen Effekte; V39/V40 native Referenzen und Guards unverändert. Weitere Hook-/Server-/Statusprüfung offen. |
| 7 Minispiele | V41 Wicklung und Fusionsgravur implementiert. V40 Holzformgebung mit Textur verbessert. Vorhandene Guss-, Hitze-, Abkühl-, Hammer-, Bindungs-, Polier-, Runen-, Fassung-, Ornament- und Juwelierspiele bleiben. Finale Bedienungs-/Designabnahme aller Spiele auf echtem Gerät offen. |
| 8 Welt | Native Szenen, stationäre Gates und Berufe beibehalten. Fusion lokal über Verzierungswerkbank bzw. offline Hub; tatsächliche Weltintegration noch nicht installiert. |
| 9 Tests | Vollständiges npm test inkl. V41 (8 Wickelarten, 576 Rang-/Profilfälle, 12 Rasterkompositionen; negative Spuren, Nullzone, Haltbarkeit, reduced motion und Alpha) grün. Browser-Binärdatei fehlt, mobile Geräte und tatsächliche Spielintegration nicht getestet. |
| 10 Backup | V41 Differenzpatch mit Quellcode, Roadmap, Rasterproofs und vollständigem Testprotokoll. Kein Merge, kein Deploy, keine main-Änderung. |

## Hinweise zur Abnahme
- Neue Spiele sind technische, lokal verwendbare Implementierungen; Timing, Qualitätskurve und Toleranz sind selbst gewählte erste Balancingwerte, noch nicht von Autor/Testspielern freigegeben.
- Die Fusionsdemo nutzt ein explizites Übungsprofil, keine Freischaltung im tatsächlichen Spiel. Production-Plan überprüft die native Ownership; natives UI, Server-Verifikation und Replay-Schutz im echten Spiel sind noch einzubinden bzw. zu prüfen. Lokales Replay ersetzt keine serverseitige Anti-Cheat-Autorität.
- Kein neues finales Kunstasset; bestehende Raster und prozedurale Effekte verwendet. Statische Prüfbilder belegen gerenderte Frames, nicht die tatsächliche GPU-Laufzeit. Schwertwicklung zeigt Bandfortschritt und optisches Rotationslicht, kein physikalisches 3D-Modell.
- Separates Fusionsmodul: python3 -m http.server 8000, /forge-v41-fusion.html. Wicklung: /forge-demo.html, Montagebank, Übungsbestand, Heftwicklung → fertigen. Alle Übungen lokal, ohne Valcrest-Save.
- npm test; npm run build:preview erzeugt spieltest-v41.html; npm run build:decoration-direct erzeugt bestehenden Direct-Prototyp neu. Die Direct-Datei enthält keine eigenständige Fusionsseite, diese ist über lokale HTTP-Vorschau bzw. Offline-Hub erreichbar.
- previews/v41-minigames-proof.webp und previews/v41-magic-proof.png basieren auf den echten V41-Canvas-Funktionen. PNG der Minispiele lässt sich mit node forge-v41-test.mjs neu erzeugen.
