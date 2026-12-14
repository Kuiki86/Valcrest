/* W17a.5: redaktionelle Immersionsfassung; keine Spielautorität. */
(function(root){'use strict';
const data={
  "ARC-001": {
    "method": "Beobachten – vorhersagen – messen",
    "paragraphs": [
      [
        "Corvin Hale",
        "Seht die silbernen Ringe auf dem Runentisch. Ich rege nur den ersten an, und doch antwortet wenig später der zweite. Kein Ring wandert durch den Saal: Die Störung zieht weiter, während jeder Ring um seinen Ruhepunkt schwingt. Darin liegt das Wesen einer Sphärenwelle."
      ],
      [
        "Corvin Hale",
        "Ich verdunkle alle Ringe bis auf einen. Zählt seine vollständigen Schwingungen während eines festgelegten Zeitfensters. Das Taktsiegel f zählt die Schwingungen je Sekunde; das Umlaufsiegel T bezeichnet die Dauer einer vollständigen Schwingung. Je rascher der Takt, desto kürzer der Umlauf."
      ],
      [
        "Corvin Hale",
        "Nun enthülle ich die ganze Reihe. Das Wellenschrittsiegel λ bezeichnet den Abstand benachbarter Wellenberge. Hält das Wandersiegel v, die Ausbreitungsgeschwindigkeit, seinen Wert, so verkürzt ein rascherer Takt den Wellenschritt. Bei zwölf Metern je Sekunde und zwei Schwingungen je Sekunde liegen die Berge sechs Meter auseinander. Zeichnet Zeit und Raum getrennt auf eure Messrollen."
      ]
    ],
    "question": "Die Frequenz verdoppelt sich bei unveränderter Ausbreitungsgeschwindigkeit. Was passiert mit dem Bergabstand?",
    "choices": [
      "Er verdoppelt sich.",
      "Er halbiert sich.",
      "Er bleibt gleich."
    ],
    "correct": 1,
    "explanation": "In einer halb so langen Periode wandert die Welle nur halb so weit."
  },
  "ARC-002": {
    "method": "Kontrastbeispiel und quantitative Vorhersage",
    "paragraphs": [
      [
        "Corvin Hale",
        "Zwei Sphären schlagen gleich oft aus, aber eine streicht eine höhere Kerbe an meinem Messstab. Ihr Takt ist gleich; ihre Potenz unterscheidet sich. Das Potenzsiegel A bezeichnet hier den größten Ausschlag von der Ruhelage, die Amplitude."
      ],
      [
        "Corvin Hale",
        "Der Energiekristall steigt nicht im gleichen Maß wie der Ausschlag. Haltet Takt und Trägermedium fest. Verdoppelt ihr die Potenz dieser harmonischen Lehrwelle, zeigt der Kristall das Vierfache ihres Energiekennwerts. Achtet darauf, dass der Kristall kein zweiter Ausschlagmesser ist."
      ],
      [
        "Corvin Hale",
        "Ein vierfacher Ausschlag des Energiekristalls bedeutet weder vierfachen Zauberschaden noch vierfachen Manaverbrauch. Das Gesetz gilt für unsere Lehrsphäre unter diesen Bedingungen. Sucht nun die passende Potenz, ohne den Takt zu verändern."
      ]
    ],
    "question": "Auslenkung von 2 auf 6 bei sonst gleichen Bedingungen: Wie verändert sich der Energiekennwert?",
    "choices": [
      "Dreifach",
      "Sechsfach",
      "Neunfach"
    ],
    "correct": 2,
    "explanation": "Das Verhältnis der Amplituden ist 3; das Verhältnis der Energien im Modell ist 3² = 9."
  },
  "ARC-003": {
    "method": "Begriffsnetz und begründete Verknüpfungen",
    "paragraphs": [
      [
        "Corvin Hale",
        "Vor euch ruhen sechs Erkenntnistafeln. Ein glühendes Feuerzeichen allein sagt mir nichts über seine Beziehung zur Frosttafel. Erst wenn ihr erklären könnt, was zwei Zeichen verbindet, darf ein Erkenntnisfaden zwischen ihnen gezogen werden."
      ],
      [
        "Corvin Hale",
        "Feuer kann Energie an einen Gegenstand abgeben. Seine Temperatur, hier der Wärmegrad, beschreibt dessen thermischen Zustand. Beim Schmelzen kann ein reiner Stoff unter festem Druck Energie aufnehmen, während sein Wärmegrad gleich bleibt. Darum sind Wärmefluss und Wärmegrad nicht dasselbe."
      ],
      [
        "Liora Vane",
        "Zwei Zeichen am selben Erkenntnisfaden sind nicht gleichbedeutend. Mehrere Wege durch ein Tafelnetz können richtig sein. Legt die Tafeln und begründet jeden Übergang. Ein gefundener Zusammenhang ist noch kein Fusionsrezept."
      ]
    ],
    "question": "Was bedeutet eine gültige Kante zwischen zwei Begriffen in diesem Übungsnetz?",
    "choices": [
      "Die Begriffe sind identisch.",
      "Die Fusion ist freigeschaltet.",
      "Ein bekannter Zusammenhang ist dargestellt."
    ],
    "correct": 2,
    "explanation": "Die Kante steht nur für eine vereinfachte Beziehung; sie gewährt keine Zauberfreischaltung."
  },
  "ARC-004": {
    "method": "Zeitdiagramm lesen und einen Parameter variieren",
    "paragraphs": [
      [
        "Corvin Hale",
        "Hört auf die beiden Lehrglocken: Sie schlagen im gleichen Takt, doch die zweite erklingt später. Ebenso können zwei gleichartige Sphären schwingen, ohne dass ihre Berge gleichzeitig eintreffen. Der Abstand auf der Zeitrolle verrät ihren Versatz."
      ],
      [
        "Corvin Hale",
        "Das Versatzsiegel φ bezeichnet den Winkel, um den sich die zweite Sphäre verspätet. Ein ganzer Umlauf entspricht 360 Grad; ein Viertel entspricht 90 Grad. In dieser Messkammer rückt ein größerer Verzögerungswinkel den zweiten Berg nach rechts."
      ],
      [
        "Corvin Hale",
        "Nach einer vollen Drehung sehen beide Wellen wieder aus wie zuvor. Arbeitet darum mit Winkeln von null bis unter 360 Grad. Richtet den Berg der zweiten Welle auf die Zielmarke, bevor wir die Sphären übereinanderlegen."
      ]
    ],
    "question": "Welche Verzögerung entspricht einer halben Periode?",
    "choices": [
      "90°",
      "180°",
      "360°"
    ],
    "correct": 1,
    "explanation": "Eine halbe vollständige Drehung sind 180°. 360° entspricht wieder dem ursprünglichen Zustand."
  },
  "ARC-005": {
    "method": "Vorhersage – getrennte Messung – Überlagerung",
    "paragraphs": [
      [
        "Corvin Hale",
        "Zwei Lehrsphären erfüllen heute denselben Messort. Jede trägt eine eigene Potenz. Haben sie denselben Takt, können Berg auf Berg und Tal auf Tal treffen. Schaut zunächst auf die einzelnen Spuren, dann addiert ihre momentanen Ausschläge."
      ],
      [
        "Corvin Hale",
        "Ich drehe die zweite Sphäre um ein Viertel des Umlaufs. Die vereinte Welle bleibt niedriger, als sie sein könnte. Drehe ich beide in denselben Taktstand, liegen die Berge übereinander; die vereinte Potenz ist die Summe der beiden Einzelpotenzen."
      ],
      [
        "Corvin Hale",
        "Wir nennen das konstruktive Inkursion. Keine der beiden Sphären schöpft dabei Energie aus dem Nichts. Wir beobachten allein ihre Überlagerung an diesem Ort. Stellt die zweite Potenz und den Versatz so ein, dass die vereinte Potenz die Zielkerbe erreicht."
      ]
    ],
    "question": "Zwei gleichfrequente Wellen mit Amplituden 2 und 3 treffen phasengleich zusammen. Wie groß ist die resultierende Amplitude?",
    "choices": [
      "1",
      "5",
      "6"
    ],
    "correct": 1,
    "explanation": "Bei gleicher Phase addieren sich die beiden Amplituden: 2 + 3 = 5."
  },
  "ARC-006": {
    "method": "Fehlerdiagnose durch gezielten Gegenversuch",
    "paragraphs": [
      [
        "Corvin Hale",
        "Seht das unruhige Licht der Messrune. Wir wollen die Schwingung genau an diesem Ort ausgleichen. Eine zweite, kräftig erregte Sphäre allein ist noch kein Gegenzauber: Sie muss im rechten Takt antworten."
      ],
      [
        "Corvin Hale",
        "Wenn ein Berg auf ein gleich tiefes Tal trifft, heben sich ihre momentanen Ausschläge bei 180 Grad Versatz auf. Sind die Potenzen verschieden, bleibt der Betrag ihrer Differenz zurück. Der rechte Winkel allein reicht daher nicht aus."
      ],
      [
        "Liora Vane",
        "Die Messrune schweigt; die beiden Quellen schwingen noch. Auch anderswo im Saal kann eine Schwingung fortbestehen. Betrachtet beide Spuren und ihre Summe, und bringt den Rest auf die Zielkerbe. Übertragt dieses Wissen mit Bedacht auf Schutzmagie; nicht jede Bannwirkung folgt diesem Gesetz."
      ]
    ],
    "question": "Zwei Wellen der Amplituden 5 und 3 stehen in Gegenphase. Wie groß ist ihre Restamplitude?",
    "choices": [
      "0",
      "2",
      "8"
    ],
    "correct": 1,
    "explanation": "In Gegenphase bleibt die Betragsdifferenz |5 − 3| = 2."
  },
  "ARC-007": {
    "method": "Messdaten interpretieren und ein Modell rekonstruieren",
    "paragraphs": [
      [
        "Corvin Hale",
        "Ein einziger flackernder Sphärensang kann aus mehreren regelmäßigen Stimmen bestehen. Auf der Zeitrolle erkennt man sie nicht sofort. Unser Spektralkristall trennt den Gesang in seine einzelnen Takte."
      ],
      [
        "Liora Vane",
        "Vier Kerben leuchten vor euch. Jede steht für einen Takt, ihre Höhe für die Potenz dieser Stimme, nicht für ihre Energie. Eine dunkle Kerbe bedeutet bei diesem gereinigten Versuch, dass die entsprechende Stimme fehlt."
      ],
      [
        "Corvin Hale",
        "Unser Messfenster umfasst ganze Umläufe aller vier erlaubten Stimmen, sodass sie sich sauber trennen lassen. Außerhalb dieser Kammer können Störgeräusche, Messdauer und begrenzte Schärfe das Bild trüben. Findet die beiden Stimmen und ihre Potenzen und lasst den Sphärensang wieder erklingen."
      ]
    ],
    "question": "Ein Spektrum zeigt bei 1 Hz einen Balken der Höhe 2 und bei 3 Hz einen Balken der Höhe 1. Was ist zu folgern?",
    "choices": [
      "Zwei Frequenzanteile sind vorhanden.",
      "Nur eine Welle mit 4 Hz ist vorhanden.",
      "Die Energie ist genau 3 Joule."
    ],
    "correct": 0,
    "explanation": "Die Balken stehen hier für Amplituden bei getrennten Frequenzen, nicht für Joule."
  },
  "ARC-008": {
    "method": "Parameterstudie – Antwortkurve – begründete Auswahl",
    "paragraphs": [
      [
        "Corvin Hale",
        "Ich hänge die Lehrsphäre an einen federnden Träger. Ein kurzer Stoß genügt, damit sie ihren Eigentakt zeigt. Reibung lässt ihren Ausschlag verklingen. Nun erregen wir sie immer wieder und beobachten, wie sie auf unseren Takt antwortet."
      ],
      [
        "Corvin Hale",
        "Nahe ihrem Eigentakt kann die Lehrsphäre besonders heftig antworten: Das ist Resonanz. Das Dämpfungssiegel ζ steht dafür, wie stark die Schwingung abklingt. Stärkere Dämpfung senkt den Gipfel der Antwort; er muss nicht genau beim Eigentakt liegen."
      ],
      [
        "Liora Vane",
        "Erprobt verschiedene Anregungstakte und beide Dämpfungsstufen. Sucht den stärksten bleibenden Ausschlag unter der roten Warnlinie. Diese Lehrsphäre verrät ein Prinzip der Harmonie, nicht die tatsächlichen Kosten oder die Meisterschaft einer Fusion."
      ]
    ],
    "question": "Was verhindert im gedämpften Lehrmodell eine unbegrenzt wachsende Resonanzantwort?",
    "choices": [
      "Die Dämpfung führt Energie ab.",
      "Eine höhere Frequenz erzeugt immer mehr Amplitude.",
      "Die Phase ist grundsätzlich null."
    ],
    "correct": 0,
    "explanation": "Die Dämpfung begrenzt die stationäre Schwingungsantwort."
  },
  "ARC-009": {
    "method": "Perspektiven vergleichen – Hypothese – zwei Messungen verknüpfen",
    "paragraphs": [
      [
        "Liora Vane",
        "Ein Trugbild täuscht euch am linken Fenster und zerfällt am rechten. Ich richte seine Kante auf das erste Messzeichen. Geht nun hinüber: Die Kante verfehlt das zweite Zeichen. Eurem ersten Urteil fehlte ein unabhängiger Blick."
      ],
      [
        "Corvin Hale",
        "Zwei schräge, parallele Blickrichtungen genügen für diesen Lehrspiegel. Verschiebe ich das Bild seitlich, wandern beide Marken gleich weit. Ändere ich seine Tiefe, wandern sie gegeneinander. Die Mitte beider Marken verrät die Lage; ihre halbe Differenz verrät die Tiefe."
      ],
      [
        "Liora Vane",
        "Findet zuerst zwei Stellungen, die am linken Fenster überzeugen, aber am rechten verschieden aussehen. Erst danach bringt beide Ansichten in Einklang. Das lehrt uns, worauf wir bei Trugbildern achten; welche Sinne eine echte Illusion täuschen kann, hängt von ihrer Beschaffenheit ab."
      ]
    ],
    "question": "Beide Sichtmarken wandern gleich weit nach rechts. Was wurde im Lehrmodell verändert?",
    "choices": [
      "Die Tiefe allein.",
      "Die seitliche Position.",
      "Die Beobachtungsrichtung muss verschwunden sein."
    ],
    "correct": 1,
    "explanation": "Eine Positionsänderung wirkt in beiden Ansichten gleich; die Tiefe verändert ihren Abstand."
  },
  "ARC-010": {
    "method": "Planen – Wege vergleichen – Rückkehr absichern",
    "paragraphs": [
      [
        "Corvin Hale",
        "Auf dieser Sphärenkarte ruht das Körpersiegel K am Anker. Das Augensiegel O bezeichnet den Ort, den unsere Lehrprojektion erkunden soll. Verfolgt allein die Erscheinung auf der Karte; der Körper bleibt zurück."
      ],
      [
        "Liora Vane",
        "Die Pfeile verraten, welche Übergänge offen sind. Ein Pfad kann auf dem Hinweg leicht, in der Gegenrichtung aber beschwerlich sein. Lest die Aufwandsmarken und zeichnet sowohl den Weg zum Auge als auch den Weg zurück zum Anker."
      ],
      [
        "Corvin Hale",
        "Mehr als ein Weg kann recht sein. Alle Übergänge müssen offen bleiben, und die Summe ihres Aufwands darf die Lehrreserve nicht überschreiten. Vergleicht zwei Wege. Die Karte lehrt uns Planung und Rückkehr; sie ist kein vollständiger Reisezauber."
      ]
    ],
    "question": "Ein Hinweg braucht 2 Einheiten, der Rückweg 5. Die Reserve beträgt 6. Ist der Plan zulässig?",
    "choices": [
      "Ja, der Hinweg passt.",
      "Ja, nur der größere Teil zählt.",
      "Nein, beide Wege benötigen zusammen 7."
    ],
    "correct": 2,
    "explanation": "Die Reserve gilt für den gesamten Hin- und Rückweg."
  },
  "ARC-011": {
    "method": "Fälle unterscheiden – Wahrheitstabelle – Gegenbeispiele",
    "paragraphs": [
      [
        "Corvin Hale",
        "Eine Rune ist mehr als ein schönes Zeichen. Sie muss wissen, was geschehen soll, wann es geschehen soll und für wen die Wirkung erlaubt ist. Vor euch liegt eine harmlose Signallaterne: Sie besitzt eine Berührungsrune, eine Signalrune und ein getrenntes Erlaubnissiegel."
      ],
      [
        "Corvin Hale",
        "UND fordert beide Zeichen. ODER begnügt sich mit mindestens einem; beide zusammen genügen ebenfalls. Auch Berührung allein und Signal allein lassen sich wählen. Doch selbst ein gültiger Auslöser gewährt noch keine Erlaubnis: Versagt das Erlaubnissiegel, bleibt die Laterne dunkel."
      ],
      [
        "Liora Vane",
        "Findet eine Prüfzeile, in der zwei zunächst gleiche Runenschriften verschieden antworten. Sind beide Zeichen aktiv, gleichen sich UND und ODER; ist nur eines aktiv, unterscheiden sie sich. Eure Lehrschrift muss alle acht Fälle erklären. Eine gelungene Lehrlaterne gewährt euch keine Macht über fremde Siegel."
      ]
    ],
    "question": "Berührung ist wahr, Signal falsch. Der Filter erlaubt die Person. Welche der beiden Regeln leuchtet?",
    "choices": [
      "UND und ODER.",
      "Nur UND.",
      "Nur ODER."
    ],
    "correct": 2,
    "explanation": "ODER genügt ein wahres Signal; UND benötigt beide."
  },
  "ARC-012": {
    "method": "Vorhersage – Energiefluss bilanzieren – Alternativen vergleichen",
    "paragraphs": [
      [
        "Corvin Hale",
        "Feuer auf Wasser gerichtet erzeugt nicht augenblicklich beliebig viel Dampf. Zuerst steigt der Wärmegrad. Erst wenn das Wasser bei unserem fest angenommenen Druck siedet, kann weitere Energie in seine Verwandlung zu Dampf fließen. Achtet darauf, wie dieselbe Wärmezufuhr bei verschiedenen Wassermengen wirkt."
      ],
      [
        "Corvin Hale",
        "Das Messgefäß zählt Wärmemarken: Je Masseneinheit kostet ein Wärmegradschritt von zwanzig Grad eine Marke. Bei hundert Grad benötigt eine volle Dampfeinheit weitere fünf Marken. Dies ist die Skala unseres Lehrgefäßes, kein allgemeines Naturgesetz. Berechnet erst die Erwärmung der gesamten Wassermenge, dann die Verwandlung."
      ],
      [
        "Liora Vane",
        "Prüft zwei Wassermengen. Gelingt es euch bei beiden, die verlangte Dampfmenge hervorzubringen und Flüssigkeit zu behalten, sind beide zulässig, sofern keine Restmarken übrig bleiben. Erklärt mir, weshalb zwei Elementzeichen allein noch keine Fusion begründen. Erkenntnis geht der praktischen Fusionsentwicklung voraus."
      ]
    ],
    "question": "Warum steigt die Temperatur im idealisierten offenen Gefäß während des Siedens nicht weiter, solange Flüssigkeit verbleibt?",
    "choices": [
      "Die zugeführte Energie wird für den Phasenwechsel verwendet.",
      "Die Energie verschwindet.",
      "Wasser hat während des Siedens keine Masse."
    ],
    "correct": 0,
    "explanation": "Bei konstantem Druck dient die weitere Energieübertragung dem Phasenwechsel."
  },
  "ARC-013": {
    "method": "Funktionsanalyse und kontrollierter Vergleich",
    "paragraphs": [
      [
        "Corvin Hale",
        "Eine Lichtquelle lässt einen Strahl entstehen, doch sie bestimmt nicht seinen Weg zu einer verborgenen Messrune. Ein Umlenkfeld weist einem vorhandenen Strahl den Weg, kann ihn jedoch nicht selbst erzeugen. Benennt beide Wirkprinzipien, ehe ihr die Zeichen verbindet."
      ],
      [
        "Corvin Hale",
        "Auch ein Schild und eine Runenwand dienen verschiedenen Zwecken. Der Schild hält eine Störung ab, die Wand begrenzt ihren Bereich. Auf jeder Lehrplatte steht genau das eine Prinzip, das sie beisteuert. Zwei Quellen ersetzen keine Umlenkung, zwei Schilde keine räumliche Begrenzung."
      ],
      [
        "Corvin Hale",
        "Lest den Auftrag auf der Messrolle. Wählt zwei verschiedene Platten und prüft, ob sie gemeinsam alle verlangten und keine unerwünschten Wirkungen beisteuern. Eine richtige Lehrverbindung beweist ein Wirkprinzip, aber sie erschafft noch keinen Zauber."
      ]
    ],
    "question": "Welche Kombination liefert Licht und eine gezielte Umlenkung?",
    "choices": [
      "Zwei Lichtquellen",
      "Lichtquelle und Umlenkfeld",
      "Schild und Runenwand"
    ],
    "correct": 1,
    "explanation": "Die Funktionen ergänzen sich: Erzeugen und Lenken sind verschiedene Aufgaben."
  },
  "ARC-014": {
    "method": "Diagnose und Gegenprobe",
    "paragraphs": [
      [
        "Corvin Hale",
        "Zwei Sphärenstimmen erklingen in dieser Kammer. Der Spektralkristall trennt ihre Takte und Potenzen. Nur eine stört den Versuch; die andere speist eine harmlose Messrune. Ein ungezielter Bann würde auch ihre erwünschte Wirkung unterbrechen."
      ],
      [
        "Corvin Hale",
        "Bei unseren linearen Lehrwellen können wir eine Gegenstimme gleicher Frequenz und passender Potenz erregen. Wählen wir genau 180 Grad Versatz und gleiche Potenz, verstummt die Störung am Messpunkt. Ein falscher Takt kann sie nicht dauerhaft ausgleichen."
      ],
      [
        "Corvin Hale",
        "Erkennt die störende Stimme und stimmt ihre Gegenwelle an. Prüft danach beide Zeichen auf dem Kristall. Erst wenn die Störung schweigt und die erwünschte Stimme fortbesteht, habt ihr diese Bannkunst am Lehrmodell verstanden. Nicht jede Magie lässt sich auf diese Weise bannen."
      ]
    ],
    "question": "Warum reicht eine Gegenwelle beliebiger Frequenz nicht aus?",
    "choices": [
      "Sie hebt jede Welle auf.",
      "Die Phasendifferenz ändert sich bei ungleichen Frequenzen.",
      "Die Frequenz bestimmt nur die Farbe."
    ],
    "correct": 1,
    "explanation": "Eine dauerhafte Auslöschung im Modell benötigt gleiche Frequenzen und passende Phase und Amplitude."
  },
  "ARC-015": {
    "method": "Raumplanung und Grenzfälle",
    "paragraphs": [
      [
        "Corvin Hale",
        "Ein Nullfeld vernichtet keine Materie. Ein mechanischer Riegel bleibt geschlossen, ein fallender Stein fällt weiter. Auch ein befreundeter Zauber kann im Nullfeld verstummen. Darum wählt seinen Ort mit Bedacht."
      ],
      [
        "Corvin Hale",
        "Die überlieferte Lehrtafel unterscheidet Siegel, Illusionen, Fallen und Flüche. Gegen ein Siegel fordert sie streng höhere Meisterschaft, gegen eine Falle mindestens gleiche, bei einer Illusion höchstens eine Stufe Abstand nach unten. Die Untersuchung eines Fluchs verlangt die fünfte Stufe und ist keine automatische Heilung."
      ],
      [
        "Corvin Hale",
        "Der Hallenplan zeigt eine Reihe durch ein festes quadratisches Lehrfeld. Wählt die Mitte und die passende Lehrmeisterschaft. Beide markierten Störungen müssen im Feld liegen und ihre jeweilige Bedingung erfüllen; die geschützte Laterne bleibt außerhalb."
      ]
    ],
    "question": "Was geschieht mit einem rein mechanischen Verschluss in einer Nullzone?",
    "choices": [
      "Er bleibt physisch bestehen.",
      "Er verschwindet automatisch.",
      "Er öffnet sich bei gleicher Meisterschaft."
    ],
    "correct": 0,
    "explanation": "Die Nullzone unterdrückt Magie, nicht physische Mechanik."
  },
  "ARC-016": {
    "method": "Mehrkriterielle Optimierung und Rundungsanalyse",
    "paragraphs": [
      [
        "Corvin Hale",
        "Ich entrolle die überlieferte Kostentafel zur Sphärischen Verbindung. Der erste Kern trägt seine Grundlast; der zweite wird nach Harmonie und Fusionsstufe gewichtet. Rundet den zweiten Anteil zur nächsten ganzen Marke auf, mindestens eins. Harmonie, Meisterschaft und Forschungsqualität sind getrennte Größen."
      ],
      [
        "Corvin Hale",
        "Nach dieser Lehrtafel mindert die Meisterrune die endgültige Manalast um ein Viertel. Multipliziert die bereits berechnete Last mit drei Vierteln und rundet erneut auf, mindestens eins. Bei kleinen Lasten ergibt das nicht immer genau ein Viertel weniger ganze Marken."
      ],
      [
        "Corvin Hale",
        "Hier liegen mehrere vorbereitete Harmoniewerte. Achtet auf die Mindestharmonie des Auftrags. Sucht die geringste zulässige Manalast und schreibt ihren Wert nieder; gleich günstige Einstellungen sind gleichwertig. Die Prüfung allein verleiht euch keine Meisterrune."
      ]
    ],
    "question": "Endkosten der überlieferten Kostentafel 9 Mana vor der Meisterrune: Welcher ganzzahlige Wert folgt aus dem Abschlag?",
    "choices": [
      "6",
      "7",
      "8"
    ],
    "correct": 1,
    "explanation": "9 × 0,75 = 6,75; aufgerundet 7."
  },
  "ARC-017": {
    "method": "Wahrscheinlichkeit, Prozentpunkte und Geltungsgrenzen",
    "paragraphs": [
      [
        "Liora Vane",
        "Auf der überlieferten Brillanztafel liegen vier gleich wahrscheinliche Lose. Eines steht für die Durchdringung eines Nullfeldes oder Gegenzaubers, einmal je Zauberwirkung. Das ist eine Chance von 25 Prozent. Selbst mehrere Fehlversuche hintereinander sind möglich; kein einzelnes Los verspricht Gewissheit."
      ],
      [
        "Corvin Hale",
        "Die zweite Eigenschaft betrifft den Elementwiderstand: Die Lehrtafel nimmt ihm 25 Prozentpunkte. Trägt er sechzig von hundert Marken, bleiben fünfunddreißig. Das ist nicht dasselbe wie ein Viertel der sechzig abzuziehen. Bei null endet die Rechnung; echte Immunitäten und Meisterschaftsgrenzen bleiben bestehen."
      ],
      [
        "Corvin Hale",
        "Drei Prüfzeichen erwarten euch: gewöhnlicher Widerstand, echte Immunität und eine unzulässige Meisterschaft. Berechnet den verbleibenden Widerstand, bestimmt die Zahl der günstigen Lose und bewahrt beide Grenzen. Brillanz ist kein Schlüssel zu jedem Schloss."
      ]
    ],
    "question": "60 % elementare Resistenz minus 25 Prozentpunkte ergeben?",
    "choices": [
      "45 %",
      "35 %",
      "0 %"
    ],
    "correct": 1,
    "explanation": "Prozentpunkte werden direkt subtrahiert: 60−25=35."
  },
  "ARC-018": {
    "method": "Bilanzierung, räumliche Auswahl und Sicherheitsprüfung",
    "paragraphs": [
      [
        "Corvin Hale",
        "Die überlieferte Cataclym-Tafel erhöht die Wirkung am ersten Ziel um ein Viertel. Übersteigt der bestätigte Schaden dessen verbliebene Lebenspunkte, bleibt ein Überschuss. Ohne ihn geht keine weitere Wirkung aus. Unsere Lehrfiguren tragen bereits bestimmte, ganzzahlige Primärwerte."
      ],
      [
        "Corvin Hale",
        "Nach dieser Lehrtafel erreicht der volle Überschuss jeden Gegner bis zu zwei Feldern. Sein Widerstand mindert den erhaltenen Schaden. Verbündete und weiter entfernte Figuren bleiben verschont. Der Überschuss wird weder aufgeteilt noch erneut verstärkt und löst keine weitere Überschusskette aus."
      ],
      [
        "Corvin Hale",
        "Vergleicht die drei vorbereiteten Zieltafeln. Berechnet die Summe der weitergegebenen Werte, nachdem ihr Entfernung und Widerstand jeder Figur geprüft habt. Achtet besonders auf den Verbündeten. Gesucht ist die größte zulässige Gesamtwirkung unter den Bedingungen der Lehrtafel, kein wirklicher Kampf."
      ]
    ],
    "question": "Was geschieht mit einer verbündeten Figur in Reichweite des Überschusses?",
    "choices": [
      "Sie erhält den vollen Überschuss.",
      "Sie erhält die Hälfte.",
      "Sie wird ausgeschlossen."
    ],
    "correct": 2,
    "explanation": "Der überlieferte Cataclym schließt Verbündete aus und erzeugt keine weiteren Überschussketten."
  }
};
if(typeof module!=='undefined')module.exports=data;else root.ArcanaLectures=data;
})(typeof globalThis!=='undefined'?globalThis:this);
