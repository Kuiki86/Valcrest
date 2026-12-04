# RC11 v1.5 – Grafikabnahme und Integration

Lies zuerst die [ursprüngliche RC11-Übergabe](../START_HERE.md), dann [den Integrationsprompt](14_CLAUDE_INTEGRATION.md). Die mitgelieferten, als v1.4 gekennzeichneten Dokumente enthalten die weiterhin gültigen Erwerbs- und Händlerregeln. Für Grafikstand und Abnahme gelten in v1.5 [die Grafikabnahme](15_QA.md) und [das v1.5-Prüfmanifest](16_ASSET_MANIFEST_V15.json).

- `assets/` liefert die elf im RC11-Grundarchiv fehlenden WebP-Grafiken für A07, A08, H01, H02 und H04 bis H10. Gemeinsam mit den 97 ursprünglichen Grafiken decken sie die 108 RC11-Gegenstände ab.
- `clothing/alpha/` liefert die 24 Damen-Untergewandmotive fürs Inventar. `clothing/shop/` enthält dieselben 24 Zuordnungen als optionale RGB-Ladenbilder mit Rahmen. Lade beide Darstellungen über dieselbe Item-ID.
- Die Festgewand- und Herren-Untergewand-Icons bleiben offen. Prüfe die vorhandenen Charakterpakete auf passende Vorlagen.
- Prüfe den tatsächlichen Asset-Resolver, Erwerbswege, Rufbedingungen und Laufzeit im Host. Die Grafikabnahme dokumentiert die Asset-Dateien. Der Entwurf bleibt bis zur Host-Prüfung offen.
