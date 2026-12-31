# Anleitung für alle, die an Valcrest mitbauen (Claude, ChatGPT, Codex)

Mehrere Chats arbeiten gleichzeitig an diesem Repo und wissen nichts voneinander. Was bleiben soll, steht deshalb hier im Repo. Das Werkzeug dafür ist `tools/vc.py` (Python 3, keine weiteren Pakete), gestartet im Repo-Ordner.

## 1. Vor dem Bauen nachsehen

```
python3 tools/vc.py stand                 # zuletzt in main, offene PRs mit ihren Dateien, Notizen, offene Punkte
python3 tools/vc.py suche Taschendieb     # gibt es das schon? Entscheidungen, Notizen, Commits, Code, offene PRs
```

- Gibt es etwas schon, erweitere es. Baut es gerade ein anderer PR, sag es dem Autor und fang nicht parallel an.
- Der Code ist die Wahrheit. Bei widersprüchlichen Entscheidungen gilt die neueste.

## 2. Nur testen, was die Änderung betrifft

```
python3 tools/vc.py pruefe schatten-browser    # beim Bauen: der eine Test zum Thema
python3 tools/vc.py tests                      # vor dem Push: welche Tests sind betroffen?
python3 tools/vc.py pruefe                     # diese einmal laufen lassen
python3 tools/vc.py pruefe NAME --mit-main     # rot: war er das auf main auch schon?
```

- Server und Chrome startet das Werkzeug selbst. Was auf demselben Stand schon grün war, überspringt es. Browsertests brauchen Playwright.
- Nie alle Tests lokal laufen lassen. Die Auswahl ist eine Schätzung, den Ausschlag gibt der volle Lauf auf GitHub.

## 3. Festhalten, im selben Push wie der Code

- **Notiz**, eine je PR: `python3 tools/vc.py notiz "Kurztitel"` legt eine Datei in `docs/gedaechtnis/` an. Höchstens 15 Zeilen: gebaut, wo, Fallen, selbst festgelegt, offen (`- [ ] …`, später `- [x]`). Eine reine Fehlerkorrektur ohne Falle braucht keine.
- **Entscheidungen des Autors** bekommen je eine eigene Datei: `python3 tools/vc.py entscheidung "Titel"` legt sie direkt vor dem Push in `docs/entscheidungen/` mit der nächsten freien Nummer an. Datum, Uhrzeit und Zitat eintragen. Vor dem Zusammenführen mit `python3 tools/vc.py nummer` prüfen, ob die Nummer doppelt ist; dann Datei und Überschrift umnummerieren.
- Das alte Protokoll `integration/spellcraft/Valcrest_Entscheidungen_ab_1.7.12.md` (bis 258) bleibt gültig, dort kommt nichts Neues mehr hinein. `suche` und `nummer` lesen beides.

## 4. Regeln des Autors

- Änderungen sammeln, lokal testen, dann einmal pushen. Überholte Läufe nur auf dem eigenen Zweig abbrechen.
- Zusammenführen nur, wenn alle Prüfungen des aktuellen Kopfs grün sind und der Autor für diesen PR Ja gesagt hat. Abgebrochen ist nicht grün.
- Endgültige Bilder macht der Autor. Eigene Zeichnungen sind Platzhalter unter dem späteren Dateinamen.
- Was der Autor nicht entschieden hat, als „Selbst festgelegt (bitte prüfen)“ kennzeichnen.
- Der Buchcharakter bleibt. Anbieter- und Modellnamen der KI sieht im Spiel nur `admin_dev`.

## 5. Leicht zu übersehen

- Neue Datei in `data/app/`: in `index.html` und in die Liste in `sw.js` eintragen, `09-start.js` bleibt die letzte.
- `integration/` wird nur zum Teil ausgeliefert: Was das Spiel lädt, muss in `.github/workflows/pages-release.yml` stehen.
- `variants.json` eines NPC geändert: die Werte in `data/app/04k` bis `04s` nachziehen.
- Neue Testdatei: auch in einen Workflow eintragen, sonst läuft sie auf GitHub nie.
- Browser in einem Workflow: `uses: ./.github/actions/browser`, danach `install.sh` aufrufen wie in `schloss.yml`, nicht selbst `playwright install`. Rechner immer `ubuntu-24.04`, nie `ubuntu-latest`.
- Technische Aufgaben (Prüfungen, Geschwindigkeit, Aufräumen) macht der Technik-Chat. Offene Punkte dafür in Notizen mit „Technik:“ beginnen.
