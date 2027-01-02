# Valcrest Schmiede V40 – Ersatzbank, Bruchdarstellung und verifizierte Register
02.01.2027 · Backup-Kandidat · V35 + V36 + V37 + V38 + V39 vorausgesetzt.
Keine produktive Datei geändert, keine Installation, kein Merge/Deploy.

## Rekonstruktion und Prüfungen
- V35 45.544.474 B SHA256 abb422b7106a9a35187ad749014eaa039d93bfa6e73d1280e3702b1e6ce8c6fd.
- V36 14.733.848 B SHA256 947d195bae449e2cee858b6cd1aec04965f532c06fe8d164e3b0f727350bd629.
- V37 17.695.646 B SHA256 21333974e4be57ae783d8d63866f78ab006e64f5d4c455fd8c771c568f7c5a07.
- V38 SHA256 d3aade3e2529a52af0644a461de60fcbd6384e73c5769135c3c98357e7279693.
- V39 SHA256 6540787b3170f251f8f9bbdb0d358d667e3cac79edd02c4b2a07e3defba09744 (neu aus unverändertem Git-Blob ermittelt).
- Alle ZIP-CRCs geprüft. V39 vor Änderung vollständiges npm test grün; V40 ebenso. Direct-HTML bei Restore mit npm run build:decoration-direct neu erzeugen.

## Zehn Punkte (Stand V40)
| Nr. | Stand / nächste Abnahme |
|---|---|
| 1 Register | Aktuelles main unverändert bei 9182e916…; vollständiger Git-Baum 6273 Einträge, untrunkiert. 30 tatsächliche MATS-IDs unverändert, 108 RC11-Items + historisches RC2-Zusatzregister; 16 GEMS / 12 RUNES / 203 Nexus / 144 Fusionsprofile abgeglichen. Separate Corhaden-/Supplement-Archive nicht nachgewiesen; keine Neuregistrierung, keine erfundenen Quellen/Preise. |
| 2 Waffenformen | V35–39 Geometrien und IDs beibehalten; hochwertige Axt-/Speer-/Hammer-Raster, Spezialschliffe weiter offen. |
| 3 Renderer | Neue reproduzierbare Bruchmaske als jagged stump über je individuellem V37-Anschluss, Canvas-V36, Legacy-Canvas und vorbereiteter Pixi-Graphics-Maskenpfad. Unterdrückt Klingendekoration und Emission, belässt restliche Bauteile. 12 echte Rasterprüfungen, Preview-PNG. Pixi-GPU nicht verifiziert. |
| 4 Juwelier / Runenschreiber | Reale GEMS/GEMT, RUNES, native gemIn/gemOut, profLv, Nexus und Spellcraft-Personalregister erneut gelesen. Native bekannte permanente Nexus-Fusion verlangt zusätzlich live-flag true; experimentelle und nicht ausübbar gelistete Records ausgeschlossen. Zwei fail-closed Quelltextanker blockieren alte gemIn/out bei geschmiedeten Instanzen bis Decoration-Tx/Bank eingebunden sind. Kein Patch installiert. |
| 5 Montage/Stats | Host view liefert zulässige Ersatzteile plus Vorher-/Nachher-Instanz aus genau demselben replacement()-Plan wie Commit; berücksichtigt echte Stufe, Station, Register, Job. Touch-/Tastatur-Ersatzbank mit Vorher/Nachher, aktuellen und bauteilbezogenen Haltbarkeitswerten und Materialschaden; keine freie Werteingabe. |
| 6 Kampf/Status | V38/39-Anker gemeinsam mit V35 und V40 auf aktuellen Originalquellen angewendet und sechs endgültige JS-Dateien syntaxgeprüft, nicht installiert. V39 Verschleißrate bleibt 0; Mana-Entladung/Heilung/Status-HUD/weitere Hooks und Server-Exploit-QA bleiben offen. |
| 7 Minispiele | Dynamischer sichtbarer Holzabtrag bei tatsächlich erreichten V37-Konturcheckpoints, zwei Richtungen, Zugmesser als Rendering-Placeholder; 24 Profil-/Durchgangsfälle. Kein neuer Score und kein neues Montagespiel. Keine echte Griffrotation oder Wickelspannungsprüfung. |
| 8 Welt | Native PROF.Schmied in Gildenring/Kronhügel, profHere inklusive Heimwerkbank und storyView verifiziert. Bestehende 3 Szenen/Hotspots unverändert. Keine Story-Installation oder neue Weltgates. |
| 9 Tests | Vollständige lokale Suite grün, echte NAPI-Rasterproofs, native-shaped Tx mit Preview/Commit-Parität, falscher Ort, stale revision, Retry, Teile-/Rohstofferhalt. Browser-Test erstellt; Laufzeit fehlt tatsächlich (/usr/lib/chromium/chromium fehlt trotz Wrapper). Pixi-GPU, echte iPad-/Android-/Valcrest-/Save-Tests offen. |
| 10 Backup | V40 als Differenzpatch samt Tests/Proofs/Audit/Startanleitung neben unveränderter V35–39-Kette; Master-Roadmap fortgeschrieben. Nur Backup-Draft. |

## Fachliche Grenzen / selbst festgelegt (bitte prüfen)
- Bruchkontur ist rein optischer, deterministischer Vorschlag; kein neues Schadensmodell. Reparatur bewahrt V39-Regeln inkl. 100% wiederhergestellter aggregierter Haltbarkeit. Item-UID und andere Bauteile bleiben erhalten. Klingenrunen/Fusion/Ornament entfallen.
- Holzabtrag ist sichtbar, rein prozedurales Platzhalter-Rendering via Canvas; keine neue Bewertung und keine unabhängigen Rohstoffverluste. Finales Kunstasset und Wickelspannung später.
- Gesperrte native Gem-Aktionen im Patchplan sind bewusst nur ein Sicherheitsnetz: kein automatisches Umleiten, keine Änderung von Juwelier-Fertigung, native GEMS/GEMT/gemMerge oder normale Waffen. Native tatsächliche Banknavigation und Entnahme noch ausstehend.
- Verifiziert: 3 V35 + 5 V38 + 14 V39 + 2 V40 Quelltextanker; die 6 betroffenen Dateien parsebar. Native ausführbare Integration auf separatem Zweig nur nach Autor-Freigabe.
- Ersatzbank läuft mit expliziter lokaler Host-Fixture, nicht im echten Valcrest. Kein Save-Schema geändert.
- Separate neue Materialregister-/Supplement-Quellen müssen als konkrete Pfade/Dateien vorliegen, sonst bleibt supplementsVerified:false. Bereits bestehende V36 Rezept-/Material-IDs und Werte nicht verändert.

## Ausführung
- npm test (inkl. forge-v40-test.mjs; Rasterproofs unter previews/)
- python3 -m http.server 8000, /forge-v40-demo.html nur lokale Übung
- CHROMIUM_PATH=/pfad/zur/echten/chromium npm run test:v40-browser
- node forge-v40-main-audit.mjs /pfad/zum/verifizierten/main (nur lesen und Quelltextplanung im Speicher)
