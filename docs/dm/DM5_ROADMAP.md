# Roadmap / Prüfaufträge / Abnahme
Entwurf; sämtliche Kästchen offen, kein Implementierungsstatus. Prioritäten P0 vor Umbau, P1 Kern, P2 Erweiterung. Keine vorgeschlagene Änderung live schalten ohne Zustimmung und grüne Checks.

## P0 – Bestandsaufnahme und Wiederholungsrecherche
- [ ] HEAD, AGENTS.md, Register/Supplements, Entscheidungen, offene PRs und neueste DM-Änderungen prüfen. Insbesondere #553 (Schmiede) und #231 (Naturalis): nur veröffentlichte Schnittstellen aufnehmen, Autoren koordinieren.
- [ ] Bestehende V2–V4.0-Entwicklungsstände voneinander trennen: ausgelieferte Runtime, Shadow, opt-in, Tests/Prototyp, offline Fixture, geplante Funktion. Vorhandene Quality-Reports, echte Providerantworten und Release-Gates prüfen; keine privaten Schlüssel lesen/exportieren. Reproduzierbare Baseline für alle drei Herkünfte Novize/Knappe/Gosse und verschiedene Spielphasen.
- [ ] Vollständige Inventur aller DM-JSON-Felder und nativen Mutationspfade: Typ, Autorität, Ursache, Guard, Register-ID, Cap, Idempotenz, betroffene UI, E2E-Test. Jede direkte Änderung an S außerhalb tx identifizieren, vor allem applyEffects, Quest, Gold, Schaden/Mana, Zeit, Belohnung, Loot, Begleiter, NPC, Wissensfreigabe.
- [ ] Hostpfade prüfen: Kampfabschluss/Flucht/Duell/Parley, kreative Aktion, Freitext, Wahloption, Probe/Roll, Lernen, Erwerb, Discovery, Nexus, Schmiede, Minispiele. Kein versehentliches Doppelrollen oder Umgehen der bestehenden Nutzerinteraktion.
- [ ] Speicheraudit: S.memory/S.bisher/chronicle (chrAdd/chrFlush), RC11 Diary, scene/kanon, Ledger-Limits, Storyfäden, NPC-Wissen, save/flush, Backup/Export/Import und Cloud-Synchronisation. Grenzen mit tatsächlichen Daten messen; welche Historie ist schon dauerhaft vorhanden? IDB-Fähigkeit, Quota, Eviction, Multi-Tab, iPad/Safari, private Mode testen.
- [ ] Provider-Audit gemäß Referenzliste: aktuelle Modellliste, Rolle, strict/schema, Function Calls und Result-Roundtrip, JSON-Modus, Streaming, Tool-/Schema-Limits, CORS, Outputbudget, Cache, Usage, Fehlerprofile, Retrys, Fallbacks, Kosten/Rate-Limits. Cloudflare Worker v1/v2 und Zusammenhang Kontextlimit/Gratislimit testen. Nur freigegebene Keys und Testbudgets; keine Kosten ohne Zustimmung.
- [ ] Externe Repos/Frameworks anhand tatsächlichem HEAD, README, LICENSE, Abhängigkeiten, Tests und Codepfaden erneut prüfen. Kein ungeprüftes Kopieren. Dokumentiere SHA, Datum, relevante Funktion, Lizenz, Anpassungsaufwand und Entscheidung.
- [ ] Prompt-Injection und Spoiler-Risiken konkret erfassen: Spielertext, Namen, fremde Buch-/Lore-Texte, NPC-Secrets, Tool-Ergebnisse, Zwischenstream, Fehlertext, nicht erkundete Orte/Räume, vertrauliche Kampagnenfakten. Quellen und Rollen untersuchen.
- [ ] Baseline für Latenz, Kosten, Promptgröße, Qualität, Failures, Retryzahl, Retrievalumfang und tatsächliche Cachehits übernehmen; separate Stufen für lokale Engine, Routine/Komplex und Wiederaufnahme.

