# Liber Naturalis, erstes Paket

- **Gebaut:** acht Naturlektionen als eigener Bereich im Liber Disciplinae, siehe Entscheidung 255. Lehrplan aus #231.
- **Wo:** `data/liber-naturalis/lektionen.json` (Texte, Kennungen wie im Lehrplan), Bereich `naturalis` in `squirePracticeRender`/`squirePracticeOpen` (`03-fortschritt-welt.js`).
- **Fallen:** Neue Lektionen brauchen nur einen Eintrag in der Datei mit allen Feldern (`fach`, `heute`, `quellen` …), der Test prüft das. Die Datei liegt in `data/`, weil `integration/` nur nach Liste ausgeliefert wird.
- **Selbst festgelegt (bitte prüfen):** Auswahl der acht Themen. Vorträge haben rund 130 bis 170 Wörter statt der 1000 bis 2000 aus dem Lehrplan, damit sie am Handy lesbar bleiben.
- **Offen:**
  - [ ] Fachliche Durchsicht durch den Autor, vor allem Unterkühlung, Bärlauch und Pilze
  - [ ] Übrige Lektionen des Lehrplans in weiteren Paketen
