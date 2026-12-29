# Valcrest – NPC Encounter 2.0
## Abnahmecheckpoint A: NPC-001 bis NPC-012 (27.12.2026)

Status: 12 von 80 Archetypen designseitig abgenommen; keine Implementierung, kein Merge, keine Live-Freigabe erfolgt. Normale Gegner zuerst; Elite und Boss separat später. Nächster Entwurf NPC-013 Bogenschütze.

## Globale Regeln und Integration
- Gegnerprofil (Archetyp), Spezies, Fraktion, Rang und konkreter Encounter separat; persistente Identität, Ausrüstung, Verhalten und Beute. Normal/Elite/Boss nicht mit Klasse verwechseln.
- Bestehende Engines nutzen: Combat Balance, Martial Arts, Spellcraft, Reaction/Interrupt, globaler Status-, Schutz-, Wahrnehmungs-, Blickrichtungs-, Aggro-, Inventar-, Beute-, Echo-, DM-, Fraktions-, Bestiariums- und Lock-and-Seal-Mechanismus. Keine parallelen Mechaniken. Vor Implementierung tatsächliche Schnittstellen prüfen; Rollen/Fähigkeiten nur ausführen, wenn die Voraussetzungen erfüllt sind.
- RK-Neuregel (main, 26.12.2026): kein kostenloser Grund-RK-Wert; RK aus GES-Modifikator floor((GES-10)/2), Schild, Stufenbeitrag floor(Level/5) und weiteren legitimen Boni. Grenze 13+floor(Level/3). Überschuss als Schutzpunkte; getragene Rüstung zählt als Schutz, nicht RK. 10 % physische Reduktion pro Schutzpunkt, max. 70 %, gemäß bestehender Rundungs-/Mindestschadensregel. Keine pauschale Rang-RK. Im aktuellen Code ist die neue Rechnung spielerseitig; Gegner-Trefferauflösung und Ausrichtung der Angriffsoffsets müssen vor Migration abgestimmt und getestet werden. Kein blindes Absenken der alten Gegner-RK ohne Anpassung der Trefferformel. Negative temporäre RK-Modifikatoren nicht eigenmächtig begrenzen.
- Attribute und tatsächlich ausgerüstete Gegenstände bestimmen abgeleitete Werte. Die unten aufgeführten LP/Mana sind bestätigte Referenzwerte auf Level 1, keine bestätigte Levelskalierungsformel. Waffenschaden aus vorhandenen Gegenstandsdefinitionen und Attributsbonus, kein zusätzlicher pauschaler doppelter Angriffsschaden.
- Humanoide Varianten: bei Schlägern explizit bestätigt: Attribute ±2, LP ±10 %, unterschiedliche Ausrüstung, männliche/weibliche Varianten, Mut/Aggressivität. Als allgemeine Designrichtung, noch nicht für jeden Archetyp numerisch verbindlich festgelegt.
- Ausrüstungswahrscheinlichkeiten sind bedingt, falls angegeben; keine unzulässigen Waffenkombinationen. Ausrüstung und Beute müssen zueinander passen. Unverbrauchte Verbrauchsgegenstände können erbeutet werden, sofern profilseitig vorgesehen. Nicht vorhandene Gegenstände/Zauber nicht stillschweigend neu erfinden.
- Nichttödliche Duelle und Festnahmen verwenden eigene Abschlussregeln. Keine Todesbeute bei nichttödlichem Sieg.
- Abklingzeiten in Runden. Verbrauchsgegenstände erfordern tatsächlichen Bestand. Geteilte Reaktionsbudgets, keine rekursiven oder doppelten Trigger. Bei nicht spezifizierten Detailregeln (z. B. Radius, Dauer, SG, genaue Formeln) bestehende Regeln prüfen und offene Entscheidungen vor Umsetzung klären.
- Quellcodeanker: data/app/01-basis.js (AC/rkRoh/rkGrenze/schutzPunkte), data/combat-balance.js, data/app/04-kampf.js (mkEnemy, startCombat, enemyTurn), data/app/03-fortschritt-welt.js (Rollen/Bosse), data/app/02-speicher-dm.js (DM-Encounter), data/combat-enemy-tactics.js. Repo Kuiki86/Valcrest, main. Kein Commit in diesem Checkpoint.

