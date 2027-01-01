# Valcrest Schmiedesystem – Backup V32
**Nur Backup; nicht mergen oder deployen.** Enthält den vollständigen getesteten Stand einschließlich 281 dynamisch genutzter Assets, aller Quellmodule, Tests, Roadmap sowie Runenfeuer-PNG und animiertem GIF. Gegenüber V18 sind sämtliche Änderungen bis einschließlich V32 enthalten.

Das ZIP ist wegen der Uploadgrößenbeschränkung in 15 unveränderte binäre Teile aufgeteilt. Den Ordner V32 vollständig auschecken, dann `python3 RESTORE_V32.py` ausführen. Es rekonstruiert das ursprüngliche ZIP und prüft SHA-256 sowie die ZIP-Integrität; es überschreibt keine existierende Datei. Alternativ: `cat parts/Valcrest_ItemKit_V32.zip.part* > Valcrest_ItemKit_V32.zip`.
SHA-256: e2ea83967153d9ba226577eb1f76609a234eaa5a680f50a53c57c54dcf1dad8d
Bytes: 21049739

Entpacken; `npm test` startet alle Regressionen, `node build-offline-preview.mjs` baut die spielbare Offline-HTML. Es müssen keine Assets erneut erzeugt werden. Rune-V32-Renderbilder befinden sich in previews/.
