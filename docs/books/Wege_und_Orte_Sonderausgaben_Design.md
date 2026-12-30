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

## Verbindlicher Zusatztext je Sonderausgabe

Eine Sonderausgabe ist erst vollständig, wenn sie neue, eigenständige Lesetexte enthält. Ein zusätzlicher Titel, Piktogramm, Rätseltrigger oder Echo-Reward allein reicht nicht. Der Grundband bleibt unverändert; die Sonderausgabe wird als klar gekennzeichnete Beilage bzw. Alternativfassung mit eigener Textdatei ausgeliefert.

Pflichtfelder im Textpaket:

| Feld | Inhalt | Mindestumfang |
|---|---|---:|
| `titlePage` | Editionsname, Herausgebernotiz und Einordnung zur Grundausgabe | 40 Wörter |
| `foundNote` | Wer die Beilage versteckte und weshalb sie nicht im normalen Band steht | 80 Wörter |
| `clues[]` | Mindestens zwei eigenständige Hinweise, die in Welt und Text zusammenpassen | je 40 Wörter |
| `puzzle.prompt` | Spielerlesbare Aufgabe mit eindeutiger Zielhandlung | 40 Wörter |
| `puzzle.hints[]` | Mindestens zwei gestufte Hilfen; keine Hilfe darf die Lösung automatisch beanspruchen | je 20 Wörter |
| `outcome.incorrect` | In-world-Reaktion auf einen Fehlversuch ohne dauerhafte Sperre | 20 Wörter |
| `outcome.solved` | Auflösung, die erklärt, warum die Hinweise zusammengehören | 50 Wörter |
| `reveal.sceneText` | Eigene Szene am geöffneten Fundziel | 120 Wörter |
| `reveal.echoText` | Beschreibung des Echos und seiner Verbindung zum Ort/Band | 50 Wörter |
| `closingNote` | Nachklang, Randkommentar oder letzter Briefsatz | 40 Wörter |

Damit enthält jede Ausgabe mindestens rund 500 Wörter neuen Inhalt. Wiederverwendbare UI-Wörter wie „Hinweis 1“ zählen nicht dazu. Die Texte müssen einzeln im Renderer lesbar sein, an passenden Zuständen aufgehen und im ZIP/PR als Buchtext mitgeliefert werden. Bei fehlendem Pflichttext wird die Ausgabe beim Laden deaktiviert; es gibt keinen stillen Fallback auf den Grundband.

Zusätzlich zum Katalog erhält jede Ausgabe einen Textdatensatz, zum Beispiel `texts/special-editions/<edition-id>.md` mit Frontmatter `editionId`, `baseBookId`, `schemaVersion` und den obigen benannten Abschnitten. Keine Text-HTML-Fragmente aus untrusted Save-Daten rendern; alle dynamischen Felder escapen und nur katalogeigene Abschnitte als Buchseiten ausgeben.

### Textpaket-Beispiel im Datenvertrag

```json
{
  "textRef": "texts/special-editions/wege-orte.special.siebte-glocke.md",
  "textSections": {
    "titlePage": "title-page",
    "foundNote": "fundnotiz",
    "clues": ["hinweis-1", "hinweis-2"],
    "puzzlePrompt": "raetsel",
    "hints": ["hilfe-1", "hilfe-2"],
    "incorrect": "fehlversuch",
    "solved": "aufloesung",
    "sceneText": "fundszene",
    "echoText": "echo",
    "closingNote": "schlussnotiz"
  }
}
```

Der Textresolver darf keine fehlende Sektion mit Prosa aus einem anderen Band auffüllen. Stattdessen meldet er `SPECIAL_TEXT_INCOMPLETE` und lässt das Editionspiktogramm als nicht verfügbar anzeigen.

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

## Funktionsverträge

Diese Funktionen bilden die vollständige Modulgrenze ab. Die Namen sind Vorschläge; bestehende globale Präfixe dürfen beim Einbau angepasst werden, Verhalten und Guards bleiben verbindlich.

```ts
loadSpecialEditions(index, textStore, registries) -> CatalogResult
listSpecialEditions(baseBookId, profile, placeId) -> EditionCard[]
discoverSpecialEdition(editionId, source, saveContext) -> DiscoveryResult
recordSpecialClue(editionId, clueId, saveContext) -> ProgressResult
startSpecialPuzzle(editionId, puzzleId, saveContext) -> PuzzleView
submitSpecialPuzzleStep(editionId, puzzleId, answer, saveContext) -> PuzzleResult
revealSpecialTarget(editionId, saveContext) -> RevealResult
claimSpecialEcho(editionId, saveContext) -> ClaimResult
renderSpecialEdition(editionId, state, textStore) -> BookPages
```

