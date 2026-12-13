# Spellcraft 1.7.23 · Abnahme und Anschluss an das Spiel

Stand 13.12.2026. Nur der Entwurfszweig #142 wurde geändert. Der Spielhost 84a3d42cb170d474b63b72fa0e9caadd270aedd4 und Discovery 30f83d5255d6718e484b71e49d1f174c4aa017d8 wurden in einer getrennten Arbeitskopie geprüft. Die gemeinsame Katalogrevision steht im [Beispiel](ports/example.json). Die Basis für Entscheidungen 26 und 27 ist der [Schnittstellenvertrag](ports/CONTRACT.md).

## Welle 8 · Wirkungsprüfung

scenarios.createPlanner(validation, probe) erwartet optional den Adapter aus combat_probe.createCombatProbe(open, hostRevision). open(seed,tier) muss jedes Mal einen neuen isolierten Spielhost mit deaktivierter Speicherung, DM, Loot und Zeitfortschreibung liefern. Niemals den laufenden Spielstand übergeben. Die Hostrevision ist Teil der Plan-ID. Das Prüfergebnis kommt weiterhin aus Discovery. Der Host muss die Quittungen authentifizieren.

Die gemeinsame Fusionsengine würfelt und führt den Grundzauber auf einer Kopie aus. Die Vergleichsprobe nutzt denselben gewürfelten Betrag mit hitEnemy, wxPct, WX und SEAS. Sie verändert die Grundmessung nicht. Bei kleinen Würfen prüft ein zusätzlicher Vergleichstreffer die Rundung. Das Ziel erhält für die Messung genug LP, um keinen Kampfabschluss auszulösen. Für den Resistenzvergleich setzt der Test den Elementwiderstand des Bossziels auf 100 Prozent. Das ist eine Prüfbedingung und keine neue Bossregel.

| Prüfung | Ergebnis |
|---|---|
| Zwei Seeds je Profil | 23 von 25 Profilen vollständig, ohne Host 16 von 25 |
| Umgebung | 16 Prüfungen für acht Wirkungen, alle vier Jahreszeiten und elementrelevante WX-Einträge |
| Boss | 18 Prüfungen für neun Wirkungen, davon vier mit offenem Kontrollschutz |
| Wiederholung | Fehlende oder veränderte Hostbelege können keinen erfolgreichen Plan ersetzen |

**Offene Spielentscheidung** Bei aktivem cprot verhindert hitEnemy die zufällige Betäubung durch Blitz. Der nachfolgende explizite Zustand aus o.cond kann die Betäubung trotzdem setzen. Das betrifft Gewitter und Leerenblitz. Diese Profile bleiben mit CONTROL_PROTECTION_REVIEW unvollständig. Der Test unterscheidet den Elementeffekt vom garantierten Zustand. Bei einer Änderung der Regel die Erwartung in matrix.contract.cjs und die Prüfung am zentralen hitEnemy gemeinsam aktualisieren. Auch Nass plus Blitz und das Binden von Zuständen separat berücksichtigen. Keine der Messungen ersetzt eine produktive Freigabe.

## Welle 9 · Spiel und Forschung

- game.castKnown(game,order) ist für bereits gelernte, im nativen Zauberbuch vorhandene klassische Fusionen vorgesehen. Der Host prüft Zug, Berechtigung und Ziel und übergibt runId, revision, round, spellId, targetId, verified und turnAllowed. Der Adapter gleicht das Profil mit der gemeinsamen Fusionsengine ab. heroAct, spellStats, payCost und cast führen genau eine Spielaktion aus. Im nativen castNow-Zweig nur anstelle des bisherigen Aufrufs verwenden. Andere Formen, Aufladungen und Ketten bleiben in ihren bisherigen Pfaden. Die zehn klassischen Fusionen wurden mit und ohne ausreichendes Mana getestet.
- views.attachInventorum(root,view,ports) nach dem Rendern von spellView oder heroView aufrufen. mountDiscoveryPanel aus #143 sowie readScreen, execute, newId und openResearch injizieren. Nur gefilterte Bildschirminhalte von createDiscoveryReadService zulassen. Das Browserprotokoll prüft die tatsächlichen Ansichten mit Testdaten für die Reserve, Textausgabe, Fokus und Escape bei 385 und 1280 Pixeln.
- workshop.createWorkshop liefert launch und evidence. Die Zugriffsprüfung, Lehrperson und Aufgabe kommen aus #143. resolveTrial ordnet nur bestätigte Aufgaben den vorhandenen Prüfungen weigh, mirror oder nodeRead zu. commitLaunch muss Zugriff, Kosten, Wiederholung und Version atomar prüfen und den Versuch mit Seed privat speichern. Die Oberfläche erhält nur Aufgabenstellung und Versuchskennung. evidence nutzt host.researchEvidence mit dem ursprünglichen Versuch. Der gemeinsame Test verwendet die Runenwaage und eine synthetische Zuweisung. Kein neuer XP-Pfad. Keine automatische Freigabe durch einen Forschungserfolg.
- Der lokale Katalog bleibt unvollständig. Eine Übereinstimmung der 45 Kernkennungen, Schulmotive und Mentoren mit dem Spiel beweist keine vollständige Ausführbarkeit. Keine pauschale Umstellung von prototype auf implemented.

