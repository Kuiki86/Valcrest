# Discovery & Innovation 1.0 – Abnahme und Integrationsauftrag
Stand 13.12.2026. PR #143 ist der isolierte Entwicklungsstand, PR #142 Spellcraft 1.7.21 (abfc782d0b4754ee99ab774a6f098244e45a1ec8) ist der geprüfte Gegenstand des Schnittstellenabgleichs. Kein Merge, keine Live-Freigabe.

## Verbindliche Entscheidungen
D01/B persönliche experimentelle Nutzung nach Prüfungen; D02/B Implementation und Innovation getrennt; D03/A kompatible Meisterschaft erhalten; D04/C normales Auslaufen bzw. kritische Beendigung; D05/A überschüssige Meisterschaft reservieren. Hauptschule vor vorhandener Schulgrafik; bestehende Lehrmeister, sekundäre Schulen; gemeinsamer Kernpaar-Katalog mit mehreren Wirkungen. Keine neue Engine oder zweite Progress-/Save-Datenbank. Entscheidung 26a aus Spellcraft: nur nachgewiesen nicht anwendbare Szenarien auslassen; technische Fehler bleiben offen.

## Lokale Module und Abnahme
| Modul | Testfälle |
|---|---:|
| Registry | 19 |
| Discovery, Fragen, Qualität, Neuheit | 34 |
| Balance und Simulation | 18 |
| Experiment | 27 |
| Inventorum | 27 |
| Proposal | 26 |
| Outbox | 17 |
| Revocation | 33 |
| Mastery | 42 |
| Integration einschließlich Innovation-Entscheid/erneuter Prüfung | 58 |
| Workflow und Host-CAS-Vertrag | 29 |
| GitHub-Transport/Worker | 23 |
| Spellcraft-Revocation-Bridge | 17 |
| UI-DOM-Vertrag (23 Assertions) | 1 |
| Gesamt | 371 |

Alle 371 Fälle wurden anhand der jeweiligen aktuellen Git-Quelltexte in einer isolierten JS-Umgebung in Gruppen erfolgreich ausgeführt (Module durch explizites Laden der Exporte, kein echter Node-Runner und keine Host-/Netzwerkfreigabe). Der DOM-Vertrag ist ein simulierter DOM-Test, kein Browserlauf. Node/CI/Chromium und gemeinsame Host-Regressionsprüfung dieses Stands sind offen. Spellcraft dokumentiert frühere 34 gemeinsame Schnittstellentests gegen einen älteren Discovery-Stand und 16/25 lokal vollständig simulierte Profile; dies ist kein Nachweis der aktuellen Integration. Die 85-Punkte-Schwelle und Vergleichsgrenzen sind vorläufige Implementierungsvorgaben, keine produktiv abgenommene Spielbalance.

## Start und Prüfung
Aus der Repository-Wurzel:
```bash
node --test integration/discovery/*.test.mjs
python3 -m http.server 8765
```
Danach http://127.0.0.1:8765/integration/discovery/prototype.html öffnen. Der Prototyp enthält absichtlich nur synthetische Register und Beispielnachweise. Neue/überarbeitete Ideen erhalten keine bestandenen Fake-Nachweise. Admin-Beispielaktionen haben keinen externen Seiteneffekt. Kein localStorage, keine Serververbindung, keine GitHub-Token. 
Optional echter Browserlauf (Python Playwright + Chromium erforderlich):
```bash
python3 integration/discovery/verify_browser.py
```
Gemeinsame Arbeitskopie mit #142 und #143, erst nach dokumentierter Vorgängerreihenfolge:
```bash
bash integration/spellcraft/verify.sh
node --test integration/discovery/*.test.mjs
node integration/spellcraft/ports/discovery.contract.mjs integration/discovery
node integration/spellcraft/ports/host.contract.cjs .
```

