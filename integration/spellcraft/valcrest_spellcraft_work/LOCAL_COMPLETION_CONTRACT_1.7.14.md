# Valcrest Spellcraft 1.7.14 · Welle 2

Stand 13.12.2026. Beschlüsse 06–10 und Prüfpunkte B1–B5. Der Vertrag 1.7.13 gilt ergänzend. Die Umsetzung ist lokal. Der Host bleibt für die Freigabe der Spielaktionen und die gemeinsame Speicherung verantwortlich.

## B1 · Arkane Waffenschöpfung

Die Beschwörung nutzt weiter die kanonischen Manakosten. Eine Sonderaktion ab IV verbraucht eine reguläre Aktion und kein Mana. Die bisherige gemeinsame Konstruktsteuerung erlaubt einen Befehl je Runde. Die nächste Sonderaktion ist bei Einsatz in Runde 1 auf IV in Runde 3 möglich, auf V in Runde 2. Der Zähler liegt beim Besitzer, damit eine zweite Waffe oder eine Neubeschwörung die Wartezeit nicht umgeht. Auch ein gültiger Fehlschlag verbraucht die Aktion. Ein ungültiger Antrag verwirft alle Änderungen. Eine Spaltungsrune lässt nur den getrennten Spaltungspfad zu. confirmAction kann den Sonderpfad nicht umgehen.

### Abstimmung und Darstellung

Die folgenden Zahlen sind lokale Entwurfswerte. Die Anteile beziehen sich je Ziel auf seinen eigenen bestätigten Standardwurf, abgerundet vor Schutz. Auf IV gelten 3W8, auf V 4W8. Die Summe der Koeffizienten beträgt höchstens 150 Prozent. Bewegung und Verschleiß verwenden einen niedrigeren Schadensanteil. Getrennte Trefferwürfe können unterschiedlich ausfallen. Die Prozentgrenze betrifft die Koeffizienten und den Erwartungswert.

| Form | Sonderaktion | Reichweite in Feldern | Prozent in Zielreihenfolge | Zusatzregel | Bildmotiv |
|---|---|---:|---|---|---|
| Schwert | Rundumschlag | 1 | 60 / 50 / 40 | beliebige Nachbarfelder | kreisende Runen |
| Großschwert | Spaltender Hieb | 1 | 95 / 55 | vorderer Halbkreis | doppelte Spaltwelle |
| Dolch | Präzisionsstich | 1 | 110 | +40 Prozentpunkte bei höchstens halben LP | Sternpunkt |
| Axt | Rüstungsspalt | 1 | 100 | bis 2 Haltbarkeit an einem angelegten Rüstungsteil | zerbrechende Sechsecke |
| Hammer | Wuchtschlag | 1 | 100 | bis 2 Felder Rückstoß | auslaufende Druckringe |
| Speer | Durchstoß | 2 | 100 / 50 | Linie von nah nach fern | Lanzenspur |
| Streitkolben | Erschütterung | 1 | 115 | +25 Prozentpunkte gegen wirksame Rüstung | pulsierender Steinkranz |
| Bogen | Fächerpfeile | 8 | 55 / 50 / 45 | bis 45 Grad beidseits der ersten Richtung | drei Kometenspuren |
| Armbrust | Durchschlagsbolzen | 8 | 90 / 60 | Linie von nah nach fern | durchgehende Bolzenspur |
| Sense | Sensenbogen | 2 | 70 / 45 / 35 | vorderer Halbkreis | Mondsichel |
| Kette | Fesselzug | 3 | 100 | bis 2 Felder heranziehen, Abstand mindestens ein Feld | einlaufende Gliederspirale |

Die Reichweite endet spätestens an der vom Host bestätigten Grenze. Der Host bestätigt Geometrie, Sicht, erlaubte Zielreihenfolge, Treffer und Würfel. Die lokale Prüfung kontrolliert zusätzlich Entfernungen, Ausrichtung, Zielzahl, eindeutige Ziele und den vorhandenen Schadenspfad. Für Bewegung wird nach tatsächlichem LP-Verlust die vorhandene Force Engine mit den bestätigten Widerstands- und Immunitätsdaten aus hit.hostCheck.force verwendet. Ausrüstungsschäden setzen ebenfalls tatsächlichen LP-Verlust voraus. armorId verweist auf ein gültiges Teil. Ohne lokalen Bestand ist die bisherige bestätigte externe Verschleißmeldung möglich. Der Erzähler erhält die eingetretenen Folgen in Reihenfolge.

