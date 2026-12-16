# VALCREST SPELLCRAFT – COWORK-ÜBERGABE 1.7.8a

## Verbindlicher Arbeitsauftrag
Dieses ZIP vollständig lokal entpacken und Prüfsummen verifizieren. Das Projekt ist „Chroniken von Valcrest“. Ausschließlich `valcrest_spellcraft_work/engine_1.7.8a/` als neuesten Spellcraft-Quellstand verwenden. Ältere Engineordner, README-Abschnitte und Übergabe-MDs sind Archiv, nicht parallele Arbeitsaufträge. Die Forschungsengine liegt in `Valcrest_Research_1.5/`. Das Paket enthält den gesamten bisherigen lokalen Projektverlauf.

Lies in dieser Reihenfolge:
1. `valcrest_spellcraft_work/ENTSCHEIDUNGEN_1.6.md` und `valcrest_spellcraft_work/ENTSCHEIDUNGEN_1.7.8.md` (letzte Ergänzungen haben Vorrang).
2. `valcrest_spellcraft_work/engine_1.7.8a/LOCAL_COMPLETION_CONTRACT_1.7.8a.md` – wichtigste Grenze zwischen lokal implementiert, hostbestätigt und noch offen.
3. `valcrest_spellcraft_work/engine_1.7.8a/ROADMAP_1.7.8a.md` und `EXECUTION_AUDIT_1.7.8a.json`, `ZAUBERKATALOG_AUDIT_1.7.8a.csv`.
4. Die thematisch passenden bestehenden Engine-Verträge und `KNAPPE_PALADIN_JAEGER_FUSIONSROADMAP_1.7.1a.md`. Erst danach Quellcode ändern.

## Reproduzierbare Basisprüfung (Paketwurzel)
```bash
sha256sum -c MANIFEST_SHA256.txt
bash valcrest_spellcraft_work/engine_1.7.8a/run_tests.sh
node Valcrest_Research_1.5/test.js
node Valcrest_Research_1.5/hextech/test.js
cd valcrest_spellcraft_work/engine_1.7.8a
: > AUDIT_TRACE_1.7.8a.jsonl
VALCREST_AUDIT_TRACE="$PWD/AUDIT_TRACE_1.7.8a.jsonl" NODE_OPTIONS="--require=$PWD/audit_trace.js" bash run_tests.sh > TESTS_ALL_1.7.8a.txt
python3 build_execution_audit.py
```
Node 22.16.0, keine npm-Abhängigkeiten. Erwartet: 1157 Testgruppen (1102+35+20). 121 Registereinträge, davon 76 genehmigte neue Profile positiv (72 Cast, 2 Reaktion, 2 Ritualstart), 45 alte Hostprofile nicht verifiziert, 77 offene Altzuordnungen, 2383 Modulaufrufe inkl. Wrapper, 0 Manaabweichung. Bei Abweichungen erst Ursachen prüfen, nicht erwartete Zahlen blind festschreiben. Die Audit-Zahl ist nicht vollständige mechanische oder Live-Abdeckung.

## Selbstständig weiterarbeiten
- Die acht bisher fehlenden registrierten Grundzauber haben lokale Ausführungspfade. Priorität: verbleibende Hand-/Waffen-/Runen-/Späherauge-Detailmechaniken und echte Host-Schnittstellen (siehe Vertrag). Aktuell keine Einzelabnahme für bereits genehmigte Regeln verlangen.
- Danach 1.7.9: Tiersprache (DM-Tierpersönlichkeit), Totenweihe und Leichenexplosion (Nutzerwunsch: 1W8+1 plus Gift/Krankheit), Methan-/Korrosionsfusionen und Brennauge. Neue Kern-ID nur für die zwei ausdrücklich gewünschten Kerne Tiersprache/Leichenexplosion; noch offene Detailwerte sichtbar als Vorschlag behandeln. Totenbann bleibt Kandidat. Bestehende Grundkerne/Fusionen verwenden und Paar-Duplikate prüfen.
- Paladin-/Knappe-/Jäger-Erweiterung und Aura Engine ausbauen; keine Doppelarchitektur. Später Nexus/Liber Arcanum/VFX/Host-Migration. Roadmap nicht als vollständig implementiert darstellen.
- Chronologisch echte, bestätigte Aktionen, Schadens-/Heilwerte und Status-/Ausrüstungsänderungen an Combat Narrator. DM darf niemals Spielzustand ändern oder versteckte Informationen erhalten. Persönlichkeitsprofil und freigegebene Erinnerungen aus vorhandener Behavior Engine. Keine erfundenen Aktionen oder Würfe.
- Kanonische Manaformel und globale Engines wiederverwenden, vorläufig kleine Kostenabweichungen akzeptieren, später Playtest. Keine neuen Regelentscheidungen stillschweigend als Nutzerabnahme markieren. Individuelle VFX-Profile, keine fertigen Assets behaupten. Jede Welle lokal testen, Regression durchführen, Entscheidungen und Testlogs dokumentieren. Früh genug vollständiges Folgepaket erstellen.
- **Keine Änderungen am GitHub-Repository, solange Matthias nicht ausdrücklich Git-Freigabe erteilt. Claude arbeitet parallel am Host.** Nicht Main verändern, keine fremden Branches überschreiben. Erst nach Freigabe separaten Spellcraft-Branch/PR und Hostadapter mit Claude abstimmen. Lokaler Prototyp ist keine Live-Freigabe. Keine veralteten Engineordner zusammenmischen.

## Statusbericht an den Nutzer
Nach jeder Welle tatsächliche Änderungen, Testergebnisse, offene Hostgrenzen, Abweichungen und nächste Schritte berichten. Nicht nur Konzept-Flags als Fertigmeldung verwenden. Keine Behauptung eines erfolgreichen Merge, Deployments oder Live-Tests ohne tatsächlichen Nachweis.
