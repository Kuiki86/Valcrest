# Discovery-Issue aus Nexus: bestätigter Serveranschluss

## Aktueller Valcrest-Stand
Die bestehende native, lokale Forschungsarbeit im Liber Inventorum bleibt im originalen Spielstand. Beim belegten Wechsel researching → balancing (oder später) kann der Nexus-Auftrag schließen. Am nächsten Spieltag darf erneut gezogen werden, unabhängig von Issue- oder Entwicklerstatus. Abbruch schließt den Nexus-Auftrag ohne Rückerstattung. Das Liber zeigt bei einem lokal abgeschlossenen Projekt ausdrücklich „ausstehend – noch nicht versendet“. Kein Token, Netzwerk-POST, gefälschter Issue-Beleg oder Implementierungs-PR aus der Pages-App.

## Produktionsdeployment (noch nicht eingerichtet)
Das vorhandene **server-only** `createDiscoveryRuntime` in `host-runtime.mjs` ist der Integrationspunkt. Kein zweiter Issue-Transport. Deploye es außerhalb von GitHub Pages; injiziere die bereits dokumentierten echten Ports, keine Client-Save-Behauptungen als Beweis. `enabled: true` nur bei vollständigem `inspectSharedCatalog` und autoritativer Speicherung. `github.enabled: true` erst bei funktionsfähigen echten Backend-Ports:

- Authentifizierte Spieler-/Worker-Identität: `authenticate`, `authenticateWorker`, `locate`, `loadScreen`, `load`, `locateOutbox`.
- Autoritative ältere Save-Versionen, Run-ID, Revision, Epoch und unverfälschte Evidenz: `resolveEvidence`, `authorizeWrite`, `compareAndSwap`, `sealNativeSave`, `installEntitlement`, sowie alle bereits geforderten Workshop-/DM-Ports aus `host-runtime.mjs`. Ein vom Browser hochgeladener JSON-Spielstand allein ist keine autoritative Evidenz. Es gibt keinen Wechsel auf ein zweites Spielstandformat.
- Worker: `authorizeWorker`, `authorizePublic` und Recovery-Autorisierung mit Fencing und atomarem Outbox-CAS nach `save-adapter.mjs` / `outbox-recovery.mjs`.
- GitHub-App mit ausschließlich notwendiger Issue-Schreib-/Lese-Berechtigung im Repository `Kuiki86/Valcrest`; `github.fetch`, `github.token` (kurzlebiges serverseitiges Installationstoken), `github.appBotId`. Keine PR-Schreibberechtigung notwendig. Credentials ausschließlich im Server-Secretspeicher.

## Ausführung und Abnahme
1. Spieler reicht nach Qualitäts-/Balancing-/Simulationsprüfung die tatsächlich redigierte öffentliche Vorschau mit Zustimmung über den bestehenden `queueProposal`-Befehl ein. Der vorhandene Runtime-Service validiert Revision und Digest. Keine ungeprüfte Nutzlast aus Web-Client übernehmen.
2. Privater Worker ruft `runtime.worker.deliver(session,key,leaseId)` auf. Der bestehende `gateway.mjs` erzeugt ausschließlich ein Issue auf dem festen Ziel-Repository. Nie den Worker oder die Installationstokens in `runtime.player` zurückgeben.
3. Nur tatsächlicher `sent`-Outbox-Eintrag mit Issue-Nummer ist ein bestätigter Versand. Unklarer Ausgang: keine Wiederholung ohne `worker.resolve` und bestätigte Marker/Fencing-Prüfung. Das lokale Spiel bleibt jederzeit benutzbar.
4. Nutzer beurteilt den Discovery-Issue. Erst separat nach seiner Zustimmung entsteht ein Implementierungs-PR. Keine automatische globale Kernfreigabe aufgrund lokaler Forschung, Queue oder GitHub-Issue.
5. Vor Live-Aktivierung: echte Auth-/CAS-/Replay-/Doppelversand-/Recovery-Tests mit dem gewählten Backend; anschließend eine ausdrücklich autorisierte reale Test-Entdeckung im Ziel-Repository und Prüfung der Issue-Nummer, des redigierten Inhalts und des ausbleibenden PRs. Der bestehende Gateway-Test beweist den Transportvertrag, nicht das noch fehlende Hosting.

**Offene Infrastruktur:** Backend-Host, dauerhafte Save-/CAS-Autorität, App-Installation und Secret-Konfiguration. Bis diese real bereitstehen bleibt der öffentliche Pages-Spielpfad lokal und zeigt den offenen Status. Keine automatische Übertragung privater Spielstanddaten.
