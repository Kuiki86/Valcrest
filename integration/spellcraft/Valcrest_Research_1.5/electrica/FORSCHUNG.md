# Die Glocke des Arkanums · Forschungsfolge 01

Für alle Aufgaben gilt [Valcrest_Gestaltungsregeln.md](../Valcrest_Gestaltungsregeln.md) einschließlich Funktionsnachweis und Abnahme.
Die drei Katalogeinträge ELE-003, ELE-005 und ELE-006 erhalten eine lokale Übungsfolge. Jorin und Mira sind neue Rollenentwürfe. Der Glockengießer denkt in Zeigerausschlägen und Tönen. Mira lässt Lernende vorhersagen und nachmessen. Die Rollen belegen keine festen NPC-IDs im Hauptspiel.

## Redaktion
Jede Szene enthält Auftrag, freiwilligen Hinweis, zwei messwertabhängige Reaktionen und eine Auflösung mit Fachbegriffen. Die Übersetzung in KONZEPT.md bleibt verbindlich. Die Figuren dürfen Bilder benutzen. Die Messwerte stammen ausschließlich aus hextech/circuit.js. Bei einer Überlast zeigt die Übung eine rechnerische Vorschau. Die vereinfachte Lampe folgt dem idealen Modell. Im Spiel limitieren wir auf 3 A. Der Grenzwert ist keine physikalische Konstante.

