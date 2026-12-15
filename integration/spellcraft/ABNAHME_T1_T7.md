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

## Nachtrag 15.12.2026 – synchronisierte Modulbasis und Hostkompatibilität

- Main c4d4483, #165–168 bereits integriert; kein erneuter Import dieser Module. #142 7470c59 war auf Main synchronisiert; keine Änderung an Main, #163, #169 oder Story-/FSK-Regeln.
- 9bfdd6b: sechs originale RC11-/Combat-Sandkasten-Dateien verwenden echte native Writer im nicht installierten Legacy-Host, mit Aufrufargument- und bisherigen Zustandsassertionen. Combat-CI [49540444516](https://github.com/Kuiki86/Valcrest/actions/runs/49540444516) vollständig grün (foundation, browser-lighting, ipad-webkit). RC11 [49540444520](https://github.com/Kuiki86/Valcrest/actions/runs/49540444520) fand zusätzlich C08-EXTEND; 74e3006 korrigiert diesen Test ohne Produktionsänderung.
- Gemeinsamer Hostbasiscommit b5f4f14 (17 unveränderte native Host-/Test-Blobs aus #142, auf Main c4d4483). 9cee28e registriert den gemeinsamen Elterncommit auf #142 ohne Tree-Änderung. Discovery-Merge dbc5b77 bewahrt sämtliche 81 Discovery-only-Änderungen und führt die bestehenden D06/C-Kontrollschutz-, DM-Receipt- und UI-Hooks auf dieser Basis zusammen. SET/MAX, Burn-Zuordnung, Wet-Verbrauch, Komboschaden bleiben beobachtete native Writes. Kein neuer Grant, keine Aktivierung und keine CAS-Einführung. D06-Ausnahmeallowlist bleibt leer. Die alte temporäre Katalogkorrektur entfällt, da der gepinnte Discovery-Test die belegten 172 typed / 35 untyped Einträge selbst prüft.
- [Discovery CI 49541887214](https://github.com/Kuiki86/Valcrest/actions/runs/49541887214), beide Jobs grün: exakter kombinierter Checkout 74e3006 + dbc5b77 + c4d4483, **147/147 native Effektverträge**, **59/59 gemeinsame Hostverträge**, 573/573 isolierte Discovery-Tests, 101 vollständige isolierte Profile / sechs offene Befehlsprofile, 18 Boss- und 16 Wetterprüfungen, 11/11 gemeinsame Discovery-Hosttests, native Modal-Browserprüfung 385/1280 px bestanden. [Discovery RC11 49541886985](https://github.com/Kuiki86/Valcrest/actions/runs/49541886985) wave-checks grün. Erneute vollständige #142-CI mit neuem Pin erforderlich, insbesondere kombinierte Chromium-Prüfung.
- **ReleaseReady weiterhin false.** Die echte produktive Host-/Berechtigungsinstallation, tatsächliche persönliche Rangabbildung, kanonische Ritualanbindung, erlaubte Folgeherkunft und D04-Endabnahme sind nicht durch Vertragstests allein freigegeben. T1c–T7 erst nach grünem aktuellem Head weiter qualifizieren. Keine persönlichen Zauber-/D04-Aktivierung.

## Nachtrag – native Werkstattkomposition, Wiederaufnahme und D04-Sperren (15.12.2026)

- #170: isolierter Ressourcenadapter, 5/5 PR-Workflows erfolgreich, konfliktfrei; keine Aktivierung und kein Merge durch diesen Arbeitsgang.
- b8f52d3 / cdeed46: native Werkstatt-Hostkomposition mit gespeicherter Discovery, kanonischer Registry, lokalem Eigentümer, aktiver Slotbindung, Installations- und Aufgabennachweis; drei Referenzversuche mit tatsächlichem Host. Kombinierte CI 49569975283 grün. Standardmäßig deaktiviert.
- 60c6cda: D04-Prüfsperre an nativen Runden-, Zeit-, Tick- und Verletzungspfaden; erneute Slot-/Save-Prüfung bei Widerruf und Replay. Kombinierte CI 49570367067 grün. Keine vollständige Folgeherkunfts- oder Ritualabnahme.
- 159bdd3: synchrone Ressourcenprojektion über vorhandene native Writer auf isoliertem Entwurf; Wiederherstellung des aktiven S in finally. CI 49570734429 grün.
- 0ab7d57: Entscheidungen 19/22/23 umgesetzt: Disziplin-XP statt Helden-XP, maximaler Hilfestand, 120/110/105/100 Prozent exakt in Hundertsteln, einmalige Vergabe je kanonischer Aufgabe und Durchlauf, kein automatisches Nachbelohnen historischer Abschlüsse. Kombinierte CI 49571287140 grün. Testwerte sind keine produktiven Belohnungsregeln.
- 4242144: Wiederaufnahme desselben offenen Versuchs auch nach Fehler/Reload ohne erneute Kosten, Seed oder Ledger-Eintrag, mit erneuter Zugangsprüfung. Kombinierte CI [49571919784](https://github.com/Kuiki86/Valcrest/actions/runs/49571919784) grün; übrige Head-Workflows separat prüfen.
- Offene Produktionsgates: tatsächliche Browserinstallation (CommonJS-Komposition noch nicht im aktiven UI registriert); verbindliche Kosten-/Zeit-/Basis-XP-Daten pro Aufgabe gemäß Entscheidung 20 und atomare native Zeitfolge, Hilfedialoge; vollständige vorgelagerte Sperren auch bei Weltaktionen; kanonische Ritual- und Folgeherkunft. D04 muss einen gemeinsamen persistenten Widerrufsepoch mit localEpoch verwenden: derzeit nutzt der native Pfad die allgemeine Spellcraft-Revision und schreibt nicht alle erwarteten Receipt-Felder. Werkstattfortschritt darf den Widerrufsepoch nicht erhöhen. Alte Receipts nur nach belegter Kompatibilitätsprüfung übernehmen, keine zusätzliche Speicherung oder neue CAS-Infrastruktur.
- ReleaseReady=false; kein produktiver Grant. Main c4d4483 und #143 dbc5b77 unverändert. #142 bleibt Draft. Arcane Research und Discovery noch nicht zur Integration freigegeben.
