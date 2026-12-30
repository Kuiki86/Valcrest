# Wege und Orte Valcrestis – Sonderausgaben und Echo-Funde

## Ziel und Geltungsbereich

Diese Spezifikation ergänzt die zehn regulären Reiseführerbände um optionale Sonderausgaben. Eine Sonderausgabe ist an einen regulären Band gebunden und kann über einen versteckten Fund, eine Hinweisfolge oder ein Rätsel freigeschaltet werden. Sie kann eine bisher unbekannte Interaktion oder einen versteckten Ort aufdecken und ein Echo als einmalige Belohnung enthalten.

Der Entwurf ist datengetrieben: Spätere Ausgaben sollen über einen Katalogeintrag konfiguriert werden können, ohne für jede Ausgabe eigene Leselogik zu schreiben. Die regulären Bände behalten ihre bisherigen Texte, Fundorte und Regeln. Eine Sonderausgabe ist nur spielwirksam, wenn ihre IDs gegen vorhandene Orts-, Interaktions- und Echo-Kataloge validiert sind.

## Begriffe

- **Grundband:** einer der Bände I–X der Reihe `wege-und-orte-valcrestis`.
- **Sonderausgabe:** eine benannte, sammelbare Variante oder Beilage zu genau einem Grundband.
- **Hinweis:** ein lesbarer Eintrag, eine Randglosse oder ein Weltobjekt, das einen Rätselabschnitt freigibt.
- **Fundziel:** ein vorhandener Ort oder eine registrierte Interaktion, die ein Rätsel offenlegt.
- **Echo-Cache:** eine einmalig beanspruchbare Belohnungsquelle, die an eine Sonderausgabe gebunden ist.

## Zustandsmodell

Pro Profil und Sonderausgabe werden vier getrennte Zustände gespeichert:

| Zustand | Bedeutung |
|---|---|
| `clueKnown` | Mindestens ein Hinweis wurde entdeckt. |
| `solved` | Die Bedingung wurde gültig gelöst. |
| `revealed` | Das konfigurierte Fundziel wurde freigeschaltet. |
| `claimed` | Echo und Ausgabe wurden beansprucht. |

Vorgeschlagener Save-Pfad:

```js
S.libSpecialEditions[editionId] = {
  clueKnown: 1,
  solved: 1,
  revealed: 1,
  claimed: 1,
  solvedAt: timestamp,
  claimedAt: timestamp
};
```

Fehlende Werte in alten Spielständen gelten als `0`. Zustände laufen nur vorwärts. Ein erneuter Fund oder Klick darf keinen Zustand zurücksetzen und keine zweite Belohnung vergeben. Der Save-Schreibpfad prüft aktives Profil, `run_id`, Besitzvoraussetzungen und den aktuellen Katalogeintrag unmittelbar vor der Mutation.

## Datenvertrag

Neue Einträge kommen in einen eigenen Katalog, zum Beispiel `data/books/bibliotheca-valcrestis/special-editions.json`. `index.json` bleibt für Grundbände und deren Seiten zuständig; Sonderausgaben bekommen keine künstlich erhöhte Seitenzahl des Grundbands.

```json
{
  "schemaVersion": 1,
  "editions": [{
    "id": "wege-orte.special.<stabiler-slug>",
    "baseBookId": "book-wege-und-orte-valcrestis.<band-id>",
    "title": "<Anzeigetitel>",
    "kind": "annotated_copy",
    "requiresBaseBook": true,
    "discovery": {
      "type": "riddle_chain",
      "startLocationId": "<bestehende-orts-id>",
      "interactionId": "<registrierte-interaktion>",
      "clueIds": ["<stabile-hinweis-id>"],
      "puzzleId": "<registriertes-rätsel>"
    },
    "reveal": {
      "type": "location_and_cache",
      "locationId": "<bestehende-oder-neu-registrierte-orts-id>",
      "interactionId": "<registrierter-echo-cache>",
      "mapMarker": true
    },
    "reward": {
      "kind": "echo",
      "echoId": "<exakte-id-aus-dem-echo-katalog>",
      "grantOnce": true
    }
  }]
}
```

`<...>`-Werte sind Dokumentationsplatzhalter und dürfen nicht in einen freischaltbaren Spieldatensatz übernommen werden. Unbekannte Orts-, Interaktions-, Rätsel- oder Echo-IDs führen zu einem Validierungsfehler und deaktivieren nur den betreffenden Sonderausgabeneintrag. Der Loader darf keine IDs erraten oder Ersatzbelohnungen vergeben.

