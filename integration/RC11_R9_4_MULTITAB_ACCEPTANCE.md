# Valcrest R9.4 – Mehrtagessimulation, Niederlage und Browser-Speicherkonflikte

Stand: 2026-12-05. Ausgangszweig: `ui/integration-main-v2`. Testzweige: `integration/rc11-r9-4-edgecases` und `integration/rc11-r9-4-multitab-guard`.

## Ausgangsproblem und reproduzierter Gegenbeweis

Der ältere Guard `saveGuard` verwarf nur Spielstände mit **höherer** Revision. Ein Browser-Test mit zwei Tabs, demselben `run_id` und identischer Revision bestätigte, dass Tab B den von Tab A aktualisierten Inhalt überschreiben konnte, obwohl die Revisionsprüfung unauffällig blieb.

Nachweis des reproduzierten Problems: https://github.com/Kuiki86/Valcrest/actions/runs/47488791097 (diagnostischer Test grün, aber er weist einen offenen Fehler explizit nach).

## Umsetzung – produktiver Hostcode im Integrationszweig

- `vcSaveBases` merkt sich den zuletzt geladenen/geschriebenen **exakten** LocalStorage-Snapshot je Spielstand-Slot und `run_id`.
- `vcSaveFork` verweigert das Schreiben, sobald der gespeicherte Inhalt extern verändert oder gelöscht wurde – **auch bei identischer Revision oder geändertem `run_id`**. Eine Konfliktmeldung fordert zum Neuladen auf.
- `flush` serialisiert Browser-Tab-Schreiboperationen mit `navigator.locks.request('valcrest-save:'+slot)`, wo die Web Locks API vorhanden ist. Unter dem Lock werden gespeicherter Stand und Revision vor dem Schreiben nochmals geprüft.
- Nach erfolgreichem lokalem Schreiben wird die tabbezogene Baseline aktualisiert. Fehlgeschlagene LocalStorage-Schreibversuche werden nicht als erfolgreiche Speicherung interpretiert.
- Explizites Laden/importierter Spielstände initialisiert die Baseline erneut.
- Kein Eingriff in RC11-Erwerbsregeln, Kampf-, Handwerks- oder Händlerlogik.

## Browserprüfung – verifiziert

Letzter Chromium-Lauf: https://github.com/Kuiki86/Valcrest/actions/runs/47489318863

Alle 7 früheren Chromium-Handels-/Inventarprüfungen, 8 R9.4-Gameflow-Prüfungen und 6 neue Edge-Case-Prüfungen bestanden.

Die sechs neuen Prüfungen decken ab:
1. Fünf aufeinanderfolgende Spieltage mit realen `sleep`-, `rollShops`- und Ökonomiefunktionen.
2. Erzwungenes Scheitern der Todesrettungswürfe und tatsächlicher `respawn`-Button, der den letzten Schlaf-Checkpoint wiederherstellt.
3. Alte Speicherrevision wird durch `saveGuard` erkannt.
4. Unterschiedliche Inhalte bei **gleicher** Revision werden als Konflikt erkannt; der zweite Schreibversuch wird verworfen.
5. Zwei gleichzeitige Chromium-Tab-Speichervorgänge werden serialisiert; der spätere überschreibt keine zwischenzeitlich entstandene Fortschrittsversion.
6. Ein veralteter Tab kann keinen Spielstand überschreiben, dessen Slot inzwischen zu einem anderen Lauf gehört.

## Grenzen / Restfreigaben

- **Browser mit Web Locks**: gleichzeitige Tab-Schreibvorgänge am selben Ursprung/Slot sind gegen die getesteten Rennen abgesichert. Browser ohne Web Locks erhalten Konfliktprüfung, aber **keine garantierte Atomizität bei exakt gleichzeitigen Writes**.
- **Cloud-DB / anderes Gerät**: `DB.doc(...).set` ist weiterhin kein serverseitiger Compare-and-Swap. Geräteübergreifende atomare Persistenz bleibt offen und ist ein Release-Gate.
- **Spielprogression**: Fünf Test-Schlafzyklen decken Tageswechsel ab, keine vollständige ökonomische Langzeitsimulation mit allen Händler-/Gilden-/Questpfaden.
- **Niederlage**: Der Todes-/Respawn-Zweig wurde geprüft; alternative Überlebens- und Duellzweige brauchen zusätzliche Szenarien.
- Parallel entwickelte R10-/R11-/DM-Zweige und `main` müssen vor Release semantisch zusammengeführt und erneut getestet werden.

`main` wurde für diesen Patch nicht verändert.
