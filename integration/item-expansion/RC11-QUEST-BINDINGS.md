# RC11 – Legendäre Questgegenstände: Bindung, Wahl und Midnight Obscura

Stand 07.12.2026. Quelle der Bindungen: `integration/item-expansion/v1.5/05_erwerb_hostabgleich.csv` (Spalten `quest_kandidat`, `abschluss_kandidat`, Analyse vom 04.12.2026). Alle Anker und Abschluss-Keys sind gegen `data/sq.js` geprüft (Test `tests/rc11-quest-bindings.cjs`).

## Regeln (umgesetzt)

- Alle 39 legendären RC11-Gegenstände sind questexklusiv (`questExclusive` in `data/rc11-rules.js`). `acquisitionCandidates` schließt sie für Händler und Zufallsbeute aus. Bereits gecachte Ladenbestände werden beim Öffnen bereinigt. Gegenstände in bestehenden Spielständen bleiben erhalten.
- Vergabe nur beim dokumentierten Abschluss der Nebengeschichte, im einmaligen Belohnungszweig von `sqFinish` (`x.rw`). Bestehende Questbelohnungen bleiben unverändert.
- Ein Abschluss mit einem passenden Gegenstand vergibt ihn direkt. Mehrere passende Gegenstände: der Spieler wählt genau einen (Entscheidung des Autors, 07.12.2026). Die offene Wahl bleibt gespeichert (`S.rc11Pend`) und ist über „Angebote heute“ erreichbar.
- Claim-Schutz `S.rc11Claim`: je Gegenstand (`i`) und je Abschluss (`q`). Kein Gegenstand doppelt, auch nicht über Obscura und Quest. Bereits besessene Gegenstände werden nicht erneut angeboten.
- Nur Gegenstände mit fertiger Mechanik (`canAcquire`) werden angeboten. Gesperrte bleiben gesperrt, bis ihre Mechanik freigegeben ist.
- Midnight Obscura (Ort GIL-042, Gildenring laut Ortsregister): Nachtmarkt in der Nacht vom 13. auf den 14. jedes Ingame-Monats, 22 bis 6 Uhr. Ein Wurf pro Monat, gespeichert in `S.obscura`. Mit 2 % (`OBSCURA_RATE`) liegt ein nicht beanspruchter legendärer Questgegenstand zum RC11-Preis aus („extrem selten“ laut Autor; Wert ist ein Vorschlag).

## Bindungstabelle

