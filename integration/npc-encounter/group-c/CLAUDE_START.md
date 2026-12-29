# Gruppe C · Magische Normalgegner NPC-019 bis NPC-028

Draft auf main df5305deeaa1927311adb96c29667becd1cb15da. Nur Entwürfe, eigenständige Auswahlprüfung und Tests. Keine produktiven Spawns. Keine Freigabe für Merge oder Deployment.

## Verbindlicher Stand

1. APPROVED_DESIGN.md führt die Familienregeln und die jüngsten Entscheidungen zusammen. DECISIONS.md enthält die Chronologie. Beim Hexenmeister sind Menge und Pool der Tränke abgesehen vom Limit von drei verschiedenen Tränken offen.
2. variants.json enthält die strukturierten Daten, VARIANT_INDEX.md die Übersicht. 41 reguläre Varianten und genau eine Sondervariante. Waffen und Varianten sind getrennte Verteilungen. Ein fehlender Eintrag ist keine Erlaubnis, eine Ersatzwaffe zu erzeugen. Das Waffenprofil des Inquisitors ersetzt die reguläre Wahl.
3. selection.cjs ist ein isolierter Planer. Bei NPC-028 einmal pro Instanz mit 20 % Inquisitor im Bezirk tempel oder bei Kirchenbegegnungen. Ein kirchlicher Kontext kann durch das Begegnungsmerkmal churchEncounter oder die Begegnungsfraktion „Kirche der Zwölf“ vorliegen. Keine Prüfung der Heldenfraktion. Kein doppelter Wurf. Explizite Sonderbegegnungen bleiben möglich. choiceRecord und restoreChoice sichern die Auswahl im Testaufbau. Kein freier DM-Text als Freigabe.
4. Mit #454 gegen echte Ausrüstung testen. #457 als Referenz für später lehrbare Techniken nutzen. Keine Übernahme von Spieleraktionen, die direkt H(), S.inv oder den Heldenstatus ändern. Keine Parallelmechanik und keine Änderung an den anderen PRs.
5. Die nächsten Aufgaben stehen in NATIVE_AUDIT.md. Vor neuer Runtime-Welle erforderliche CI prüfen. Eine spätere Veröffentlichung erfordert eigene Freigabe.

## Prüfungen

Im Hauptcheckout ausführen. Für den zweiten Befehl eine separate Testkopie von #454 bei 5e12974df26a6cebff005ad24e632fb585594f48 bereitstellen.

```bash
node integration/npc-encounter/group-c/validate.cjs
node integration/npc-encounter/group-c/native-audit.cjs equipment-reference
```
