# Spellcraft 1.7.18 · Wellen 4–6

Der Entwurfszweig enthält die lokale Laufzeit. Die Hauptseite lädt sie noch nicht.

## Einstieg für die Spielanbindung

Die öffentliche Schnittstelle liegt in fusion_engine.js. list() liefert 134 Wirkungen aus konkreten Kernpaaren und zehn ältere Elementrezepte. forms() liefert zwei Strukturformen. recipes(a,b) findet alle passenden Rezepte unabhängig von der Eingabereihenfolge. choices(a,b,actor) filtert nach Freischaltung und Meisterschaft. Für die Kosten bleibt die im Profil hinterlegte Reihenfolge maßgeblich. Eine ALT-Nummer dient der Zuordnung, gewirkt wird mit der konkreten ID.

- quote und eligibility prüfen Kosten und Voraussetzungen. learn nimmt bestätigte Forschungsschritte an. Die klassischen Rezepte behalten ihren Grundpreis und ihre Akademieprüfung über research. Der Host muss die Werkstatt und den Wurf bestätigen sowie gegebenenfalls Korruption genau einmal verbuchen.
- migrate(save) erstellt eine Kopie. hero.cores, hero.coreXp, spells, uses, Runen und unbekannte Daten bleiben erhalten. spellcraft enthält den importierten Fortschritt. Die XP-Schwellen 0, 10, 30, 75 und 150 entsprechen den Hauptspielstufen 1, 5, 10, 15 und 20. Die lokale Abbildung begrenzt Fusionsränge auf IV. Der Originalfortschritt bleibt bestehen. Ein erneuter Import reduziert keine Meisterschaft. Vor produktiver Übernahme echte Sicherung und Versionsprüfung vorsehen.
- cast delegiert an die spezialisierten Engines. Nur mit autorisierten Hostdaten aufrufen. Bei Erfolg den gesamten neuen Zustand einmal gegen die Ausgangsrevision speichern. Eingebettete Schadens- und Statusaktionen können mehrere Revisionsschritte erzeugen. Bei Wiederholung keine Ereignisse erneut anwenden. Keine zweite Abbuchung im Hauptspiel.
- Die zehn klassischen Fusionen sind für ein bestätigtes Einzelziel mit Grundwürfeln und bestätigtem Status geprüft. Flächen, Ausrüstungsboni, Runen, Meisterboni und finale Zielermittlung im Hauptspiel müssen noch mit dem Host abgeglichen werden. Die weiteren 35 historischen Basiskerne bleiben Gegenstand der Hostprüfung.

## Entscheidungen für die früheren Entwürfe

fusion_profiles.js ordnet die 54 Entwürfe einzeln zu. Die Kernpaare stammen aus dem historischen Register. Korrosion nutzt Desintegration und Giftklinge mit der gemeinsamen Ausrüstungslogik. Erosionsfeld und Rekonstruktionsfeld besitzen je eine eigene Form-ID mit Kernkosten und teilen den gewürfelten Gesamtwert auf maximal Rang plus eins Ziele auf. Eine ungültige Zuteilung verwirft den gesamten Vorgang. Fehlende Materie bleibt gesperrt.

Die Zahlen sind lokale Balancingannahmen. Das Zeitschloss sperrt fremde Freigaben maximal einen Tag je Rang. Eigene Zugriffsrechte des Objekts gelten weiterhin. Die Lebensbastion rundet ein Viertel der erhöhten Maximal-LP ab. Geteilter Schaden muss in der Summe erhalten bleiben. Eine erneute Verteilung ist gesperrt.

Die Spielanbindung muss observeSeal, blade, projection und modifiers aus fusion_rules.js bei passenden Ereignissen abfragen und die bestätigten Ergebnisse anwenden. Das betrifft insbesondere Alarm, Erkennung, Bewegung, Kontaktlicht, Handstärke, Widerstände und Schadensteilung. Die Analyse filtert die vom Host freigegebenen Befunde. Sie erzeugt keine eigenen Weltfakten. Nur autorisierte Befunde für den jeweiligen Leser bereitstellen. Interne Zustände und Quittungen nie direkt an den DM übergeben. Die neuen visuellen Profile sind Motivangaben für die lokale Engine. Browserintegration und fertige Grafik fehlen noch.

## Nachweis

Aus der Repository-Wurzel mit Bash, Node 24 und Python 3 ausführen.

```bash
bash integration/spellcraft/verify.sh
```

Der erste Audit reproduziert den alten Datenstand. test_fusion_runtime.js prüft zusätzlich die zehn historischen Fusionen, die 54 Profile auf Rang I–IV, beide Formen auf V, Auswahl, Speichern und erneute Ausführung, Schutz, Kosten, Sonderregeln sowie erfolgreiche und fehlgeschlagene Akademieforschung. Diese Tests verwenden synthetische Spielstände.