## Referenztabelle Level 1
|ID|Name|STR|GES|KON|INT|WEI|CHA|LP|Mana|Basis-RK ohne Boni|Bewegung|Mindestbegegnungslevel (Vorschlag, soweit angegeben)|
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|001|Schläger|14|10|12|8|8|8|12|0|0|2|–|
|002|Bandit|12|14|12|10|10|10|14|0|2|2|–|
|003|Dieb|8|16|10|12|12|12|10|0|3|3|–|
|004|Stadtwache|14|12|14|10|12|12|16|0|1|2|–|
|005|Söldner|14|14|14|10|12|10|18|0|2|2|–|
|006|Ritter|16|12|16|10|12|14|22|0|1|2|5|
|007|Meuchler|10|18|10|14|14|10|14|0|4|3|4|
|008|Berserker|18|10|16|8|8|10|24|0|0|3|4|
|009|Pirat|12|14|12|10|12|12|15|0|2|3|2|
|010|Paladin|14|10|14|10|16|14|20|12|0|2|5|
|011|Speerkämpfer|14|14|12|10|12|10|16|0|2|2|2|
|012|Duellant|10|18|12|12|14|14|16|0|4|3|4|

## NPC-001 Schläger – ABGENOMMEN
Waffen: Fäuste 35 %, Holzknüppel 30 %, Dolch 20 %, improvisierte Waffe 15 %. Ursprünglicher Angriff +3 als Referenz, künftig aus globaler Berechnung. Reichweite 1 Feld, Größe 1x1.
Fähigkeiten: Wuchtschlag +50 % Schaden/CD3; Schubser 1 Feld/CD2; Sandwurf Blendung 1 Runde/CD4; Einschüchtern Widerstandsprobe Angst/CD5. Fäuste 1W4, Knüppel 1W6 als ursprüngliche Schadensreferenzen; tatsächliche Waffe maßgeblich.
**Nutzerergänzung Flaschenwurf:** 5 % besitzen eine Flasche; einmalig beim ersten Bewegen des Spielers, 50 % grundsätzliche Fehlwurfchance, bei Treffer 1W4 physisch, vor allen anderen Mechaniken, keine reguläre Aktion; Reaction Engine.
KI: Nahkampf, Einkreisen, Gruppenmut, einfache Umgebungsobjekte, keine Magie; Flucht/Kapitulation unter 25 % LP. Vorkommen Gosse, Hafen, Tavernen, Hinterhöfe, Kampfgruben. Begegnungen 1/2/3 Schläger, gemischt mit Dieben, Hinterhalt mit Meuchlern. Beute Kupfer, Knüppel, Kleidung, Leder, gelegentlich Nahrung/Alkohol.

## NPC-002 Bandit – ABGENOMMEN
Waffen: Kurzschwert 35 %, Dolch 25 %, Axt 20 %, Streitkolben 10 %, Speer 5 %, Kurzbogen 5 %; 20 % Schild bei geeigneter Einhandwaffe, überwiegend leichte Lederrüstung (Lederwams 1 Schutzpunkt). Holzschild +1 RK.
Fähigkeiten: gezielter Hieb +2 Angriff/CD3; Finte -2 Ziel-RK bis nächster eigener Zug/CD4; Beinschnitt Waffenschaden + Verlangsamung 2 Runden/CD4; Rückzugsschritt 1 Feld/CD3; schmutziger Trick Blendung 1 Runde/CD5.
Passiv: Rudeltaktik +1 Angriff bei weiterem Banditen am Ziel; Selbsterhaltung Flucht/Kapitulation unter 30 % LP; nutzt Hinterhalt-/Schleichmechanik.
KI: flankieren, Deckung, Fernkampf Abstand, defensiver Wechsel, koordinierte Gruppe. Vorkommen Gosse, Hafen, Kanalisation, abgelegene Straßen. Beute getragene Waffen, Kupfer/Silber, Leder, gelegentlich Diebesgut.