## P1 – DM 5.1 Native Action Gateway
- [ ] Einheitlicher Envelope, Schema, Allowlist, ID-Resolver, Policy und Ergebnis-Receipt. Adapter bestehender Engine statt Kopie. Zuerst begrenzte vertikale Scheibe: Fertigkeitsprobe + registrierte Belohnung.
- [ ] JSON- und native Tool-Adapter auf gemeinsamen Validator. Shadow vergleicht neue und alte Entscheidungen ohne Mutation. Freie Improvisation nur in klarer Policy; alte Inhalte nicht abwerten.
- [ ] Tests: illegale ID, fehlender Besitz, unbekanntes Feld, Zahlen-/String-Verwechslung, negativer Betrag, mehrfacher Reward, falsche Revision, Retry/Doppelclick, konkurrierende Tabs, Rollback, Zustandsdiff, Export/Import.
- [ ] Akzeptanz: keine ungeprüfte Zustandsmutation im neuen Pfad; bestehende Spieleraktionen, Werte und Spielstände unverändert im Fallback.

## P1 – DM 5.2 Engine-first Story
- [ ] Stufen Intent -> ggf. Auswahl/Probe -> native Resolution -> Narration. Ein Call für reine Erzählung; keine Extra-Anfrage für Routinekampf. Aktions-/Szenenrouting einschließlich bereits mechanisch ausgeführter Aktionen.
- [ ] Sichtbare Erzählung nur mit passenden Receipts; Narrationsfehler nach Commit recoverbar; keine erneute mechanische Belohnung. Optionenkontrakt und Buchstil erhalten.
- [ ] Tests: abgebrochener Stream, Modell-Fallback nach Commit, ungültige Mutation, Sturz, Kampfende, Bossphasen, Flucht, Deal, Questreward, Zeitreise/Rücksetzung. Kontrollieren, dass tatsächliche bestätigte Zauber und Ausrüstung dargestellt werden und keine neuen Tode/Schäden erfunden werden.
- [ ] Akzeptanz: kein doppelter Commit; kein erfundener mechanischer Erfolg; regulärer Kampf bleibt ohne Routine-LLM.

## P1 – DM 5.3 Memory 3.0
- [ ] Dauerhaftes, versioniertes Ereignisarchiv und indexierbare Metadaten ohne Saveformat-Bruch; Outbox/Recovery; archivierte Canon-Fakten vom Summary unterscheiden; vorhandenes Diary wiederverwenden, falls geeignet.
- [ ] Retrieval nach Entität, Ort, Quest, Spielzeit, offenen Versprechen, Zeugen; feste Pflichtfakten vor Ranking. Lokal/Offline zunächst ohne Embeddings.
- [ ] Tests: 100/500/1000+ Turns, NPC nach 90 Tagen, falsches oder revidiertes Gerücht, Umbenennung, Questabschluss, offene Versprechen, neuer Save/anderer Slot, Migration/Import/Export, Quota und Neustart. Keine verlorenen verbindlichen Konsequenzen.
- [ ] Akzeptanz: bekannte wichtige Ereignisse langfristig korrekt abrufbar, keine Leaks zwischen Runs; Vergleich gegen Baseline auf Recall und Fehlabrufe.

## P1 – DM 5.4 World Knowledge RAG
- [ ] Registry-Inventur: ID, Typ, Quelle, Versionsanker, Sichtbarkeit/Entdeckungsbedingung, abhängige Entities. Sichtbarkeit vor Projektion; Fate/DM-Geheimnisse getrennt.
- [ ] Lokaler ID-/Volltext-/BM25-Index + Links, optional Embeddings nur messbar besser. Incremental Update nach Contentversion; keine UI-Blockade, Offline-Verhalten.
- [ ] Integration aller relevanten veröffentlichten Register statt neue Duplikate: Stadt/Orte, NPC/Bosse, Items, Zauber/Fusionen, Quest, Bücher, Unterricht/Forschung, Handwerk/Schlösser/Siegel usw. Native Discovery-/Knowledge-Gates beachten.
- [ ] Tests: Professor zitiert korrekten historischen Fakt; Bot kennt Buchinhalt nicht vor Freigabe; unbekannter Zauber/gesperrter Raum nicht verfügbar; korrigierter Registerwert gewinnt; Injection als Lore; notwendiger Pflichtfakt auch bei Budgetoverflow.
- [ ] Akzeptanz: Quellen-ID für kanonischen Treffer, stabiler Recall, keine verdeckte Freigabe oder erfundener Content.

