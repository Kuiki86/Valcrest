# Bosse, Paket 2: Auswahl des Autors (30.12.2026, 23:04, 23:09 und 23:48)

Gebaut am 31.12.2026, Regeln weiter unten.

| Boss | Gewählt |
|---|---|
| Baronin Ysmeralda Nachtweih | A Der Ball (gebannte Gäste, hinter denen sie sich hält, nicht treffen) · B Die Spiegel (als Nebel unsichtbar, nur am Spiegel zu erkennen) · C Der Sarg (sie steht auf, bis er zerstört ist; vorher über das Grabregister gefunden: schon weg) |
| Der Vollendete | A Körperteile (Arm, Auge, Herz einzeln angreifbar) · B Der Takt (eins, zwei, drei; das Herz liegt nur beim dritten Schlag offen) |
| Der Rattenfänger | A Melodien (drei, an Zeichen erkennbar, je eigene Antwort) · C Tamberlin wehrt sich (ansprechen kostet den Dämon einen Zug, Rettung möglich) |
| Der Kopflose Reiter | A Das Ross (erst vom Pferd holen: ausweichen oder Hindernis) · C Der Name (Ser Edric Valt ansprechen; mit der Wahrheit über die Priester senkt er das Schwert) |
| Der Nachtfürst | B Die Versuchung (bietet Heilung an, die ihn stärkt) · C Das Morgengrauen (wer durchhält, sieht ihn schwächer werden) |
| Der Wächter von Niewinter | A Wartungsnischen (reparieren statt zerstören) · B Der tote Winkel (von hinten sicher und verwundbar) · C Die alte Losung (hält ihn eine Runde an) |
| Der General der Verschwörer | A Die Befehle (laut gerufen, störbar) · B Die Loyalität (Gardisten einzeln überzeugen) |
| Der Wurzelkönig | A Die Anker (drei, heilen ihn, Feuer zerstört sie) · B Die Holzfäller (leben, befreite helfen) · C Der Frieden (beruhigen statt töten) |
| Der Glockenzehrer | A Die Stille (laute Angriffe stärken ihn, leise schwächen ihn) · B Die Resonanz (kleine Glocken in richtiger Reihenfolge) |

Baronin: Wer den Sarg öffnet, statt ihn zu zerstören, kann sie erlösen (Autor 23:48: „ja“). Beim General hat der Autor den Vorschlag A und B bejaht, bei Wurzelkönig und Glockenzehrer die Wahl freigestellt („wie du meinst“). Der Reiter schont Unschuldige; beim Rattenfänger sind Kinder nie Ziel von Gewalt.

## Regeln, wie gebaut (31.12.2026)

`data/app/04x-bosse-nacht.js` (Baronin bis Nachtfürst) und `data/app/04y-bosse-tiefe.js` (Wächter bis Glockenzehrer), Test `boss-paket-zwei`. Für alle gilt die Technik aus Paket 1. Neu: Wer nach einer Ansage danebensteht, bekommt trotzdem einen leichteren Hieb. S = Stufe.

