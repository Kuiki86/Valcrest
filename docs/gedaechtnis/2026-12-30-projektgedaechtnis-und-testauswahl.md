# Projektgedächtnis und Testauswahl

**Gebaut:** Ein Werkzeug, mit dem jeder Chat vor dem Bauen nachsieht, was es schon gibt, und nur die betroffenen Tests laufen lässt. Dieser Ordner sammelt eine kurze Notiz je PR. Am Spiel ändert sich nichts.

**Wo:** `tools/vc.py`, Anleitung in `AGENTS.md`

**Fallen:** Browsertests erwarten den Server fest auf Port 8765. Das Werkzeug startet ihn selbst und bricht ab, wenn dort ein anderer Ordner läuft.

**Selbst festgelegt (bitte prüfen):** eine Datei je PR statt einer großen Liste, damit sich parallele PRs nicht in die Quere kommen; Notizen höchstens 15 Zeilen.

**Offen:** nichts. Was vor dem 30.12.2026 gebaut wurde, steht im Entscheidungsprotokoll und in den Commits; `suche` findet es dort.
