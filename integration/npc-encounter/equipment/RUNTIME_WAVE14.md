# Welle 14 – Autolader (NPC-014, Equipment-Draft)
## Bestätigte Mechanik
Der Armbrust-Autolader erhöht die Ladekapazität auf drei Schüsse. Kein Zusatzangriff und keine Gratisbolzen. Nach jedem tatsächlich ausgeführten Schuss (auch Fehlschuss/Trugbild) wird ein Bolzen verbraucht. Ein blockierter oder ungültiger Angriff kostet keinen Bolzen.

## Native Anbindung / Arbeitsannahmen
- Ohne Autolader: eine Ladung = ein Bolzen im opt-in-Stückzahlsystem. Historische Inventargegenstände ohne units bleiben unverändert; kein stiller Save-Migrationsbruch.
- Nachladen ist eine reguläre Aktion über heroAct (beim NPC bestehender enemyTurn reload). Teilmagazine benutzen nur tatsächlich vorhandenen Vorrat; keine Nachladeaktion bei nichtleerem Magazin.
- NPC-Modul via genau einer Instanzbindung npcAttachedTo; Spieler-Modul via valcresttypischer orthogonaler Rucksacknachbarschaft (genau eine Armbrust). Mehrere Module erhöhen die Kapazität nicht. Vorschlag: 2×1 Platzbedarf; keine neuen Affixe oder RK-/Treffer-/Schadensboni.
- Explizite counts neu für Magazine; alte NPC-Ladungen ohne count bleiben 1. Reservierungen verhindern Doppelverwendung. Helden-Ladung im Encounter gespeichert, nicht encounterübergreifend; bei ungültiger Nachbarschaft wird keine weitere Salve aus einer ungültigen Ladung abgegeben. Nachladen prüft aktuellen Bestand, nicht nur UI-Cache. NPC-Bergung gibt ursprüngliche UID und verbleibende Stückzahl frei, ohne NPC-spezifische Modulbindung.
- UI: Angriffsmenü zeigt Anzahl geladener Bolzen und Nachladeaktion; kein Schuss ohne passende Ladung.
- Verteilung: sehr selten (Vorschlag), kein globaler Lootpool. Stahl/Messing/Leder, dreifacher Vorschub, transparenter Hintergrund; Grafik, Rezept, Preis, Freischaltung, Dropchance, Haltbarkeit und Handarmbrust-Verträglichkeit zur Abnahme. Keine produktive Itemregistrierung.
- Spezialbolzen am Helden, Händler-/Herstellungsanschluss, vollständige Browser-/Save-Host-Abnahme und NPC-Spawn bleiben offene Gates. Kein Eingriff in Main.
## Claude / Regression
Native Adapter und vorhandene Item-Registry wiederverwenden, nicht parallel eine separate Waffenengine bauen. Keine Aktivierung von bolzen oder armbrust_autolader vor Freigabe und vollständiger Inventar-, Beute-, Händler-, Craft-, Grafik- und Save-Prüfung. Bei der Browserabnahme Angriffsmenü, Aktion, KI-Fallback bei leerem Magazin, Positionierung, Waffenwechsel, Entfernen/Ablegen, Neustart und alter Spielstand prüfen. Sondertechniken müssen die gleiche Schussvalidierung nutzen.
Runtime-Wave14: 74 Checks (echtes attack0, M-Projektion, NPC-Gear-Vertrag, JSON-Roundtrip mit lokalen Fixtures; kein Browserlauf). Alle früheren Equipment-Tests sowie beide Katalogvalidatoren lokal grün. Workflow führt alle Wellen aus.
