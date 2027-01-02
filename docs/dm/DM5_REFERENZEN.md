# Externe Nachrecherche für Claude
Die folgenden Ergebnisse kommen aus dem vom Autor eingefügten Deep-Research-Bericht. Sie sind Referenzhinweise, keine aktuelle unabhängige Lizenz-, Versions- oder Funktionsbestätigung. Vor Wiederverwendung Remote-HEAD, LICENSE, Datei-/Commitpfade, Abhängigkeiten und Tests selbst überprüfen und in einer Tabelle mit Datum/SHA belegen. Keine externen Spielinhalte importieren.

| Repo | Recherchebefund / nachprüfen | Transfer auf Valcrest |
|---|---|---|
| https://github.com/danielbsimpson/personal-dungeon-master | Bericht: MIT, Hybrid BM25/Embedding, Graphiti/Kuzu, Context Builder, Spoiler Guard. Checke Lizenz, tatsächliche Query/Ranking/Chunking-/Filter-Reihenfolge, Testfälle, Aufwand. | Höchste Priorität für Memory/RAG, lokal browsergerechte eigene Implementierung. Graph optional. |
| https://github.com/SociableSteve/dnd | Bericht: TS-5e-Engine ohne LLM/I/O, Wire-Protokoll, Fastify/WebSocket, JSON/PostgreSQL/Redis. Lizenz im Bericht nicht eindeutig. Checke Lock-/PubSub-/Commit-/Retry-Mechanik. | Nur Muster für Engine/I/O-Trennung und ggf. später Multiplayer. Kein Fork oder TS-Backend-Zwang. |
| https://github.com/mwoedlinger/ai-dungeon-master | Dungeon Weaver: mechanische Aktionen Tools + Python-Engine, Toolresultat vor Narration. Checke Tool-Schemas, Loop, Save, Fehlerbehandlung und Lizenz. | Action Gateway und Engine-first Story. |
| https://github.com/p53han/dungeon-master | Bericht: Cairn-ähnlich, canonical JSON, events.jsonl, Checkpoints, LiteLLM, Split-Routing. Checke Replay/Idempotenz und Lizenz. | Eventarchiv, Checkpoints und Recovery. Kein Cairn-Regelimport. |
| https://github.com/Mnehmos/mnehmos.rpg.mcp | Bericht: konsolidierte Tools, persistente Engine, umfangreiche Tests; README ISC vs package MIT widersprüchlich. Reale LICENSE/Commit und Abdeckung prüfen. | Tool-Familien, gemeinsame Validierung, Testmuster; kein MCP-Zwang. |
| https://github.com/tegridydev/dnd-llm-game | Bericht: Provider-Abstraktion, PDF-Lore/Embeddings, spezielle IDCDW-Lizenz. Prüfe Nutzungsbedingungen und tatsächliche Provider-Capabilities. | Provider-Fallback-Muster, nicht UI/Spiel kopieren. |
| https://github.com/anthuswilliams/llm-dungeon-master | Rollen von Narration/Regelagent/Episodic Memory. Prüfe Methodik, Code, aktuelle Funktionalität/Lizenz. | Forschungsreferenz; ein Orchestrator vor Multiagent. |
| ShauryaKumar09/...Game-Master | Bericht verkürzt den Repo-Namen; exakten Link durch Recherche auflösen, nicht raten. | Supervisor-/formatierte Ausgabe als optionaler Vergleich. |
| https://github.com/TheThreePillars/AiDungeonMaster | Systemabhängiger Pathfinder-Ansatz laut Bericht. | Nur Schnittstellenmuster prüfen, nicht Regelwerk übernehmen. |

## Offizielle technische Quellen (erneut gegen aktuelle Dokumentation prüfen)
- OpenAI: https://platform.openai.com/docs/guides/function-calling ; https://platform.openai.com/docs/guides/structured-outputs ; https://platform.openai.com/docs/guides/prompt-caching ; https://openai.com/api/pricing/
- Anthropic: https://platform.claude.com/docs/ ; https://www.anthropic.com/engineering/building-effective-agents – Suche zu Client Tools, Tool Results, Structured Outputs, Prompt Caching/Tool Search, Rate Limits, Error Handling.
- Gemini: https://ai.google.dev/gemini-api/docs/function-calling ; https://ai.google.dev/gemini-api/docs/structured-output ; https://ai.google.dev/gemini-api/docs/pricing ; Rate limits, CORS und Data Use prüfen.
- Mistral: https://docs.mistral.ai/ – Function Calling, Structured Outputs, kompatible Endpunkte und tatsächliche Browser-Unterstützung; nicht automatisch als neuen Anbieter hinzufügen.
- Groq https://console.groq.com/docs ; OpenRouter https://openrouter.ai/docs ; Cloudflare https://developers.cloudflare.com/workers-ai/ ; xAI https://docs.x.ai/ – aktuelle Modelle, Feature-Fähigkeiten und Kosten/Limits.
- LangGraph https://docs.langchain.com/ – Checkpoints, Store, Persistence, Durable Execution, Streaming; nur Muster, Python-/Framework-Abhängigkeit nicht in bestehende PWA zwingen.
- AutoGen https://github.com/microsoft/autogen – Memory-Schnittstelle, Status/Lizenz prüfen.
- LiteLLM https://docs.litellm.ai/ – Router, Retry/Fallback, Proxy/Backend-Tradeoff. Bestehender JS-Adapter reicht möglicherweise.
- Browser APIs: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API ; https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API ; Storage quotas/eviction, persistent storage, CSP und sichere Schlüsselhandhabung aktuell prüfen.
- D&D-SRD https://www.dndbeyond.com/srd – Bericht nennt CC BY 4.0 für SRD 5.1/5.2.x; hier nur Lizenzreferenz. Valcrest eigene Mechanik beibehalten.

## Besonders wichtige Methodenfragen
- Ist echtes Function Calling für die von uns tatsächlich genutzten kostenlosen Modelle verfügbar und zuverlässig? Fallback zu validiertem JSON ohne doppelte Semantik.
- Wie wird dauerhafte lokale Langzeiterinnerung ohne riesigen Prompt, externen Server oder Quota-Probleme umgesetzt? Suche nach browserfähigen Hybrid-/BM25-/Embedding-Ansätzen, Lizenzen und Offline-Größe.
- Wie garantieren Systeme einmalige atomare Mechanik bei API-Abbruch/Retry, während Narration wiederaufnehmbar ist?
- Wie unterscheiden gute DM-Projekte erzählerische Freiheit, Kanon, subjektives NPC-Wissen, Wahrnehmung, geheime Fakten und erlaubte Spielermutationen?
- Welche Benchmarks besitzen tatsächlich validierte Modellantworten, nicht nur synthetische Fixtures oder README-Testzahlen? Reproduzierbarkeit und Aufwand.
- Welche Quellen bieten echte Vergleichswerte für Kontextgröße, Caching, Kosten und Latenz je Modell statt Marketingversprechen?
