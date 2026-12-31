# BOOK-03 – Sonderausgaben, Fundorte und Belohnungen

## Ziel

Eine Sonderausgabe wird später durch einen einzigen Datensatz konfiguriert: **Titel/Ausgabe, Fundort, Belohnung**. Die Sonderausgabe erbt zunächst den vorhandenen Buchtext. Zusätzliche Seiten oder geheime Texte können nach Wunsch ergänzt werden, sind aber für die Platzierung und Auszeichnung nicht erforderlich.

## Konfigurationsform

```json
{
  "id": "edition-lucis-01",
  "titleId": "book-title-id",
  "name": "Sonderausgabe des Titels",
  "locationId": "ark-forbidden-library",
  "awardTrigger": "first-completed-read",
  "rewards": [{ "kind": "echo", "id": "registered-echo-id" }]
}
```

`titleId` ist eine bestehende Titel-ID. `locationId` verweist auf einen Eintrag in `locations`; reguläre Titel können zentral über `titlePlacements` gebunden werden; `rewards` nimmt registrierte Echos, Talente, Skills, Zauber, Rezepte, Forschungsaufgaben oder Hinweise an. Der genaue Belohnungsname wird auf eine vorhandene native ID abgebildet. Mehrere Belohnungen sind möglich.

## Verbotene Bibliothek

Der wiederverwendbare Anker `ark-forbidden-library` ist an den kanonischen Ort `ARK-054` gebunden. Das Ortsregister nennt ihn **Verbotener Bücherturm**; das Buchmodul führt ihn als **Verbotene Bibliothek des Arkanums**. Die vorhandene geheime Ortsentdeckung steuert die Sichtbarkeit. Alle zehn Titel des *Liber Prohibitus* referenzieren denselben Anker. Die Laufzeitprojektion löst sowohl normale Buchexemplare als auch spätere Sonderausgaben auf diesen Ort auf. Die Registry-Geografie von ARK-054 ist weiterhin ausstehend, daher bedeutet die Integration eine gültige Ortsbindung und keine neu gesetzte Weltplatzierung.

## Verhalten und Grenzen

- Auszeichnung erfolgt standardmäßig erst nach bestätigtem vollständigem Lesen einer tatsächlich besessenen Ausgabe.
- Gewöhnliches Lesen bleibt neutral; Öffnen oder Umblättern allein gibt nichts.
- Die Planungsfunktion liefert nur eine geprüfte Absicht für die bestehende Host-Transaktion. Sie schreibt keinen Spielstand und vergibt selbst keine Belohnung.
- Der Host muss Besitz, Ausgabe, Ort/Zugang, aktuellen Spielstand-Revisionstand und native Belohnungs-ID bestätigen und die vorhandene einmalige Quittung atomar verwenden. Es wird kein zweiter Speicher oder Reward-Engine angelegt.
- Unbekannte Belohnungs-IDs, falsche Ausgaben, fehlender Besitz, veraltete Revisionen und doppelte Quittungen schlagen fehl.

## Produktiver Stand (30.12.2026)

| Ausgabe | Fundort | Echo |
|---|---|---|
| Liber Prohibitus III, alte Abschrift | Verbotener Bücherturm (ARK-054, erst nach Entdeckung) | Schattenschritt |
| Chronica Magorum III, alte Abschrift | Königliche Schatzkammer (KRH-040) | Flammenseele |
| Herbarium VIII, alte Abschrift | Garten der giftigen Pflanzen (HAI-024) | Giftzahn |
| Chronica Magorum II, alte Abschrift | Fechthalle (GIL-104) | Inneres Bollwerk |
| Bestiarium I, alte Abschrift | Alter Jagdpavillon (HAI-021) | Wachsamkeit |
| Chronica Obscura VII, alte Abschrift | Kapelle der Verlorenen (KIR-030) | Heilende Hand |
| Bestiarium II, alte Abschrift | Ruinen der Alten (TIE-011) | Steinhaut |
| Bestiarium IV, alte Abschrift | Sternwarte (ARK-037) | Jagdinstinkt |
| Chronica Magorum VII, alte Abschrift | Auktionshaus der Kuriositäten (GIL-017) | Goldnase |
| Chronica Magorum V, alte Abschrift | Erfinderfriedhof (MES-032) | Erster Funke |