## P2 – DM 5.5 NPC Intelligence 2.0
- [ ] Bestehende NPC-Dynamik, Wissen und Zeugen-Filter erweitern, nicht ersetzen; IDs/Aliasse, Ort und zeitliche Provenienz, Ziele, Wissen vs Tatsachen.
- [ ] Test: abwesender NPC weiß nichts, Zeuge erinnert sich, Gerücht bleibt subjektiv, entfernter NPC kehrt wieder, Identitätsenthüllung bleibt eine Figur, Geheimnis wird gezielt freigegeben.
- [ ] Kein autonomer Modellagent pro NPC ohne Vergleich; native Gegner-KI behalten.

## P2 – DM 5.6 modularer Context Builder
- [ ] Kontextmodule mit deklarativen Abhängigkeiten und Pflichtfeldern, Rollen/Vertrauensgrenzen, optionalen Toolsets und debug-only Provenienz. Bestehende V2.2/Order-Optimierungen als Regression weiterführen.
- [ ] Pro Herkunft/Phase/Provider scopen; Cache-Freundlichkeit anhand echter Usage; keine negative Regel oder offene Konsequenz wegkomprimieren. JSON-Serializer statt fragiler Regex an neuen Stellen.
- [ ] Tests: Reihenfolge/Ankereinbettung, ungewöhnliche Unicode-Spielernamen, lange Texte, Doppelüberschriften, leere Szene, voller Save, aktives Modul; kanonischer Prompt-Diff und Rollback.

## P2 – DM 5.7 Structured Outputs
- [ ] Capability-Matrix je Anbieter/Modell; OpenAI strikt unterstützte Schemas, Claude Tool-Result-Schleife, Gemini FC/JSON, kompatible Anbieter/Fallback. Provider-Response normalisieren.
- [ ] Tests: malformed/truncated JSON, unbekanntes Tool, unbekannte Properties, zu viele Calls, abgelehnte Providerparameter, rate-limit, context-limit, safety/refusal, Retry, Streamabbruch; gemeinsame semantische Guards bleiben verbindlich.
- [ ] Akzeptanz: kein Regelfehler durch Parser oder JSON-Fallback; Modelle ohne native Tools spielbar.

## P2 – DM 5.8 Routing und Effizienz
- [ ] Bestehendes dmTier und Usage-Auswertung weiterverwenden; schneller Weg für Alltag, starke Modelle für bedeutende komplexe Entscheidungen, optional günstige Background-Summary/Indexierung. Kein zusätzliches Modell für Mechanik.
- [ ] Vergleiche einzelne vs getrennte Aufrufe für Szenenklasse, lokale Retrievals parallel, Hintergrundarbeit asynchron aber wiederaufnehmbar. Budget pro Turn einschließlich Retries und Tool-Resulten, Timeouts/Cancel.
- [ ] Akzeptanz: keine Verschlechterung kritischer Fehler; gemessene Kosten/Latenz und Qualität je Modell, keine pauschalen Savings-Versprechen.

## P1 durchgehend – DM 5.9 Prompt-/Spoilerschutz
- [ ] Getrennte Daten-/Instruktionskanäle, rollenbasierte Projektion, keine geheimen/irrelevanten Felder, validierte NPC-Autorität, validierte Weltänderungen. Berechtigung im Code statt bloß Promptaufforderung.
- [ ] Sicherheitstest mit Charaktername, Spielertext, Buchinhalt, Toolresultat und Registrytext; keine Rohdaten in Ausgabe oder Log. XSS/HTML-Rendering, Key-Handling und CORS prüfen; admin_dev ist Anzeige-Gate, keine Sicherheitsgrenze für Secrets.
- [ ] Akzeptanz: keine verbotene Zustandsänderung oder Spoilerfreigabe im vereinbarten kritischen Suite; etablierte legitime Enthüllungen bleiben möglich.

