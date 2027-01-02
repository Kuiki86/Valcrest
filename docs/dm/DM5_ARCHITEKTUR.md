# Deep-Research-Abgleich: tatsächliche Valcrest-Architektur
Stand 02.01.2027; main 9182e916fa5ec6d78e25408d504839cf3f8e3c4d. Statische Sichtung relevanter Dateien, keine Live-Provider-Aufrufe, keine ausgeführten Regressionstests. Externe Befunde stammen aus dem vom Autor bereitgestellten Deep-Research-Bericht, noch nicht erneut anhand der Remote-Repos validiert.

## Kernaussage
Das LLM interpretiert Absicht und gestaltet Fiktion; die native Engine entscheidet über Mechanik und Fakten. Valcrest erfüllt dies insbesondere im Kampf bereits weitgehend. Die größte Lücke liegt außerhalb des Kampfes: Narration und mechanische Vorschläge kommen gemeinsam als ein JSON-Objekt, dessen Vorschläge zwar gefiltert und begrenzt, aber nicht durchgehend anhand eines nachgewiesenen Anspruchs berechnet werden. Ziel: gezielte Erweiterung statt Neuaufbau.

## Befundmatrix
| Bereich | Aktuell statisch belegt | Lücke / Ziel |
|---|---|---|
| Produkt | README: installierbare GitHub-Pages-PWA, BYOK, lokale Spielstände, optional Host-DB | Browser-first erhalten; Backend nur bei konkretem Bedarf |
| State | data/app/01-basis.js persistInit, persistMigrate, tx; data/app/02-speicher-dm.js save/flush | Version + Ledger vorhanden, kein vollständiges append-only Ereignisarchiv |
| Parallelität | U.busy, dmRev, saveGuard, vcSaveFork, Web Locks bei Flush | Cross-tab-Rennen während Anfragen, Browser ohne Lock, Speicherfehler, Cloud-Sync prüfen; kein zentraler Multiplayer |
| Kampf | docs/COMBAT_2_ENGINE_FIRST_NARRATION.md; data/combat-narration.js; data/combat-*.js | Normaler Kampf lokal, keine KI je Schlag; Abschluss und kreative Sonderaktionen absichern |
| Story | buildPromptCore, applyEffects, STY, Story-Rückgrat, Wendepunkte, Fäden, Konsequenzen | Erzählerische Vorschläge vs native Zustandsänderung sauber trennen |
| Provider | 02-speicher-dm.js DMXP: Claude, OpenAI, Gemini, Groq, OpenRouter, Cloudflare, Grok | tatsächliche Modell-/Capability-/CORS-Kompatibilität erneut testen |
| Routing | dmTier: quick/default/complex, Retry-Eskalation | evidenzbasierte Routen, Kosten/Latenz, keine zusätzlichen Calls ohne Nutzen |
| Prompt | buildPrompt0/core, buildPrompt, slimPrompt, ValcrestPromptV2/V22 | lange Textvorlagen, Regex-/Ankerabhängigkeit; rollengetrennte Nachrichten und modulare Quellen |
| Promptkompression | V2.2 aktiviert, neue Reihenfolge über valcrest.dmNeu opt-in | getrennter Qualitätsnachweis und Cache-Messungen; keine Behauptung über reale Einsparungen |
| Ausgabe | json_object/responseMimeType (modell-/providerabhängig); parseJSON und Reparatur | JSON-Modus ist kein streng typisiertes Schema; Function Calling im primären DM-Pfad nicht nachgewiesen |
| Guards | dmValidateProposals + NCL/SBR/SIP + applyEffects; Zustandsrevision vor tx | semantische Prüfung und explizite Berechtigungen nötig; etwa Belohnungsgrund statt nur Betrag |
| Streaming | dmSample/onText, extractNarr, liveUpdate | Vorschläge können bereits erzählt sein, bevor Guards sie verwerfen; UI-Vertrag und Recovery verbessern |
| Memory | S.memory, S.bisher, S.log, NPC mem/notes, Kanon, offene Fäden | ältere wichtige Informationen gezielt langfristig wiederfinden, Datenverlust verhindern |
| RAG | DRR opt-in, begrenzter ID-Abruf; V3.6-Retrieval-Prototyp in tests | produktive lokale Hybrid-Suche, Quellen-/Wissensfilter, Recall-Gates; kein Embedding-Index im betrachteten Pfad nachgewiesen |
| NPCs | npcPick, npcKnowledgeWitnesses, npc2Apply, npcExtra; Beziehungen, Wünsche, Geheimnisse, Wissen | stabile IDs, Ort und zeitlich gültige Wissensprovenienz; allwissende NPCs verhindern |
| Lore | vorhandene Register, Stadtkarte, Bücher, Quests, Forschung, Items | versionierter gemeinsamer Index, sichtbarkeitsbewusst und kanonisch |
| Tests | umfangreiche DM- und Browserregressionen, V4.0 Benchmark und blindes Paarverfahren | nicht gleichbedeutend mit Produktionsfreigabe; echte Modelltests, Lebensdauer- und Integrationsszenarien |
| Observability | dmSpeed/Usage/Faults, dm-v2-usage*, dm-v40-benchmark | p50/p95 Zeit, Kosten, Retry, kritische Fehler, Kontextquellen; sensible Daten minimieren |