### `loadSpecialEditions`

- Prüft `schemaVersion`, eindeutige Editions-/Rätsel-/Hinweis-IDs und Pflichttextfelder.
- Prüft `baseBookId` gegen Bibliotheca, `startLocationId` und `reveal.locationId` gegen den Ortskatalog, Interaktionen gegen den Szenenkatalog und `echoId` gegen den Echo-Katalog.
- Gibt `{ valid, disabled, errors }` zurück. Ein fehlerhafter Eintrag deaktiviert nur sich selbst.
- Darf weder unbekannte IDs erraten noch Daten während des Lesens automatisch reparieren.

### `listSpecialEditions`

- Liefert nur Ausgaben des angefragten Grundbands.
- Unentdeckte Einträge bleiben aus der normalen Regal-Liste entfernt; bekannte Ausgaben können als versiegeltes Piktogramm erscheinen.
- Prüft Fundort, Mature-Freigabe, Voraussetzungen und `claimed`-Status. Diese Funktion ist rein lesend.

### `discoverSpecialEdition` und `recordSpecialClue`

- Akzeptieren nur eine registrierte `source`-Interaktion am gerade aktiven zugänglichen Ort.
- Speichern `clueKnown` und stabile `clueIdsFound`; wiederholte Interaktionen sind idempotent.
- Prüfen vor dem Schreiben Profil, Slot, `run_id`, aktive Szene und unveränderte Orts-ID erneut.
- Geben `NOT_AT_SOURCE`, `PROFILE_CHANGED`, `UNKNOWN_CLUE` oder `ALREADY_KNOWN` zurück, ohne Weltzustand oder Belohnung zu verändern.

### `startSpecialPuzzle` und `submitSpecialPuzzleStep`

- Das Starten liefert nur die zur aktuellen Stufe gehörenden Texte, Antwortfelder und Hinweise.
- Textantworten werden mit Unicode NFKC, Trim, Whitespace-Kollaps und konfigurierter Groß-/Kleinschreibung normalisiert. Satzzeichen werden nur entfernt, wenn die Puzzledefinition es ausdrücklich erlaubt. Es gilt exakter Abgleich gegen `acceptedAnswers`, keine generative oder fuzzy Antwortentscheidung.
- Bei Mehrstufenrätseln wird nur die aktuelle Stufe gespeichert. Eine richtige Teilantwort erhöht `stage`; sie setzt weder `solved` noch gibt sie ein Echo.
- Eine falsche Antwort erhöht `attemptCount` und rendert den zugehörigen Fehlversuchstext. Sie sperrt nicht dauerhaft und verbraucht keine Ressource ohne vorherige Bestätigung.
- Ergebnisse: `WRONG`, `STEP_COMPLETED`, `SOLVED`, `ALREADY_SOLVED`, `NOT_AVAILABLE`, `STALE_CONTEXT`.

### `revealSpecialTarget`

- Läuft ausschließlich nach `solved` und prüft das registrierte Ziel erneut.
- Setzt `revealed` idempotent, ruft die bestehende Orts-/Karten-Synchronisierung auf und schaltet genau die konfigurierte Interaktion frei.
- Erteilt keine Einladung, keinen generischen Zugang und keinen Echo-Claim. Bereits freigeschaltete Orte bleiben im Kartenpfad dessen bestehenden Mature- und Sichtbarkeitsregeln unterworfen.
- Ist ein Ziel ungültig oder aktuell nicht erreichbar, gibt es `TARGET_UNAVAILABLE`; `solved` bleibt erhalten und der Schritt kann nach Konfigurationskorrektur wiederholt werden.

### `claimSpecialEcho`

- Prüft `revealed`, Cache-Ort, aktive Interaktion, Profil, `run_id`, Echo-ID und noch nicht gesetztes Claim-Ledger.
- Verwendet als idempotenten Schlüssel `special-edition:<profileId>:<editionId>` im bestehenden Echo-Vergabepfad.
- Setzt `claimed` erst nach bestätigter Echo-Vergabe. Bei Fehler bleibt der Cache sichtbar und erneut beanspruchbar.
- Resultate: `GRANTED`, `ALREADY_CLAIMED`, `NOT_REVEALED`, `WRONG_LOCATION`, `ECHO_UNKNOWN`, `SAVE_FAILED`.