## Welle 10 · Speicherung

game.installer(earned) liefert installEntitlement für den Discovery-Speicheradapter. Nur serverseitig bestätigte persönliche Ränge und tatsächlich erfasste XP verwenden. game.createSealer(open) liefert sealNativeSave für createNativeProgression und den Discovery-Adapter. open liefert eine isolierte, revisionsgleiche Kopie des ursprünglichen Spielstands mit S, persistValid und tx. Der Adapter lässt nur Änderungen an spellcraft und discovery zu. Die bestehende Funktion tx schreibt Revision und Ledger. Der Test für IV → III → IV verwendet diese Funktion und ein simuliertes Backend. Bei Konflikten bleibt der alte Stand erhalten.

Der jetzige Host speichert über localStorage, Web Locks und optional window.claude mit sref().set. Ein verbindlicher geräteübergreifender Revisionsvergleich ist dort nicht nachgewiesen. Vor dem Livebetrieb muss der Server die Sitzung prüfen, Eigentümer und Lauf binden und den gesamten Spielstand unter Vergleich von runId, revision und epoch atomar speichern. Die Zugriffsdaten bleiben serverseitig. Bei Konflikt neu laden und die private Quittung abgleichen. Keine blinde Wiederholung. Für reale Bestandsdaten vor der Migration eine unabhängige Sicherung und Herkunftsprüfung durchführen. Die native Kampfstruktur und eine Spellcraft-Kampfprojektion dürfen nicht gegenseitig überschrieben werden.

## Welle 11 · Ablauf für die Zusammenführung

1. #126–141 sind bereits integriert. #39 und #76 erneut auf Überschneidungen prüfen. Die Zielrevision dokumentieren. Keine alten DM-Sammelstände zusätzlich übernehmen.
2. In einer temporären Arbeitskopie integration/spellcraft aus #142 und integration/discovery aus #143 nebeneinander bereitstellen. SPELLCRAFT_HOST auf einen vollständigen, unveränderten Checkout des Spielhosts setzen. Beide Zweige bleiben getrennt.
3. Mit Node 24, Python, Playwright und Chromium aus der Repository-Wurzel prüfen. Bei einem Host ohne Git-Metadaten zusätzlich SPELLCRAFT_HOST_REVISION auf den vollständigen geprüften Commit setzen.

```bash
node --test integration/discovery/*.test.mjs
CHROME=/pfad/zu/chromium python3 integration/discovery/verify_browser.py
CHROME=/pfad/zu/chromium SPELLCRAFT_HOST=/pfad/zum/spielhost bash integration/spellcraft/verify.sh
```

4. Die Referenz umfasst 517 Discovery-Testausführungen, 18 Porttests, 17 Widerrufstests, 46 gemeinsame Vertragstests, sechs Spielstandvergleiche, 13 DM-/Orts-/Kampfprüfungen und vier Ansichtsprüfungen. Der historische Audit und die Fusionsregression laufen zusätzlich. Ein grüner Prüflauf bestätigt auch, dass die beiden offenen Profile gesperrt bleiben.
5. Nach Freigabe zuerst #142 und dann #143 integrieren. Die Hostaufrufe und den produktiven Schalter erst anschließen, wenn Zugriff, Echtbestände, Transaktionsdienst, Katalog und Kontrollregel geprüft sind. Bei einem Fehler den Schalter deaktivieren und gespeicherte Reserven und Quittungen erhalten. Kein automatischer Merge oder Versand von Spielerinhalten.