## NPC-003 Dieb – ABGENOMMEN
Waffen: Dolch 60 %, Kurzdolch 20 %, Wurfmesser 10 %, unbewaffnet 10 %. Leichte Kleidung oder Leder, 0–1 Schutzpunkt.
Fähigkeiten: hinterhältiger Stich +1W4 bei Flankierung/CD3; Sandwurf Blendung 1 Runde/CD4; Rauchbombe einmalig (10 % Ausrüstungschance), temporäres Rauchfeld; gewandter Rückzug bis 2 Felder ohne Gelegenheitsangriff/CD3; einmaliger Taschendiebstahlversuch kleiner Geldbetrag.
Passiv: 10 % zusätzliche Ausweichchance; erhöhte Fluchtbereitschaft unter 40 % LP; verdeckte Positionen, Schatten, Ablenkung.
KI: Flanken, Hit-and-run, Rauch/Dunkelheit, Flucht; gestohlenes Geld bei Sieg zurück, bei Flucht des Diebs kann es verloren gehen. Vorkommen Gosse, Gildenring, Hafen, Markt, Tavernen. Beute Dolche, Wurfmesser, Kupfer, Dietriche, Diebesgut.

## NPC-004 Stadtwache – ABGENOMMEN
Waffen: Speer 40 %, Kurzschwert 30 %, Hellebarde 15 %, Streitkolben 10 %, Armbrust 5 %. Rüstung Leder 50 %, Kette 40 %, Platte 10 % (nur level-/ortsgerecht); Schild 60 % bei geeigneter Einhandwaffe.
Fähigkeiten: Schildstoß 1W4 und 1 Feld zurück/CD3; Waffenparade +2 RK gegen nächsten Angriff/CD3; Entwaffnen Gegenprobe/CD5; Festhaltegriff Stärke-Gegenprobe, Bewegung verhindert 1 Runde/CD4; Wachruf verfügbare Verstärkung einmalig; Abwehrstoß bei Annäherung mit geeigneter Stangenwaffe/CD3.
Passiv: Disziplin +2 Widerstand Furcht/Einschüchterung; Schildformation +1 RK bei benachbarter schildtragender Wache, nicht stapelbar; Gesetzeshüter bevorzugt Festnahme.
KI: schützt Wachen und Unbeteiligte, Formation, Fluchtwege abschneiden, Verstärkung, Rückzug/Kapitulation; tödliche Bedrohungen ohne Festnahmeabsicht. Festnahme: Ergeben/Fliehen/Kämpfen; Anbindung an vorhandenes Verbrechen/Ruf/Gefängnis, sofern vorhanden. Niederlage nicht automatisch Tod.
Vorkommen Tore, Hauptstraßen, Märkte, Kasernen, Stadtpatrouillen.
**Nutzerergänzung Beute:** Kupfer bis Silber, einfache bis gute tatsächlich getragene Waffen, Schlüssel zu städtischen Truhen/Türen; DM bestimmt Zuordnung, persistent, Lock and Seal. Keine normale Todesbeute bei bloßer Festnahme/Niederlage.

## NPC-005 Söldner – ABGENOMMEN
Waffen: Langschwert 25 %, Streitaxt 20 %, Kurzschwert 15 %, Kriegshammer 15 %, Speer 10 %, Zweihänder 10 %, Armbrust 5 %. Rüstung Leder 30 %, Kette 50 %, Platte 20 %, levelgerecht. Schild 40 % bei passender Einhandwaffe, Heiltrank 15 %.
Fähigkeiten: Finte -2 RK/CD4; Wuchtangriff +50 % Schaden/CD3; Riposte bei Fehlschlag/CD3; defensive Haltung +2 RK bis eigener nächster Zug/CD3; Rüstungsbrecher -1 Schutzpunkt/CD5; gezielter Angriff +2 Treffer/CD3. Passende vorhandene Waffentechnik nach Waffenkategorie; nicht alle Fähigkeiten in jeder Variante.
Passiv: Kampferfahrung +2 Initiative; Kampfgeist +2 Furchtwiderstand; Opportunist bevorzugt geschwächte Ziele; käufliche Loyalität (Bestechung, Rückzug/Auftrag verlassen).
KI: Flanke, Deckung, Nah-/Fernkampf, Unterbrechung, Heiltrank unter 40 %, defensiv bei niedrigen LP, Verhandlung/Flucht/Kapitulation.
Optionaler Auftrag: Auftraggeber, Ziel, Bezahlung, Loyalität, Auftragsbrief; Hinweise auf Hintermänner/Nebenhandlungen.
Vorkommen Gildenring, Hafen, Kronhügel, Karawanen/Eskorte, Anwesen, Geheimaufträge. Beute Kupfer/Silber/selten Gold, getragene Waffen, Rüstung, ungenutzte Tränke, Auftragsbriefe, begründete Schlüssel.
**Nutzerergänzung:** Fernkämpfer Spezialmunition, abhängig vom Level, situationsabhängiger Einsatz, unverschossene Munition erbeutbar.

