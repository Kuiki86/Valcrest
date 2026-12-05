# Valcrest · Szenenhintergründe HG01–HG26

Das Grafikpaket für den Gossenkind-Strang enthält 59 WebP-Bilder in 1280 × 720 px für 118 Szenen. Jede Bilddatei bleibt unter 180 KiB. Die ersten 43 Bilder und die Zuordnungen bis HG15 entsprechen dem konsolidierten V2-Paket. HG16–HG26 ergänzen 16 neue Dateien.

- szenen_zuordnung.csv ist die vollständige Zuordnung der Szenen- und Katalog-IDs. Mehrere Szenen können auf denselben relativen Dateinamen zeigen.
- wiederverwendung.csv dokumentiert die 59 zusätzlichen Szenenverweise auf vorhandene Dateien.
- zuordnung.csv enthält den Dateiindex. BILDAUSWAHL.md enthält die Bildentscheidungen. vorschau.jpg zeigt alle 59 Bilder.

Für die Integration den vorhandenen Asset-Resolver über den aktiven Story-Szenenschlüssel, etwa S.srt.cur, auf die Zuordnung zugreifen lassen. Der vorhandene Orts-Fallback gilt für Szenen außerhalb des Pakets. Figuren, Spuren, Schäden, Vorräte, Zugänge und Ereigniszustände folgen den Szenendaten.

Szenenzuordnungen, Bildformate und Dateipfade wurden geprüft. Die Anzeige im Spiel wurde für dieses Paket noch nicht getestet.

Der konkrete Einbauauftrag steht in [CLAUDE_INTEGRATION.md](CLAUDE_INTEGRATION.md). [szenen_mapping.json](szenen_mapping.json) enthält die direkt nutzbare Zuordnung von Szenen-ID zu relativem WebP-Dateinamen.
