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
- Noch sind keine Sonderausgabe, Belohnung oder Weltplatzierung eingetragen. Das Modul ist für diese spätere Auswahl vorbereitet, nicht als produktive Vergabe freigeschaltet.