## NPC-006 Ritter – ABGENOMMEN
Waffen: Langschwert 35 %, Zweihänder 20 %, Kriegshammer 15 %, Hellebarde 10 %, Streitkolben 10 %, Lanze 10 %. Platte 70 %, Kette 30 %, Schild bei Einhandwaffe 80 %, Heiltrank 25 %, Wetzstein 10 %. Varianten Schildritter (Schutz), schwerer Ritter (Wucht/Rüstungsbruch), Lanzenritter (Reichweite/Reaktion), Duellritter (Parade/Konter).
Fähigkeiten: kraftvoller Hieb +1W8/CD4; Meisterparade +3 RK gegen nächsten Angriff/CD3; Riposte/CD3; Schildwall 50 % eingehender Schaden bis eigener nächster Zug/CD5; Entwaffnen Gegenprobe/CD5; Sturmangriff Bewegung+Zusatzschaden/CD4; Rüstungsbrecher -2 Schutzpunkte/CD5. Bis zu drei passende vorhandene Waffentechniken; keine Doppelimplementierung.
Passiv: +3 Widerstand Furcht; levelabhängige Waffenmeisterschaft; Rüstungsgewöhnung keine zusätzliche Bewegungsstrafe allein durch schwere Rüstung; geringe Fluchtwahrscheinlichkeit; Zweiter Atem einmalig 1W10+Level unter 30 % LP, Aktion.
**Nutzerergänzung Vergeltungseid:** Wenn ein Ritter stirbt, erhält der Verursacher des tödlichen Schadens (Spieler, Konstrukt, Freund, Tiergefährte, ggf. beschworenes Wesen) höchste Aggro bei überlebenden verbündeten Rittern; gültige erreichbare Ziele, keine freie Aktion/Verschiebung.
KI: kontrollierter Nahkampf, offensiv/defensiv, Schutz, Reaktionen, Unterbrechen, je nach Persönlichkeit Kapitulation akzeptieren, keine Sandwürfe. Encounter Ehrenduell, Turnier, Schutz/Eskorte, Fraktion, Festnahme, abtrünniger Ritter. Vorkommen Kronhügel, Mauer, Kaserne, Adel, Turnier, Wachposten. Beute Silber/Gold, getragene gute–seltene Waffen, Rüstung/Schild, Tränke, Wappen/Siegelringe/Schlüssel, Befehle/Briefe, evtl. Waffentechnik-Hinweise. Nichttödliche Duellregeln.

## NPC-007 Meuchler – ABGENOMMEN
Waffen: zwei Dolche 35 %, Dolch 25 %, Kurzschwert 15 %, Wurfmesser 15 %, Handarmbrust 10 %. Leichte Leder-/Schattenrüstung. Gift 50 %, Rauchbombe 35 %, Blendpulver 20 %, Spezialmunition bei Fernkampf 40 %, Heiltrank 10 %.
Fähigkeiten: Meuchelstich +2W6 bei unentdecktem Treffer einmalig; Doppelstich 2x75 %/CD4; Sehnenschnitt Schaden+Verlangsamung 2R/CD4; blutender Schnitt Blutung 3R/CD3; Schattenrückzug bis 3 Felder ohne Gelegenheitsangriff/CD4; Tarnung bei Deckung/CD5; Rauchbombe Verbrauch.
Passiv: kritischer Treffer natürliche 19/20; Hinterlist +1W4 bei Flankierung (nicht zusätzlich zu Meuchelstich); +2 Wahrnehmung gegen Versteckte; 15 % zusätzliches Ausweichen; Giftkenntnis.
**Nutzerergänzung Hinterhältiger Angriff:** Erfolgreicher Nahkampftreffer in Rücken garantiert kritisch; Trefferprobe bleibt; bestehende Blickrichtung; kein mehrfacher Krit-Multiplikator.
Hinterhalt nur bei geeigneter Lage, unentdeckt beim ersten geeigneten Angriff Bonus, entdeckt kein Meuchelstichbonus; Wahrnehmung/Magiesicht/Licht/Geräusch/Fähigkeiten. Varianten Klingenmeuchler, Giftmeuchler, Fernkampfmeuchler, Schleicher; normal ohne eigene Magie.
KI: verletzliche Einzelziele, schwere Verteidiger meiden, Deckung/Schatten/Rauch, Flanke, Gifte/Munition, zurückziehen/tarnen, Flucht <25 %, Rauch bei Flucht. Vorkommen Gosse, Gildenring, Dächer, Kanalisation, Adel, Verstecke. Beute Kupfer–Gold, getragene gute Waffen, ungenutzte Gifte/Spezialmunition, Rauch/Blendpulver, Auftragsbrief, Schlüssel, Hinweise Stille Klinge.