combat_balance.json enthält die Werte und Motive. Nach Änderungen im Engineordner node audit_balance14.js --sync --write ausführen. Die Prüfung gleicht Browser- und Node-Profile ab. BALANCE_1.7.14.md enthält die exakten Mittelwerte über alle Würfelergebnisse. Die VFX-Brücke liefert individuelle Motive an den Renderer. Fertige Animationen und subjektives Balancing im Hauptspiel stehen aus.

## Korrosion und Auren

equipment_engine.corrode arbeitet mit vorhandenen Einträgen in state.equipment nach Objekt-ID. Der Host ordnet den echten Gegenstand und den bestätigten Auslöser zu. spell, alchemy, creature und environment verwenden denselben Pfad. Gleiche Anfragen mit stabiler ID sind wiederholbar. Pro neuer Anwendung steigt die Stufe bis V und die Dauer beginnt erneut bei drei Runden. Das Auffrischen der Dauer ist eine Designannahme.

Am Rundenwechsel wird die maximale Haltbarkeit mit 2 Prozent je Stufe und dem verbleibenden Wirkungsanteil multipliziert. Erst danach wird aufgerundet und auf die Resthaltbarkeit begrenzt. Normal zählt 0 Prozent Schutz, resistent vorläufig 50 Prozent. Verzauberung und Schutzwirkung addieren sich bis höchstens 100 Prozent. Die Reduktion betrifft den Verschleiß. Der temporäre RK-Abzug beträgt einen Punkt pro Stufe bis zur Untergrenze null je Teil. Bei null Haltbarkeit bleibt der Eintrag unbrauchbar erhalten. Kein automatisches Reparieren. equipment.changed meldet nur tatsächlichen Verlust.

aura_engine.defense erwartet die RK ohne Ausrüstung und Auren. Die Funktion addiert die nutzbaren Rüstungsbeiträge und die stärkste Schutzaura. modifiers berechnet für jeden Typ die stärkste wirksame Quelle erneut. Der Host liefert beim Abfragen die vollständige aktuelle Quellenliste einschließlich schwächerer Quellen und bestätigt Beziehung und Erreichbarkeit. Position, Tod und Nullzone werden dabei lokal ausgewertet. Für Betreten und Verlassen resolve mit refresh melden. Der Host muss die Abfrage vor der Trefferprobe einbinden. Kein zweiter Trefferwurf. Zeit außerhalb des Kampfes, reale Ausrüstung, Reparatur und automatische Weltquellen liegen beim Hauptspiel.

## B2 · Zustände

treatment_engine.cleanse prüft Ziel, Status-ID, ursprüngliche castId und bezahlten Erfolg. poisoned benötigt antidote, diseased treat, magicalInfection purify und seuchenfluch sowie cursed dispel. powerfulCurse benötigt zusätzlich curseBreakConfirmed. Der Seuchenfluch bleibt wegen seiner Fluchart dem Bann zugeordnet. Reine LP-Heilung ändert keine Zustände. Für kombinierte Behandlungen muss der Host ein erlerntes Profil, die erlaubten Methoden und die betroffenen Instanzen bestätigen. Erst nach vollständiger Prüfung entfernt die Engine die Instanzen mitsamt ihren Zeitgebern. Kein neues Rezept oder Rang wurde festgelegt.

## B3 bis B5 · Grenzfälle

- Tiersprache prüft im Kampf zusätzlich doppelte Tieridentitäten und die Zuordnung der Persönlichkeit. Der Weltdialog lehnt Selbstgespräche und unpassende Identitäten ab. Die bestehende Freigabe einzelner Erinnerungen bleibt erforderlich.
- Brennauge prüft nach dem Umweltaufruf eine aktive Lichtzone am Ziel oder das brennende Zielobjekt. Eine falsche Position verwirft die Aktion. Die lokalen Tests verwenden einen simulierten Umweltadapter. Eine beschädigte Struktur öffnet kein Schloss.
- Totenweihe und Leichenexplosion wurden in beiden Reihenfolgen mit Speichern und Laden geprüft. Nur die erste gültige Aktion hat Erfolg. Nach Gegengift tritt beim nächsten Zug kein alter Giftschaden ein. Die Krankheit bleibt separat bestehen. Die zwei elementaren Varianten sind für Welle 3 vorgesehen.

## Übergabe

Änderungen nur nach erfolgreicher Revisionsprüfung übernehmen. Wiederholte Anfragen niemals erneut als Ereignisse ausliefern. Tatsächliche Inventare, Sichtrechte, persistente Hauptspielstände und Endgeräte sind noch separat zu prüfen. GitHub blieb unverändert.
