# V41 – Wiederherstellung
Nur Backup für Draft-PR #553. V35 vollständig entpacken; V36, V37, V38, V39, V40, V41 nacheinander auf dieselbe Wurzel entpacken. Keine alten ZIPs löschen. V41 enthält nur neue/geänderte Dateien, inklusive Tests und Prüfbilder. Keine Dateien aus V35–40 werden gelöscht. `npm test`; `npm run build:preview`; `npm run build:decoration-direct`.
Keine Integration in main, kein Deployment; echte Browser-/GPU-/Mobiltests und finale Autorabnahme noch offen.