## NPC-008 Berserker – ABGENOMMEN
Waffen: Zweihandaxt 35 %, Zweihammer 25 %, Zweihänder 15 %, zwei Einhandäxte 15 %, schwerer Knüppel 10 %. Keine Rüstung 45 %, Leder 45 %, Kette 10 %, kein Schild; 10 % Krafttrank.
Raserei (Stufen ersetzen einander): >75 % LP normal; <=75 % +15 % Schaden; <=50 % +30 % Schaden, -1 RK; <=25 % +50 % Schaden, -2 RK, +1 Bewegung.
Fähigkeiten: brutaler Hieb +1W8/CD3; Wirbelangriff alle angrenzenden Feinde 75 %/CD4; Kriegsschrei Furcht-Widerstandsprobe Umkreis/CD5; Sturmangriff Zusatzschaden/CD4; Erschütterung Schaden/mögliche Betäubung/CD5; zerreißender Hieb Blutung 2R/CD4.
Passiv: Schmerzunterdrückung 30 % Resistenz Betäubung/Verlangsamung; gewöhnliche Furchtimmunität <=50 %; keine freiwillige Flucht/Kapitulation <25 %; Kampfrausch beim Kill feindlicher Einheit +15 % Schaden 2R, nicht stapelbar.
Varianten Axtberserker (Blutung), Hammerberserker (Betäubung/Wucht), Blutberserker (schnell/Raserei). KI höchster Aggro, stürmt, Flächenangriffe, ignoriert normale defensive Positionierung, Konstrukte/Tiergefährten bei Aggro, keine Flucht bei Blutraserei. Vorkommen Gruben, Söldner, Barbaren, Orks, Kriegskulte. Beute Kupfer–Silber, getragene Waffen, Leder/Rüstung, ungenutzte Tränke, Stammesabzeichen/Trophäen, evtl. Wut-/Wuchttechnik-Hinweise.

## NPC-009 Pirat – ABGENOMMEN
Waffen: Entersäbel 30 %, Kurzschwert 20 %, Dolch 15 %, Enteraxt 15 %, Pistole 10 %, Armbrust 10 %. Stoff/Leder. Zweitwaffe Pistole bei Nahkämpfern 15 %, Wurfmesser 20 %, Rum 25 %, Enterhaken 15 %, Blendpulver 15 %, Spezialmunition bei Fernkämpfern 25 %.
Fähigkeiten: Säbelhieb +1W4/CD3; dreckiger Tritt Stoß 1 Feld/CD3; Pistolenschuss nach Nachladeregel; Enterhaken zulässiges Ziel 1 Feld heranziehen/CD4; Wurfmesser/Blendpulver (Blendung 1R) Verbrauch; Rum +2 Waffenschaden/-1 RK 3R einmalig.
Passiv: Seefest +2 Widerstandsprobe erzwungene Bewegung/Gleichgewicht; +1 Angriff auf Schiff/in Hafenarena; +1 RK bei verbündetem Kapitän; Beutegier (Bestechung bei geringer Loyalität).
Pistolengruß: bei Zweitwaffenpistole einmalig erste geeignete sichtbare feindliche Bewegung, geladen und freie Sicht, regulärer Treffer/Schaden, Munition verbraucht, dann Nahkampfwaffe, erneut erst nach Nachladen.
Varianten Enterpirat, Piratenschütze, Deckschläger, Seeschurke. KI Gruppen, Kanten, Fässer/Seile/Netze, erhöhte Schussposition, Spezialmunition, Flucht/Kapitulation <30 %; Moral sinkt bei Tod Kapitän. Encounter Enterkampf, Hafenüberfall, Schmugglerversteck, Lager, Geiselnahme, Schatzsuche, Handelsschiffüberfall. Beute Kupfer–Gold, getragene Waffen, Restmunition, Rum/Proviant, Schiffsschlüssel, Frachtpapiere/Schmugglerlisten, selten Schatzkarte mit persistentem DM-Fundort.