### Unterstützte Ausgabetypen

| `kind` | Darstellung |
|---|---|
| `annotated_copy` | Grundband mit sichtbaren Randnotizen und einem zusätzlichen Rätselblatt. |
| `sealed_leaf` | Versiegelte Beilage; wird erst nach Hinweis/Rätsel im Bücherregal angezeigt. |
| `alternate_copy` | Eigenständige Sonderausgabe mit abweichender Titelseite und kurzem Zusatztext; Grundband bleibt separat lesbar. |

Jede Sonderausgabe referenziert genau einen Grundband. Mehrere Sonderausgaben dürfen denselben Band referenzieren, benötigen aber jeweils eigene Editions-, Rätsel-, Cache- und Belohnungs-IDs.

## Entdeckungs- und Belohnungsablauf

1. **Hinweis zeigen:** Ein Fundort oder Dialog macht einen Hinweis verfügbar. Er darf den Echo-Cache noch nicht beanspruchen.
2. **Rätsel öffnen:** Das Buch zeigt bekannte Hinweise, bisherigen Fortschritt und einen optionalen Hinweisbutton. Verdeckte Lösungstexte werden nicht im normalen Lesetext angezeigt.
3. **Lösung prüfen:** Die Eingabe wird normalisiert (Unicode-Normalisierung, Groß-/Kleinschreibung und äußere Leerzeichen). Rätselantworten verwenden einen explizit konfigurierten Satz zulässiger Varianten; unscharfe Ähnlichkeit allein löst das Rätsel nicht.
4. **Ziel freischalten:** Nach gültiger Lösung setzt der Ablauf `solved` und `revealed`, ruft die bestehende Karten-/Ortsfreischaltung auf und öffnet die registrierte Interaktion. Der Marker gewährt keine Einladung, Schlüssel, Zutrittsrechte oder Reiseaktion, die nicht separat definiert ist.
5. **Echo beanspruchen:** Der Cache ruft den vorhandenen Echo-Vergabepfad mit der validierten `echoId` auf. Erst nach erfolgreicher Vergabe setzt er `claimed`. Wenn der Echo-Katalog oder Vergabepfad nicht verfügbar ist, bleibt der Cache ungeclaimt und kann sicher erneut geöffnet werden.
6. **Doppelklick/Duplikat:** Bereits gelöste oder beanspruchte Ausgaben geben nur eine Statusmeldung. Kein doppeltes Exemplar und kein zweites Echo.

## Rätseltypen

Der Resolver erhält nur deklarative Puzzle-Daten und gibt ein Ergebnis zurück. Einzelne Bände dürfen keine eigenen Belohnungen direkt vergeben.

- `riddle_answer`: Textantwort mit vorab definierten akzeptierten Formen.
- `ordered_clues`: Hinweisfragmente müssen in die richtige Reihenfolge gebracht werden.
- `symbol_sequence`: sichtbare Symbole werden in einem konfigurierten Muster aktiviert.
- `location_route`: vorhandene Ortsmarker oder Buchhinweise ergeben eine Route; nur registrierte IDs zählen.
- `skill_gate`: nutzt einen bestehenden Skill-/Probenpfad; Erfolg hängt von dessen Ergebnis ab, nicht von einem zweiten Sonderausgaben-Bonus.
- `multi_stage`: verknüpft zwei bis vier der obigen Schritte über stabile `puzzleId`s.

Jeder Rätseltyp muss einen begrenzten, nicht destruktiven Wiederholungsweg besitzen. Falsche Antworten dürfen weder dauerhaft sperren noch Echo-IDs offenbaren. Hinweise können optional Zeit, Münzen oder eine bestehende Probe kosten; Kosten werden nur nach expliziter Konfiguration und erfolgreicher Bestätigung abgezogen.

## Anzeigen im Bücherregal und in der Welt

- Unentdeckte Sonderausgaben erscheinen nicht als lesbare Buchtitel im Regal. Bereits bekannte, aber ungelöste Ausgaben erscheinen als versiegeltes Piktogramm mit kurzem Hinweisstatus.
- Nach Freischaltung zeigt das Regal den Editionsnamen und den verknüpften Grundband. Die Lesefläche kennzeichnet Zusatzseiten deutlich als Sonderausgabe.
- Im Ortsmenü zeigt der Fundort nur die an diesem Ort erreichbaren Hinweise bzw. freigeschalteten Interaktionen.
- Ein Kartenmarker wird nur aus `reveal.mapMarker` und dem vorhandenen Orts-/Kartenpfad erzeugt. Ohne registrierte Orts-ID kein Marker.
- Echo-Anzeige und Besitzstatus verwenden die bestehende Echo-Oberfläche. Das Buchsystem führt keine parallele Echo-Inventarliste.

