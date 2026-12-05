# Valcrest · Knappen-Szenenhintergründe HK01–HK26

115 Knappen-Szenen verwenden 75 Bilddateien. 54 WebP sind neu. 31 Knappen-Szenen greifen auf 21 vorhandene Gossenkind- und Novizen-Dateien zurück. Weitere 30 Knappen-Szenen teilen ein neues Knappen-Motiv mit einer anderen Szene. Alle verwendeten Bilder sind 1280 × 720 px groß und bleiben unter 180 KiB je Datei. Die neuen WebP belegen zusammen 8.86 MiB.

| Datei | Inhalt |
| --- | --- |
| [CLAUDE_INTEGRATION.md](CLAUDE_INTEGRATION.md) | Integrationsauftrag und Prüffälle für Claude |
| szenen_mapping.json | 115 aktive Szenen-IDs und ihre Bildpfade relativ zu img/story/ |
| szenen_zuordnung.csv | Titel, Katalog-ID, Bildquelle und Vorlagenszene je Story-Szene |
| vorhandene_dateien.csv | Benötigte Motive aus den beiden anderen Herkunftsgeschichten samt SHA-256 |
| WIEDERVERWENDUNG.md | Alle Gruppen, die denselben Bildpfad verwenden |
| RENDERPROMPTS.md | Prompts der neu erstellten Motive |
| vorschau.jpg | Kontaktbogen der neuen Motive |
| knappe/ | Neue und komprimierte WebP-Dateien |

## Einbau

Übernimm knappe/ nach img/story/knappe/. Verwende für die vorhandenen Motive die Laufzeitpfade img/story/gossenkind/ und img/story/novize/ aus den Zulieferungen HG01–HG26 und HN01–HN26. Die vorhandenen Dateien stehen in den Zulieferungen [Gossenkind #6](https://github.com/Kuiki86/Valcrest/pull/6) und [Novize #7](https://github.com/Kuiki86/Valcrest/pull/7).

Ergänze das Knappen-Mapping im gemeinsamen Szenenbild-Resolver. Nutze die aktive Szenen-ID als Schlüssel und den bestehenden Ortsbanner als Fallback. Szenen werden bei Bedarf geladen. Verwende die vorhandenen Szenen-IDs und Regeln für den Storyablauf und die Spielstände.

Der Konvoi verwendet dieselben vier Orte wie im Gossenkind-Pfad. Der intakte Demonstrationshof kommt aus dem Novizen-Paket. Der Rettungskorridor ist eine eigene Knappen-Perspektive auf die Folgen des Vorfalls. Belegung, Schäden, Versiegelungen und Handlungsmöglichkeiten folgen dem tatsächlichen Storyzustand. Zeige Täter, Verletzte, Spurmarkierungen am Tatort und Kriegsschäden anhand der tatsächlichen Chronik. Die Versorgungskrise und das gemeinsame Stadtkrisenfinale zeigen dasselbe Königstor-Motiv. Beim nächtlichen Stromausfall zeigt eine Fassung mit erloschenen Stadtlichtern denselben Torbau.

Die IDs wurden gegen runtime_index.json und scenes.json abgeglichen. Die SHA-256-Werte der verwiesenen Dateien wurden aus den zugelieferten WebP berechnet. Die Auflösung aller Bildpfade und die Dekodierung aller WebP wurden geprüft. Die Anzeige im laufenden Spiel ist nach dem Einbau zu prüfen.
