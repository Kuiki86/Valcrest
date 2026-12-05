# Valcrest · Novizen-Szenenhintergründe HN01–HN26

114 Story-Szenen verwenden 51 Hintergrundmotive. Die 36 neuen Bilder liegen als WebP im Ordner novize und messen 1280 × 720 px bei weniger als 180 KiB pro Datei. Für 34 Szenen verwendet die Zuordnung 15 vorhandene WebP-Motive des Gossenkind-Pakets. Diese Dateien stehen im konsolidierten HG01–HG26-Paket und im Valcrest-Pull-Request #6 zur Verfügung.

- szenen_mapping.json ordnet jede Novizen-Szenen-ID einem Dateipfad relativ zu img/story/ zu.
- szenen_zuordnung.csv zeigt Szenen-ID, Katalog-ID, Bildquelle und Originalszene. vorhandene_dateien.csv dokumentiert die 15 benötigten Gossenkind-Dateien einschließlich Prüfsumme.
- WIEDERVERWENDUNG.md listet szenenweise, wo mehrere Szenen dieselbe Bilddatei nutzen. vorschau.jpg zeigt die 36 neuen Motive.

## Einbau

Die neuen Bilder gehören unter img/story/novize/. Die vorhandenen Dateien werden über img/story/gossenkind/ aufgelöst. Die Zuordnung wird nur für die tatsächlich aktive HN-Szene verwendet. Bei unbekannter Szene oder Ladefehler gilt der vorhandene Orts-Fallback. Der gemeinsame Resolver behält die Gossenkind-Zuordnung bei. Die Bilder können bei Bedarf geladen werden.

Die Schutz- und Rätselregeln kommen weiterhin aus Spielzustand und UI. Bei Siegelschleuse, Lichtkammer, Tribunal und ähnlichen Aufgaben sind Zählung, Messwerte, Zielraster und Orientierung durch die kanonische Interaktion festgelegt. Die Szenenhintergründe enthalten keine Lösung. Der Demonstrationshof dient als gemeinsame Ansicht für Hof und Kontrollstand. Die beschädigte Fassung ist ausschließlich dem Verletztenbereich zugeordnet.

Geprüft sind die 114 Szenen- und Katalog-IDs im Story-Index und im Spieltext, die Auflösung aller Dateireferenzen und die WebP-Formate. Die Anzeige im Spiel und das Zusammenspiel mit den Rätsel-Overlays stehen zur Prüfung aus.