## NPC-010 Paladin – ABGENOMMEN
Zauberattribut WEI. Waffen: Langschwert 30 %, Streitkolben 25 %, Kriegshammer 20 %, Zweihänder 15 %, Speer 10 %. Platte 60 %, Kette 40 %, Schild bei Einhandwaffe 85 %, geweihtes Wasser 50 %, heiliges Symbol 100 %, Heiltrank 20 %, Manatrank 15 %.
Fähigkeiten: Segensklinge, heiliges Licht, Handauflegung, göttlicher Schild, Exorzismus, Reinigung, Schutzsegen, Schildstoß, Waffenparade. Auswahl aus bestehenden Spellcraft-Kernen nach Level/Spezialisierung (Manakosten/Ränge/Konzentration/Unterdrückung nativ).
Passiv: +3 Widerstand Furcht/geistige Kontrolle; geweihte Präsenz +1 Weisheitsbonus auf Widerstand naher Verbündeter; 20 % Schattenresistenz; Beschützerinstinkt; Letztes Gebet einmalig 1W8+Level Heilung <25 %, Aktion, nicht bei magischer Unterdrückung.
Opferbereitschaft: benachbarter Verbündeter angegriffen, 30 % Auslösung, max. 1/Runde, übernimmt 50 % eingehenden Schaden, bestehende Reaktion/Schutz, keine rekursive Weiterleitung.
Varianten Lichtstreiter, Tempelwächter, Exorzist, Heiliger Hüter. Einer der 12 bestehenden Gottheiten zugeordnet; Elemente/Zauber, Ehrenkodex, Fraktion, Segnungen, Dialog, Gegnerwahl gemäß kirchlichen Lehren/Liber Duodecim.
KI heilt/schützt, priorisiert passende Untote/Dämonen, reinigt, spart Mana für Heilung, ohne Mana Ritter, Kapitulation je Kodex, kein Gift/Meucheln. Vorkommen Tempelviertel, Heiligtum, Kloster, Gräber, Pilgerwege, religiöse Expedition. Beute Silber–Gold, getragene gute–seltene Waffen/Rüstungen, heilige Symbole/Wasser, Resttränke, Schriften, Tempelschlüssel, evtl. Zauber/Talent-Hinweis; Fraktions-/Religionseffekte.
**Nutzerergänzung:** 3 % Echo-Dropchance auch bei normalen Paladinen, nur passende Licht-/heilige Magie aus bestehendem Echo-Katalog, keine Doppelbelohnung, bestehendes Erwerbssystem.

## NPC-011 Speerkämpfer – ABGENOMMEN
Waffen: Speer 40 %, Langspeer 25 %, Hellebarde 20 %, Pike 10 %, Kriegsgabel 5 %. Leder 50 %, Kette 40 %, Platte 10 %, geeigneter Schild 40 %, Dolch Zweitwaffe 20 %, Wurfspeer 20 %. Reichweite bis 2 Felder nach Waffe.
Fähigkeiten: gezielter Stoß +2 Treffer/CD3; Durchbohren Waffenschaden+Blutung 2R/CD4; Abwehrstoß Reaktion bei Annäherung/CD3; Rundschlag erreichbare benachbarte Feinde 75 %/CD4; Niederringen Gegenprobe/CD4; Distanzstoß Schaden+1 Feld zurück/CD3; Speerwurf Verbrauch.
Speerbarriere vorbereitete Haltung: beim Betreten Waffenreichweite, max. 1 Reaktionsangriff/Runde; +50 % Schaden bei Annäherung >=2 Felder im Zug; bei Treffer laufende Bewegung endet außer geschützte Ziele; verbraucht Haltung.
Passiv: Distanzhaltung +1 RK gegen Nahkampfangriffe solange nicht unmittelbar benachbart; Speerformation +1 Angriff bei benachbartem Speerkämpfer, nicht stapelbar; Großwild +15 % gegen mehrfeldrig; Standfestigkeit +2 Widerstandsprobe gegen Stoß.
**Nutzerergänzung Fester Stand:** frontal nicht durch Schubser/Sturmangriff verschiebbar; Schaden/andere gültige Zustände bleiben; Flanke/Rücken weiterhin möglich (+2 Widerstand), Blickrichtung bestehend; Schutz temporär bei Entwaffnung/Niederwerfen/Betäubung weg; magische Kraft-/Gravitationseffekte nach ihren vorhandenen Regeln.
Varianten Schildspeerkämpfer, Pikenträger, Hellebardier, Speerwerfer. KI Reichweite halten, zurückweichen, hinter Schild, Engstellen/Reihe, Abwehr vorbereiten, Großwild, Flucht/Kapitulation. Vorkommen Mauer, Kaserne, Tore, Karawane, Söldner, Jagd, Formationen. Beute Kupfer–Silber, getragene Stangenwaffen, Schild/Rüstung, ungeworfene Speere, evtl. Technikhinweise, Abzeichen/Befehle.