| Boss | Erster Abschnitt | Zweiter Abschnitt (ab 65 %) | Letzter Abschnitt (ab 30 %) | Friedliches Ende |
|---|---|---|---|---|
| **Baronin** | Drei gebannte Gäste. Steht einer neben ihr, nimmt sie 60 % weniger Schaden; er wird nie verletzt. Wachrütteln: Weisheit oder Charisma. Biss 2W8 + S/2 heilt sie. | Nebel: 70 % weniger Schaden, außer der Held steht an einem der zwei Spiegel oder trifft mit Licht. Fledermäuse 2W6 auf vier Felder. | Sarg (halbe Grund-LP). Solange er steht, steht sie mit 24 % der LP wieder auf, jedes Mal schwächer. | Sarg öffnen: `erloest` |
| **Vollendeter** | Ziel frei wählbar: Hammerarm, Auge, Herz. Arm und Auge haben je ein Fünftel seiner LP und fehlen ihm danach. Das Herz liegt nur beim dritten Schlag offen (80 % mehr, sonst 60 % weniger Schaden). Danach Dampfstoß 2W6. | wie zuvor | Herz schon beim zweiten Schlag offen | über die Geschichte (`befreit`) |
| **Rattenfänger** | Lockruf (Halt am Rand oder Hindernis), Schriller Ton 2W8 (Reihe verlassen), Rattenreigen (nicht stehen bleiben), je zwei Runden | dazu Tamberlin rufen: Der Dämon verliert einen Zug, alle drei Runden möglich | nach zwei gelungenen Rufen wirft Tamberlin die Flöte weg | Tamberlin lebt, Ereignis `gebannt` |
| **Kopfloser Reiter** | zu Pferd halber Schaden. Sturmritt 3W8 auf eine Reihe. Zweimal ins Leere oder einmal gegen ein Hindernis: Er stürzt, liegt eine Runde, 40 % mehr Schaden. | zu Fuß, Richtschwert auch geworfen | Urteil 3W8 | Name bekannt: hält ihn eine Runde an; dazu die Wahrheit: `wahrheit` |
| **Nachtfürst** | 30 % zäher bis zum Morgen (sechs Runden). Nachtschritt dorthin, wo der Held steht, 2W8 mit Heilung. | Kelch unter 60 % LP: heilt den Helden um 35 %, stärkt ihn um 15 %, zwei Runden länger Nacht | nach Sonnenaufgang 7 % LP je Runde, 30 % mehr Schaden, schwächere Hiebe | ziehen lassen: `widerstanden` |
| **Wächter von Niewinter** | dreht sich ein Achtel je Runde. Hinter ihm 40 % mehr Schaden und keine Hiebe. Steinfaust 3W8 nach vorn. | Trümmerwurf 2W8, Blöcke bleiben als Deckung | wie zuvor | Losung hält ihn an, dann zwei Nischen reparieren |
| **General** | drei Leibgardisten. Befehle: stürmen, Reihe schließen (65 % weniger Schaden), Salve 2W6. Ins Wort fallen kostet keine Runde, einmal je Befehl; dann setzt die Garde aus. | Gardisten einzeln überzeugen, jeder Versuch leichter | 15 % härter | Kapitulation, auch sobald die Garde fort ist |
| **Wurzelkönig** (MON-02) | drei Anker heilen ihn. Zwei Holzfäller befreien: Sie hacken mit. Feuer trifft Anker doppelt, macht ihn aber je Treffer 15 % härter (bis dreimal). | Wurzelstoß 2W8 auf fünf Felder | wie zuvor | beruhigen; leichter mit Holzfällern, Naturzauber oder als Jäger, schwerer nach Feuer |
| **Glockenzehrer** (MON-10) | Zauber, Schusswaffen und Schall sind laut: 35 % weniger Schaden, er wird 10 % stärker (bis fünfmal). Leise Treffer 10 % mehr. Schallringe 2W8 mit Lücken. | wie zuvor | wie zuvor | keines; drei kleine Glocken in der gesummten Reihenfolge kosten ihn 30 % der LP und einen Zug |

Wurzelkönig und Glockenzehrer kommen über das Bestiarium und sind dort jetzt Bosse. Gerüchte über den Wurzelkönig gibt es in der Hainmauer statt im Messingviertel.

## Gemessen (31.12.2026, je 60 Kämpfe, Stufe 8 und 12, Testheld nur mit Langschwert, schon mit der Regel aus Entscheidung 241)

| Boss | achtet | gerüstet | friedlicher Weg |
|---|---|---|---|
| Baronin | 75 % | 98–100 % | 82–87 % |
| Vollendeter | 78–85 % | 98–100 % | – |
| Rattenfänger | 73–83 % | 100 % | 40–60 % |
| Reiter | 60–67 % | 100 % | sofort, wenn die Wahrheit bekannt ist |
| Nachtfürst | 93–95 % | 100 % | 92–100 % |
| Wächter | 78–90 % | 97–100 % | 82 % |
| General | 35–55 % | 100 % | 100 % |
| Wurzelkönig | 32–35 % | 98–100 % | 85–92 % |
| Glockenzehrer | 25–32 % | 92 % | mit Glocken vorher 50–57 % |

Wer jede Ansage ignoriert, gewinnt deutlich seltener; bei der Baronin geht es ohne den Sarg gar nicht.
