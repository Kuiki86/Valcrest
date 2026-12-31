# Warten auf den Erzähler, Magierlauf bis zum Ende der Hauptgeschichte

**Gebaut:** Wer beim Händler oder im Handwerk etwas tut, während der Erzähler schreibt, bekommt einen Hinweis; vorher wurde die Antwort verworfen („Spielzustand hat sich während der Anfrage geändert“). Das Fenster „Legendäre Belohnung“ zeigt vor der Wahl die Werte.

**Wo:** `U.dmWait` in `dm` (02) und `txUI` (01), `rc11PickText` (05). Test: `siegelsteine-browser`, Punkte 7 und 8.

**Fallen:** `txUI` erhöht die Revision. Sperren darf man nur während `dmSample`, nicht über `U.busy`, denn beim Anwenden der Antwort laufen selbst Transaktionen.

**Magierlauf (Züge 271 bis 350, Stufe 7 bis 13, Erzähler von Claude gespielt):** Funke als Strahl mit Spaltung und Verstärkung +2 kostet 4 Mana und zeigt ~71 Schaden (vorher ~21). Der Blob auf Stufe 7 (70 LP) fiel in 2 Runden, die Phasen 2 und 3 wurden übersprungen. Ein Boss auf Stufe 12 (109 LP) hielt 3 Runden und gab 17.737 EP.

**Danach entschieden (241):** Bosse halten an jeder Phasengrenze (`bossGrenzen`, `bossHaelt` in 04, Test `boss-blob`), die Rune Spaltung kostet 1 Mana. Neue Bosse mit `teile` (PR #526) werden automatisch erfasst.

**Offen:** nichts.
