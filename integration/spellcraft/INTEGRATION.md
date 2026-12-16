# Spellcraft 1.7.27 · Abnahme und Anschluss an das Spiel

Stand 14.12.2026. Nur der Entwurfszweig #142 wurde geändert. Die Hostbasis 26c3aa2282c68842d3d3f7185cc13770e57206a2 und Discovery mit Hoständerungen bei c50e080d1b454d60d44f9fddda33ebd55771da47 wurden in einer getrennten Arbeitskopie geprüft. Die gemeinsame Katalogrevision steht im [Beispiel](ports/example.json). Die Basis für Entscheidungen 26 und 27 ist der [Schnittstellenvertrag](ports/CONTRACT.md).

## Welle 8 · Wirkungsprüfung

scenarios.createPlanner(validation, probe) erwartet optional den Adapter aus combat_probe.createCombatProbe(open, hostRevision). open(seed,tier) muss jedes Mal einen neuen isolierten Spielhost mit deaktivierter Speicherung, DM, Loot und Zeitfortschreibung liefern. Niemals den laufenden Spielstand übergeben. Die Hostrevision ist Teil der Plan-ID. Das Prüfergebnis kommt weiterhin aus Discovery. Der Host muss die Quittungen authentifizieren.

Die gemeinsame Fusionsengine würfelt und führt den Grundzauber auf einer Kopie aus. Die Vergleichsprobe nutzt denselben gewürfelten Betrag mit hitEnemy, wxPct, WX und SEAS. Sie verändert die Grundmessung nicht. Bei kleinen Würfen prüft ein zusätzlicher Vergleichstreffer die Rundung. Das Ziel erhält für die Messung genug LP, um keinen Kampfabschluss auszulösen. Für den Resistenzvergleich setzt der Test den Elementwiderstand des Bossziels auf 100 Prozent. Das ist eine Prüfbedingung und keine neue Bossregel.

| Prüfung | Ergebnis |
|---|---|
| Zwei Seeds je Profil | 101 von 107 Profilen vollständig, ohne Host 92 von 107 |
| Umgebung | 16 Prüfungen für acht Wirkungen, alle vier Jahreszeiten und elementrelevante WX-Einträge |
| Boss | 18 Prüfungen für neun Wirkungen, einschließlich Kontrollschutz |
| Wiederholung | Fehlende oder veränderte Hostbelege können keinen erfolgreichen Plan ersetzen |

**Entscheidung 28 A und D06/C**. Der Spielhost aus #143 führt enemyControlAllowed und enemyApplyControlAware. Der gemeinsame Statuspfad in Spellcraft prüft den vom Host gelieferten Wert cprot für stunned und frozen. Bei aktivem Schutz bleiben Schaden, Manakosten und andere zulässige Zustände erhalten. Es gibt keine Ausnahmen. Der Host verwaltet die Schutzdauer. control.contract.cjs vergleicht beide Pfade und prüft normale, Elite- und Bossgegner, Echos, gebundene Treffer, Nass plus Blitz und den Ablauf. Ohne D06 darf der gemeinsame Prüflauf nicht grün werden.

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
2. In einer temporären Arbeitskopie integration/spellcraft aus #142 und integration/discovery aus #143 nebeneinander bereitstellen. SPELLCRAFT_HOST auf den Host einschließlich der Änderungen aus #143 setzen. In dessen Workflow beim Wechsel auf 1.7.27 die temporäre Ersetzung der alten Matrixerwartung entfernen und SPELLCRAFT_SHA aktualisieren. Beide Zweige bleiben getrennt.
3. Mit Node 24, Python, Playwright und Chromium aus der Repository-Wurzel prüfen. Bei einem Host ohne Git-Metadaten zusätzlich SPELLCRAFT_HOST_REVISION auf den vollständigen geprüften Commit setzen.

```bash
node --test integration/discovery/*.test.mjs
node --test integration/discovery/*.host.mjs
CHROME=/pfad/zu/chromium python3 integration/discovery/verify_browser.py
CHROME=/pfad/zu/chromium SPELLCRAFT_HOST=/pfad/zum/spielhost bash integration/spellcraft/verify.sh
```

4. Die Referenz umfasst 573 Discovery-Testausführungen, 31 Porttests, 30 Widerrufstests, 47 gemeinsame Vertragstests, sechs Spielstandvergleiche, 25 gemeinsame Hosttests mit der unten beschriebenen Abweichung und vier Ansichtsprüfungen. Der historische Audit und die Fusionsregression laufen zusätzlich. 172 Einträge sind typisiert. 35 native Kerne bleiben offen.
5. Nach Freigabe #142 vor #143 integrieren und vor Aktivierung gemeinsam testen. Die Hostaufrufe und den produktiven Schalter erst anschließen, wenn Zugriff, Echtbestände, Transaktionsdienst, Katalog und Kontrollregel geprüft sind. Bei einem Fehler den Schalter deaktivieren und gespeicherte Reserven und Quittungen erhalten. Kein automatischer Merge oder Versand von Spielerinhalten.

## Übergabe an Discovery für 1.7.27

Der unveränderte Stand c50e080 von #143 besteht 24 von 25 Hosttests. host-runtime.host.mjs erwartet noch 25 typisierte und 182 untypisierte Profile. Der separate Prüflauf mit ausschließlich den Sollwerten 172 und 35 besteht. catalog-source.host.mjs bestätigt unabhängig 207 Einträge und 876 Kostenvergleiche ohne Abweichung. Keine Änderung an #143.

Bei Übernahme in #143 die beiden Sollwerte zusammen mit SPELLCRAFT_SHA aktualisieren und den temporären Matrixersatz für 1.7.23 entfernen. Die Sperren für live, complete und fehlende Berechtigungen bleiben bestehen. Die 35 übrigen Kerne haben einen geprüften nativen Standardpfad. Die persönliche Discovery-Berechtigung bleibt getrennt.

## Wellen 12 und 13b · Offene Übergabepunkte

Der Katalog enthält jetzt alle 27 zuletzt offenen Profile der gemeinsamen Regelgruppen und 13 zusätzliche Konstrukte. Die 101 vollständigen Pläne enthalten 18 Boss- und 16 Umweltvergleiche. Sechs weitere Profile liefern bei zwei Seeds zwölf ausstehende Bossmessungen. Die Spielanbindung muss prüfbare Angaben zu Wahrnehmung, Verständnis, Willen, Immunität und Widerstand eines echten Bossziels liefern. runtime.simulate, scenarios.assess und matrix.contract.cjs anschließend gemeinsam erweitern. Bis dahin bleibt der persönliche Einsatz dieser Befehle gesperrt. Keine pauschale Bossimmunität.

Die [85 Spezialprofile](ports/SPEZIALPROFILE.md) sind über die vorhandenen Engines prüfbar. 15 Beschwörungen und fünf Gestaltwandlungen haben zusätzlich einen Kampfplan einschließlich Herkunft und Widerruf. Für die übrigen 65 folgen persönliche Einsatzprüfungen je Familie. Zuerst Reaktionsauslösung und Rückgabe der Reservierung sowie Ritualabschluss und Abbruch prüfen. Anschließend Zielwahl, Sichtschutz, Dauerwirkungen und Übergänge zwischen Kampf und Welt je nach Wirkung abdecken. Welle 14 betrifft die 35 nativen Kerne. Alle 207 Einträge bleiben live=false.