| ID | Name | Primärweg | Quest | Abschluss | Erwerb freigegeben |
|---|---|---|---|---|---|
| IX-A04 | Nullpunktreaktor | quest | M06 „Die gebrochene Resonanz“ | harmonie („Die vollkommene Harmonie“) | ja |
| IX-A16 | Prismatischer Transformator | quest | M03 „Die Prüfung, die niemand bestand“ | offen („Die neue Prüfung“) | ja |
| IX-A24 | Chronometrischer Kondensator | quest | A03 „Das Schiff ohne Morgen“ | expedition („Das Expeditionsschiff“) | ja |
| IX-B03 | Exoskelett MK IV Messingkoloss | quest | G04 „Branns letzte Esse“ | vereint („Die vereinte Schmiede“) | ja |
| IX-B22 | Die Eiserne Unsterblichkeit | quest | K10 „Die Fahne im Schlamm“ | jeder Abschluss | ja |
| IX-B23 | Gewand des wandelnden Sternenhimmels | quest | M08 „Die Bibliothek der ungelebten Geschichten“ | frei („Ein offenes Ende“) | ja |
| IX-B24 | Rüstung des ungelebten Augenblicks | quest | A03 „Das Schiff ohne Morgen“ | expedition („Das Expeditionsschiff“) | ja |
| IX-C01 | Münze des letzten Glücks | quest | – | – | nein (Mechanik offen) |
| IX-C03 | Herz eines gefallenen Sterns | quest | – | – | ja |
| IX-C04 | Sanduhr der gestohlenen Sekunden | quest | A03 „Das Schiff ohne Morgen“ | expedition („Das Expeditionsschiff“) | ja |
| IX-C09 | Samen des ersten Baumes | quest | K09 „Der verdorrte Hain“ | gleichgewicht („Neues Gleichgewicht“) | ja |
| IX-C11 | Maske der tausend Gesichter | quest | G03 „Die Nacht der drei Masken“ | reform („Die kupferne Maske“) | nein (Mechanik offen) |
| IX-C13 | Spiegel der verschwiegenen Wahrheit | quest | K06 „Die Kammer ohne Zeugen“ | geloest („Die Wahrheit im Salon“) | nein (Mechanik offen) |
| IX-C16 | Würfel des unberechenbaren Schicksals | quest | – | – | ja |
| IX-C18 | Anker der Wirklichkeit | quest | A04 „Jenseits der neunten Tür“ | verbindung („Zwei Welten, ein Handschlag“) | ja |
| IX-C19 | Kelch des letzten Atemzugs | quest | M09 „Der Lehrling des Todes“ | wuerde („Die Würde der Toten“) | ja |
| IX-C21 | Krone der vier Elemente | quest | M01 „Fünf Häuser, ein Schicksal“ | vereint („Fünf Häuser, ein Schicksal“) | ja |
| IX-C25 | Kristall der wandernden Resonanz | quest | – | – | ja |
| IX-C28 | Schlüssel zur namenlosen Tür | quest | A04 „Jenseits der neunten Tür“ | verbindung („Zwei Welten, ein Handschlag“) | nein (Mechanik offen) |
| IX-C30 | Buch der ungelebten Leben | quest | M08 „Die Bibliothek der ungelebten Geschichten“ | frei („Ein offenes Ende“) | nein (Mechanik offen) |
| IX-D01 | Herz der Maschine | quest | M06 „Die gebrochene Resonanz“ | harmonie („Die vollkommene Harmonie“) | ja |
| IX-D03 | Truhe im Nichts | quest | A04 „Jenseits der neunten Tür“ | verbindung („Zwei Welten, ein Handschlag“) | ja |
| IX-D06 | Schachbrett des Strategen | quest | K04 „Der Eid der sechs Meister“ | versoehnt („Der Eid der Sieben“) | ja |
| IX-D09 | Polarisator der Materie | quest | M06 „Die gebrochene Resonanz“ | harmonie („Die vollkommene Harmonie“) | nein (Mechanik offen) |
| IX-D10 | Unvollendetes Vermächtnis | quest | M08 „Die Bibliothek der ungelebten Geschichten“ | frei („Ein offenes Ende“) | ja (Mechanik: Entscheidung 137) |
| IX-F01 | Eidbrecher | loot | K04 „Der Eid der sechs Meister“ | anerkannt („Respekt ohne Vergebung“) | ja |
| IX-F02 | Hungrige Witwe | loot | G03 „Die Nacht der drei Masken“ | reform („Die kupferne Maske“) | ja |
| IX-F03 | Donnermorgenstern von Messingstadt | quest | G04 „Branns letzte Esse“ | vereint („Die vereinte Schmiede“) | ja |
| IX-F04 | Letzter Horizont | quest | – | – | ja |
| IX-F05 | Drachenatem MK VII | quest | M04 „Hales sauberer Krieg“ | sicherheitsrat („Ein Rat für alle“) | ja |
| IX-F06 | Stab der elften Wahrheit | quest | M07 „Das fünfte Haus schweigt“ | offengelegt („Die versiegelte Liste“) | ja |
| IX-F07 | Lanze des unbewegten Berges | loot | K09 „Der verdorrte Hain“ | gleichgewicht („Neues Gleichgewicht“) | ja |
| IX-F08 | Seelenspalter | loot | – | – | ja |
| IX-F09 | Schild der tausend Gegenschläge | quest | K10 „Die Fahne im Schlamm“ | jeder Abschluss | ja |
| IX-F10 | Klinge der ungelebten Zukunft | quest | M08 „Die Bibliothek der ungelebten Geschichten“ | frei („Ein offenes Ende“) | ja |
| IX-F11 | Horizontbrecher MK IX | quest | G04 „Branns letzte Esse“ | vereint („Die vereinte Schmiede“) | ja |
| IX-H07 | Faden des sicheren Heimwegs | quest | G09 „Was unter unseren Füßen lebt“ | saniert („Ein sauberer Fluss“) | nein (Mechanik offen) |
| IX-H09 | Rabe aus schwarzem Glas | quest | M07 „Das fünfte Haus schweigt“ | geschuetzt („Das Recht zu schweigen“) | nein (Mechanik offen) |
| IX-H10 | Taschenuhr der verpassten Gelegenheiten | quest | A03 „Das Schiff ohne Morgen“ | expedition („Das Expeditionsschiff“) | nein (Mechanik offen) |

## Mehrfachbelegungen (Spieler wählt einen)

- M06:harmonie: IX-A04, IX-D01, IX-D09
- A03:expedition: IX-A24, IX-B24, IX-C04, IX-H10
- G04:vereint: IX-B03, IX-F03, IX-F11
- K10:alle: IX-B22, IX-F09
- M08:frei: IX-B23, IX-C30, IX-D10, IX-F10
- K09:gleichgewicht: IX-C09, IX-F07
- G03:reform: IX-C11, IX-F02
- A04:verbindung: IX-C18, IX-C28, IX-D03

## Offene Designentscheidungen

- Keine Questzuordnung dokumentiert: IX-C01, IX-C03, IX-C16, IX-C25, IX-F04, IX-F08. Autorentscheidung 08.12.2026: vorerst nur über Midnight Obscura, mit eigenem Wurf von 8 % pro Obscura-Nacht (einmal im Spielmonat, also etwa einmal im Spieljahr einer von ihnen); verankerte Gegenstände behalten dort ihre 2 %. IX-C01 bleibt gesperrt, bis seine Mechanik umgesetzt ist.
- F01, F02, F07, F08: Primärweg ist ein bestimmter Boss (Eidbrecher-, Unterwelt-, Bergwächter-, Seelenboss). Diese Gegner gibt es im Host nicht; vergeben wird über die dokumentierte alternative Questauflösung. Die Bossbeute aus Welle F ist zurückgenommen.
- Ort des Obscura: Ortsregister nennt Gildenring, der Erweiterungstext den Hafen-Zollhof. Umgesetzt nach Ortsregister.
- Die Questregister (`QUEST_REGISTRY.json` usw.) liegen nicht im Repository (bekannte Lücke T4). Die Bindungen sind deshalb als eigene Tabelle in den RC11-Regeln geführt und nicht in die generierte `data/sq.js` geschrieben.
- Epische Gegenstände mit Quest als Primärweg wurden in diesem Schritt nicht geändert.