## Produktions-Gates (alle zwingend)
| Gate | Aufgabe / Akzeptanz |
|---|---|
| G1 Katalog | Vollständiges autoritatives Capability-/Spell-/School-Register; eindeutige Wirkung/Profilrevision; keine Prototyp-Umetikettierung. 207 lokale Einträge sind nicht automatisch vollständig typisiert. |
| G2 Speicherung | Host authentifiziert getrennt Principal/Charakter, liest konsistent, CAS auf Save-Revision und Autorisierungs-Epoch; atomar Discovery, Quittung, Entitlement, Outbox und privaten Dedupe-Index speichern. Kein zweiter Fortschrittsstore. Replays an Principal/Owner/Request binden; Client übergibt keine Beweise. |
| G3 Spielintegration | Werkstätten, DM, native UI und reale Charakterdaten anbinden; bestehende Proben/Kosten/Meisterschaft/Chronik verwenden. Keine Fake-Scores; konkrete Schul-/Asset-IDs; Filter auf Sichtwissen. |
| G4 Experiment | Aktuelle vollständige Pflichtsimulationsmatrix, fachliche Bewertung, bestätigtes Profil, technische Host-Prüfung; Default Feature deaktiviert. Spellcraft deckt lokal nur 16/25 typisierte Profile vollständig ab; übrige Fälle bleiben blockiert. |
| G5 D04 | Bestehenden Spellcraft revoke-Port nutzen. Provenance pro Besitzer/Entdeckung/Profil/Revision und Instanz verifizieren. Aktueller Port verwendet Actor+Discovery-Key und nur bestimmte Kampfeffekte; bei geteilter Herkunft oder fehlender Engine-Abdeckung blockieren. Post-Cleanup-Inventar, nicht bloß aggregierte Zähler, erforderlich. Welt-/Save-Reload-Effekte und andere Familien prüfen. |
| G6 D05 | Spellcraft 1.7.21 lehnt überschüssigen Rang noch ab. Gemeinsame Host-Migration mit Reserve, originalem Fortschritt und masteryReceipt in einer Save-CAS-Transaktion erweitern; keine doppelte Progression. Teil-XP nur aus echten Skalen umrechnen. Nicht-Fusionsmigration noch anbinden. |
| G7 GitHub | Serveronly GitHub App mit minimalem Issues-Schreibrecht, feste Repo-Allowlist. Echte Einwilligung, Freitext-Redaktion, Geheimwissenfilter, genaue öffentliche Nutzlast, Rate-Limit, unique index und exklusive Lease. Unklares Ergebnis nur nach autoritativem Marker-Abgleich erneut senden, niemals nach bloßem negativen Suchtreffer. Transport ist implementiert aber nicht konfiguriert oder live aufgerufen. |
| G8 Admin | Produktive Admin-Rolle, erlaubte Zielcharaktere, revisionsgebundene Entscheidungen/Deployment, Audit; Innovation-Annahme nur Entwicklung, nach verifizierter Bereitstellung erneute komplette Prüfung. Kein direkter Cast aus Admin-Entscheidung. |
| G9 Release | Aktuellen Main und Vorgänger-PRs prüfen, Konflikte lösen, gemeinsame Node-/Host-/Browserregression, Migration echter anonymisierter Bestands-Saves, Feature-Flag kontrolliert aktivieren. Keine Main-Änderung in #143. |

## Neue öffentliche Schnittstellen
workflow.mjs: advanceDiscovery / inspectDiscovery / createDiscoveryService({authenticate,read,commit}). Command: type,requestId,discoveryId,expectedSaveRevision,optional draft. Host read liefert principalId, actorId (Owner), adminAuthorized bei Admin, saveRevision, epoch, state, registry, serverseitig geprüfte Nachweise, priorReceipt. commit enthält actorId,principalId,epoch,expectedRevision,revision,state,receipt und ggf. outbox/privateBinding/entitlement. Belege nie aus Command. Idempotente Quittung und atomare unique constraints im Host zwingend.
gateway.mjs: formatIssue, createIssueTransport({fetch,token}), deliverQueued({read,commit,authorize,transport},key,leaseId). authorize muss aktive exklusive Lease und den aktuellen unveränderten öffentlichen Payload unmittelbar vor Versand prüfen. Die Lease darf während eines Schreibversuchs nicht parallel erneut vergeben werden; nach Ablauf nur reconciliation. Kein automatischer Retry bei unklarem Resultat. Kein echter Token im Repository.
integration.mjs: recordInnovationDecision / reopenInnovation: akzeptiertes Konzept bleibt nicht spielbar. Nach verifizierter neuer Katalogrevision und Implementierung aller Capabilities Entwurf neu prüfen; vorherigen Issue/Entscheid historisch erhalten, Belege invalidieren.
spellcraft-bridge.mjs: prepareSpellcraftRevocation / verifySpellcraftRevocation, Abbildung balance→routine, critical-error→critical-bug, exploit→exploit. Authentifizierter Host erzeugt order, ruft vorhandenen transact({kind:'revoke'}) auf; vollständiges Nachinventar belegt Erfolg. Kein zweites Cleanup.

