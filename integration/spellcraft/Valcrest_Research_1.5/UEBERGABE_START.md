# Valcrest – Übergabe Spellcraft 3.x / Arcane Research 1.5
## Arbeitsauftrag für den nächsten Chat
Diese Datei zuerst lesen. Weiterentwicklung lokal, Hauptrepository nicht verändern, bis Matthias ausdrücklich Integration verlangt. Bestehende Engine-IDs vor Integration prüfen. Keine Tests oder Implementierung behaupten, die nicht tatsächlich ausgeführt wurden.
## Status
15 neue Zauber genehmigt: 001–012, 015,016,018. Abgelehnt: 013 Sphärentritt, 014 Seelenrückkehr, 017 Sphärenspiegel. 019 Segen der Vitalität und ERK-01 Arkane Analyse noch nicht endgültig abgenommen. ERK-02 Sphärensensorik, ERK-03 Sphärenortung geplant. Nach Forschungsarbeit Zauberentwicklung nach Schulen fortsetzen.
Arcane Research 1.0,1.1,1.2 sowie Nexus 1.3 explizit vollständig abgenommen. Hextech 1.4: Entwicklung beauftragt, alle Checkboxen ausgewählt, aber keine ausdrückliche vollständige Abnahme abgeschickt; als Konzept zur Abnahme kennzeichnen. 
## Paketinhalte
- core.js: ausführbare Teilmechaniken, 15 Zauber im Register (keine vollständige Kampfsimulation), Runenmatrix, Fusion, Nullzone, Reparatur, Befehl, Cataclym, Modelle, Hexgrid, Nexus-Verbindungsprüfung, Optik-Strahlverfolgung.
- Valcrest_Forschungswerkstatt.html: offline UI mit acht Disziplinen (Arcana über Nexus), Register und Fusionsrechner. Kein vollständiger 24-Engine-Katalog. Electrica-Schalteditor separat unter hextech/.
- test.js: 35 Prüfungen; hextech/test.js: 20 Prüfungen. Beide in diesem Durchlauf bestanden. Keine Browser-/Touch-Abnahme.
- KONZEPT.md, KATALOG.md: genehmigte Eckpunkte und offene Arbeiten.
## Nächste Schritte
1. Vollständiges Zauberregister mit den konkreten Effekten und freigegebenen Fusionen aus KONZEPT.md; fehlende Werte nicht erfinden. Hostadapter für Combat, Spielzeit advMin, Inventar, DM und Save.
2. Nexus: vollständige 64 Aspekte und Beziehungsregister, 10 Feldtypen, 10 Rätselarten, Generator und unabhängiger Solver. 250 Tests / 5000 Seeds Ziel, noch offen.
3. Circuit: 20 Bauteile, 6 Messinstrumente, DC/Dynamic/Nonlinear/AC, alle 16 Aufgaben. 300 Tests / 5000 Seeds Ziel, noch offen.
4. Optica frei konstruierbares Raster, Spiegel/Linsen/Prismen, anschließend Wellenmodell. Mechanica, Alchemica, Materia, Thermica, Vitalis vertiefen. Jeweils wissenschaftliche Modellprüfung und mobile Bedienung.
5. 123 Aufgaben mit Voraussetzungen, Belohnung, Seed, Lösungsnachweis und konkreten Spielwirkungen ausarbeiten. 24 Engines als Ziel.
6. Fortschritt und Übergabe nach jeder größeren Welle aktualisieren. Keine neue Unterhaltung ohne Übergabepaket anfangen.
