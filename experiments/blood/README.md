# Valcrest · Blood / WebAssembly

Dieser isolierte Versuch hat keinen Einstiegspunkt im Spiel. Er greift weder auf Saves noch auf Netzwerkkonten zu. Die drei Modelle verwenden identische ganzzahlige Eingaben und eine Wasm-Grenzüberquerung pro Aufruf.

| Stichprobe | Vergleich mit dem Spiel | Ausgelassen |
|---|---|---|
| 10.000 Duelle | attackTargetCheck für Ziele mit NPC-Profil und defenseDamage, 25 gegen 20 LP, RK 3 gegen 2, Angriff +4, W8+2, kritischer Zusatzwürfel | KI, Status, Spezialfähigkeiten |
| 100.000 Wegsuchen | gReach und gNb mit acht Nachbarn auf 5×5 und Kosten von 1, zufällige Hindernisse, 99 für unerreichbar | Gelände, Fallen, Sonderbewegungen |
| 1.000.000 Schadenswerte | defenseDamage mit 0–100 Rohschaden und 0–11 Schutzpunkten. Alle 12.120 Kombinationen einschließlich der zehn Rundungsintervalle werden separat geprüft. | Magie und Schilde |

Die Laufzeitmessung vergleicht zwei kompakte Implementierungen. Der Spielcode dient als unabhängige Referenz außerhalb der Messung. Die Duelle liefern Rundenanzahl und Rest-LP, die Wegsuche liefert die minimale Distanz. Für den Leistungsvergleich werden Eingaben einmal erzeugt. Nach zwei Aufwärmrunden folgen sieben Durchläufe in wechselnder Reihenfolge. Jede einzelne Ausgabe wird abgeglichen. Der erste Unterschied stoppt die Messung. Ein negativer Test prüft den Abbruch. Die JS-Zeit geteilt durch die Blood-Zeit ergibt den Faktor. Werte nahe der Timerauflösung sind wenig aussagekräftig.

## Start in experiments/blood

- JS und Referenztests mit Node 22 über `node check.mjs --js-only`.
- Mit [Blood 0.0.26](https://github.com/anomalyco/blood/releases/tag/v0.0.26), Clang und wasm-ld über `bash build.sh && node check.mjs`.
- Die CI legt Messdaten und die Testseite als Artefakt ab. Für einen Gerätetest nach erfolgreichem Build den entpackten Ordner in einem vertrauenswürdigen lokalen Netz per `python3 -m http.server 8805` bereitstellen. Auf dem Smartphone oder iPad im Browser öffnen und die JSON-Datei nach dem Vergleich speichern. Gerätebezeichnung und Energiesparmodus separat notieren.
- Chromium und WebKit in CI verwenden Touch und mobile Fenstergrößen auf Linux. Damit lässt sich die Bedienung prüfen. Hardwaremessungen benötigen echte Geräte.

Dateizugriff bzw. HTTP-Ladezeit und Kompilierung inklusive Initialisierung werden getrennt erfasst. RSS und Heap sind Momentaufnahmen des gesamten Node-Prozesses. Im Browser bleibt der JS-Heap ohne unterstützte API unbekannt. Die Wasm-Speichergröße misst reservierte lineare Bytes. Daraus lässt sich kein isolierter Speichergewinn ableiten.

Vor einem Einsatz im Spiel müssen der Vergleich mit Blood und repräsentative Gerätemessungen vorliegen. Die Experimente ändern keine Kampfregeln.