## Abschlussdefinition
Der isolierte Funktionsstand einschließlich UI-Prototyp und Transportcode ist implementiert. Die Produktions-Gates sind nicht erfüllt. PR #143 bleibt Draft, bis #142 und Host die genannten Gates erfüllen und gemeinsame Abnahme erfolgt. Kein Auto-Merge. 

## Nachtrag: Native Host/CAS
[NATIVE_HOST.md](NATIVE_HOST.md) konkretisiert G2 und G7; reine Save-Projektion, bestehender Ledger-Sealer, authentifizierte Ports, transaktionaler Unique-Key-Index, Lease-Abgleich, persistierter Replay und fünf E2E-Fixture-Fälle. 65 weitere Testfälle seit 371 = 436 kumulativ; 94/94 aktuelle geänderte Module in isolierter JS-Ausführung. Native Backend-/Ledger-Anbindung und echte CAS-Verifikation bleiben offen. Neue PR-CI führt node --test integration/discovery/*.test.mjs unter Node 24 aus; kein Live-GitHub-Versand. Node/CI/Host-/Browser-Ergebnis nicht aus Fixture ableiten.

## Discovery 1.1 · P0.1 – current contract (13.12.2026)
This section supersedes historical 1.7.21 limitations and test counts above. Discovery base head 30f83d5255d6718e484b71e49d1f174c4aa017d8; Spellcraft 1.7.22 babb14388538e89abb0e8141562e790f82ec583d; inspected main 26c3aa2282c68842d3d3f7185cc13770e57206a2. #126–141 are all merged; do not apply them again. #39 and #76 remain open, not included. Previous Discovery CI 5/5 success (Node run 49132557057); Spellcraft reports 45/45 contract and 517 Discovery test executions on its documented comparison tree; not a new combined run.
- D04: Spellcraft revocation.js originKey hashes owner, discovery, profile and revision; inventory handles combat and suspendedCombat, rejects legacy actor/discovery provenance, and the host commits nextEpoch=epoch+1. verifySpellcraftRevocation validates the staged cleanup at the old epoch, not durable persistence. New verifyCommittedSpellcraftRevocation requires trusted reloaded receipt, marker, new epoch and complete inventory, and rejects paused/incomplete results. prepare now carries decisionId; mixed revisions require explicit trusted scoped provenance verification (legacy adapters remain conservative). Routine confirmation requires unchanged planned effect inventory. No second cleanup engine.
- D05: existing native.js createNativeProgression accepts migrate/release only, verifies owner/run and projects finalizeMigration plus mastery receipt into one staged native save before outer CAS. Cast and revoke remain outside this native progression port; do not claim atomic native support for them. Host needs authenticated native integration including epoch update and blocking/recovery before ticks, reload and mode transition. Reserve release and migration are locally implemented; no extra XP or rank addition.
- Catalog remains incomplete/prototype. scenario planner binds subject, policy, catalog/profile digest and seeds; 16/25 local profiles complete, nine need boss/environment cases. No exemption or live use granted.
- P0.1 new pinned combined CI job: local temporary checkout merges exact inspected main and Spellcraft into the Discovery PR head; conflicts fail, no push, no credentials persisted, read-only permissions. Runs full Discovery and Spellcraft verify.sh (including host, revoke, contract). Record actual CI outcome before claiming success. P0.2/P0.3 and production gates remain open: authoritative CAS/ledger/auth, cast/revoke native coordination, genuine DM/workshop/UI, full registry/simulation, anonymized saves, gateway and deployment. No new gameplay rule.

## 1.1 P0.2 – native ledger integration
Main 26c3aa2282c68842d3d3f7185cc13770e57206a2, data/app/01-basis.js 1434–1450: existing SCHEMA=2, LEDMAX=200, persistValid, tx(id,payload,fn,{rev}) with copy-on-write rollback, replay, stale check, digest, one revision increment and existing ledger cap. tx closes over S; never invoke it against the live browser state for a staged server commit. New native-ledger.mjs createNativeLedgerSealer wraps that actual tx on an injected isolated authoritative base-save scope (read/replace/tx/valid); no hand-increment and no new ledger. The base and staged persist metadata must match; verify native result, last ledger row and full staged state after tx. The caller must open an isolated host from the authenticated base snapshot, not from client input. Seal only prepares a copy; outer backend CAS remains sole persistence. Actual host contract test native-ledger.host.mjs uses existing tests/helpers/host.cjs and real tx for all three origins, world/combat, stale/invalid input, cap and consecutive events. No deployed auth/CAS or production scope service yet. Native ledger cap is 200; durable private Discovery/Spellcraft replay receipts must not be pruned merely because ledger entries age out. Browser localStorage/DB.set remains non-authoritative; no production writes enabled.
P0.1 CI 49136984625, jobs 151152910201 and 151152909895 both success for Discovery 25ef7719a72130492202b593b8975ce4fc945c27, exact Spellcraft babb14388538e89abb0e8141562e790f82ec583d and main 26c3aa2282c68842d3d3f7185cc13770e57206a2. New native-ledger host test result pending for this next commit.

## 1.1 P0.2/P0.3 – shared native transaction and modal
CI 49137185669 confirmed 521/521 Discovery, 45/45 joint contracts, 18/18 Spellcraft ports, 17/17 revoke and 9/9 actual native ledger host tests on Discovery 90b457aacb9c954563e47359f99e17615651d9f6 + Spellcraft babb14388538e89abb0e8141562e790f82ec583d + main 26c3aa2282c68842d3d3f7185cc13770e57206a2. New test combines D05 native progression with the real tx sealer on a host-generated novice save plus synthetic entitlement and mock CAS; asserts failed CAS, replay, rank reserve and release, unchanged hero, one native ledger increment per commit. Not a real server-CAS test.
Host modal bridge host-modal.mjs uses the existing modal/closeModal from data/app/08-oberflaeche.js, retains native heading/focus and supports close via native lifecycle; default disabled, no auto-mount or feature flag activation. native-ui ignores stale async reads, clears unavailable screen, hides actions and claimed experimental authorization when host not ready. Native browser test on full host at 385/1280 px uses explicitly read-only synthetic services, no live request. Production menu hook and authenticated host service still required; no DM/XP or workshop changes. Real server-CAS/auth/deployment and actual workshop launch remain blockers. New CI run pending.

CI 49137474059 on a98d221499a0453658c8b5d284893d06043074b6: Discovery Node and combined regression steps passed (native ledger 10/10 including D05 migration/replay/reserve/release). Browser setup failed before test execution: Playwright 1.58.2 cannot install Chromium dependencies on Ubuntu 26.04. Pin combined job to Ubuntu 24.04 as in existing RC11 browser regression; browser acceptance remains pending until actual run succeeds.

## 1.1 P0.3 – native entry and DM receipt
Commit 406f84196e002cc2799368c8d3b13df86a153a68: DM turn request-key dedupe, isolated Node and combined regression succeeded; browser setup fixed on Ubuntu 24.04, actual test exposed native house-selection overlay and missing data-a=close (run 49137828756). This wave adds the conditional real Zauberbuch entry in data/app/08-oberflaeche.js using existing spellView/action dispatcher/modal/closeModal. Only explicit enabled adapter with ports and current run/world/not busy shows the button. Async load and reads recheck active run/slot and context; no writes to S, no default enablement. Escape uses existing native close action. Browser fixture now clears pending novice house selection for isolation and exercises the actual entry, no test direct mount. Real backend and workshop service still absent, so no production activation. Latest CI pending.

## 1.1 · Latest joint status and open design gate
On de00d0c081ddfdf3dd96a1bffe8c9180f831244b, CI 49138137863 (job 151156569900) passed 522 Discovery, 45 joint, 18 ports, 17 revoke, 10 native ledger tests, and native browser 385/1280 px; exact Spellcraft 1.7.22 babb14388538e89abb0e8141562e790f82ec583d, Main 26c3aa2282c68842d3d3f7185cc13770e57206a2. Browser uses synthetic read-only services and the actual Zauberbuch entry; not production authentication. Prior Playwright runner and native modal failures resolved. Parallel Spellcraft 1.7.23 b1fc1865febc2445c8792052a1da91075b1aa6e3 now provides game.createSealer, installer, workshop and real boss/weather probes. Discovery delegates ledger work to that one shared sealer, not a second transaction implementation. Pinned CI updated; current exact-head test outcome pending. Spellcraft reported 23/25 complete local profiles, Gewitter and Leerenblitz intentionally blocked by unresolved boss cprot / guaranteed stun rule. The game decision is open; do not bypass it. Production G1/G2/G3/G4/G5/G6/G7/G8/G9 remain gated as applicable; no full live authorization or merge recommendation. See SPELLCRAFT_HANDOFF.md.

## D06/C – approved control protection
User approved C on 13.12.2026. See [D06_CONTROL_PROTECTION.md](D06_CONTROL_PROTECTION.md). Central native combat guards default-deny all stun/freeze bypasses; no profile exception approved. Prior combined 1.7.23 run 49138342820 succeeded; D06 changes and revised expected matrix outcome await actual CI. No production authorization.
