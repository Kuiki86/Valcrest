# Claude-Auftrag für die Knappen-Szenen HK01–HK26

Integriere die **115 Knappen-Szenenhintergründe** in **Kuiki86/Valcrest**. Der Zulieferungsbranch baut auf [Novize #7](https://github.com/Kuiki86/Valcrest/pull/7) und dessen Basis [Gossenkind #6](https://github.com/Kuiki86/Valcrest/pull/6) auf. Prüfe den Integrationsstand im Zielbranch und ergänze den bestehenden Szenenbild-Resolver. Falls er dort noch fehlt, setze die drei Zuordnungen gemeinsam nach den Integrationsprompts der Zulieferungen um.

1. Übernimm die **54 neuen WebP** aus `knappe/` in `img/story/knappe/`. Die **21 wiederverwendeten Bilder** werden über `img/story/gossenkind/` und `img/story/novize/` aufgelöst. Vergleiche deren SHA-256-Werte mit `vorhandene_dateien.csv`. Verwende nach der Übernahme pro Motiv eine Datei. Die CSVs, der Prompt und die Vorschau dienen als Zulieferungsdokumentation.
2. Ergänze `szenen_mapping.json` im gemeinsamen Index. Die HK- und HN-Werte sind bereits relativ zu `img/story/`. Das ursprüngliche HG-Mapping enthält reine Dateinamen und benötigt beim Zusammenführen den Präfix `gossenkind/`. Prüfe alle 115 HK-Schlüssel gegen `data/story/runtime_index.json`, `data/story/scenes.json` und `szenen_zuordnung.csv`. Verwende die kanonischen Szenen-IDs und behalte die Katalogreferenzen in den Storytexten bei. Verwende relative URLs für GitHub Pages unter `/Valcrest/`.
3. Löse den Hintergrund in `storyView()` in `index.html` über die aktive, bestätigte Szenen-ID `S.srt.cur` auf, solange das Story-Rückgrat aktiv ist. Aktualisiere den Banner beim Szenenwechsel und beim Fortsetzen eines Spielstands. Zeige das Ortsbild `IMG[S.loc]`, solange das Szenenbild lädt, bei unbekannten Szenen, deaktiviertem Story-Rückgrat oder Ladefehlern. Prüfe nach Abschluss eines asynchronen Ladevorgangs, ob die zugehörige Szene noch aktiv ist. Erhalte die bestehende Bezirksbeschriftung und die Unterdrückung des Story-Banners im Kampf.
4. Lade den Index einmal pro Sitzung und die WebP bei Bedarf über die vorhandene Medien-Cache-Strategie. Aktualisiere die Cache-Version gemäß Repo-Konvention, falls du den Service Worker änderst. Der Storyzustand bestimmt weiterhin Zugang, Spurmarkierungen am Tatort, Verletzte und Kriegsschäden. Die Bilder dienen als Hintergrund. Behalte das bestehende Spielstandformat bei.
5. Dokumentiere den Einbau und die folgenden Prüfungen im Integrations-PR.

| Fall | Erwartung |
| --- | --- |
| HK01-S01 und HK26-S01 | Dieselbe Kasernenhof-Datei |
| HK02-S01 bis HK02-S04 | Vier Konvoi-Motive aus HG03-S01 bis HG03-S04 in derselben Reihenfolge |
| HK07-S04 | Akademietor aus HN19-S02 |
| HK10-S02 und HK10-S03 | Intakter Demonstrationshof aus HN10-S01, danach eigener Rettungskorridor |
| HK05-S01, HK19-S01 und HK23-S02 | Nachtfassung beim Stromausfall, gemeinsames Königstor-Motiv bei Versorgungskrise und Finale |
| HK13-S03 und HK15-S01 | Derselbe königliche Nebenraum. Befund und Zugang richten sich nach dem Spielzustand. |
| HK23-S03 und HK23-S04 | Hextech-Zentrale aus HG23-S03 und Akademie aus HG23-S04. Die Nummernfolge der HN-Szenen ist umgekehrt. |
| HN-Einstieg und HG-Einstieg | Beide früheren Zuordnungen funktionieren weiterhin. |
| Spielstand fortsetzen und schnell die Szene wechseln | Der Banner gehört zur tatsächlich aktiven Szene. |
| Fehlendes WebP, unbekannte Szene, ausgeschaltetes Story-Rückgrat und Offline-Erstzugriff | Bestehendes Ortsbild als Fallback |
| Schmaler Bildschirm, Kampf und GitHub Pages unter `/Valcrest/` | Lesbarer Banner, bestehende Kampfansicht und erreichbare Medien |

Die Zulieferung wurde visuell geprüft. Alle 75 referenzierten WebP sind 1280 × 720 px groß und bleiben unter 180 KiB je Datei. Die Prüfung im laufenden Spiel folgt nach dem Einbau.