## NPC-012 Duellant – ABGENOMMEN
Waffen: Rapier 35 %, Langschwert 25 %, Säbel 20 %, Kurzschwert 15 %, zwei Dolche 5 %. Verstärkte Kleidung 40 %, Leder 50 %, Kette 10 %. Parierdolch bei geeigneter Waffe 25 %, kleiner Schild bei Einhandwaffe 20 %, Heiltrank 15 %.
Fähigkeiten: Finte -2 Ziel-RK bis nächster eigener Zug/CD3; Präzisionsstich +3 Angriff/CD3; Meisterparade +3 RK gegen nächsten Angriff/CD3; Riposte bei Nahkampffehlangriff/CD2; Ausfallschritt bis 2 Felder+Angriff/CD4; Entwaffnen Gegenprobe/CD5; Doppelfinte 2x75 %/CD5.
**Nutzeränderung Rückwärtsschritt:** nach jedem zweiten Angriff eine kostenlose Rückwärtsbewegung um 1 Feld ohne Gelegenheitsangriff, ersetzt bisherige CD2-Regel. Nur bei legalem Zielfeld und zulässiger Bewegung. Zählweise (Doppelfinte/zusätzliche Reaktionen) vor Implementierung eindeutig ausarbeiten; keine Doppeltrigger.
Kampfanpassung nur gegen beobachtetes Duellziel: Runde1 kein Bonus; Runde2 +1 Angriff; Runde3 +1 Angriff/+1 RK; ab Runde4 +2 Angriff/+1 RK. Zielwechsel beginnt von vorne; bei Blendung/Betäubung kein Fortschritt.
Passiv: Fechtmeister natürliche 19/20 kritisch; 15 % zusätzliche Ausweichchance; Einzelkämpfer +1 RK wenn genau ein Feind unmittelbar benachbart; Konterinstinkt 25 % nach durch RK/Parade abgewehrtem Nahkampfangriff, max. 1/Runde, geteiltes Riposte-Budget; Flanken gefährden ihn (kein zusätzlicher numerischer Malus bestätigt).
Varianten Fechtmeister, Schwertmeister, Klingentänzer, Doppelklingenfechter. KI Duellziel, Blickrichtung, Einkesselung vermeiden, Finte/Angriff/Parade/Riposte, Ausfall/Rückschritt, Aufgabe. Encounter Ehrenduell, Turnier, Rivalenherausforderung, bezahlter Duellkämpfer, Leibwache, Lehrmeister; nichttödlich auch Entwaffnung/Kapitulation/Aufgabe. Vorkommen Kronhügel, Gildenring, Fechtschulen, Turnier, Adel, Arenen. Beute Silber/evtl. Gold, getragene gute–seltene Waffen, Parierdolch/Schild, Resttränke, Wappen/Siegel, Duellurkunde/Herausforderung, selten Technikschrift/Hinweis.

## Übergabe und nächste Schritte
1. Profile A vollständig abgenommen; Nutzerergänzungen haben Vorrang. Keine Live-Freigabe.
2. Quellcode-Audit der vorhandenen Waffen/Zauber/Status/Aggro/Reaction- und RK-Schnittstellen vor tatsächlicher Umsetzung. Abgeleitete Werte, Levelskalierung, Kampfbeitrag/Beute, Cooldowns und Sondertrigger deterministisch testen.
3. Fortsetzen mit NPC-013 Bogenschütze, 014 Armbrustschütze, 015 Jäger, 016 Hextech-Schütze, 017 Fallensteller, 018 Wurfwaffenkämpfer. Danach C (19–34), D (35–45), E (46–55), F (56–65), G (66–72), H (73–80), Elite/Boss separat.
4. Abnahmefortschritt: 12/80 = 15 %. 
