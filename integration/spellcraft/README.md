# Valcrest Spellcraft · Wellen 13c–e und 14–16 (Teilstand) · 1.7.28

Dieser Ordner enthält die bisherigen Wellen und den Teilstand der Wellen 13c–e sowie 14–16. Die produktive Seite lädt ihn derzeit nicht. Alle weiteren Änderungen gehören in denselben Entwurfs-PR. Die älteren Versionsdokumente beschreiben den damaligen Stand.

## Aktueller Stand

1.7.28: [Fortschritt und Restarbeiten](WELLEN_13_16_1.7.28.md). Elf der 65 Vorschauprofile besitzen zusätzliche isolierte Lebenszyklusnachweise. 35 native Kerne sind klassifiziert, jedoch nicht für Discovery ausführbar. W15 enthält Schul-/Forschungsvorschläge, W16 einen Werkstattdialog mit Host-Submission-Port. Lokaler Stand: 193/193 Porttests und separat 44/44 Widerrufstests mit den Originalmodulen aus #143; sechs isolierte Chromium-Werkstattprüfungen. Kein neuer gemeinsamer nativer Hostlauf und keine produktive Freigabe.

1.7.27 ergänzt [85 Spezialprofile](ports/SPEZIALPROFILE.md). Von 172 typisierten Einträgen haben 107 einen isolierten Kampfplan. 101 bestehen alle Pflichtfälle mit dem Spielhost. Sechs Befehle warten auf Bossnachweise, 65 Spezialprofile bleiben auf die Vorschau beschränkt. Weitere 35 native Kerne benötigen noch einen Discovery-Aufruf.

[Wellen 8–13b · Abnahme und Merge-Anleitung](INTEGRATION.md) beschreibt den isolierten Anschluss an die Spielfunktionen, die Werkstatt und den nativen Spielstand. Gewitter und Leerenblitz bestehen mit dem Kontrollschutz aus #143. Die produktive Autorisierung bleibt offen.

