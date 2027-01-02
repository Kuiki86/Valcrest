# Valcrest DM 5.0 – Übergabe an Claude
Stand: 02.01.2027 | Basis: main 9182e916fa5ec6d78e25408d504839cf3f8e3c4d | Entwurf / keine Freigabe zur Produktion

## Auftrag
Der Autor bittet um vollständige Dokumentation des Deep-Research-Abgleichs mit Valcrest einschließlich aller Punkte, die erneut untersucht werden sollen. Dieser PR enthält ausschließlich Dokumentation. Er ist **kein Implementierungsauftrag zum sofortigen Mergen** und weist keine durchgeführten Laufzeit-/LLM-Tests aus.

Lesereihenfolge:
1. [Architektur und Befunde](DM5_ARCHITEKTUR.md)
2. [Zielarchitektur, Daten und Verträge](DM5_ZIELARCHITEKTUR.md)
3. [Roadmap, Prüfaufträge und Abnahme](DM5_ROADMAP.md)
4. [Externe Referenzen und Nachrecherche](DM5_REFERENZEN.md)

## Claude: vor Arbeitsbeginn
- AGENTS.md vollständig lesen, dann `python3 tools/vc.py stand` und `python3 tools/vc.py suche Dungeonmaster`, zusätzlich Prompt, DRR, KOG, NCL, SIP, SBR, Ledger, Discovery, RAG, Cloudflare, NPC-Wissen und Engine-first suchen.
- Aktuellen main-HEAD, offene PRs, Entscheidungen und Gedächtnisnotizen erneut prüfen; der Code ist die Wahrheit. Zum Zeitpunkt der Übergabe offen: #553 Schmiede (Backup V45), #231 Liber Naturalis. Beide nicht anfassen, nicht parallel implementieren.
- Alle vorgeschlagenen Versionsnummern, Budgets, Modulnamen und Prioritäten sind selbst festgelegt und zur Prüfung, nicht Autorenentscheidungen.
- Kein Neubau des Spiels, kein Wechsel des Speichersystems ohne Entscheidung, kein Zwangsserver, kein Frameworkzwang, kein D&D-Regelimport. Bestehende PWA und Buchcharakter erhalten.
- Vor Produktionsänderungen erst Bestandsaufnahme/P0-Testplan dokumentieren; danach einzelne in sich vollständige PRs. Je Paket native Anbindung, Tests, Abwärtskompatibilität, Rollback/Flag und Gedächtnisnotiz. Merge ausschließlich nach grünen Prüfungen am aktuellen Head und Freigabe des Autors.
- Modellnamen, Benchmarks, Diagnostik nur für admin_dev. Keine API-Schlüssel, privaten Spielerdaten oder nicht freigegebenen Geheimnisse in Logs/Fixtures.
- Rückmeldung an Autor: Welche Befunde bestätigt, welche bereits überholt, welche Fragen/Tradeoffs offen, welche erste isolierte technische Erweiterung sinnvoll?
