# Valcrest R9.3.6–R9.3.7 — Sicherheits- und Merge-Handoff

Datum: 2026-12-05. Arbeitszweig: `ui/integration-main-v2`. `main` wurde nicht verändert.

## Verifizierte CI-Ergebnisse

GitHub Actions: https://github.com/Kuiki86/Valcrest/actions/runs/47448590817
- 10/10 tatsächliche Host-Kaufaktions-Regressionen
- 11/11 tatsächliche Kaufvorschau- und Speicher-Guard-Prüfungen
- 8/8 Transaktions-Ledger-Prüfungen (Doppelklick, Digest-Konflikt, veraltete Revision, Rollback, No-op)
- 37/37 RC11-Regeltests
- 63/63 Hostprüfungen, darin 5 × 10.000 deterministische Belastungsereignisse

Die Tests extrahieren Produktionsfunktionen aus `index.html`. Sie sind keine vollständige Browsernavigation und keine echte gleichzeitige Ausführung verschiedener Browser-Tabs.

## Stand der Branch-Zusammenführung

Zum Zeitpunkt der Prüfung:
- `main`: `f69f13a5d77848687414a74c4a0d26b2690b713f`
- `ui/integration-main-v2`: vor diesem Audit `949e408f48eb2a763738af557f56e6aff0bd2f8d`
- `ui/modular-interface-v2`: `7e516fafd1ad50a2745c1c5f34abd70c8ee0e042`
- `main` und Integrationszweig sind divergiert (main hatte 5 eigenständige Commits, Integrationszweig 22).
- Gemeinsam bearbeitet: `index.html` und `data/rc11-rules.js`; nicht blind überschreiben.
- Auf `main` neu: `data/rc11-item-assets.js`, fünf verifizierte WebP-Kandidaten unter `assets/items/rc11/`, sowie Dokumentation. Diese Arbeiten müssen im späteren Merge erhalten bleiben.
- UI 2.0 ändert ebenfalls `index.html` sowie Grafik-/Layoutkomponenten; die UI-Entwicklung darf nicht durch einen alten Gesamtdateistand ersetzt werden.

## Merge-Reihenfolge

1. Integrationszweig sichern; noch keinen Merge nach `main`.
2. Main-only Assetresolver, fünf WebP-Bilder und Audit übernehmen (Binärdateien unverändert).
3. `data/rc11-rules.js` auf semantische Gleichheit prüfen; insbesondere `canAcquire`, `acquisitionCandidates`, `acquisitionPick`.
4. `index.html` gezielt anhand einzelner Funktionsblöcke mergen: RC11-Registrierung, Loot, Händlerbestand, Kaufvorschau, Kauf-Callback und UI-2.0-Bausteine.
5. Tests ergänzen und erneut ausführen, danach echten Browser-Ablauf mit einer isolierten Testfigur (gesperrter und testweise freigegebener Kauf).
6. End-to-End-Abnahme einschließlich Inventarbild, Preis, Persistenz/Laden und Server-/Speicherzustand.
7. Erst nach Freigabe und Rückfallprüfung Release-Commit nach `main`.

## Bekannte offene Sicherheitsgrenze

`txUI` und die Revisions-/Ledgerlogik verhindern doppelte *In-Memory*-Ausführung einer bekannten UI-Aktion und erkennen veraltete Vorschau-Revisionen. `saveGuard` verhindert das Überschreiben bereits gespeicherter neuerer Revisionen desselben Laufs. Sie bieten aber **keinen atomaren tabübergreifenden Lock** für zwei gleichzeitig gestartete Tabs mit identischem Revisionsstand. Daher keine Behauptung, dieses Risiko sei endgültig gelöst. Ein tabübergreifendes Commit-Protokoll (z. B. Lock + erneute Leseprüfung + Konfliktbehandlung) muss gesondert designt, implementiert und browserseitig getestet werden.

## Release-Gates

- [x] Deterministische Host-Transaktionsprüfungen
- [x] Automatisierte Kauf-/RC11-/Stressregression
- [ ] Browser-E2E inklusive echter Händlerinteraktion
- [ ] Mehr-Tab-Kollisions- und Speicherwiederherstellungstest
- [ ] Asset- und UI-2.0-Merge mit tatsächlicher Bildauflösung
- [ ] Vollständige Spielregression gegen zusammengeführten Host
- [ ] Freigabe des Main-Merges