[Entscheidung 27 · Meisterschaft](ports/CONTRACT.md#entscheidung-27--meisterschaft-a-und-c-discovery-d05a) begrenzt den aktiven Rang und sichert überschüssigen Fortschritt in einer persönlichen Reserve. Der native Adapter prüft Übernahme und spätere Freigabe mit den Modulen aus #143.

[Entscheidung 26 · Widerruf](ports/CONTRACT.md#entscheidung-26--widerruf-c-d04) sperrt neue Einsätze. Bei kritischen Gründen beendet der Host zusätzlich die betroffenen laufenden Wirkungen. Die offizielle Übernahme erfordert eine verifizierte Implementierung.

[Entscheidung 26a · Wirkungsabhängige Simulation](ports/CONTRACT.md#entscheidung-26a) ergänzt Welle 7. Der Host prüft bei jedem experimentellen Einsatz die Pflichtfälle des aktuellen Profils. Boss und Umwelt sind nur bei zutreffender Mechanik erforderlich.

[Welle 7 · Schnittstellen für Discovery #143](ports/CONTRACT.md) und [Beispiel mit Messwerten](ports/example.json). Die Ports verwenden die bestehende Fusionsengine. Ohne vollständige und geprüfte Hostdaten ist eine persönliche Nutzung gesperrt. Die gemeinsamen Tests laufen optional mit dem Discovery-Verzeichnis im gleichen Checkout.

[Gemeinsame Fusionsengine und Migration](valcrest_spellcraft_work/FUSIONEN_1.7.18.md) dokumentiert die Wellen 4 bis 6. Für den aktuellen Katalog fusion_engine.js verwenden. Die historischen Berichte bis 1.7.15 und registry.json bilden den reproduzierbaren Ausgangsstand. Ihre 54 offenen Profile sind inzwischen im Laufzeitkatalog aufgelöst.

## Einstieg

- [Entscheidungen 01–27](Valcrest_Entscheidungen_ab_1.7.12.md) und [Prüfliste 1.7.15](Valcrest_Pruefliste_1.7.15.csv)
- [Welle 1 · Zeit, Griff und Zugfenster](valcrest_spellcraft_work/LOCAL_COMPLETION_CONTRACT_1.7.13.md)
- [Welle 2 · Kampf und Folgen](valcrest_spellcraft_work/LOCAL_COMPLETION_CONTRACT_1.7.14.md) und [Balance](valcrest_spellcraft_work/BALANCE_1.7.14.md)
- [Welle 3 · Fusionen](valcrest_spellcraft_work/LOCAL_COMPLETION_CONTRACT_1.7.15.md), [Entwurfsabgleich](valcrest_spellcraft_work/FUSIONSABGLEICH_1.7.15.md) und [Ausführungsnachweise](valcrest_spellcraft_work/ZAUBERKATALOG_AUDIT_1.7.15.md)
- [Arkanum](Valcrest_Research_1.5/electrica/Valcrest_Arkanum.html) mit acht spielbaren Kapiteln, [Gestaltungsregeln](Valcrest_Research_1.5/Valcrest_Gestaltungsregeln.md) und [Forschungsstand](Valcrest_Research_1.5/electrica/FORSCHUNG.md)

Aus der Repository-Wurzel mit Bash, Node 24 und Python 3 ausführen. Die Prüfung läuft in einer temporären Kopie. Für zusätzliche Fokus- und Tastaturtests benötigt Python Playwright und die Umgebungsvariable CHROME den Pfad zur Chromium-Anwendung.

```bash
bash integration/spellcraft/verify.sh
```

Der aktuelle Quellstand liegt direkt in valcrest_spellcraft_work. Die Git-Historie enthält den Ausgangsstand sowie die Wellen einzeln. Frühere Anweisungen zu versionierten Engine-Unterordnern und Prüfdateien beziehen sich auf die damaligen ZIP-Pakete. Der Testlauf erzeugt die Rohspur für das Audit neu.

## Reihenfolge vor der Übernahme ins Hauptspiel

1. #126–141 sind inzwischen gemergt. Der isolierte Abnahmestand ist 26c3aa2 mit #143 bei c50e080. Die frühere DM-Sammelfassung und Einzeländerungen nicht erneut einspielen.
2. #39 und #76 vor dem Merge auf neue Überschneidungen prüfen. Discovery #143 bleibt ein separater Zweig. Den gemeinsamen Test mit den beiden freigegebenen Ständen wiederholen.
3. Der Host bleibt zuständig für Weltobjekte, erlaubte Figurenbeobachtungen, Proben, Ausrüstung, Weltzeit und persistente Speicherung. Spellcraft-Aufrufe nur aus bestätigten Aktionen ableiten. Die Endchronik vor der DM-Übergabe filtern. Keine zweite Inventar- oder Wissensdatenbank im Hauptspiel anlegen.

## Nächste Arbeiten

Die Ausführungsfreigabe erfordert einen authentifizierten Host mit atomarer Speicherung, einen geprüften Katalog und die gemeinsame Hostregel aus #143. Die einzelnen Schritte stehen in der [Merge-Anleitung](INTEGRATION.md).

## Modulweise Integration (15.12.2026)

[Historisches Archiv](ARCHIV_MODULSPLIT.json): 207 alte Ausgaben, Übergabestände und ZIP-Kopien sind auf dem unveränderlichen Commit `9aa7b58105b23e3f5a573ed2978c55428e978e71` und dem Archivzweig `archive/spellcraft-pre-module-split-2026-12-15` vollständig erhalten. Die Manifestdatei enthält Pfad, Blob-ID und Größe jeder Datei. Aktuelle Quellen, 1.7.15-Prüfberichte und genehmigte Entscheidungen verbleiben. Der neue PR #164 enthält ausschließlich die beiden globalen Elementarmodule und eigenständige Tests. Andere Pakete werden getrennt qualifiziert; die persönliche Freischaltung bleibt gesperrt.

Wiederherstellung einzelner Dateien: `git restore --source=9aa7b58105b23e3f5a573ed2978c55428e978e71 -- integration/spellcraft/PFAD`. Die frühere T7-Archivierung bleibt unverändert. Kein Rebase oder Force-Push. Vor Freigabe sind die neue kombinierte CI und die Abnahmematrix erforderlich.
