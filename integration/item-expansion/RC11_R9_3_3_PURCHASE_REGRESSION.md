# RC11 – R9.3.3 Kaufregression und Integrationsaudit

Stand: 2026-12-05. Prüfzweig: `integration/rc11-r9-3-3-regression`.
Basis: `main` zum Anlegen des Prüfzweigs; `main` selbst wird durch diesen Arbeitsschritt nicht verändert.

## Git-Befund
- Die zuvor genannten Kauf-Commits `fdb8cef`, `6ec1de7`, `763e1ca` sind vorhanden.
- `integration/item-expansion-rc11` liegt beim Vergleich 104 Commits hinter `main` (0 ahead).
- Das bedeutet: Der alte Integrationszweig enthält die aktuellen Kaufänderungen noch nicht. Deshalb wurde für die Regression ein separater Zweig vom neueren `main` angelegt. **Kein** Force-Push, Merge oder Überschreiben des UI-2.0-Zweigs.

## Ausführbare Regression
Datei: `tests/rc11-purchase-regression.cjs`

Befehl:
```bash
node tests/rc11-purchase-regression.cjs
```

Der Test liest die tatsächlich eingebettete Host-Kaufaktion und Kaufvorschau aus `index.html`. Er isoliert externe Spielzustands-Abhängigkeiten durch kontrollierte Stubs. Das ist ein funktionaler Host-Ausschnitt-Test, **kein** Browser-End-to-End-Test.

| Fall | Erwartung |
|---|---|
| erlaubter RC11-Kauf (expliziter Testresolver) | einmalige Abbuchung und Übergabe |
| gesperrter RC11-Kauf, auch per direktem Klick | keine Änderung |
| fehlender Resolver | fail closed |
| zu wenig Guthaben | keine Änderung |
| Preis nach Vorschau verändert | keine Änderung |
| UID nach Vorschau verändert | keine Änderung |
| Angebot entfernt | keine Änderung |
| Händler nicht verfügbar | keine Transaktion |
| nicht-RC11-Gegenstand | keine versehentliche Sperre |
| doppelt ausgeführter alter Kauf-Callback | keine zweite Abbuchung |
| gesperrte RC11-Vorschau | Meldung und deaktivierter Kaufbutton |
| zu wenig Guthaben in Vorschau | deaktivierter Kaufbutton |
| erlaubte Vorschau | Kaufbutton aktiv |
| geschlossener Händler in Vorschau | Rückkehr zur Händleransicht |

### Teststatus
Der Quelltext wurde auf GitHub gespeichert. **Eine erfolgreiche Node-Ausführung oder Browserregression ist damit noch nicht belegt.** Tests vor produktiver Freigabe ausführen, Fehler gegebenenfalls beheben und CI-Ergebnis protokollieren.

## Regel- und Freigabehinweise
- Die aktuelle RC11-Policy bleibt fail closed: Alle 108 Einträge sind standardmäßig nicht erwerbbar.
- Testfreigaben erfolgen ausschließlich über isolierte, künstliche Resolver, **nicht** durch Freischalten des Produktionskatalogs.
- Händler- und Beutelogik müssen denselben zentralen Regelstand nutzen.
- Vor der Freigabe muss die finale UI-2.0-Fassung einschließlich ihres Kaufbuttons gemeinsam im Browser geprüft werden.

## Noch offen
- [ ] Node-Regression grün nachgewiesen
- [ ] Testbeobachtung in GitHub CI/Actions gespeichert
- [ ] UI 2.0 Integrationstest im Browser mit Tastatur- und Doppelklick
- [ ] Erwerbsvoraussetzungen im Spiel unter simulierten Bestandsrefreshes geprüft
- [ ] Beute und Wirtschaft: deterministische Simulation und Preisprüfung
- [ ] Freigabeentscheidung pro RC11-Gegenstand dokumentiert

**Keine Produktionsfreigabe. Kein Merge nach `main`.**