| Ausgabe | Fundort | Materialien |
|---|---|---|
| Bestiarium III, alte Abschrift | Alter Leuchtturm (HAF-028) | 3 Glas, 2 Essenz: Frost |
| Bestiarium VII, alte Abschrift | Schrottkathedrale (MES-015) | 2 Hextech-Feinteile, 4 Eisenerz |
| Bestiarium VI, alte Abschrift | Magisches Kuriositätenkabinett (ARK-065) | 3 Arkanstaub, 1 Essenz: Licht |
| Herbarium X, alte Abschrift | Garten der Jahreszeiten (HAI-010) | 4 Saatgut, 2 Nachtkraut, 3 Kräuter |

- Voraussetzung ist, dass die gewöhnliche Ausgabe schon einmal geöffnet wurde. Deren Leseansicht nennt das Gerücht (`rumor`).
- Die Abschrift wird am Fundort gelesen, nicht ins Inventar gelegt. Ein Kapitel zählt, wenn das Ende jedes seiner Absätze angezeigt wurde. Der Fortschritt steht in `S.libEd`.
- Die Vergabe läuft über `libFinish` in `data/app/03-fortschritt-welt.js`: Planung durch `planFirstRead`, Buchung mit `tx`, dauerhafte Quittung im Wissensregister (`mastery`), Echo über `offerEcho`.
- `afterword` ist ein zusätzliches letztes Kapitel, das nur in der Abschrift steht. Es deutet die Wirkung des Echos erzählerisch an, ohne Spielwerte.
- Freigeschaltet sind die Belohnungsarten `echo` (genau eines) und `material` (`{ "kind": "material", "id": "glas", "count": 3 }`, höchstens 5 je Material; Vergabe über `addMat`). Beides zusammen in einer Ausgabe geht nicht. Skills bleiben an eine praktische Prüfung gebunden (`docs/buecher/INTEGRATIONSREGELN.md`).
- Wer das Echo schon trägt oder im Seelenbuch hat, findet die Abschrift nicht.
- Eine weitere Echo-Ausgabe braucht nur Einträge in `special-editions.json`; `scenePattern` des Fundorts wird mit dem Ort der Szene verglichen.

## Beilagen mit Rätsel

Ein Eintrag in `editions` mit `raetsel` ist eine Beilage: eigener Text (`file`, `titel`) statt des Bandtextes. `raetsel` hat die Form eines Eintrags der Rätselbibliothek (`i`, `b`, `d`, `n`, `st`) und wird beim Laden in `PZD.k` eingetragen; `falsch` ist die Antwort auf den ersten Fehlversuch. Nach der Lösung erscheint `loesung`, dann `afterword`. Mit `zielId` erscheint `afterword` erst an diesem zweiten Ort, `spur` nennt ihn. `entdeckt` schaltet einen geheimen Ort auf der Karte frei, `ab18` verlangt den Erwachsenenmodus. Die fünf vorhandenen Einträge schreibt `tools/wege/beilagen.py`; Test: `tests/beilagen-browser.cjs`.

## Sonderausgabe als Preis

`preis: true` heißt: Die Ausgabe wird gewonnen statt gefunden. Lesen lässt sie sich nur mit Eintrag in `S.libOwned`. Die Belohnung `{kind:"skill", id:"Gassenwissen"}` gibt nach dem vollständigen Lesen einmal dauerhaft +1 (`S.libSkill`). Passagen zwischen `<!--18-->` und `<!--/18-->` stehen nur in dieser Ausgabe und nur im Erwachsenenmodus. Spieltisch: `data/app/08zc-hafentisch.js`; Test: `tests/hafentisch-browser.cjs`.