### `renderSpecialEdition`

- Projiziert die Sonderausgabe als Ergänzung zum Grundband: Titelseite, Fundnotiz, gefundene Hinweise, Rätselblatt, gestufte Hilfen, Auflösung und – nach Reveal – Fundszene, Echo-Beschreibung und Schlussnotiz.
- Verborgene Abschnitte erscheinen erst, wenn der dazugehörige Zustand gesetzt ist. Die Vorschau zeigt nie die korrekte Antwort oder eine noch nicht freigeschaltete Fundszene.
- Die komplette Grundausgabe bleibt separat aufrufbar. Das Lesen, Drucken oder erneute Öffnen löst keine Zustandsänderung aus.

## Beispieltexte der ersten Sonderausgaben

Die folgenden Zusatztexte zeigen Ton und erzählerische Richtung. Vollständige Textentwürfe mit allen Pflichtsektionen liegen zusätzlich unter `docs/books/special-editions/`:

- `01_Die_siebte_Glocke.md` — Echo-ID `seherblick`
- `02_Das_Fenster_ohne_Wappen.md` — Echo-ID `inst_nachforschung`
- `03_Die_Sternenkarte_mit_fehlendem_Punkt.md` — Echo-ID `runengedaechtnis`
- `07_Die_Karte_die_bei_Ebbe_endet.md` — Echo-ID `schatzsinn`
- `10_Die_Schicht_unter_der_Schicht.md` — Echo-ID `inst_geschichte`

### I – Die siebte Glocke

**Fundnotiz:** *Dieses Blatt lag zwischen zwei Gebetsbüchern, obwohl es weder Gebet noch Gebot enthält. Die Hand, die es beschrieb, kannte den Kreuzgang gut genug, um seine Türen nicht zu zeichnen. Sie hinterließ stattdessen drei Geräusche: eine Glocke, die niemand läutet, eine Seite, die sich von selbst wendet, und Schritte, die vor einer leeren Wand enden. Wer nur nach einem Schlüssel sucht, wird an der falschen Tür stehen. Wer die Reihenfolge der Geräusche beachtet, findet heraus, wann ein Ort aufhört, sich zu verbergen.*

**Rätseltext:** *Zuerst erklingt, was die Stunde benennt. Dann spricht, was die Namen bewahrt. Zuletzt geht, wer nichts mehr fragen muss. Ordne Glocke, Buch und Schritt. Suche dort, wo der letzte Schritt keinen Flur mehr hat.*

**Fundszene:** *Hinter dem Kreuzgang klingt die Stadt, als läge sie unter einer dicken Decke. Im Samtenen Schleier ist der Staub auf einem schmalen Pult unberührt, bis auf einen Abdruck, der wie eine geöffnete Hand aussieht. Darin ruht kein Schlüssel und keine Einladung, sondern eine dunkle, warme Spur. Sie zieht sich zusammen, als du nähertrittst, und antwortet auf die siebte Glocke mit einem Ton, den kein Metall hervorgebracht hat.*

### II – Das Fenster ohne Wappen

**Fundnotiz:** *Der Museumsführer behauptet, die drei Fenster seien nach den Stiftern benannt worden. Das stimmt nur für zwei. Beim dritten wurde der Name aus dem Verzeichnis gekratzt, nicht weil der Stifter unbekannt war, sondern weil er darum bat. Im Rand dieses Bandes hat jemand drei Wappen skizziert, doch keines gehört zu einem Haus. Sie sind Ansichten: was man zeigt, was man bewahrt und was man lieber vom Hof aus betrachtet.*

**Rätseltext:** *Ordne die drei Zeichen nach ihrem Blick: zum Platz, in den Raum und auf die eigene Hand. Das Fenster ohne Wappen steht dort, wo kein Besucher zuerst hinsieht. Nenne nicht den Stifter. Nenne, was die Scheibe zurückwirft.*

**Fundszene:** *Das Fach ist schmaler als ein Buch und tiefer als die Wand vermuten lässt. Auf seiner Rückseite steht mit verblasster Tinte: „Ein Name bindet. Ein Spiegel erinnert.“ Eine kleine Echo-Spur schwebt zwischen Glas und Holz. Als du sie berührst, erscheint für einen Augenblick ein viertes Fenster – eines, das im Museum nie eingebaut wurde.*

### III – Die Sternenkarte mit fehlendem Punkt