| Daten in lesson.js | Geprüfte Aussage | Beleg |
|---|---|---|
| ELE-003 | Konstantes R im ohmschen Modell, Proportionalität und ihre Grenzen | [LEIFIphysik, Kennlinien](https://www.leifiphysik.de/elektrizitaetslehre/ohmsches-gesetz-kennlinien/grundwissen/kennlinien-von-widerstaenden) |
| ELE-005 | Gleiche Stromstärke, Summe der Teilspannungen | [LEIFIphysik, Reihe](https://www.leifiphysik.de/elektrizitaetslehre/komplexere-schaltkreise/grundwissen/reihenschaltung-von-widerstaenden) |
| ELE-006 | Gleiche Spannung, Summe der Teilströme | [LEIFIphysik, Parallel](https://www.leifiphysik.de/elektrizitaetslehre/komplexere-schaltkreise/grundwissen/parallelschaltung-von-widerstaenden) |

## Spielrecherche vom 12.12.2026
Die Spielquellen dienen der Auswahl von Aufgabenformen. Für fachliche Aussagen gilt die Tabelle darüber.

- [ThinkFun, Circuit Maze](https://www.thinkfun.com/en-US/pdp/44001008) verbindet räumliche Anordnung und ein überprüfbares Leuchtziel. Im Arkanum sind Topologie und Bauteilvorrat begrenzt. Ein konkreter Messwert entscheidet über den Erfolg. Als Folgeaufgabe kann der Spieler Leitungsstücke mit knappem Materialbudget setzen.
- [DragonBox Algebra, Unterrichtsmaterial](https://dragonbox.com/attachment/11/download) führt vom Spielzug zur geschriebenen Gleichung. Jorin leitet in ELE-003 die Umformung an. Als Folgeaufgabe sollen beide Seiten einer Runenwaage mit derselben zulässigen Rechenoperation verändert werden. Division durch null muss ausgeschlossen bleiben.
- [PhET, Circuit Construction Kit DC](https://phet.colorado.edu/en/simulations/circuit-construction-kit-dc) regt zum Experimentieren und Messen an. Am Prüftisch sieht man Quelle und Bauteile getrennt. Nächster Entwurf für ELE-009 ist eine Fehlersuche mit zwei frei gewählten Messorten. Vor Veröffentlichung müssen alle angebotenen Fehlerfälle durch die erlaubten Messungen unterscheidbar sein.

## Reproduktion
In diesem Verzeichnis erzeugt `python3 build.py` die eigenständige HTML-Datei. `node test.js` vergleicht alle zwölf Kombinationen mit unabhängig berechneten Werten. `python3 browser_test.py` braucht Playwright mit Chromium, alternativ CHROME auf die ausführbare Chromium-Datei setzen. Geprüft wurden Navigation, Fehlversuche, Erfolge und Seitenbreite. Kein echter Gerätetest. Keine Speicherung, XP-Vergabe, Materialkosten oder Spielzeitänderung. Erst mit autoritativer Hostbestätigung anschließen.

Für weitere Disziplinen vor dem Schreiben Fachquelle, Gültigkeitsbereich, Einheit, Rechenbeispiel und Gegenprobe protokollieren. Ungesicherte Aussagen zurückstellen. Vor Veröffentlichung falsche Lösungswege und Rückmeldungen prüfen. Der DM erhält freigegebene Texte und bestätigte Messwerte, keine Befugnis zur Zustandsänderung.

## Forschungsfolge 02 · Die erloschene Schrift · ELE-009
Variante des vorhandenen Katalogeintrags. Die alte Einzelaufgabe in hextech/circuit.js bleibt erhalten. Vier Inhibitoren, je 2 Ω, liegen an einer idealen Quelle von 12 V in Reihe. Eine einzige Stelle ist unterbrochen. Mira verlangt eine eindeutige Diagnose und eine fachliche Begründung. Nach erfolgreicher Reparatur berechnet der globale Gleichstromkern den Kontrollwert von 1,5 A.

- [LEIFIphysik, Schaltung von Messgeräten](https://www.leifiphysik.de/elektrizitaetslehre/elektrische-grundgroessen/grundwissen/schaltung-von-messgeraeten) belegt die parallele Spannungsmessung. Die Anzeige nennt Beträge.
- [Bharat Skills, Electrician Trade Theory, Open circuit in series circuit](https://bharatskills.gov.in/pdf/E_Books/Electrician_1st_year_%28Volume_I_of_II%29_TT.pdf#page=172) erläutert den stromlosen offenen Reihenkreis und die volle Spannung an der Unterbrechung. Die Aufgabe idealisiert die Messung mit unendlichem Innenwiderstand. Ohne Strom hat jeder intakte ohmsche Widerstand 0 V Spannungsabfall. Ein Abschnitt mit der Lücke zeigt 12 V.
- Die Messaufgabe greift das Experimentieren aus der PhET-Recherche auf. Eigene Rätselregel mit maximal zwei Messungen aus sieben Abschnitten. Eine Wiederholung setzt die Messungen zurück und behält denselben Fehlerort. Es gibt keine XP und keinen echten Gegenstandsverbrauch. Das lokale Modell ist für Lernzwecke offen einsehbar. Später muss der Host die Fehlerposition speichern und nur bestätigte Messwerte zurückgeben.

### Lösungsnachweis
Die Abschnitte AB und BC liefern für die Fehlerorte A, B, C und D in dieser Reihenfolge die Wertepaare (12,0), (12,12), (0,12), (0,0) in Volt. Die Kombination AB und CD lässt dagegen jeweils zwei Möglichkeiten offen. Auch eine einzelne Messung über genau einen defekten Stein kann bereits eindeutig sein. Alle gültigen Lösungswege werden akzeptiert.

Mit `python3 build.py` beide HTML-Dateien erzeugen. `node test_diagnosis.js` prüft 28 Messwerte und 168 geordnete Messfolgen gegen eine unabhängige Mengenprüfung. `python3 check_009.py` prüft alle vier Fehlerorte in drei Breiten mit Playwright und Chromium. Keine echten Mobilgeräte getestet.

## 1.7.9a · Das Geheimnis des Archivs
Diese Fassung ersetzt für alle vier Aufgaben die alte Oberfläche und die alten Dialoge. In Valcrest_Arkanum.html hängen Glocke, Mondlicht, Schlüssel und Tor zusammen. Valcrest_Electrica.html und Valcrest_Electrica_009.html sind alternative Einstiege in dieselbe Geschichte. Die alte Darstellung liegt zur Dokumentation in archiv_1.7.9. Der aktuelle Bau erfolgt ausschließlich über build.py in diesem Verzeichnis.

### Leitlinie für alle weiteren Disziplinen
Die Figur beschreibt, was sie braucht, was sie sieht und welche Folgen eine Handlung hat. Die Rückmeldung ergibt sich aus der tatsächlichen Rechnung. Im Spiel werden Bannsteine eingesetzt, Lichter verglichen und Wächter befragt. Nur wer das Liber Arcanum aufschlägt, sieht Fachsprache, Schaltprinzip, Zahlen, Einheiten, Quellen und nach Erfolg die Erklärung. Bezeichnungen wie Bannstein oder Auge sind Erzählbilder für diese Szene. Das bestehende Glossar bleibt erhalten.

| Spielbild | Hinterlegte Größe |
|---|---|
| Zwei leuchtende Kerben und klarer Glockenton | Zielstrom 1,5 A |
| Ein Bannring | 1 Ω im Modell |
| Mondkristall und Bannstein teilen den Sphärendruck | Zwei gleiche Widerstände in Reihe |
| Der Schlüsselpfad trägt den halben Ätherfluss | Zweigstrom 0,75 A gegenüber 1,5 A |
| Dorn, Mond, Stern und Feder | Abschnitte A bis D der vorhandenen Diagnose |
| Auge leuchtet oder bleibt dunkel | 12 V oder 0 V am ausgewählten Abschnitt |

Klang ist optional. Jeder Hinweis bleibt auch als Text verfügbar. Die neue Illustration ist lokal eingebettet. Alle HTML-Einstiege funktionieren ohne Netzwerk. Lediglich externe Quellenlinks im Buch benötigen bei Aufruf eine Verbindung. Keine neuen fachlichen Grundannahmen. Die oben dokumentierten Fachquellen gelten weiterhin. Die Geschichte mit dem Tintenfuchs ist ein lokaler Entwurf ohne Änderung an der Hauptgeschichte.

### Aktueller Testlauf
python3 build.py, node test.js, node test_diagnosis.js und python3 browser_test.py mit Playwright und Chromium. CHROME kann den Browserpfad vorgeben. Die alten GUI-Tests im Archiv gelten nur für die Vorgängerversion. TESTS_1.7.9a.txt enthält die neuen Ergebnisse.

Der erste Touchtest erkannte bei der Feder einen fälschlichen Lichtschein. Der Solver lieferte für Abschnitte ohne Lücke einen numerischen Rest von rund 1,78 × 10⁻¹⁵ V. Die Darstellung verwendet jetzt dieselbe Toleranz von 10⁻⁸ wie die Prüfung der möglichen Fehlerorte. Der Browsertest leitet die Lösung aus den sichtbaren Meldungen ab.

## 1.7.10 · Intuitivere Bedienung
Gestaltung und Rechenkern bleiben erhalten. In den ersten drei Kapiteln löst die Auswahl direkt den Versuch aus. Jeder Stein zeigt für die Dauer der geöffneten Seite die letzte Rückmeldung. Der Pfeil weist zu mehr oder weniger Ringen. Gelöste Kapitel tragen ein Häkchen. Für einen frischen Durchlauf die Datei neu öffnen.

Am Tor werden einzelne Wächter und Paare getrennt gezeigt. Jeder Blick erhält eine Textspur. Erst bei eindeutiger Beweislage werden die Wächter zur Auswahl gestellt, anschließend die drei Begründungen. Ein Antippen der Begründung löst die Prüfung aus. Bei Mehrdeutigkeit bleibt der Fehlerort beim erneuten Beschwören erhalten. Im Liber Arcanum bleiben die realen Werte einsehbar.

TESTS_1.7.10.txt umfasst die bisherigen 12 Bauteilkombinationen und 28 Messwerte mit 168 Messfolgen sowie Browserläufe mit emulierter Touchbedienung bei 320, 385, 820 und 1280 Pixeln. Geprüft wurden unter anderem der Übergang nach einem eindeutigen Blick, die Zurückweisung einer falschen Wahl und das erneute Auswählen eines bereits getesteten Steins. Kein Test mit echten Geräten oder einer Nutzergruppe.

## 1.7.10a · Das Siegel als Anzeige
Die beiden Punkte spiegeln denselben Messwert. Oberhalb der goldenen Kerben ist die Stärke zu groß, unterhalb zu klein. Die goldenen Kerben bezeichnen den Zielwert. Der Abstand ergibt sich aus dem Verhältnis von aktuellem Wert und Ziel und ist nicht linear. Die Skala darunter ist linear. Die Farbe ist durch Beschriftung, Position und Handlungshinweise ergänzt. Wer reduzierte Bewegung eingestellt hat, sieht den neuen Wert ohne Übergang.

Jede der drei Prüfungen beginnt mit einem sichtbaren Beispielstein mit zwei Ringen. Das ist nur eine Vorschau und zählt nicht als Spieleraktion. Beim Wechsel der Ringzahl stammen die Werte weiterhin aus hextech/circuit.js. Die Funken sind eine spielerische Skalierung für die Aufgaben mit 6 V. Die Zahl der Funken je Ring entspricht dem Vierfachen des Zahlenwerts der Stromstärke in Ampere. Bei den hier angebotenen Steinen ergibt das 12, 6, 3 oder 2. Die Glocke braucht sechs, der Schlüssel drei. Der Mondkristall zeigt dagegen seinen Anteil am Sphärendruck. Von insgesamt vier plus N Ringen gehören vier zum Kristall. Jeder Abschnitt im Balken steht für einen Ring. Der Spieler sieht die Beziehung zwischen Gegenstand, Ringzahl und Ziel vor der Auflösung.

Reproduktion über python3 build.py. Zusätzlich zu den bisherigen Tests vergleicht node test_gauge.js die drei Anzeigen für alle Steine mit unabhängigen Rechenwerten. browser_test.py prüft die tatsächlichen Bildschirmkoordinaten beider Punkte relativ zu den Kerben nach der Bewegung. Protokoll in TESTS_1.7.10a.txt. Das Tor nutzt weiterhin sein eigenes Lichtsignal ohne Stärkeskala.

## 1.7.11 · Mechanica · MEC-001 · Die Waage des Händlers

Jorin bittet um Ersatz für verlorene Preisschilder. Ein Mondstein entspricht in den drei getrennten Handelsfällen drei, zwei bzw. vier Münzen. Gleichheit der Steine gilt jeweils innerhalb eines Handels. Die Aufgaben greifen die oben dokumentierte DragonBox-Idee auf. Erst handeln, dann die zugehörige Gleichung im Liber nachlesen. Das Spiel prüft die Lösung durch Rückrechnung und begründet auch Fehlversuche.

Die gleicharmige Waage mit gleich schweren leeren Schalen nutzt models.lever aus core.js. Die Gewichtskraft einer Münze dient als Bezugsgröße. Das Vorzeichen der Differenz rechts minus links bestimmt die sinkende Seite. Vier Grad je Münze bis höchstens 14 Grad dienen allein der Darstellung. Das Buch trennt diesen Hinweis von der physikalischen Regel. Fachgrundlagen sind [LEIFIphysik zum Hebel](https://www.leifiphysik.de/mechanik/einfache-maschinen/grundwissen/hebel) und [Serlo zu Äquivalenzumformungen](https://de.serlo.org/mathe/1847/aequivalenzumformungen).

| Element | Frage | Daten und Darstellung | Handlung | Prüffall |
|---|---|---|---|---|
| Archivbild, Titel, Kapitel und Klangschalter | Wo bin ich und ist Ton aktiv? | Gemeinsames Archiv, aktives Kapitel, Tonstatus | Kapitel oder Ton wechseln | Waage direkt öffnen und stumm lösen |
| Pergament, Jorin und Rat | Was suche ich? | Auftrag und ausklappbarer Hinweis | Eine Münze abnehmen | Ziel vor der ersten Eingabe sichtbar |
| Schalen, Seile und Balken | Welche Seite ist schwerer? | Lasten hängen an gleichen Armen, schwerere Seite sinkt | Leichtere Seite ergänzen oder schwerere entlasten | Beide Richtungen testen |
| Standfuß, Drehpunkt, gestrichelte Linie und Zeiger mit Kerbe | Ist die Waage im Lot? | Fester Bezug und beweglicher Zeiger | Bei Deckung bestätigen | Nur Differenz null ergibt Deckung |
| Blaue Rauten und goldene Scheiben | Was bleibt, was kann weg? | Anzahl Steine und Münzen aus balance | Nur Münzen abnehmen | Auch ohne Farbe an der Form unterscheidbar |
| Rahmen, Zähltext, Handel und Hinweis | Was hat sich geändert? | Versuch, Restmengen und Richtung im selben Feld | Zug korrigieren | Rechts mehr weggenommen als links verfügbar |
| Seitentasten, Übernahme und Protokoll | Was wird gespeichert? | Vorschau und letzter bestätigter Stand | Gleiche Abzüge übernehmen | Einseitige Änderung sperrt Übernahme |
| Zurück und Neubeginn | Wie weit gehe ich zurück? | Vorschau, Verlauf oder Handelsbeginn | Letzten Zug oder gesamten Handel zurücksetzen | Vor und nach Übernahme prüfen |
| Zahlen und Rückmeldung | Wie viel wiegt ein Stein? | Restmünzen geteilt durch Steine | Antwort wählen und Produkt vergleichen | Nur korrekte Antwort öffnet Fortsetzung |
| Liber Arcanum | Welche Rechnung gehört dazu? | Aktuelle Gleichung oder Ungleichung und Quellen | Versuch nachlesen | Ergebnis erst nach Lösung |

Aus diesem Ordner mit Node und Python mit Playwright ausführen. CHROME kann auf das Chromium-Programm verweisen.

```bash
python3 build.py
node test.js && node test_diagnosis.js && node test_gauge.js && node test_balance.js
python3 scale_test.py && python3 browser_test.py
```

Testprotokoll in TESTS_1.7.11.txt. Die Prüfung mit unvorbereiteten Spielenden und eine vollständige Tastaturprüfung stehen aus. Keine pauschale Abnahme der alten Kapitel.

## 1.7.12 · Drei neue Kapitel

Der Einstieg über Valcrest_Nexus.html öffnet die Titanenpforte. Alle acht Kapitel sind direkt erreichbar. Die Kapitelmarken im lokalen Browserspeicher werden einmal pro Kapitel gesetzt. Bei blockiertem Speicher gilt der Fortschritt nur pro Sitzung. Ein Wechsel der Datei oder des Browsers kann einen getrennten Speicher erzeugen. Das Hauptspiel bleibt unberührt.

| Element | Frage | Daten und Darstellung | Handlung | Prüffall |
|---|---|---|---|---|
| Kapitelleiste, Haken und Zähler | Wo bin ich, was ist gelöst? | Aktiver Knopf und eindeutige Menge gelöster Kapitel | Springen, wiederholen | Neuladen und doppelte Lösung |
| Titanenpforte mit Drehpunkt, Balken und gestrichelter Linie | Welche Seite sinkt? | Vorzeichen der Differenz aus models.lever | Rechtes Gewicht versetzen | Waagerecht nur bei gleichem Drehmoment |
| Steine, nummerierte Kerben und Haken | Wie wirken Anzahl und Entfernung zusammen? | Sichtbare Menge und gleiche Schritte zur Achse | Auf dieselbe Kerbennummer tippen | Lösungen 4, 3 und 2 |
| Goldener Lichtweg und türkisfarbener Spiegel | Wohin geht das Licht? | reflect aus der gemeinsamen Optik | In fünf Stellungen drehen | Strahl und Spiegel folgen derselben Normalen |
| Gestricheltes Lot und hohler Stern | Wie treffe ich den Stern? | Normale und Sollrichtung | Gleiche Winkel vergleichen | Nur Treffer füllt den Stern, Lösungen 3, 5 und 2 |
| Knoten, Zweige und Messrunen | Was ist bekannt? | Hextech-Gleichstrommodell, verdeckte Werte mit Fragezeichen | Zwei Messungen wählen | Eine allein öffnet keine Antwort |
| Helle Punkte und Zahlen | Wohin verteilen sich die Funken? | Vier Punkte je Ampere, pro Zweig die gemessene Zahl | Restmenge bestimmen | 9−6, 8−6 und 12−6 ergeben 3, 2 und 6 |
| Stufenanzeige, Zurücksetzen, Rat und Buch | Wie kann ich meine Vermutung überprüfen? | Aktuelle Stufe, Modell und Fehlerrichtung | Erneut spielen oder Fachquelle öffnen | Fehlversuch gibt keinen Fortschritt |

Vorbilder und Quellen sind in SPIELRECHERCHE_1.7.12.md im Engineordner verzeichnet. Die Fachlinks stehen auch direkt im Liber. build.py bindet die reinen Vektor- und Reflexionsfunktionen aus ray_engine.js und optics_engine.js ein. Die Uhr und der Kampf werden im Browser nicht benötigt.

Nach den Tests von 1.7.11 zusätzlich node test_trials.js, python3 nexus_test.py und python3 keyboard_test.py ausführen. Die Pfade in build.py beziehen sich auf die vollständige Paketstruktur. Ergebnisse stehen in FINAL_TESTS_1.7.12.txt und KEYBOARD_1.7.12.txt. Automatisierte Chromium-Prüfung mit Touch und reduzierter Bewegung sowie Tab und Enter. Erstkontakt mit Menschen, echte Geräte und Vergleich mit anderen Browsern bleiben offen.