## Genaue Fundstellen (Zeilen bezogen auf Sichtung, bei neuem HEAD per Symbol suchen)
- [02-speicher-dm.js](../../data/app/02-speicher-dm.js): 1–72 Speichern, Cross-tab-Konflikt und Locks; 76–109 DMXP, Modellauswahl; ca. 150–175 Provider-Payloads, ein gemeinsamer User-Text; ca. 817–962 Prompt und Antwortvertrag; 965–979 BISHER-Verdichtung; 981–989 dmSample; 997–1008 Tierwahl; 1035–1051 DM-Turn, Revision und tx; ab 1061 dmValidateProposals; ab 1163 applyEffects. Siehe auch JSON-Reparatur, Formatkorrektur, Fehlerkatalog.
- [01-basis.js](../../data/app/01-basis.js): npcKnowledgeWitnesses/npc2Apply; ca. 1628–1643 persistInit, Migration, tx, txPreview, txCommit.
- [03-fortschritt-welt.js](../../data/app/03-fortschritt-welt.js): ca. 846–864 memAdd, npcPick, npcExtra; ca. 1054–1062 slimPrompt; weitere native Register/Story-/Quest-/Research-Adapter.
- [dm-v2-drr.js](../../data/dm-v2-drr.js): maximal 2 Requests, 4 Datensätze, 640 Bytes; nur projizierte Daten, keine beliebigen Pfade; im Host opt-in und innerhalb Retry-Budget.
- [dm-v2-kog.js](../../data/dm-v2-kog.js): schützt offene Versprechen/Schlüsselszenen bei Retention und priorisiert deren Auswahl.
- [dm-v2-ncl.js](../../data/dm-v2-ncl.js), [dm-v2-sbr.js](../../data/dm-v2-sbr.js), [dm-v2-sip.js](../../data/dm-v2-sip.js): Kanon-/Story-/Identitäts-Guards; [dm-v2-shadow.js](../../data/dm-v2-shadow.js) Diagnose ohne Mutation.
- [dm-v2-prompt.js](../../data/dm-v2-prompt.js), [dm-v22-prompt.js](../../data/dm-v22-prompt.js), [dm-prompt-order.js](../../data/dm-prompt-order.js): konservative Komposition/Kompression; neue Reihenfolge default aus.
- [COMBAT_2_ENGINE_FIRST_NARRATION.md](../COMBAT_2_ENGINE_FIRST_NARRATION.md), [combat-narration.js](../../data/combat-narration.js): kompakte bestätigte Kampfereignisse, keine Routine-KI-Aufrufe.
- [tests/dm-v36-retrieval.cjs](../../tests/dm-v36-retrieval.cjs) und [tests/dm-v39-combined.cjs](../../tests/dm-v39-combined.cjs): ausdrücklich Forschungs-/Testlogik. Nicht als ausgelieferte RAG-Komponente verwechseln.
- [dm-v40-quality/README.md](../../dm-v40-quality/README.md): 39 Paare, Blindbewertung, kein alleiniger Nachweis für Release.
- [tests/dm-proposal-validation.cjs](../../tests/dm-proposal-validation.cjs), [tests/dm-npc-knowledge.cjs](../../tests/dm-npc-knowledge.cjs), [tests/rc11-transaction-ledger-regression.cjs](../../tests/rc11-transaction-ledger-regression.cjs), [tests/dm-v40-browser.cjs](../../tests/dm-v40-browser.cjs): bestehende Regressionen/Browserverfahren.

## Konkreter Unterschied zwischen Grenzwert und mechanischem Nachweis
applyEffects übernimmt außerhalb des Kampfabschlusses unter anderem JSON-Vorschläge für Geld (begrenzt durch Level/Bestand), LP (±15), Mana (±5), EP (0–60), Loot (maximal zwei), Ruf und Questabschluss. Das ist nicht grundsätzlich falsch, denn freie Story-Entscheidungen brauchen Spielraum. Aber z. B. ein kleiner Geldbetrag sollte nicht allein deswegen gelten, weil er unter dem Cap liegt. Ein registrierter Auftrag oder eine tatsächlich bestätigte Interaktion muss die Berechtigung belegen. Freie improvisierte Ereignisse erhalten explizite, begrenzte Regeln und Provenienz; keine stillen globalen Mutationen. Bestehende Guards unbedingt erhalten, ihre genaue Abdeckung im Audit messen.

## Gedächtnisgrenzen
trimState: log zuletzt 40, bei JSON >230000 Zeichen nochmals 12; memory zuletzt 30. Prompt letzte 10 memory-Einträge. BISHER keep=10, min=8 ältere Einträge, maximal 10 Summary-Blöcke à 360 Zeichen, Grounding-Wortstammquote .5; Konsistenzprüfung gegen ursprüngliche Einträge. NPC mem max 8; notes meist max 3; npcPick max 9, Zeugen zuerst. Das sind konkrete Projektions-/Save-Grenzen, nicht die Behauptung, dass kein anderes chronikalisches Archiv existiert: chrAdd/chrFlush und RC11 Diary separat auditieren. Ledger begrenzt (LEDMAX), nicht automatisch vollständiges Ereignisprotokoll. Summaries sind keine autoritativen Regeln.
