# Native Host & Save Adapter – Integrationsvertrag
Stand 13.12.2026. Nur PR #143. Keine produktive Anbindung.

## Nachgewiesene Ausgangslage
Main c46ab8b9432612ee90de8580d900cd48de08b3a7, data/app/02-speicher-dm.js Zeilen 1–56: Browser-localStorage, optional window.claude DB/user, Save-Slots, persist.run_id / persist.revision, Web Locks und Erkennung divergierender Tab-Stände. Cloud-Schreiben erfolgt über sref().set({json,at}); Browser-Lock gilt nicht über Geräte hinweg. Daraus allein folgt keine serverseitig authentifizierte atomare CAS- oder GitHub-Freigabe. Kein GitHub-Token im Browser. Spellcraft #142 1.7.21, abfc782d0b4754ee99ab774a6f098244e45a1ec8, bleibt unverändert.

## Struktur im bestehenden Save
save.discovery = {schemaVersion:1, ownerId, runId, records, receipts, proposals}.
records enthält die Entdeckungen; receipts sind private, Principal/Owner/Run/Request-gebundene Wiederholungsnachweise; proposals enthält je einen privaten Binding und die Outbox. Keine zweite Save-Datenbank. Persönliche Fähigkeiten werden ausschließlich über den vorhandenen Spellcraft-Installer in save.spellcraft.experimental gespeichert; keine Discovery-Kopie von Meisterschaft, Mana, XP oder Entitlements. Meisterschaftsreserve bleibt im gemeinsamen Spellcraft/Host-Vertrag. Andere Save-Felder werden nicht vom Discovery-Adapter ersetzt. Alte Saves ohne discovery werden ohne Mutation lesbar; unbekannte Schema-Versionen und fehlerhafte Zuordnungen werden nicht automatisch gelöscht. Save-Größe und langfristige Quittungsarchivierung sind vor Produktion zu prüfen; keine automatische Entfernung von Replay-Nachweisen.

## Ports
save-adapter.mjs:
- readDiscoveryProjection(envelope,{principalId,discoveryId,requestId})
- projectDiscoveryCommit(envelope,intent,{installEntitlement,sealNativeSave})
- createNativeSavePorts({authenticate,locate,load,resolveEvidence,authorizeWrite,compareAndSwap,sealNativeSave,installEntitlement})
- readOutboxProjection / projectOutboxCommit / projectOutboxResolution
- createNativeOutboxPorts({locateOutbox,load,compareAndSwap,sealNativeSave,authorizeWorker,authorizePublic})

Envelope: verified=true, ownerId, runId, revision, epoch, save. Nur aus autoritativem Backend; save.persist.run_id/revision müssen übereinstimmen. epoch ist autoritativer Berechtigungsstand. Client darf weder verified noch epoch setzen. locate bindet authentifizierten Principal an genau diesen Owner/Run; bei Admin explizite Zielberechtigung. resolveEvidence liefert echte Belege aus vorhandenen Engines, nicht Client-/DM-Flags. Autoritätsfelder kommen aus Envelope/Projektion und können nicht von resolveEvidence überschrieben werden.

sealNativeSave(save,{expectedRevision,revision,runId,event}) muss auf einer Kopie die bestehende native Ledger-Transaktion anwenden, ohne externe Seiteneffekte, und den kompletten Save zurückgeben. Kein direktes Hochzählen von persist.revision im Produktionsadapter. Falls native Ledger neue Operationstypen benötigt, diese gezielt im Host ergänzen. Der Test-Sealer ist nur ein Fixture.

compareAndSwap({principalId,ownerId,runId,expectedRevision,epoch,revision,save,uniqueKey}) muss Berechtigung und Revisions-/Epoch-/Run-Vergleich atomar prüfen, gesamten Save speichern und falls uniqueKey gesetzt, globale eindeutige Zuordnung Key→Owner/Run in derselben Transaktion reservieren. Keine Kopie des Spielstands in einem neuen Store; Index ist nur Lookup/Unique Constraint. Alte Browser-Saves dürfen keinen neueren autoritativen Stand überschreiben. Konflikt false, kein blinder Retry. Nach Commit Quittung aus persistentem Save laden; keine zweite Wirkung/XP.