## Erste Sonderausgaben für die Reihe

Diese fünf Konzepte sind für die spätere Konfiguration vorgesehen. Nur `KIR-002`, `KRH-050`, `ARK-013`, `HAF-034`, `HAF-035` und `TIE-030` sind hier als bekannte Orts-IDs gesetzt. Interaktions-IDs und Echo-IDs müssen vor Runtime-Aktivierung gegen die echten Kataloge aufgelöst werden.

| Sonderausgabe | Band / Einstieg | Rätselidee | Ergebnis |
|---|---|---|---|
| **Die siebte Glocke** | I, Hinweisblatt beim Kirchenviertel-Band; Ziel `KIR-002` | Drei Randnotizen aus Gebetshaus, Bibliothek und Kreuzgang in die richtige Tagesfolge bringen. | Verborgene Beilage wird lesbar; im Samtenen Schleier wird ein Echo-Cache freigeschaltet. Kein automatischer Eintritt. |
| **Das Fenster ohne Wappen** | II, `KRH-050` | Wappenfragmente im Band mit drei vorhandenen Museumsobjekten abgleichen. | Verstecktes Fach als Interaktion am Museum; Cache trägt ein validiertes Echo. |
| **Die Sternenkarte mit fehlendem Punkt** | III, `ARK-013` | Sternbilder aus den Randbemerkungen in einer Reihenfolge verknüpfen; ein vorhandener Arkanum-Ort dient als Endpunkt. | Geheimer Leseraum oder Cache wird enthüllt. Ziel-Orts-ID muss aus der Ortsdatenbank gewählt werden. |
| **Die Karte, die bei Ebbe endet** | VII, Einstieg `HAF-034`; optionaler Hinweis am bestehenden Anker `HAF-035` | Kompassrose und Tidenotizen ergeben eine Route durch bereits vorhandene Hafenorte. | Schatzinteraktion am registrierten Hafenort; Echo nach tatsächlichem Beanspruchen. |
| **Die Schicht unter der Schicht** | X, `TIE-030` | Vier Archivverweise aus dem Band müssen nach Alter statt nach Regalnummer sortiert werden. | Verborgene Archivbeilage und Cache; neues Ziel erst nach Eintrag in der Ortsdatenbank. |

Diese Konzepte verwenden absichtlich keine erfundenen Echo-IDs. Für jeden Eintrag wird erst nach Auswahl eines konkreten vorhandenen Echos ein lauffähiger Katalogdatensatz erstellt. Neue geheime Räume benötigen zuerst stabile Orts-/Interaktions-IDs und klare Karten-/Zutrittsregeln.

## Abnahmebedingungen vor Runtime-Freischaltung

- Schema und alle Referenzen validieren; keine Platzhalter im aktiven Katalog.
- Grundband, Sonderausgabe, Rätsel, Fundziel und Echo besitzen eindeutige IDs.
- Hinweis, Lösung, Reveal und Echo-Claim sind getrennte, persistente Zustände.
- Rätsel kann wiederholt werden; Echo und Belohnung sind pro Profil einmalig.
- Save-/Run-/Profilwechsel verhindern, dass Fortschritt oder Belohnung einem falschen Spielstand zugeordnet werden.
- Kartenfreischaltung respektiert bestehende Sichtbarkeits- und Mature-Regeln.
- Öffnen des Buches allein vergibt kein Echo.
- Fehler bei Echo-Vergabe setzen `claimed` nicht vorzeitig und erlauben einen sicheren Wiederholungsversuch.
- Piktogramm und Lesefläche zeigen eindeutig, ob Grundband, gefundene Beilage oder beanspruchte Ausgabe vorliegt.

## Status

Diese Datei ist eine technische Entwurfs- und Datenvertragsspezifikation. Sie erweitert den PR um die wiederverwendbare Sonderausgaben-Schicht als implementierungsfertige Vorgabe; sie behauptet keine bereits vorhandene Runtime-Funktion. Vor einer Live-Aktivierung müssen konkrete Echo-IDs und gegebenenfalls zusätzliche Orts-/Interaktions-IDs aufgelöst sowie die Abnahmebedingungen im Spielmodul umgesetzt werden.
