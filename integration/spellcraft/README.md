# Valcrest Spellcraft · Wellen 1–7 · 1.7.22

Dieser Ordner ist der gemeinsame Arbeitsstand für die sieben Wellen. Die produktive Seite lädt ihn derzeit nicht. Alle weiteren Änderungen gehören in denselben Entwurfs-PR. Die älteren Versionsdokumente beschreiben den damaligen Stand.

## Aktueller Stand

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

1. Beim Abgleich am 13.12.2026 waren #126–130 und #141 bereits gemergt. Bereits integrierte Änderungen auslassen. Die DM-Reihe #126–134 hat Vorrang. Beim direkten Zusammenführen trifft #131 auf zwei Konfliktstellen in data/app/02-speicher-dm.js. Die Fassung aus codex/dm-reihenfolge-126-140 enthält die Auflösung für Figurenwissen und Verarbeitung der Folgen. Geheimnisfreigabe und Zeugenfilter gemeinsam erhalten.
2. #135 baut auf #129 auf. Danach folgen #136, #137, #138 und #139. #140 setzt #131 voraus. #141 prüft die Ortskontext-Reihenfolge unabhängig davon. Die vorherigen PRs bleiben eigenständig. Den Sammelstand und dieselben Einzeländerungen nicht doppelt einspielen.
3. Der lokale Vergleich umfasst die ursprünglich 18 offenen Vorgänger einschließlich #39 und #76. Keiner bearbeitet diese Verzeichnisstruktur. #39 und #76 betreffen Erzählung und Karte und wurden nur auf Dateipfade geprüft. Die gemeinsame Testbasis für #126–140 war 3a46dd7 mit #141 b20da24. Vor Freigabe den echten aktuellen main übernehmen und die Tests erneut ausführen.
4. Der Host bleibt zuständig für Weltobjekte, erlaubte Figurenbeobachtungen, Proben, Ausrüstung, Weltzeit und persistente Speicherung. Spellcraft-Aufrufe nur aus bestätigten Aktionen ableiten. Die Endchronik vor der DM-Übergabe filtern. Keine zweite Inventar- oder Wissensdatenbank im Hauptspiel anlegen.

## Nächste Arbeiten

Die produktive Anbindung benötigt eine authentifizierte Hosttransaktion und vollständige Katalogdaten. Danach folgen Werkstätten, DM, Oberfläche und Freigabeprüfung. Die Vorgänger-PRs vor der Übernahme erneut prüfen.
