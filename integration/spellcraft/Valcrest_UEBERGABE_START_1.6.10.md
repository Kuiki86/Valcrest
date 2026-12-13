# Valcrest Spellcraft – Übergabe 1.6.10 (12.12.2026)

Neueste Arbeitsquelle ausschließlich `valcrest_spellcraft_work/engine_1.6.10/`. Zuerst ENTSCHEIDUNGEN_1.6.md und SUMMON_CONTRACT_1.6.10.md lesen. Nutzeränderung: Originalkreaturenwerte 50 % +10 Prozentpunkte je Kernlevel; Status ab III, Spezialfähigkeiten ab IV. Vorläufig Auswahlgewicht statt fester LP-Obergrenze. Originaldaten-Hostadapter und Fähigkeitsschranken lokal implementiert, echte Originaldaten, Angriffsauflösung und Live-Integration offen. Keine Git-Änderung. 247 Spellcraft + 35 Forschung + 20 Hextech = 302 bestandene Gruppen. Alle älteren Arbeitsregeln gelten, nachfolgender 1.6.9-Text historisch; dessen Fixwerte und Testzahlen sind überholt. Nächster Block Movement/Force/Gravity und anschließende Host-Adapter.

---

# Valcrest Spellcraft – Übergabe 1.6.9 (12.12.2026)

## Arbeitsauftrag
Autonom bereits genehmigte Zauber und wiederverwendbare Engines in überprüfbaren lokalen Wellen weiterentwickeln. Keine zusätzliche Einzelabnahme je Implementierung, keine neuen Grundkerne außer unverzichtbarer Lücke und ausdrücklicher Genehmigung. Keine Git-Änderung, kein Push/Merge oder Eingriff in Claudes parallele Entwicklung ohne ausdrücklichen Auftrag. Tests wirklich ausführen, Konzept/isolierten Prototyp/Live-Spiel sauber unterscheiden. Entscheidungen protokollieren und vollständiges Übergabepaket sichern.

## Lesereihenfolge
1. Diese MD und `valcrest_spellcraft_work/ENTSCHEIDUNGEN_1.6.md` (spätere Abnahmen haben Vorrang).
2. Ursprünglicher Arbeitsauftrag `Valcrest_UEBERGABE_START_1.6.8.md` für Quellen, Regeln und bisherigen Stand; neue MD/Verträge haben Vorrang. Originalforschung und alle Zauber-/Abnahme-/Audit-Dateien unverändert enthalten.
3. **Nur `valcrest_spellcraft_work/engine_1.6.9/` als Arbeitsquelle**. `README.md`, `MODULE_CONTRACT_1.6.9.md`, `EXECUTION_STATUS_1.6.9.json` lesen; frühere Verträge für bestehende Schnittstellen. Vorversion 1.6.8 bleibt als Regression vollständig erhalten.

