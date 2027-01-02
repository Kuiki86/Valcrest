# V42 Wiederherstellung / native Webapp
Nur Backup für Draft #553. V35 vollständig entpacken; V36, V37, V38, V39, V40, V41, V42 nacheinander auf dieselbe Wurzel entpacken. Keine alten ZIPs löschen. V42 enthält nur geänderte / neue Dateien. Kein zusätzlicher Gameserver.
`npm test`; `npm run stage:v42 -- /pfad/zum/geprüften/main /neuer/overlay-ordner`.
Overlay bleibt deaktiviert; Materialregister und konkrete Buch-/Lehrzuordnungen sind Freigabeblocker. Stage und Tests schreiben nie in das originale main. V42_NATIVE_SOURCE.patch ist die kontrollierbare native Differenz; Generator bevorzugen.
