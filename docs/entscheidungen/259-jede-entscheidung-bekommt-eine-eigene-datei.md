## 259 · Jede Entscheidung bekommt eine eigene Datei (31.12.2026, Autor 19:39: „Ja“)

- Neue Entscheidungen des Autors stehen einzeln in `docs/entscheidungen/`. `python3 tools/vc.py entscheidung "Titel"` legt die Datei mit der nächsten freien Nummer an.
- Grund: Am 31.12. hielt dreimal derselbe Konflikt fertige PRs auf, weil alle Chats ans Ende einer gemeinsamen Datei schrieben.
- Das alte Protokoll bis 258 bleibt unverändert gültig. `vc suche` und `vc nummer` lesen beides, auch in offenen PRs, die noch den alten Weg gehen.
- Doppelte Nummern sind weiter möglich, sie blockieren aber nichts mehr. `vc nummer` zeigt sie an.
