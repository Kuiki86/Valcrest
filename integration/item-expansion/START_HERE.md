# Valcrest Item Expansion RC11 – Übergabe an Claude

**Status: Teilübergabe.** Das vollständige lokale Paket `Valcrest_RC11_Claude_Uebergabe.zip` muss noch in diesen Ordner entpackt und hochgeladen werden. Die ZIP-Datei und ihre 97 WebP-Grafiken sind noch nicht im Repository. Nicht als vollständig integriert behandeln.

## Arbeitsanweisung
Nach Upload zuerst `Items_Aktuell.json`, `Mechaniken/Autorenfreigabe.md`, `Asset_Manifest.json` und `Mechaniken/RC11_Beispielcode.md` lesen. Komplexe Sondermechaniken aus `Mechaniken/Historisch/Quellen/Zusatzregister.md` übernehmen. RC11 > RC10 > RC7; historische Kataloge nicht zusätzlich importieren. Bestehende Resolver erweitern, kein paralleles Spielsystem. 108 Konzepte: A 23, B 24, C 30, D 10, F 11, H 10. A03 und Blöcke E/G/I ausgeschlossen.

## Verbindliche Autorenentscheidungen
- B15 Distanzschwelle 4 auf 5x5, später 5; Trefferchance relativ -30%, Schaden +50%.
- A19 +1 Initiative; bei eigener Initiative höchstens halb so groß wie gegnerische ein Zusatzangriff, gleitender Abstand mindestens drei Runden.
- D01/B03 Messingkoloss als Leiter zulassen; direkte Nachbarschaft erzeugt 2W6 arkanen Startschild.
- F03 geheime 5%-Betäubung ausschließlich neben D01. Neuer Name Donnermorgenstern von Messingstadt; ID und Mechaniken unverändert, keine automatische Änderung der Waffenklasse.
- B01 12 Gold, feste Grund-RK 4 ohne Seltenheits-RK-Bonus.
- Geheime Eigenschaften wirken vor Entdeckung; Anzeige getrennt speichern.

## Grafiken
97/108 lokal zugeordnet, 384x384 WebP. Fehlend A07/A08 und H01/H02/H04–H10. A04 vorläufiger Ringreaktor, A22–A24 zugeschnittene Beschriftungen beim Einbau visuell prüfen. D07 gemeinsame Grafik für zwei Instanzen. Für fehlende Motive vorhandenen Platzhalter verwenden. Keine verworfenen Doppelrenderings übernehmen.

## Integrationsprüfung
80 bisherige isolierte Referenztests laut RC11-Protokoll; keine Enginefreigabe. Host-Mapping, IDs, geometrische Regeln, Persistenz, Reaktionsbudgets, atomare Ressourcen, NPC-Autonomie und Laufzeittests prüfen. F05 benötigt Mehrkammer-Munition; Wahnzustand isolieren und echten Spielstand schützen. Keine eigenmächtige Balanceänderung. Erst nach vollständigem Upload und Audit integrieren. Kein Merge durch ChatGPT; dieser Branch enthält bislang nur Dokumentation.