workflow.mjs kopiert die Anfrage vor await, erlaubt nur bekannte Aktionen und Entwurfsdaten für create/revise, bindet Replay an Principal, Owner, Run, Discovery, Request und Signatur. Bearbeitung bei offener Outbox oder vorhandener experimenteller Fähigkeit gesperrt: erst autorisiert klären/widerrufen. Kein automatischer Verlust des Fortschritts.

## Versand und Abgleich
Gateway erhält die NativeOutboxPorts plus serverseitigen IssueTransport. Worker darf nur die vom Index aufgelöste Outbox mit erwarteter Revision und externer Worker-Autorisierung schreiben. Vor Versand authorizePublic atomar auf aktive exklusive Lease, aktuelle Einwilligung, exakt geprüfte öffentliche Payload, Geheimwissenfilter, Policy, Rate-Limit, aktuelle Save-/Outbox-Revision und epoch prüfen. Adapter liest danach erneut; bei Änderung keine Freigabe. Backend muss Lease/Send-Permit so koordinieren, dass kein zweiter Worker parallel schreibt. Ein Widerruf nach tatsächlichem Start der externen Anfrage kann diese nicht rückwirkend ungeschehen machen; unklare Antworten bleiben im Abgleich, kein automatisches Wiederholen.

projectOutboxResolution verlangt host-verifizierten Auftrag für queued cancellation, abgelaufene Lease oder reconciliation. Existierendes Issue anhand exaktem Marker plus authentifiziertem Repository/Issue prüfen; bloßes negatives Suchergebnis beweist keine Abwesenheit. Abwesenheit muss autoritativ festgestellt sein. Keine Löschung von bereits gesendeten Issues. Commit der Auflösung ebenfalls über native CAS; kein direkter Clientzugriff.

## Prüfungen
53 Save-Adapter-Fälle, sieben zusätzliche Workflow-Sicherheitsfälle, fünf durchgängige Host-Flow-Fälle. 65 neue Fälle seit 371 = 436 isolierte Fälle kumulativ; aktuelle geänderte Module: 53+36+5 = 94 Fälle erfolgreich anhand Git-Quelltexten ausgeführt. Übrige Module unverändert. E2E-Fixture verwendet synthetischen Backend-CAS, Sealer, Belege und GitHub-Transport; kein echter Netzwerkaufruf. Native DB/Server-CAS, echte Ledger-Anbindung, produktive Authentifizierung, tatsächliche Redaktionsprüfung und GitHub-App weiterhin erforderlich. 
Neue read-only Node-24-PR-CI in .github/workflows/discovery-module.yml (kein Token/Schreibrecht, keine Live-Aufrufe). CI-Ergebnis gesondert prüfen; gemeinsame Spellcraft/Host- und Chromium-Abnahme bleiben Pflicht.

## 1.1 P0.2 – native ledger integration
Main 26c3aa2282c68842d3d3f7185cc13770e57206a2, data/app/01-basis.js 1434–1450: existing SCHEMA=2, LEDMAX=200, persistValid, tx(id,payload,fn,{rev}) with copy-on-write rollback, replay, stale check, digest, one revision increment and existing ledger cap. tx closes over S; never invoke it against the live browser state for a staged server commit. New native-ledger.mjs createNativeLedgerSealer wraps that actual tx on an injected isolated authoritative base-save scope (read/replace/tx/valid); no hand-increment and no new ledger. The base and staged persist metadata must match; verify native result, last ledger row and full staged state after tx. The caller must open an isolated host from the authenticated base snapshot, not from client input. Seal only prepares a copy; outer backend CAS remains sole persistence. Actual host contract test native-ledger.host.mjs uses existing tests/helpers/host.cjs and real tx for all three origins, world/combat, stale/invalid input, cap and consecutive events. No deployed auth/CAS or production scope service yet. Native ledger cap is 200; durable private Discovery/Spellcraft replay receipts must not be pruned merely because ledger entries age out. Browser localStorage/DB.set remains non-authoritative; no production writes enabled.
P0.1 CI 49136984625, jobs 151152910201 and 151152909895 both success for Discovery 25ef7719a72130492202b593b8975ce4fc945c27, exact Spellcraft babb14388538e89abb0e8141562e790f82ec583d and main 26c3aa2282c68842d3d3f7185cc13770e57206a2. New native-ledger host test result pending for this next commit.
