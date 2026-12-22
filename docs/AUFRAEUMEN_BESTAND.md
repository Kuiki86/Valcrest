# Aufräumen – Bestand und offene Entscheidungen (Stand 22.12.2026)

Grundlage: `main` nach #289. Geprüft wurde für jede Gruppe unter `integration/`, ob das Spiel sie lädt (`index.html`, `sw.js`, `data/`), ob der Pages-Release sie ausliefert und welche Workflows und Tests sie nutzen.

## Erledigt in diesem Aufräum-PR

| Was | Vorher | Jetzt |
|---|---|---|
| Quell-ZIPs der Roben- und Item-Atlanten im Wurzelordner | 5 Dateien, 57 MB | Branch `archive/quellarchive-2026-12-22` |
| Einmalige Import- und Audit-Workflows der Asset-Branches | 9 Workflows | ebenfalls im Archiv-Branch |
| Combat-2.x-Anleitung für Coding-Agenten (15.12.) | Wurzelordner | `docs/archiv/` |
| RC11-, R9- und R12-Audit-Notizen ohne Verweis | `integration/*.md` | `docs/archiv/integration/` |
| Knappen-Modultests | 29 Workflows mit je einem `node`-Aufruf | `squire-modules.yml`, alle 30 Tests |
| `dm-v2-capture-prompts` und `dm-v40-quality-export` | überschrieben bei jedem lokalen Lauf eingecheckte Dateien | schreiben ohne Zielangabe in den Temp-Ordner |

Workflows: 65 → 28.

## Bewusst nicht angefasst

- **Spielcode `data/app/*`:** PR #264 ändert 03, 04, 04a, 04c, 05 und 08. Aufräumen dort erst nach dessen Merge (siehe unten).
- **Workflows, die #264 ändert:** `arcane-research-core`, `native-research-story`, `spellcraft-integration`.
- **Eingecheckte Vergleichsdaten** `dm-v2-token-fixtures.json` und `dm-v40-quality/`: Der laufende V4.0-Blindvergleich baut auf ihnen auf.
- **Asset-Branches** (`assets/*`): bleiben bestehen. Löschen nur auf Wunsch des Autors.
- **Git-Verlauf** (644 MB): schrumpft nur durch Umschreiben der Historie. Davon wird abgeraten.

## Entscheidungen für den Autor

### 1. Knappen-Bausteine ohne Spielanbindung (`integration/squire`)

Im Spiel genutzt: `practical-exams`, `learning-access`, `book-catalog`, die vier Lehrpläne (Kirche, Philosophie, Wildnis, Kampf) und `book-special-editions` (nur Release).

Nicht genutzt, je mit Modultest:
`bestiary-learning`, `book-curse-triggers`, `book-investigation`, `book-state-secrets`, `bow-special`, `bow-volley`, `exorcism`, `fallen-paths`, `fallen-transitions`, `forbidden-folio-content`, `forbidden-study`, `holy-curriculum`, `holy-water`, `martial-attacks`, `martial-mastery`, `paladin-crisis`, `reading-skill`, `survival-planner`, `tracking-planner`, `virtue-projection`, `wild-companions`, `wild-hunting`, `practical-exams-preview`.

Empfehlung: Als Ideensammlung behalten, bis das jeweilige Feature nativ gebaut ist, dann den Baustein im selben PR entfernen. Ausnahme `martial-mastery`: Das Spiel hat Waffenmeisterschaft schon nativ (`mastXP`). Der Baustein kann weg.

### 2. Alte Item-Planungsstände (`integration/item-expansion`)

`canonical/` (enthält `Autorenfreigabe.md`), `deferred/` und `v1.4/` haben keinen Verweis in Spiel, Release, Workflow oder Test. Zusammen etwa 160 KB.
Empfehlung: nach `docs/archiv/item-expansion/` verschieben, nicht löschen, wegen der Autorenfreigaben.

### 3. Spellcraft-Referenz (`integration/spellcraft`)

`valcrest_spellcraft_work` (347 Dateien) und `Valcrest_Research_1.5` (56 Dateien) laufen nicht im Spiel, sind aber Referenzdaten mit eigenen Workflows. `holy-curriculum` liest Daten daraus.
Empfehlung: behalten. Nach dem Abschluss der Spellcraft-Familien neu bewerten.

### 4. Tote Push-Auslöser

Mehrere Workflows reagieren zusätzlich auf Pushes zu Branches, die es nicht mehr gibt (z. B. `integration/dm-v2-shadow`, `rc11-wave2-host`, `fix/ipad-update-notification`). Das ist harmlos. Bereinigung zusammen mit dem Code-Aufräumen nach #264.

## Nach dem Merge von #264 (Spielcode)

1. Funktionen ohne Aufrufer in `data/app/*` suchen und entfernen. Jede Entfernung braucht grüne Browser-Tests.
2. Doppelte Hilfsfunktionen zusammenführen.
3. Admin-Namen für Funktionen bereinigen, die auch im normalen Spiel laufen. Beispiel: Der Buchleser heißt noch `devManuscript*`, öffnet aber seit #289 auch Bibliotheksbücher.
4. Tote Push-Auslöser aus den Workflows nehmen.
5. `sw.js`: Der Cache-Name `vc-20261209-uw-icons-1` ist seit dem 9.12. unverändert. Bilder und Musik werden zuerst aus dem Speicher geladen. Ein ersetztes Bild unter demselben Pfad kommt bei Spielern deshalb erst nach einer Namensänderung an. Neue Dateien sind nicht betroffen.
