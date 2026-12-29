# Gruppe C · Technische Abnahme vom 29.12.2026

## Lokale Ergebnisse

- validate.cjs prüft Gewichte, eindeutige IDs, Sonderauswahl, Klonsicherheit und Reaktionsboni. Für jede der zehn Familien deckt der Test alle 100 Wurfergebnisse ab. Weitere 100 Waffenwürfe des Inquisitors ergeben immer Langschwert und STR 14. Ketzerjäger gilt für die vier in FORB registrierten Schulen und nur für Gegenzauber. Ein dunkles Element allein genügt nicht.
- native-audit.cjs lief mit dem Testhost von #454 und zusätzlich mit dem isolierten #452-Testoverlay. 33 einfache Kernreferenzen, 14 Itemreferenzen, 22 Waffeninstanzen der regulären Auswahl und sieben Kombinationen aus Waffe und Robe wurden geprüft. JSON-Rundlauf der Ausrüstung, unverändertes Heldeninventar und unveränderte aktive Gegnerliste wurden geprüft. Der Test umfasst keine vollständige Wiederaufnahme eines Kampfes.
- 01-basis.js liefert DIST.tempel (Kirchenbezirk), IT.langschwert (STR, 1W8), WSIG.langschwert und WMW.ritter.klinge. Segensklinge ist ein Waffenbonus, Heiliges Licht heilt, Heiliges Feuer ist die offensive Fusion. Das Schild des Bannmagiers verwendet die native Schildberechnung. 04b-spellcraft-familien.js und spellcraft-combat-engines.js liefern Kontroll- und Reaktionsregeln. Die Kosten der Fusionen beziehen sich auf Rang I.

## Offene Arbeiten

**P0 – Spielanschluss.** Kein Spawn, keine laufende KI, keine automatische Beute. Die bekannten Waffenbezeichnungen Einhandschwert, Magierstab, Ritualdolch und Holzstab bleiben ungebunden. In #454 sind unter anderem die Krafttränke des Kriegsschamanen zu qualifizieren. Der verfluchte Schattentalisman ist kein bestätigter spiritueller Talisman. Die Teilmengen checkCoreIds und checkItemIds sind keine vollständigen Freigabelisten. Sämtliche erforderlichen Gegenstände und Effekte vor einer Freigabe je Variante prüfen.

**P0 – Inquisitor.** Den Instanzwert STR 14 vor der Waffenberechnung verwenden. Keine Zweitwaffe durch die Auswahl der Basisfamilie. Die Heldenimplementierungen für Bindender Schnitt und Riposte nicht direkt als NPC aufrufen. Pro Akteur Fehlschlagfenster, Abklingzeit, Waffenverzauberung, Mana und Reaktionsreservierung führen. Ketzerjäger gibt nur einen Probenbonus. Keine zusätzliche Reaktion und keine automatische Unterbrechung. Bestehende Regeln der Nullzone einschließlich Unterdrückung eigener Zauber, Sicht, Reichweite und Stärkegrenzen beachten. Sonderbegegnungen brauchen eine vertrauenswürdige Zuordnung. Persistenz von Familien-ID, Varianten-ID und Ausrüstung beim Laden prüfen.

**P1 – Kochendes Blut.** Die Fusion Blutpakt + Funke und ihre spätere Nexus-Forschung sind als Design hinterlegt. Keine neue Grundkern-ID. Ein Feld Abzug ist bei Bewegung 3 genau 2. Der aktuelle Gegnerpfad für slowed kann pauschal auf 1 setzen. Für die Sperre aktiver Spezialtechniken keine pauschale Stille verwenden. Einen Wurf pro getroffenem Ziel, Dauer bis zum Ende des nächsten Zielzugs, Auffrischen ohne Stapeln und Save/Load prüfen.

**P1 – weitere Familien.** Widerruf von Beschwörungen, Trugbildangreifer, Totemtick vor Ablauf, Geisterschaden, begrenzte Naturstapel und eigene Ressourcen benötigen echte Kampf- und Wiederaufnahmetests. Die Waffenwahrscheinlichkeiten niemals umverteilen, wenn ein Pfad gesperrt ist. Erzeugte Gegenstände anhand der UID höchstens einmal ausgeben.

**P2 – Darstellung.** portrait-manifest.json reserviert alle 42 Varianten-IDs ohne neue Bildzuordnung. IMGS enthält generische Magierporträts. Für eine individuelle Zuordnung fehlen noch Prüfung und Renderer-Anschluss. Bestehende spezifische Bilder und Boss-Priorität bewahren. Browserabnahme ausstehend.