## P1 durchgehend – DM 5.10 Qualität / Regression / Abnahme
- [ ] Bestehende Tests zunächst inventarisieren: dm-v2*, dm-v21*, dm-v22*, dm-v23/module policy, dm-v24/26, dm-v33/34 contracts, v35 routing, v36 retrieval, v39 combined, v40 quality/benchmark/cost/efficiency/audit, dm-json-repair, dm-proposal-validation, dm-npc-knowledge, dm-spoiler-release, dm-story-points, dm-cloudflare, dm-ersatzmodell, dm-prompt-order, dm-game-replay, rc11 transaction/host/memory, combat narration/creative/context.
- [ ] Reproduzierbare Modell-Evals (Vorschlag ca. 200 Situationen nach Erweiterung der bestehenden 39 Paare): je Herkunft, Prolog/Akte, Story, Freitext, Beziehungen, Geheimnisse, Reisen, Handel, Schlaf, Zauber, neuere native Systeme, Kampfabschluss; getrennte schwerwiegende Fehler und 0–4 Qualitätsdimensionen.
- [ ] Blindvergleich identische Promptsituation/Modellversion/Settings/Budget; keine Provider-Mischung innerhalb eines Paars, mehrere Wiederholungen bei Stochastik, Bewertung locken vor Unblind. Offline-Tests ersetzen keinen Modellqualitätstest. Rohdaten pseudonymisieren.
- [ ] Metriken: kanonische Kontinuität, korrekte Mechanik, Optionen, Narration, Folgebehandlung; critical flags (unzulässige Mutation, verlorene Konsequenz, Spoiler, Retcon, Doppelbelohnung, falsches Ergebnis). Retrieval recall und precision für bekannte Fälle; Token inkl. Tool-Schema, Cache/Usage, p50/p95 first token/total, Fehler und Retries, Calls je Turn; Browser-/Storage-Größe, Ladezeit.
- [ ] Kriterien vorab mit Autor festlegen (z.B. null kritische Fehler in definierter Suite; keine Regression gegenüber Baseline; relevante Recall-/Latenz-/Budgetziele je Szenenklasse). Nicht aus Stichprobe allgemeine fehlerfreie Produktion ableiten.
- [ ] Nur relevante lokale Tests über vc.py, danach GitHub-Checks am aktuellen Head; neue Tests in Workflows registrieren. Neue data/app-Dateien in index.html und sw.js (09-start zuletzt), Release-Assets/Integration prüfen; Mobile/iPad/PWA, Save-Migration und Rollback. Admin-only Diagnostik.
- [ ] V4.0 releaseGate verlangt offlineRegression, noCriticalLoss, modelQuality, browserIntegration, providerUsage, rollbackVerified. Neue Releases keinesfalls nur aufgrund synthetischer Scorecards freigeben.
- [ ] Jede Phase eigenes PR-Paket, Gedächtnisnotiz max. 15 Zeilen, Autorenentscheidungen nummeriert nur bei tatsächlichem Zitat/Entscheidung. Selbst festgelegte Werte ausdrücklich markieren; vor Merge Nutzerfreigabe.

## Offene Architekturentscheidungen für den Autor
- Langzeitarchiv: nur besondere Events oder vollständiges Archiv mit Retention/Export? Welche Offline-Quota? Bestehende chronicle/Diary nutzen oder ergänzen?
- RAG: rein lokal vs optionales Embeddingmodell (Datenschutz/Größe/Kosten)? Erst nach Benchmark.
- Welche freien erzählerischen Belohnungen soll DM weiterhin vorschlagen dürfen, und welche native Policies begrenzen das? Spielerautonomie und Buchstil wahren.
- Soll native Function Calling als Opt-in eingeführt werden, wann auf produktiv? Wie viel zusätzliche Zeit pro komplexem Turn akzeptabel?
- Multiplayer/Backend ist nicht Bestandteil des aktuellen Vorschlags; nur auf ausdrückliche Anforderung evaluieren.
