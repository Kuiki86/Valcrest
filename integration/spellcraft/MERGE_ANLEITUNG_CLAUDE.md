# Valcrest – Merge-Anleitung für Claude: Spellcraft-Modulsplit

Stand: 15.12.2026. Repository: Kuiki86/Valcrest. Quellstand der Extraktionen: 4d74ea59b08fb425efa97cd0ce2de9738b4fff84 (PR #142). Alle Quellblobs bleiben bis zum nachgewiesenen Main-Abgleich in #142. Der frühere Stand ist im Branch archive/spellcraft-pre-module-split-2026-12-15 gesichert.

## Auftrag
Integriere ausschließlich die eigenständig qualifizierten Bibliothekspakete in der unten angegebenen Reihenfolge. Arbeite immer gegen den aktuellen Main; keine Force-Pushes, kein direktes Überschreiben des Main, keine Aufweichung von Tests, keine neuen Spielregeln. Entscheidung 52 gilt: bestehender nativer tx/ledger/save/flush/load, kein serverseitiger CAS, keine Outbox, kein neuer Save-Store. #142 und #143 nicht komplett mergen; #163 (Arcane Research 2.0) unverändert lassen. Keine persönlichen Zauber oder D04 freischalten.

## 1. Reihenfolge und Freigabe

| PR | Abhängigkeit | Umfang / historisch gemeldeter CI-Stand | Maßnahme |
|---|---|---|---|
| #165 | Main | Elementarreaktionsspur, 4 Dateien, 5/5 Workflows erfolgreich, Head 2ea3a511817b437f46ae0af57c7a13508659c889 | zuerst integrieren, erneut gegen aktuellen Main testen |
| #164 | Main | gleiche zwei Engine-Blobs wie #165; Foundation grün, browser-lighting rot (Klick durch Header/Token blockiert) | Tests vergleichen; nach erfolgreichem #165-Merge und Übernahme eventuell einzigartiger Tests als superseded schließen, NICHT mergen |
| #166 | Main | 26 Dateien, Katalog/Formeln/VFX, 5/5 Workflows erfolgreich, Head cc89de9391f9adf5d9e77669e7c7379569fb8baa | nach #165 integrieren |
| #167 | #166 | 149 Dateien, zusammenhängende Physik-/Kampf-/Effektbibliothek, 4/4 Workflows erfolgreich, Head 9aab6284e0b3067832179f637a19f59920bf3e8f | nach #166 nach Main umstellen, erneut prüfen, mergen |
| #168 | #167 | 36 Dateien, Legacy-Forschungsreferenz, reproduzierbare Werkstatt, 3/3 Workflows erfolgreich, Head feea8e6c02f24490cde0f9d09159fd01edaada9d | nach #167 nach Main umstellen, erneut prüfen, mergen |
| #169 | #165 | 5 Dateien, unaktivierte native Effektherkunft, 3/3 Workflows erfolgreich, Head 21d83f8ce206d818efffde9a94f344ce08a7b943 | **Draft halten**. Nicht Teil der ersten Merge-Freigabe; erst Quelle, weitere native Tests und vollständige Host-Abdeckung prüfen. Isolierte CI ist keine D04-Freigabe. |

CI-Referenzen für die obigen Heads: #165 Combat 2 49486059765; #166 Catalog 49486478528; #167 Engines 49486782307; #168 Research 49486860807; #169 Provenance 49487685455. Diese sind historische Ergebnisse, keine Bestätigung des dann aktuellen Main.

## 2. Ablauf für jedes Paket (#165, #166, #167, #168)

1. `git fetch origin`; `gh pr view N --json state,isDraft,headRefName,headRefOid,baseRefName,mergeable,mergeStateStatus,statusCheckRollup`. Falls bereits gemergt, Merge-Commit und erwartete Blobs prüfen, nicht erneut mergen. Bei neuem Head den Diff und den Verantwortlichen prüfen.
2. Eltern-PR muss wirklich in Main sein (Merge-Commit/Ancestry bzw. identische Blobs überprüfen). Bei #167 und #168 erst jetzt `gh pr edit N --base main` ausführen. Elternbranch nicht vor dem Retarget löschen.
3. In separatem Worktree den Teilbranch auschecken, aktuellen origin/main einmergen, falls nicht enthalten; alle Konflikte gezielt auflösen. Bei #165 Original-Spielmechanik beibehalten, nur optionalen Reaktionstrace hinzufügen. Keine globale ours/theirs-Auflösung. Diff gegen Main prüfen; darf nur das deklarierte Modul und seine Tests/Doku umfassen. Keine Änderungen anderer Entwickler zurücksetzen.
4. Commit/Push nur auf Teilbranch, frische CI für den neuen Head und aktuelle Base abwarten. `gh pr checks N --watch`; alle anwendbaren Checks müssen erfolgreich sein. Falls ein erwarteter Modulworkflow nicht gelaufen ist, kein Merge. Bei einem Fehler Ursache beheben und neu testen, nicht skippen. Bei neuen Main-Commits erneut Mergefähigkeit/Integration prüfen.
5. Tests der Module:
   - #165: original Combat 2 Foundation, Element-/Reaction-Bridge-Tests und Browser-Lighting/Combat-Arena.
   - #166: `cd integration/spellcraft/valcrest_spellcraft_work`; `node test.js`; `node test_visual.js`; `python3 build_registry.py`; `python3 build_visual_profiles.py`; Registry und beide Visualdefinitionen müssen bytegleich bleiben. Legacy-Referenztests und combatant-Identität ebenfalls prüfen (CI).
   - #167: Modulworkflow einschließlich `bash integration/spellcraft/valcrest_spellcraft_work/run_tests.sh` (in temporärem Checkout, weil Audits erzeugt werden) und Fusion-/Engine-Tests. Keine Produktionseinbindung oder neue Storage-Pfade.
   - #168: Modulworkflow einschließlich Hextech-/Electrica-/Modelltests, byteidentischer HTML-Neubau via ARCHIV_T7.json und Browser-Focus-Tests. Referenz 1.5 bleibt Referenz, kein zweites Arcane-Research-2.0-System.
6. Merge **einzeln per Merge-Commit** (kein Squash der gestapelten Parents, damit die Abstammung erhalten bleibt). `gh pr merge N --merge --match-head-commit <geprüfter-head>`. Keine Admin-Umgehung. Falls Merge-Commits nicht zulässig sind, nicht einfach squashen: Kinder erst korrekt auf gemergte Elternbasis rebasen und erneut vollständig qualifizieren.
7. Main erneut abrufen, Merge-Commit, Dateiblobs, CI und Veröffentlichung prüfen. Nur dann zum nächsten Modul. Pro Modul Head, Merge-SHA, CI-Links, Abweichungen protokollieren.

## 3. Rest-PR #142 sauber verkleinern

Nach den vier freigegebenen Merges aktuellen Main in den bestehenden Branch codex/spellcraft-wellen-1-3 integrieren. Vorher Sicherungsref auf aktuellen Head anlegen. Nicht #142 durch ein neues PR ersetzen, nicht die bisherige Historie löschen. Die bereits integrierten Dateien nicht aus #142 löschen (das würde sie aus Main entfernen!); identische Blobs fallen nach erfolgreichem Merge automatisch aus dem PR-Diff. Abweichungen behalten, wenn sie legitime Spellcraft-Restarbeit sind. Archivmanifest ARCHIV_MODULSPLIT.json und ARCHIV_T7.json, alle verbindlichen Entscheidungen, aktuelle Prüfungen und Generator-Eingaben erhalten. Erwarteter Ausgang: 205 identische Spellcraft-Dateien in der #166–168-Kette plus zwei Combat-Engine-Blobs aus #165; keine garantierte finale Dateizahl.

Die Main-Konflikte betreffen u. a. native App-Dateien und index.html; beide Funktionsseiten prüfen, nicht pauschal Main oder Spellcraft bevorzugen. Insbesondere originale Save-/DM-/Combat-Funktionen und aktuelle RC11-Änderungen erhalten. Danach neuen Head mit CI belegen:
`SPELLCRAFT_REQUIRE_DISCOVERY=1 SPELLCRAFT_REQUIRE_HOST=1 bash integration/spellcraft/verify.sh` im dafür vorgesehenen kombinierten Checkout mit Original-Discovery-SHA und Chromium. Auch isolierte Qualifikation, Combat- und RC11-Regressionen. Historische 139/139 native Verträge waren grün; die späteren Gesundheit-/Schild-/Gegner-Tests (147 vorgesehen) sind nicht als vollständig bestanden anzunehmen.

## 4. Weiterentwicklung nach der Integration

#169 zunächst Draft lassen. Nur seine Bibliothek ist isoliert qualifiziert (acht Tests), keine produktive Browser-Installation. Keine parallele abweichende Implementierung: neue T1b-Arbeit im abgestimmten #142-Head halten, #169 vor einer eventuellen späteren Freigabe an den tatsächlichen Quellstand angleichen. Native Gegner-/Heldenzustände, Schild, Ersatzslots, erlaubte Folgeherkunft und kanonische Ritualanbindung müssen an tatsächlichen Schreibstellen belegt sein. D04 muss autorisiert, vollständig abgedeckt und mit Originalsave/Reload im Browser geprüft werden. Keine Freischaltung bei unvollständiger Abdeckung.

Weitere sinnvolle Trennung erst nach diesem Abgleich: read-only Forschungs-/Profilprojektion, bestehende Speicher-/Werkstattports und produktive Effekt-/D04-Installation. catalog.js bindet derzeit zahlreiche Ports per Digest und Imports; künstliches Heraustrennen ohne Abhängigkeitsbereinigung ist nicht freigegeben. Keine doppelten Engines, kein neuer Auth- oder Storage-Pfad.

## 5. Rückmeldung
Nach Abschluss: gemergte PRs (Merge-SHAs, CI-URLs), geschlossene Duplikate, Restgröße #142 vorher/nachher, Konflikte und Korrekturen, aktuelle offene Freigabesperren. Bei Fehlern den betreffenden PR offen lassen; nicht alle nachfolgenden abhängigen PRs ungeprüft mergen.