**Fundnotiz:** *Die Karte zeigt eine Konstellation, die in keinem Sternenverzeichnis vorkommt. Der fehlende Punkt wurde nicht ausgelassen; die Pergamentfaser ist dort glatt und absichtlich leer. Am Rand steht: „Der Himmel ist vollständig, wenn der Betrachter weiß, wo er steht.“ Drei Sternbilder sind mit winzigen Linien verbunden. Eine vierte Linie endet, bevor sie den Ort erreicht, den sie bezeichnet.*

**Rätseltext:** *Verbinde zuerst den Wanderer mit seinem Ausgang, dann den Ausgang mit dem unbeachteten Stern. Lass den hellsten Punkt aus. Er ist nur die Ablenkung. Der fehlende Stern steht nicht über dir, sondern unter dem Wort, das auf keiner Karte gedruckt wurde.*

**Fundszene:** *Die Tür öffnet sich nicht nach außen. Ein schmaler Raum liegt zwischen zwei Regalen, als hätte ihn die Akademie beim Vermessen vergessen. An der Decke sind Sterne in dunklem Lack gemalt. Einer davon wird heller, als du die Karte aufschlägst. Das Echo darin hat lange genug gewartet, um zu vergessen, ob es einst Licht war oder nur die Erinnerung daran.*

### VII – Die Karte, die bei Ebbe endet

**Fundnotiz:** *Auf der Karte fehlen die letzten Schritte bis zum Ziel. Ein Kapitän hat sie mit Absicht abgeschnitten und die Kante versiegelt. „Wer bei Flut sucht, findet nur Wasser“, steht darunter. Daneben notierte jemand drei Abfahrtszeiten, aber keine davon passt zu einer Uhr. Es sind die Stunden, in denen der Hafen etwas freigibt, das er tagsüber festhält.*

**Rätseltext:** *Lies die drei Tidenzeichen nicht als Zahlen. Sie sagen dir, wann der Weg offen ist. Folge dem Weg vom Kartenhaus bis zu dem Haus, das den Namen eines Ertrunkenen trägt. Dort endet die Karte. Was dahinterliegt, ist keine vierte Station, sondern die Stelle, an der du selbst weitersehen musst.*

**Fundszene:** *Unter einer losen Diele liegt eine Messingdose, innen trocken trotz Salz und Nebel. Der Deckel zeigt eine Küstenlinie, die Valcrest nicht kennt. Darunter pulsiert ein Echo, als schlüge ein Herz in einem anderen Hafen. Der Kapitän hat den letzten Weg nicht abgeschnitten, um den Schatz zu verstecken. Er wollte verhindern, dass jemand glaubt, die Karte könne für ihn entscheiden.*

### X – Die Schicht unter der Schicht

**Fundnotiz:** *Vier Verweise führen zu vier Regalen. Drei stehen richtig, einer wurde versetzt. Der Fehler ist kein Irrtum: Die alte Archivordnung sortierte nach dem Tag, an dem ein Text gelesen wurde, nicht nach seinem Alter. Wer nach Nummern sucht, wird stets einen Schritt zu spät sein. Wer nach den Stimmen sucht, hört, welche zuerst gesprochen hat.*

**Rätseltext:** *Lege die vier Verweise vom jüngsten zum ältesten. Lies dann nur die ersten Wörter ihrer letzten Zeilen. Daraus entsteht kein Name, sondern eine Anweisung. Führe sie dort aus, wo der Katalog behauptet, es gebe nichts zu finden.*

**Fundszene:** *Hinter der schmalen Rückwand liegen keine verlorenen Bücher, sondern ihre Schatten: Einbandabdrücke im Staub, leere Bänder, ein Abdruck von Tinte, die nie trocknete. In der Mitte steht eine Schale aus schwarzem Glas. Das Echo darin ist leise, doch es macht die Stille schwerer. Neben der Schale hat jemand geschrieben: „Was ausgelöscht wurde, ist nicht immer vernichtet. Manches wartet nur auf eine richtige Frage.“*

Diese Beispielabschnitte sind ausdrücklich Zusatzprosa zur normalen Reiseführung. Die fünf verlinkten Entwürfe enthalten je eine Titelseite, Fundnotiz, zwei Hinweise, Rätsel und Lösung, zwei Hilfestufen, Fehlversuch, Fundszene, konkreten Text zur bestehenden Echobelohnung und Schlussnotiz. Sie sind eigenständige Beilagen und verändern die Grundbände nicht.

## Anzeigen im Bücherregal und in der Welt

