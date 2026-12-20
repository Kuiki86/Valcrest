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

`titleId` ist eine bestehende Titel-ID. `locationId` verweist auf einen Eintrag in `locations`; `rewards` nimmt registrierte Echos, Talente, Skills, Zauber, Rezepte, Forschungsaufgaben oder Hinweise an. Der genaue Belohnungsname wird auf eine vorhandene native ID abgebildet. Mehrere Belohnungen sind möglich.

## Verbotene Bibliothek

Der Konfigurationsvorrat enthält `ark-forbidden-library` als wiederverwendbaren Fundortanker: Weltort `arkanum`, Teilort `verbotene-bibliothek`, Zugangsregel `ark:forbidden-library-access`. Damit können verbotene Titel und Sonderausgaben später dieser Bibliothek zugeordnet werden. Der Weltanker und die Zugangsschranke müssen noch an einen echten Arkanum-Ort und eine native Zugangsentscheidung gebunden werden; diese Vorlage setzt weder einen Spawn noch eine Freischaltung im Spiel.

## Verhalten und Grenzen

- Auszeichnung erfolgt standardmäßig erst nach bestätigtem vollständigem Lesen einer tatsächlich besessenen Ausgabe.
- Gewöhnliches Lesen bleibt neutral; Öffnen oder Umblättern allein gibt nichts.
- Die Planungsfunktion liefert nur eine geprüfte Absicht für die bestehende Host-Transaktion. Sie schreibt keinen Spielstand und vergibt selbst keine Belohnung.
- Der Host muss Besitz, Ausgabe, Ort/Zugang, aktuellen Spielstand-Revisionstand und native Belohnungs-ID bestätigen und die vorhandene einmalige Quittung atomar verwenden. Es wird kein zweiter Speicher oder Reward-Engine angelegt.
- Unbekannte Belohnungs-IDs, falsche Ausgaben, fehlender Besitz, veraltete Revisionen und doppelte Quittungen schlagen fehl.
- Noch sind keine Sonderausgabe, Belohnung oder Weltplatzierung eingetragen. Das Modul ist für diese spätere Auswahl vorbereitet, nicht als produktive Vergabe freigeschaltet.
