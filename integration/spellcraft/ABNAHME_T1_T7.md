# T6/T7 – Abnahme und Übergabevorbereitung (kein Release)

Stand: 14.12.2026. Entscheidung 52, bestehende native Speicherung. Prüfbasis für die folgende Matrix: Spellcraft e7247e008ad8236669822d379bef886ef47ff0b4, Main c46ab8b9432612ee90de8580d900cd48de08b3a7, Discovery c50e080d1b454d60d44f9fddda33ebd55771da47. Die Dokumentation selbst ist kein bestandener CI-Nachweis.

| Gate | Implementiert / geprüfter Teil | Verbleibende Pflichtbedingung |
|---|---|---|
| T1a | Bestehende native tx, Ledger, Save-Slots, Flush/Reload; 52-konformer ExistingSaveBoundary. | Browserinstallation der neuen Dienste, native Konflikt-/Slot-/Replayprüfung im Zielbetrieb. Server-CAS bewusst deaktiviert; experimenteller CAS nicht als bestanden gewertet. |
| T1b | Effektinventar und native Widerrufsprojektionen inkl. eigener/überlagerter Quellen, suspendiertem Kampf, Welt, Krankheit, Verletzungen, Wetter/Drift/Brand und Rituale; 117/117 Verträge auf ebcb84c. | Vollständige Herkunftserfassung an produktiven Mutationsstellen, Pause vor nicht erlaubter Folgeausführung, kanonischer Welt-/Ritualanschluss, persistierter D04-Nachweis im Zielbetrieb. |
| T1c | local-workshop.js, drei Referenzversuche mit tatsächlichem nativen Ledger, Flush und Reload, Wiederholung, Abbruch, einmaliger Fortschrittswirkung; CI 49405676112 erfolgreich. | Native Installation/Autorisierung, bestehende tatsächliche Kosten- und XP-Projektion im Spiel; die Testbeträge sind keine neue Spielregel. |
| T2 | 35 native Kernvorschauen und Progressionsprüfungen, 65 Spezial-Staging-Pfade, Profilmatrix; 101 zuvor qualifizierte und sechs offene Befehlsprofile. | Alle erforderlichen Profil-/Rang-/Bossbelege in tatsächlich installiertem Host, persönlicher Cast/Turn und Lebenszyklus, keine pauschale previewOnly-Freigabe. |
| T3 | local-progression.js, D03/D05 IV→III→IV, Reserve, Original-XP, native tx/Reload/Replay; CI 49405940599 erfolgreich. | Persönliche Rangabbildung auf native Kerne und Nichtfusionsmigration nur bei kanonischem Beleg bzw. ausdrücklich genehmigter Regel, native Einbindung. |
| T4 | 207 Designzuordnungen, 19 Schulen, acht Disziplinen, 123 Lernziele, native Mentor-/Werkstattprojektion; T4-Vertrag in CI 49407134692 bestanden. | Drei vollständige spielbare UI-Referenzen im Zielbetrieb; echte NPC-Anwesenheit, Auftrags- und Installationsbelege; 120 weitere Inhalte nicht Bestandteil dieser technischen Abnahme. |
| T5 | Private lokale Discovery, originärer #143 Workflow, native Ledger-Bindung für DM-Hint, bestätigte Erstellung. | Letzte CI nach dm-turn-ID-Korrektur, produktive Anbindung der privaten Dienste, Admin und vollständige G1–G8-Qualifikation; öffentliches Gateway, Outbox und Serveraktionen deaktiviert. |
| T6 | Pflichtprüfskript, kombinierter temporärer Checkout, profilbezogene Freigabesperren. | Letzter exakter Head muss grün sein; native Zielbetriebs-/Browser-/Touch-/anonymisierte Altspielstandtests fehlen. |
| T7 | Archivierung, vorliegende Freigabematrix und Merge-/Rollback-Vorbereitung. | T6-Abnahme, Nutzerfreigabe, erst danach finales Research-Übergabepaket. |

## Nachweisführung

- T1b CI: https://github.com/Kuiki86/Valcrest/actions/runs/49405125754
- T1c CI: https://github.com/Kuiki86/Valcrest/actions/runs/49405676112
- T3 CI: https://github.com/Kuiki86/Valcrest/actions/runs/49405940599
- T4 CI: https://github.com/Kuiki86/Valcrest/actions/runs/49407134692 (T4 PASS, combined insgesamt FAIL wegen T5 DM-ID)
- T2 neue Matrix und Archivbereinigung: 2614cc1 und a4dcd1e. T5-Korrektur e7247e0, erneute CI: https://github.com/Kuiki86/Valcrest/actions/runs/49407617240

## Merge- und Rückfallplan (nur nach Freigabe)

1. Vor Integration die aktuellen tatsächlichen Heads/Main und noch offenen Vorgänger neu abfragen. Keine alten, bereits gemergten Vorgänger nochmals anwenden. 
2. Temporärer kombinierter Checkout aus aktuellem Main, #142 und #143, Konfliktprüfung und vollständige CI einschließlich Browser. Keine Änderung von Main, solange ein Pflichtgate offen ist.
3. Erst nach fachlicher Freigabe den gemeinsamen Integrationsstand sichern; #142 als gemeinsame Spellcraft-Basis, #143 als darauf abgestimmte Discovery-Integration. Die genaue Merge-Reihenfolge ist vor dem ersten Merge anhand des aktuellen Graphen erneut zu prüfen. Produktive Feature-Flags zunächst aus; keine Issues versenden.
4. Vor Aktivierung Kopien bestehender Spielstände über den vorhandenen Speicher-/Exportweg sichern, Wiederherstellung und alle drei Slots prüfen. Keine Migration von privaten Nutzerdaten in CI.
5. Bei Regression Aktivierung stoppen; getesteten Release-Stand wiederherstellen, regulären Revert auf dem Integrationszweig vorbereiten. Nicht blind auf ein altes Save-Schema zurückschreiben. Keine History-Umschreibung und keine eigenmächtigen Merges.

## Übergabevorbereitung (noch nicht freigegeben)

Für Arcane Research 2.0 sind das unveränderte Designregister (research-index.js / research-decisions.js), die vorhandenen Quellen unter Valcrest_Research_1.5, research-source.js, workshop.js, local-workshop.js, native-research-access.js, die Solver- und Installationsverträge und die Roadmap W17a–h maßgeblich. ARCHIV_T7.json dokumentiert den wiederherstellbaren historischen Stand. Das vollständige finale Übergabepaket wird nicht als fertig deklariert, solange T6 nicht bestanden ist.

**ReleaseReady: false.** Main und PR #143 bleiben unverändert; keine Aktivierung und kein Merge.

## Nachtrag 15.12.2026
CI 49408121002 (5cbc54d2): isolated erfolgreich, combined fehlgeschlagen bei den 35 neuen vollständigen nativen Turn-Vorschauen: NATIVE_FAILED_PAYMENT_MUTATED. Die ursprüngliche heroAct(false)-Verzweigung ruft dennoch die Combat2-Beobachtung auf. Vor Eintritt in heroAct wird daher der unveränderte native Ressourcenvergleich aus payCost (HP strikt größer als Blutkosten, Mana mindestens Kosten) auf dem isolierten Save geprüft. Erfolgreiche Aktionen laufen weiterhin durch das originale payCost und heroAct. Negativtest für HP exakt auf Blutkosten ergänzt; keine Änderung produktiver Spielregeln. Erneute CI erforderlich.
