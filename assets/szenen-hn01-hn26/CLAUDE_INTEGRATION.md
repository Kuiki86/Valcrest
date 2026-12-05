# Claude-Auftrag für die Novizen-Szenen HN01–HN26

Integriere die 114 Novizen-Szenenhintergründe in **Kuiki86/Valcrest**. Der Novizen-Branch baut auf der Gossenkind-Zulieferung aus [PR #6](https://github.com/Kuiki86/Valcrest/pull/6) auf. Prüfe zuerst, ob deren Integration im Zielbranch schon vorhanden ist. Falls ja, erweitere den dort eingebauten Resolver. Andernfalls verwende den Auftrag zur Gossenkind-Zulieferung als Grundlage für eine gemeinsame Integration.

1. Übernimm die 36 unveränderten WebP aus `novize/` nach `img/story/novize/`. Stelle die Gossenkind-WebP wie in PR #6 vorgesehen unter `img/story/gossenkind/` bereit. Verwende pro Motiv eine Datei. Prüfe die 15 gemeinsam genutzten Dateien anhand der SHA-256-Werte in `vorhandene_dateien.csv`. Die CSVs und die Vorschau dienen der Nachvollziehbarkeit und können im Zulieferungsordner bleiben.
2. Verwende `szenen_mapping.json` als Laufzeitzuordnung für die Novizen-Szenen. Die Werte sind bereits relativ zu `img/story/`. Das Gossenkind-Mapping aus PR #6 enthält hingegen reine Dateinamen. Führe beide Datenquellen beim Einbau in ein gemeinsames Pfadschema. Nutze relative URLs für GitHub Pages im Unterpfad `/Valcrest/`. Prüfe alle 114 HN-IDs und ihre Katalog-IDs gegen `data/story/runtime_index.json`, `data/story/scenes.json` und `szenen_zuordnung.csv`. Die bisherigen PNG-Verweise in den Storytexten sind Katalogreferenzen und bleiben erhalten.
3. Verwende in `storyView()` in `index.html` die tatsächlich aktive Szenen-ID aus `S.srt.cur`, sofern das Story-Rückgrat aktiv ist. Aktualisiere den Banner bei Szenenwechsel und beim Fortsetzen eines Spielstands. Solange ein Szenenbild lädt oder wenn Mapping, Szenen-ID oder Bild fehlen, zeige das vorhandene Ortsbild `IMG[S.loc]`. Ein verspäteter Ladevorgang darf keinen neueren Szenenwechsel überschreiben. Erhalte die bestehende Unterdrückung des Story-Banners im Kampf, die Bezirksbeschriftung und die Ladepfade der anderen Ansichten.
4. Lade den kleinen Szenenindex einmal pro Sitzung. Lade WebP erst beim Besuch der jeweiligen Szene und verwende die etablierte Medien-Cache-Strategie des Service Workers. Falls du den Service Worker änderst, aktualisiere die Cache-Version nach der Konvention des Repos. Bewahre Storylogik und bestehende Spielstände. Die Hintergründe sind dekorativ. Die Anzahl der Siegelzeichen in HN06-S04 sowie Spiegel, Zielraster und Orientierung in HN15-S04 kommen aus dem Spielzustand und der vorhandenen Bedienoberfläche.
5. Dokumentiere deine Tests im Integrations-PR. Teste mindestens die folgenden Szenen und Zustände.

| Fall | Erwartung |
| --- | --- |
| HN01-S01, HN09-S01, HN25-S01 | Dieselbe Aula-Datei |
| HN10-S01 und HN10-S02, danach HN10-S03 | Intakter Demonstrationshof, danach die beschädigte Fassung |
| HN23-S03 und HN23-S04 | Akademie mit `loc-hg23-s04.webp`, Hextech mit `loc-hg23-s03.webp` |
| HN26-S03 | Geschlossene Steintore |
| Gossenkind-Einstieg und eine späte HG-Szene | Beide laden ihr Gossenkind-Motiv |
| Gespeicherter Spielstand und schneller Szenenwechsel | Die aktuell aktive Szene bestimmt das Bild |
| Unbekannte Szene, deaktiviertes Story-Rückgrat, fehlendes WebP und Offline-Erstzugriff | Ortsbild gemäß bestehendem Verhalten |
| Schmaler Bildschirm, Kampf und GitHub Pages unter `/Valcrest/` | Lesbarer Banner, bestehende Kampfansicht, funktionierende Medien-URLs |

Die Zulieferung enthält 36 neue WebP in 1280 × 720 px, jede unter 180 KiB. 34 Novizen-Szenen verwenden 15 Gossenkind-Dateien. Der Sichtcheck und die Prüfung von Szenen-IDs, Dateipfaden und Prüfsummen sind abgeschlossen. Die Tests im laufenden Spiel folgen nach dem Einbau.
