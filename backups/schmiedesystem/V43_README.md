# V43 Wiederherstellung / Schmiedewolken
Nur Backup für Draft #553. V35 vollständig entpacken; V36–V43 in aufsteigender Reihenfolge auf dieselbe Wurzel entpacken. Keine alten ZIPs löschen. V43 enthält neue/geänderte Dateien, den echten transparenten Aquarellatlas und Prüfbilder.
`npm test`; `npm run stage:v42 -- /pfad/zum/geprüften/main /neuer/overlay-ordner` (historischer Scriptname, erzeugt V43). Der kumulative V43_NATIVE_SOURCE.patch ersetzt V42 beim manuellen Staging; nicht beide hintereinander direkt auf main anwenden. Overlay deaktiviert, keine Live- oder Save-Änderung.