## Neue lokale Welle
- 004 Nullzone/F-020 Gezielter Bann: tatsächliche lokale Cast-Pfade mit Ressourcen, Wirkung/Meisterschaft/Schutz, unabhängigen überlappenden Zonen. Schild-Spezialwirkungen als Host-Bestätigungsadapter, Licht-/Schatten-Aura-Frame. Nichttödliche Konzentrationsprobe per Host, striktes Flag. Nicht als vollständig autonom wirkbare Spezialeffekte behandeln.
- `modular_transaction.js` gemeinsame Basis für neue Module, noch keine Migration aller älteren Transaktionen.
- F-032 Zeitstasis: Akteurpilot, Zielzugslots, Schutz, gemeinsame Status-/Action-Policy, Konzentration/Nullzone/Bann, Chronicle. Keine vollständigen Host-Heal-/Movement-/Status-/Objekt-/Erkundungsadapter.
- G-026 Wesenbeschwörung: vier Tierprofile (Ratte, Wolf, Spinne, Bär), gemeinsame LP-Grenzen, Beschwörungsdauer, Befehle, Bewegungspilot, bestätigter LP-Verlust, Lebenszyklus und persistente Besitzerzuordnung auch nach Entfernung. Keine autonome Kampf-KI oder Angriffs-/Netz-/Heilauflösung, keine vollständige Host-Initiative/Belohnungsintegration. 14 Elementar-/Spezialgefährtenprofile registriert, nicht ausführbar, offene Balancingwerte nicht erfunden.
- Unverändert 57 Grundkernkonzepte, 10 alte Elementarfusionen, 52 konkrete Paare, 2 Varianten, 121 VFX-Profile. 15 lokale Cast-Profile + 2 lokale vorbereitete Reaktionsprofile; nicht mit vollständig freigegebenen Zaubern verwechseln. 77 Altprofilvorschläge bleiben separat und ungeprüft hinsichtlich Freigabe. Kein neuer Grundkern, keine neuen Paare, keine gerenderte Grafik.
- Main read-only Bestandsabgleich: drei Host-Dateien und Blob-SHAs im Modulvertrag. Bestehende Status-/Licht-/Taktik-/Effekt-/Narrator-Schnittstellen weiterverwenden. Keine Änderung an Git. Parallele Branches/Host-API vor tatsächlicher Integration erneut prüfen.

## Reproduzierbare Tests
Node 22, keine npm-Abhängigkeiten. Aus ZIP-Wurzel:
```
bash valcrest_spellcraft_work/engine_1.6.9/run_tests.sh
node Valcrest_Research_1.5/test.js
node Valcrest_Research_1.5/hextech/test.js
```
Erwartet: 241 Spellcraft-Testgruppen (206 bestehende + 35 neue), 35 Forschung + 20 Hextech = 296. Außerdem 42.016 Formelvergleiche und 145.440 Schildbudgetfälle innerhalb dieser Tests. Siehe TESTS_ALL_1.6.9.txt und Forschungs-/Hextech-Logs. Keine Live-Host-, Browser- oder Touchregression.

## Nächste Welle
1. Movement/Force/Gravity als globales Modul: autoritative Pfade, Kollision, Höhe, Schutz, Bewegungsergebnisse und getrennte Schadensereignisse. Bestehenden Host read-only abgleichen. Sonic Boom, Polaritätsfeld (Eisenwaffe entreißen und werfen bei gescheiterter Stärkeprobe), Gravitationsfeld (Kostenentscheidung offen). Keine neuen Kerne und keine nicht genehmigten Kombinationen.
2. Summon-/Status-/Licht-Adapter weiter vervollständigen. Elementargefährten per gemeinsamem Lifecycle statt 14 Einzelengines. Licht blendet, Schatten verdunkelt. Offene konkrete Kreaturenwerte und tatsächliche Host-Schnittstellen nicht erfinden. Behandlung, Struktur, Wahrnehmung, Akustik, Optik als globale Engines.
3. Nexus 1.3, Forschung, Hextech, Liber Arcanum, VFX/Host-/Save-/DM-Adapter, Live-/Browserregression wie ursprüngliche Übergabe. F-033/F-036-Kostendifferenzen, neue Modifier-Matrix, Meisterschaftsmapping und 77 Vorschläge bleiben offene Entscheidungen. Chronik muss tatsächliche Schadens- und Zustandswerte verarbeiten, nicht KI-Mechaniken erfinden; VFX nutzt Claudes Effektebene.

## Paket
Alle verfügbaren lokalen Dateien, beide Engine-Stände, ursprüngliche Forschungs-ZIP, direkte Vorgänger-ZIP 1.6.7, Konzepte/Audits, neue Tests und Modulvertrag. Kein vollständiger Repo-Snapshot, keine gerenderten Grafiken oder Zugangsdaten. `MANIFEST_SHA256.txt` prüft alle übrigen enthaltenen Dateien. Zum Fortsetzen ZIP und diese Start-MD in neuem Chat bereitstellen.
