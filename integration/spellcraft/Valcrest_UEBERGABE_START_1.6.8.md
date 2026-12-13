# Valcrest Spellcraft – Übergabe 1.6.8 (12.12.2026)

## Arbeitsauftrag für den neuen Chat
Zuerst diese MD und danach das aktuelle Entscheidungsprotokoll lesen. ZIP lokal entpacken; neuester Quellcode ist `valcrest_spellcraft_work/engine_1.6.8/`. Entwickle die bereits genehmigten Zauber und gemeinsamen Engines selbstständig in überprüfbaren Wellen weiter. Nicht pro Implementierung eine Abnahme verlangen. Keine weiteren Grundkerne außer bei wirklich wesentlicher, nicht anders schließbarer Lücke und ausdrücklicher Genehmigung. Keine Git-Änderung, kein Push oder Merge, kein Eingriff in Claudes parallele Entwicklung ohne ausdrücklichen Auftrag. Tests wirklich ausführen und zwischen Konzept, isoliertem Prototyp und Live-Spiel unterscheiden. Aktualisiere das lokale Protokoll und sichere vor Chatwechsel ein neues vollständiges Paket.

## Lesereihenfolge und Quellen
1. `valcrest_spellcraft_work/ENTSCHEIDUNGEN_1.6.md`: vollständiges verfügbares Entscheidungsprotokoll; spätere Abnahmen haben Vorrang vor früheren Entwurfsvermerken.
2. `Valcrest_Research_1.5/KONZEPT.md`, `KATALOG.md`, `catalog.json`: ursprüngliche Zauber, Forschungsdisziplinen und 123 Aufgaben. Die historische UEBERGABE_START.md darin ist nicht mehr der aktuelle Arbeitsauftrag. Alte Forschungs-/Hextech-UI und Quellcode liegen vollständig bei; Original-ZIP ebenfalls erhalten.
3. `valcrest_spellcraft_work/ZAUBER_020_ENTWURF.md` bis `ZAUBER_036_ENTWURF.md`, `ABSCHLUSS_ABNAHME_1.6.md`: spätere genehmigte Zauber und Modifikationen. 019 und ERK-01/02/03 sind im Entscheidungsprotokoll festgehalten.
4. `GESAMTAUDIT_1.6.md`, `ZAUBER_BESTANDSAUDIT_1.6.md`, `FUSIONSREGISTER_AUDIT_1.6.json`, `ALTPROFILE_ZUORDNUNG_1.6.1.md/.json`: Audit, offene Zuordnungsvorschläge. Nicht als automatische Freigabe behandeln.
5. `engine_1.6.8/README.md` und die jeweils neuesten `*_CONTRACT_*.md`; `registry.json` und `visual_profiles.json` sind maschinenlesbar. `Valcrest_Spellcraft_1.6.7_Chronicle_Prototyp.zip` ist der unveränderte direkte Vorgänger zur Regression. Arbeitsquelle ausschließlich 1.6.8.

## Aktueller Stand – tatsächlich ausführbar im isolierten Prototyp
57 Grundkernkonzepte (35 Alt + 22 neu), 10 alte Elementarfusionen, 52 konkret registrierte Kernpaare, 2 Varianten, 121 individuelle VFX-Profile. 77 ältere Zuordnungsvorschläge separat und noch nicht abgenommen. Die ursprüngliche Spielengine bleibt unverändert. Registry-Einträge allein sind keine ausführbaren Zauber.

- Register und Kostenformel, Lern-/Fusionsvoraussetzungen; neue Runen-/Form-/Trait-Matrix noch offen, keine Meisterschaftsmigration.
- Cast/Resource-Transaktionen, Barriere F-029 und 10 Elementarschilde F-030 als Pilot. Barrieren fangen Treffer ab, Schilde absorbieren; spezielle Kontakt-/Auraeffekte größtenteils offen. Flache Testarena, kein Live-Combat.
- Damage Pipeline, Effect/Concentration-Grundstruktur, Nullzone und Bann als vom Host bestätigte Übergänge, nicht vollständig wirkbare Zauber. Nichttödliche Konzentrationsprobe offen.
- Reaction Engine: F-021 und Sphärenkonter als vorbereitete Host-Pfade; Mana-Escrow, Auslöseprüfung, Brillanz, Ablauf, Rückleitung. Echte Cast- und Turn-Scheduler-Anbindung, Probe/LOS/Schutz und Regeneration/Max-Mana mit Reservierung offen. Vertrag `REACTION_CONTRACT_1.6.8.md` beachten.
- Combat Chronicle: volle Chronologie mit Cast-IDs, Runden, Schaden vor/nach Schutz, tatsächlichen LP, Reaktionen und Host-Hooks. Finale-Paket an bestehenden Combat Narrator (nur bestätigte Fakten). Keine zusätzliche KI-Anfrage je Handlung. Reaktions-/Treffergruppen später kausal zusammenhalten; alle relevanten Hostereignisse anschließen, keine Geheimnisse an DM/VFX. Bei Abschluss nur erzählen, niemals Spielzustand durch die KI verändern.
- 121 individuelle semantische Zauber-VFX-Profile; keine gerenderten Animationen. Claudes bestehende Effektebene verwenden, keinen zweiten Renderer bauen. Bestätigte Trefferposition und Zustand als Quelle für Effekte.

