# Browser aus dem Zwischenspeicher

**Gebaut:** Die Tests auf GitHub holen Browser und 222 MB Systempakete aus dem Zwischenspeicher statt bei jedem Lauf vom Paketserver. Der tröpfelte manchmal so langsam, dass die Installation in die Zeitgrenze lief (31.12., 06:16: 15 Minuten, rot).

**Wo:** `.github/actions/browser/action.yml` (Zwischenspeicher) und `install.sh` (benutzt ihn, lädt sonst neu und füllt ihn), alle 27 Stellen in den Workflows

**Fallen:** Gespeichert wird nur ein vollständiger Paketsatz (Abgleich mit `dpkg.log`), sonst scheitert das Einspielen und der Rückfall kostet doppelt. Gemessen: 41 statt 50 s, Hänger entfallen. Der Schlüssel enthält die Fassung des GitHub-Rechners, weil die Systempakete genau dazu passen müssen. Kommt eine neue Fassung, lädt der erste Lauf alles neu. Ein Zwischenspeicher aus einem PR gilt nur dort, erst der von main gilt für alle. Neue Playwright-Fassung: Zahl im Schlüssel erhöhen. `ubuntu-latest` ist seit Dezember 2026 teils Ubuntu 26, das Playwright 1.58 nicht kennt; deshalb steht überall fest `ubuntu-24.04`.

**Offen:**
- [ ] Technik: Safari bricht `page.reload` selten mit „WebKit encountered an internal error“ ab (`native-research-story-browser`), einmal neu starten