- Unentdeckte Sonderausgaben erscheinen nicht als lesbare Buchtitel im Regal. Bereits bekannte, aber ungelöste Ausgaben erscheinen als versiegeltes Piktogramm mit kurzem Hinweisstatus.
- Nach Freischaltung zeigt das Regal den Editionsnamen und den verknüpften Grundband. Die Lesefläche kennzeichnet Zusatzseiten deutlich als Sonderausgabe.
- Im Ortsmenü zeigt der Fundort nur die an diesem Ort erreichbaren Hinweise bzw. freigeschalteten Interaktionen.
- Ein Kartenmarker wird nur aus `reveal.mapMarker` und dem vorhandenen Orts-/Kartenpfad erzeugt. Ohne registrierte Orts-ID kein Marker.
- Echo-Anzeige und Besitzstatus verwenden die bestehende Echo-Oberfläche. Das Buchsystem führt keine parallele Echo-Inventarliste.

## Erste Sonderausgaben für die Reihe

Diese fünf Konzepte sind für die spätere Konfiguration vorgesehen. `KIR-002`, `KRH-050`, `ARK-013`, `HAF-034`, `HAF-035` und `TIE-030` sind bekannte Orts-IDs. Die folgenden Belohnungen sind bereits im bestehenden `ECHO`-Katalog registriert; die Namen und IDs entsprechen `data/app/01-basis.js`. Nur noch nicht vorhandene Interaktions- oder Cache-IDs müssen vor Runtime-Aktivierung registriert werden.

| Sonderausgabe | Band / Einstieg | Rätselidee | Echobelohnung |
|---|---|---|---|
| **Die siebte Glocke** | I, Hinweisblatt beim Kirchenviertel-Band; Ziel `KIR-002` | Drei Randnotizen aus Gebetshaus, Bibliothek und Kreuzgang in die richtige Tagesfolge bringen. | `seherblick` — **Legende: Seherblick**; +1 Präkognition, Einblick +3. Verborgene Beilage wird lesbar; der Marker gewährt keinen Eintritt in den Samtenen Schleier. |
| **Das Fenster ohne Wappen** | II, `KRH-050` | Wappenfragmente im Band mit drei vorhandenen Museumsobjekten abgleichen. | `inst_nachforschung` — **Instinkt: Nachforschung**; Nachforschung +2 und Intelligenzproben +1. Verstecktes Fach am Museum. |
| **Die Sternenkarte mit fehlendem Punkt** | III, `ARK-013` | Sternbilder aus den Randbemerkungen in einer Reihenfolge verknüpfen; ein vorhandener Arkanum-Ort dient als Endpunkt. | `runengedaechtnis` — **Runengedächtnis**; +1 Runenplatz. Das konkrete Endziel muss eine vorhandene Orts-/Interaktions-ID erhalten. |
| **Die Karte, die bei Ebbe endet** | VII, Einstieg `HAF-034`; optionaler Hinweis am bestehenden Anker `HAF-035` | Kompassrose und Tidenotizen ergeben eine Route durch bereits vorhandene Hafenorte. | `schatzsinn` — **Schatzsinn**; bessere Beute (`lootLuck: 15`). Schatzinteraktion an einem registrierten Hafenort. |
| **Die Schicht unter der Schicht** | X, `TIE-030` | Vier Archivverweise aus dem Band müssen nach Alter statt nach Regalnummer sortiert werden. | `inst_geschichte` — **Instinkt: Geschichte**; Geschichte +2 und Intelligenzproben +1. Verborgene Archivbeilage und Cache. |

Alle fünf Belohnungen sind vorhandene Einträge des Echo-Katalogs und werden über die bestehende Echobelohnungs-/Angebotslogik vergeben; die Sonderausgaben erzeugen keine neuen Echo-Definitionen. Bei bereits besessenem Echo gilt die bestehende Duplikat- bzw. Echo-Buch-Regel. Neue geheime Räume benötigen zuerst stabile Orts-/Interaktions-IDs und klare Karten-/Zutrittsregeln.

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

Diese Datei ist eine technische Entwurfs- und Datenvertragsspezifikation. Sie erweitert den PR um die wiederverwendbare Sonderausgaben-Schicht als implementierungsfertige Vorgabe; sie behauptet keine bereits vorhandene Runtime-Funktion. Die fünf Belohnungs-IDs sind im Echo-Katalog bestätigt. Vor einer Live-Aktivierung müssen konkrete Cache-/Interaktions-IDs registriert und die Abnahmebedingungen im Spielmodul umgesetzt werden.
