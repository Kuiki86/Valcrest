# Welle 3 · Ausführbare Fusionen

Stand 13.12.2026. Beschlüsse 11–18. 27 neue Wirkungen erweitern den lokalen Bestand auf 82 Fusionswirkungen aus 78 verschiedenen Kernpaaren. Alle 55 bisherigen IDs und ihre Kostenrollen bleiben erhalten. Die Werte für Reichweiten, Dauer, Stärke und Folgewirkungen sind lokale Balancingentscheidungen.

## Lernen und Auswahl

Die ungeordnete Paar-ID dient der Suche. Bei den drei Doppelrezepten und der sicheren Fluchanalyse trägt die Wirkungs-ID zusätzlich die ALT-Kennung. Der Gezielte Bann behält pair:004:ERK-01. spellcraft.choices liefert nur erlernte, nutzbare Einträge. fusion_effects.learn verarbeitet einen vom Host bestätigten Abschluss für genau eine Figur, Wirkung, Revision und Zielstufe. Forschung beginnt auf I, Training steigt jeweils um eine Stufe bis IV. Der Host speichert die zurückgegebene Figur mit einer Revisionsprüfung. Alte Paar-IDs schalten keine zweite Wirkung frei.

Die Kostenformel verwendet die Reihenfolge der Kernrollen aus dem Register. Für jede Wirkung gilt die bisherige Kernvoraussetzung von Fusionsrang plus eins. Die 27 neuen IDs stehen in wave15.json und werden durch build_registry.py und build_visual_profiles.py eingebunden. Die Effektrichtungen sind semantische Vorgaben. Die Anwendung erfolgt über cast_engine.cast. test_wave15.js enthält ausführbare Aufrufe.

## Getrennte Wirkungen

- Die Aura der Autorität gibt je Rang einen Punkt auf Einschüchterung oder Überzeugung. socialBonus prüft die Quelle je angesprochenem Ziel. Die Stimme nutzt den einmaligen Imperativ-Pfad. Gesprochener Befehl, Hörbarkeit, Bonus in Höhe des Rangs und Ergebnis der Widerstandsprobe sind vom Host zu bestätigen. Keine Änderung der Persönlichkeit.
- Arkane Präzision entfernt ein bestätigtes, ungeschütztes Teil bis zur Schwierigkeit des Rangs. Der übrige Gegenstand muss bestehen bleiben. Bruchpunktanalyse hinterlegt einen Befund für den Anwender und höchstens eine bestätigte verbündete Figur je Rang. Er enthält Zeitpunkt und damaligen Schaden. Keine automatische Schadensverstärkung.
- Galvanische Rekonstruktion wirkt auf bestätigtes Metall einschließlich angelegter Rüstung. Hextech-Instandsetzung gilt für Hextech-Strukturen. Weitere Profile prüfen Naht, Kristall, totes organisches Material, Mechanismus oder Runenträger. Alle verwenden die Würfel der Rekonstruktion und deren Berufsbonus. Die Materialstufe begrenzt Strukturreparaturen. Fehlende Materie erfordert bei Strukturen einen einmaligen Verbrauchsnachweis. Rüstungen mit fehlenden Teilen bleiben bis zur Materialanbindung gesperrt. Keine verlorene Verzauberung wird neu erzeugt.
- Sichere Fluchanalyse nutzt den gespeicherten Zustand und eine bestätigte abgeschirmte Untersuchung. Verborgene Flüche verlangen Analyse V. readCurse liefert die drei Befundfelder nur bei passender Revision und erlernter Berechtigung. Der Host muss die Identität des Lesers prüfen. Es gibt keinen erneuten Zufallswurf, keine Auslösung und keinen Bann.
- Acht elementare Waffenformen verwenden die vorhandene Konstruktsteuerung. Der wirksame Waffenrang ist auf Fusionsrang plus eins begrenzt. Schaden und Resistenz verwenden das jeweilige Element. Die Elementprofile nutzen die vorhandenen Formmotive. Bestehende externe Kreaturenboni bleiben Aufgabe des Hosts.
- Mut und Erneuerung nutzen ALT-062 und ALT-061. Läuterung und Vergeltung laufen über KPJ-05 und KPJ-06. Die Werte für Radius, Dauer und Stärke betragen Rang plus eins, Rang plus zwei und Rang. Der Host übergibt je Ziel die autorisierten Beziehungen und Reichweitenprüfungen in auraChecks. Die vorhandene Auswahl filtert pro Typ die stärkste Quelle. Statusresistenz ersetzt keine Fluchbrechung.

## Nekromantie

Der Totenbann belegt das vorhandene Leichenregister mit einer Besitzerkennung. Ein Versuch, den Bann zu brechen, benötigt bestätigte Kosten und ein Prüfergebnis. Der Besitzer kann das Siegel freiwillig aufheben. Auch er muss Totenweihe beachten. Wiederbelebung und alle Explosionsformen verbrauchen die Berechtigung mit dem Körper.

Beide Explosionen nutzen den Grundwurf und zusätzlich Rang plus eins Punkte vor Feuer- oder Naturresistenz. Je Zustand werden die Grundchance in Basispunkten und ein bestätigter unabhängiger Wurf von 1 bis 20.000 verwendet. Eine Grundchance von 4.000 Basispunkten trifft damit bei 4.000 von 20.000 Ergebnissen. Dauer und Stärke von Gift und Krankheit bleiben erhalten. Der Grundzauber bleibt unverändert. Selbsttreffer und Verbündete folgen denselben Regeln.

Die Methanvariante nutzt bei bestätigtem Brennen zwei Zielzüge mit je einem Punkt vor Resistenz. Druckwirkung über die Force Engine beträgt ein Feld, ab III zwei. Die Umweltauflösung benötigt den vorhandenen Hostadapter als drittes Argument oder die Bestätigung, dass es keine Umgebung gibt. Dieser Adapter muss ausschließlich auf der übergebenen Kopie arbeiten. Die Naturvariante verwendet bei bestätigtem Zusatzschaden die Korrosion aus Welle 2 auf einem ausgewählten ausgerüsteten Gegenstand. Die Chronik übernimmt tatsächliche Verluste. Jeder fehlgeschlagene Teilschritt verwirft den lokalen Gesamtvorgang.

## Offene Zuordnungen

Von den 89 weiteren Ideen sind 17 eigenständig lokal aktiv und zwei als Verweise zusammengeführt. 54 Altentwürfe verbleiben ohne eigenen Cast. Weitere Klassenideen sind im Abgleich als Wiederverwendung, Varianten oder offene Rezepte ausgewiesen. Hinzu kommen die sieben einzeln beschlossenen ALT-Wirkungen und die drei Nekromantieprofile. Der Nachweis eines Casts ersetzt keine vollständige Prüfung aller Ziele, Ränge, realen Hostdaten oder Darstellungsvarianten.
