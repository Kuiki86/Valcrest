# Valcrest Spellcraft 1.7.13 · Welle 1
13.12.2026 · Lokale Umsetzung der Entscheidungen 01–05. Die Beschlüsse im Paket haben Vorrang vor früheren technischen Vorschlägen.

## Zeit und Übergabe
spell_time.js nutzt je Wirkung 86.400 ganzzahlige Anteile. Die derzeit erfassten Gesamtdauern in Sekunden und Runden teilen diesen Wert ohne Rest. Neue Profile mit inkompatiblen Dauern werden abgewiesen. Alte 3.600er-Werte werden beim ersten Verbrauch exakt übernommen. remaining ist die aufgerundete Anzeige. read liefert secondsLeft. Der Rundenwechsel verbraucht eine Runde, die Weltuhr nur bestätigte Intervalle. Die Hand I hat nach einer Runde noch 225 Sekunden. Nach einer weiteren Weltsekunde zeigt sie drei Runden bei 224 Sekunden Rest.

Erfasst sind zeitlich begrenzte Konstrukte mit Weltprofil, Stärkung, Illusion, Astralprojektion, Verwandlung und Wahrnehmung. Die Tiersprache behält ihre absolute Minutenuhr. Für reine Kampfeffekte und Signalprofile ohne ausgewiesene Weltdauer wird keine Dauer erfunden.

Für fortbestehende Effekte world_transfer.leave anstelle des abschließenden combat_chronicle.close verwenden. worldSecond und hostCheck.authorized mitgeben. Das alte close räumt weiterhin alle Kampfobjekte ab. advance erwartet fortlaufende ganzzahlige Sekunden from und to, expectedRevision und die Bestätigungen authorized und clockConfirmed. Bei paused müssen beide Zeiten gleich sein. enter übernimmt die Effekte in eine neue gestartete Arena mit bestätigten Positionen. Beispiel in test_waves.js. Der Host muss gültige Koordinaten, Akteure und bekannte Anker bereitstellen und die Rückgabe atomar gegen die vorherige Revision speichern. Der bisherige construct_actions.clock bleibt für Minuten im offenen Testkampf verfügbar. Dasselbe Intervall nur einmal melden. Ortswechsel, Weltaktionen und dauerhafte Speicherung im Hauptspiel stehen aus.

## Griff
Der Host bestätigt eine globale STR-Probe gegen den regulären Zauber-SG des Besitzers mit checkConfirmed, checkAttribute STR, dcSource spell, casterId, strengthPassed und bei Fehlschlag d4 von 1 bis 4. Ein Versuch kostet eine Aktion. Schadensart arkan und direkte Zustellung sind technische Annahmen analog zur Hand. Bei null Schaden entsteht kein Treffer. Sonst übernimmt damage_engine.hit Schutz und LP-Begrenzung. Die Chronik übernimmt die tatsächlichen Folgen. Die Bewegungssperre lässt physische Aktionen und Interaktion zu. Sämtliche Host-Angriffsarten sind noch am Hauptspiel zu prüfen.

## Wächterrune
Bei erfolgreichem Bann müssen Objekt, gekoppelter Gegenstand und Unversehrtheit bestätigt sein. retirement nennt mineId, recoverable und durabilityLoss. Nur bei unbeschädigtem Objekt ist eine Rücknahme vorgesehen. Keine automatische Inventarbuchung. Rückgaben bei replayed niemals erneut buchen. Verbrauch beim Auslösen und bisherige manuelle Entschärfung bleiben getrennt. Die Konkurrenzprüfung simuliert die Revisionsprüfung einschließlich eines fehlgeschlagenen Schreibens.

## Imperativer Impuls
Nach dem Wirken wartet der Befehl. beginTurn öffnet ihn beim nächsten regulären Zielzug mit nextRegularTurn, actorId und turnId. Auch bei Betäubung den Zug öffnen und schließen. finishTurn bestätigt sofort den ausgeführten Befehl mit derselben turnId, regularOpportunity und actionSeq aus der Chronik oder meldet targetTurnEnded ohne Aktion. Der Host steuert die erste zulässige Gelegenheit und bezahlt die Aktion. Die Engine erzeugt keine zusätzliche Aktion. Reine Rundenwechsel verwerfen den Befehl nicht.

## Nachweise
1.189 Spellcraft-, 35 Forschungs- und 20 Hextech-Testgruppen. 2.749 beobachtete Manaabbuchungen einschließlich verschachtelter Aufrufe, keine Abweichung. 45 historische Profile bleiben ungeprüft. Browsernachweise separat in Valcrest_Research_1.5/electrica. Keine Übernahme ins Hauptspiel.