## Tests
Node 22, keine npm-Abhängigkeiten. Aus ZIP-Wurzel:
```sh
bash valcrest_spellcraft_work/engine_1.6.8/run_tests.sh
node Valcrest_Research_1.5/test.js
node Valcrest_Research_1.5/hextech/test.js
```
Erwartet: 206 Spellcraft-Modultests (37 Register, 21 VFX, 33 Cast, 33 Damage, 24 Effect, 26 Chronicle, 32 Reaction), 35 Forschung + 20 Hextech = 261 Testgruppen. Zusätzlich 42.016 Formelvergleiche und 145.440 Schildbudgetfälle innerhalb dieser Tests. Ergebnisse in TESTS-Dateien. Keine Live-Host-, Browser- oder Touchregression.

## Unverhandelbare Regeln und offene Entscheidungen
- Neue Kerne nur für unverzichtbare Grundfunktionen. Genehmigte Kerne nicht eigenmächtig streichen/reklassifizieren. Zweifachfusionen Teil 1, Dreifachfusionen Teil 2. Keine willkürlichen Fusionspaare; 77 Vorschläge und mögliche Doppelbelegungen separat prüfen. F-025 Transmutation verworfen, ebenso 013/014/017; nicht wieder einführen. G-026, F-028, Sphärenkonter, G-034, F-035, F-036 genehmigt. Offene Kostendifferenzen F-033/F-036 sowie Meisterschaftszuordnung nicht automatisch abnehmen.
- Sonic Boom = Schallweben + Kraftstoß, Schaden/Rückstoß/Verwirrung. Wesenbeschwörung + Elementarkern erzeugt Elementargefährten; Licht blendet, Schatten verdunkelt. Polaritätsfeld: Eisenwaffe bei gescheiterter Stärkeprobe entreißen und werfen. Fluchbrechung + Umkehr segnet die Waffe mit zufälligem Bonus der 12 Götter; Bonusdauer/Stacking offen. Details in Entscheidungen.
- Keine Spielmechanik durch DM erfinden. Host bestätigt Zustand atomar, gleiche Wahrheit für Regelengine, VFX und Erzählung. Chronik vor erster Handlung initialisieren. Legacy-Bypässe nicht als sichere Client-API behandeln. Einmalige Ereignis-IDs, Persistenz, Sichtschutz, keine doppelten Belohnungen.
- Claudes Repo `Kuiki86/Valcrest`: alte Bestandsbasis c46ab8b9432612ee90de8580d900cd48de08b3a7; später read-only Main-Dateien `data/combat-visual.js`, `data/combat-narration.js` geprüft. Aktuelle parallele Branches/Host-API vor tatsächlicher Integration erneut abgleichen; kein unverifizierter Schreibzugriff. Kein vollständiger Repo-Snapshot in diesem Paket.

## Nächster konkreter Arbeitsblock
1. Elementare Schild-Spezialwirkungen (Kontaktlimit, Licht/Schatten, Zustände, Umwelt) in gemeinsame Event-/Status-/Umweltadapter einbauen. Bestehende Combat-2.0-Mechanik read-only abgleichen. Nullzone und Gezielter Bann als tatsächlich wirkbare Zauber vervollständigen; Konzentrationsprobe bei nichttödlichem Schaden als Host-Probe einbinden. Regression inkl. Mana-Escrow und Chronicle.
2. Summon/Companion, Movement/Force/Gravity, Temporal, Structure/Treatment/Perception/Acoustic/Optics Engine in sinnvollen Wellen. Genehmigte Zauber implementieren, nicht neue erfinden. Status pro Zauber mit echten Tests und VFX-/DM-Ereignissen pflegen. Schilde, Beschwörungen, Fallen, Reflexionen und Bossattacken auch im Kampfprotokoll verankern.
3. Forschung: Nexus 1.3 konzeptionell abgenommen (64 Aspekte, 10 Feld-/Rätseltypen, 5 Größen, seed-basierter Generator/Solver, persistentes Wissen, 96 geplante Assets). Vollständiger Ausbau offen. 123 Aufgaben, 8 Disziplinen, 24 Engines als früheres Ziel, Forschungsqualität getrennt von Harmonie. Hextech 1.4 ausdrückliche vollständige Abnahme noch offen; Prototyp und Tests vorhanden. Keine Retro-Sperre alter Fähigkeiten. Wissenschaftliche Modelle vom magischen Fiction-Anteil trennen.
4. Liber Arcanum/Touch-Bedienung, VFX-Assetproduktion, Host-/Save-/DM-Adapter, Live-/Browserregression, Freigabe. Claude bekommt Quellcode, Integrationsverträge und Testnachweise; nicht ohne Autorisierung Main verändern.

## Hinweise zur Übergabe
Alle verfügbaren lokalen Konzept-MDs und Audit-JSONs, aktueller Quellcode und Originalforschung sind enthalten. Das Paket enthält keine gerenderten Grafiken, keine vollständige laufende Spielkopie und keine geheimen Zugangsdaten. `MANIFEST_SHA256.txt` prüft die enthaltenen Dateien. Zum Fortsetzen ZIP und diese Start-MD in neuem Chat bereitstellen.
