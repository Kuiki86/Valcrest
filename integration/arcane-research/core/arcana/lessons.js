/* W17a.6: redaktionelle Immersionsfassung; keine Spielautorität. */
(function(root){'use strict';
const data={
  "ARC-001": {
    "name": "Die erste Sphärenwelle",
    "designLearningGoal": "Wellenlänge, Frequenz und Schwingung",
    "relatedEffectIds": [
      "G-034"
    ],
    "intro": "Hinter den hohen Fenstern des Arkanums liegt Kronstadt noch im blassen Morgenlicht. Im Lehrsaal brennen nur die blauen Kugellampen über einem langen Tisch aus dunklem Eichenholz. Darauf stehen silberne Ringe in einer geraden Reihe, jeder von einer feinen Rune gehalten. Corvin Hale streift mit seinem Stab den ersten Ring. Ein zarter Ton erklingt; nacheinander beginnen die Ringe zu schwingen, und ein Lichtbogen scheint über die Tischplatte zu wandern. Kein Ring verlässt seinen Platz. Der Magister wartet, bis das letzte Leuchten erloschen ist. „Merkt euch dieses Bild. Was ist durch den Saal gewandert, wenn doch jeder Ring an seinem Ort geblieben ist? Heute lernt ihr, den Schritt und den Takt einer Sphärenwelle zu lesen.“",
    "theory": "Das Umlaufsiegel T misst die Dauer einer vollen Schwingung; das Taktsiegel f zählt volle Schwingungen pro Sekunde. Das Wellenschrittsiegel λ misst den räumlichen Abstand benachbarter Wellenberge. Bei unverändertem Wandersiegel v (Ausbreitungsgeschwindigkeit) gilt λ = v/f. Die Auslenkung einer Rune ist nicht die Geschwindigkeit, mit der sich die Welle ausbreitet.",
    "demo": "Ändere die Frequenz im Übungsversuch und vergleiche die Anzahl der Berge auf der Zeitachse. Bei f = 2 Hz entstehen in einer Sekunde zwei Schwingungen. Bei v = 12 m/s liegen die Wellenberge 6 m auseinander.",
    "exercise": "Stelle im angeleiteten Versuch f = 2 Hz und λ = 6 m ein. Ziel ist eine Welle mit zwei Schwingungen pro Sekunde bei 12 m/s.",
    "hints": [
      "Welche Größe zählt die vollständigen Schwingungen in einer Sekunde?",
      "Die Frequenz ergibt sich aus der Schwingungszahl geteilt durch die Beobachtungszeit.",
      "Teile die gemessene Schwingungszahl durch die Zeit und anschließend die Geschwindigkeit durch diese Frequenz."
    ],
    "book": "Eine Schwingung wiederholt ihren Zustand nach T Sekunden. f = 1/T (Hz); λ = vT = v/f (m). Im Zeitdiagramm ist der Bergabstand T, im Ortsdiagramm λ. Die Lehrwelle hat feste Geschwindigkeit und ist sinusförmig; daraus folgt keine allgemeine Eigenschaft des Äthers. Das Prinzip lässt sich auf Sphärenmagie beziehen; Erkenntnis allein verleiht keinen Zauber.",
    "source": "OpenStax University Physics, Vol. 1, §16.2 Mathematics of Waves.",
    "limit": "Idealisierte harmonische Welle, keine Dämpfung oder Dispersion; 12 m/s ist ein Laborparameter, keine Spielweltkonstante.",
    "disciplineId": "Arcana",
    "level": 1,
    "leadMentorId": "npc_magister-corvin-hale",
    "deputyMentorId": "npc_meisterin-liora-vane",
    "revision": "w17a-local-004",
    "taskId": "ARC-001",
    "learningGoalId": "ARC-001-goal",
    "runeKey": [
      [
        "f",
        "Taktsiegel",
        "Frequenz, Schwingungen je Sekunde (Hz)"
      ],
      [
        "T",
        "Umlaufsiegel",
        "Periodendauer (s)"
      ],
      [
        "λ",
        "Wellenschrittsiegel",
        "Wellenlänge (m)"
      ],
      [
        "v",
        "Wandersiegel",
        "Ausbreitungsgeschwindigkeit (m/s)"
      ]
    ]
  },
  "ARC-002": {
    "name": "Arkane Potenz",
    "designLearningGoal": "Amplitude und Wellenenergie",
    "relatedEffectIds": [
      "G-034"
    ],
    "intro": "Zwei gläserne Sphären schweben über einer mit Messing eingefassten Lehrbank. Ihr bläuliches Licht pulsiert im selben Takt, doch die eine zeichnet nur einen schmalen Bogen auf den Runenstab, während die andere weit über die erste Kerbe hinaus schwingt. Corvin Hale stellt zwischen beide einen Energiekristall, dessen innere Facetten mit jeder Messung aufglimmen. „Auf den Märkten würde man euch die hellere Sphäre als die mächtigere verkaufen. Hier im Arkanum verlangen wir einen besseren Beweis.“ Er lässt den Takt unverändert und vergrößert den Ausschlag einer Sphäre. Der Kristall antwortet überraschend kräftig. „Wächst die Energie wirklich im selben Maß wie die Potenz? Seht genau hin, bevor ihr euer Urteil fällt.“",
    "theory": "Amplitude A bezeichnet den maximalen Abstand von der Ruhelage. In einem linearen harmonischen Modell ist bei gleicher Frequenz und unveränderten übrigen Bedingungen die Energie proportional zum Quadrat der Amplitude. Verdoppelung von A vervierfacht den Energiekennwert; sie verdoppelt ihn nicht.",
    "demo": "Vergleiche A = 1 und A = 2. Die Kurve bleibt gleich schnell, ihre Höhe verdoppelt sich. Der normierte Energiekennwert steigt von 1 auf 4.",
    "exercise": "Erzeuge im Übungsversuch mit Referenzamplitude 1 einen vierfachen Energiekennwert.",
    "hints": [
      "Vergleiche die maximale Auslenkung und nicht die Zahl der Berge.",
      "Der Energiekennwert wächst mit dem Quadrat der Potenz.",
      "Suche die Amplitude, deren Quadrat im Verhältnis zum Quadrat der Referenzamplitude den Zielwert ergibt."
    ],
    "book": "A ist eine Auslenkung, keine Frequenz. E/E₀ = (A/A₀)² unter den genannten Modellbedingungen; ein Verhältnis hat keine Einheit. Das Modell beschreibt keine universelle Beziehung zwischen Manakosten und Schaden.",
    "source": "OpenStax University Physics, Vol. 1, §16.4 Energy and Power of a Wave.",
    "limit": "Lineares Modell, identische Frequenz und Medium; normierte Auslenkungen und Energieverhältnisse.",
    "disciplineId": "Arcana",
    "level": 1,
    "leadMentorId": "npc_magister-corvin-hale",
    "deputyMentorId": "npc_meisterin-liora-vane",
    "revision": "w17a-local-004",
    "taskId": "ARC-002",
    "learningGoalId": "ARC-002-goal",
    "runeKey": [
      [
        "A / A₀",
        "Potenzsiegel / Urpotenz",
        "Amplitude / Referenzamplitude"
      ],
      [
        "E / E₀",
        "Energiesiegel / Urenergie",
        "Energie / Referenzenergie; Quotient ohne Einheit"
      ]
    ]
  },
  "ARC-003": {
    "name": "Das Netzwerk der Elemente",
    "designLearningGoal": "Elementbeziehungen und unterschiedliche Wirkprinzipien",
    "relatedEffectIds": [],
    "intro": "Auf dem steinernen Rundtisch glühen sechs kleine Tafeln. Über dem Zeichen des Feuers tanzt eine Flamme; aus einer anderen steigt silberner Nebel. Die Frosttafel trägt feine Eisblumen, und dazwischen liegen Zeichen für Wärme und Wandel. Corvin Hale schiebt zwei Tafeln zusammen, bis zwischen ihren Rändern ein goldener Lichtfaden erscheint. Dann trennt er sie wieder. „Ein Lichtfaden bedeutet noch lange nicht, dass ihr die Macht besitzt, diese Zeichen zu verschmelzen. Er verrät euch zunächst nur, dass zwischen ihnen ein Zusammenhang besteht.“ Der Magister legt die Feuer- und Frosttafel an die Enden der Lehrbank. „Findet einen Weg zwischen ihnen, dessen jeden Schritt ihr begründen könnt. Die Erkenntnis kommt vor der Kunst des Wirkens.“",
    "theory": "Die Tafeln stehen für unterschiedliche Begriffe. Feuer kann Wärme übertragen; Wärmeübertragung kann Temperatur oder Aggregatzustand ändern. Frost bezeichnet hier eine kalte Erscheinung, nicht eine eigenständige Energieform. Im überlieferten Tafelnetz werden benachbarte Begriffe ohne Richtung verbunden. Eine gültige Verbindung ist keine Gleichsetzung und keine freigeschaltete Fusion.",
    "demo": "Betrachte Feuer—Wärme und Wärme—Zustand. Der erste Übergang beschreibt Energieübertragung; der zweite eine mögliche Veränderung des Zustands. Zwei gleiche Tafeln zählen nicht als zwei verschiedene Begriffe.",
    "exercise": "Verbinde Feuer mit Frost in einer Reihe aus fünf verschiedenen Tafeln. Wähle die drei mittleren so, dass jede Nachbarschaft in der Beziehungstabelle vorkommt.",
    "hints": [
      "Prüfe zuerst die Beziehungen der beiden Endtafeln.",
      "Jedes direkt benachbarte Paar muss in der Tabelle vorkommen; jede Tafel darf nur einmal erscheinen.",
      "Beginne am linken Ende, notiere zulässige Nachbarn und verwerfe Zweige, die das rechte Ende nach drei Zwischenschritten nicht erreichen."
    ],
    "book": "Ein Beziehungsnetz besteht aus Knoten (Begriffe) und Kanten (hier bekannte Zusammenhänge). Unterschiedliche Wege können dieselben Endpunkte verbinden. Wärme ist Energieübertragung aufgrund einer Temperaturdifferenz, Temperatur eine Zustandsgröße. Die Beziehungen sind vereinfachte, ungerichtete Begriffsverknüpfungen der Lehrtafel. Die Lehrtafel zeigt nur Zusammenhänge, noch keine gerichteten Fusionswege.",
    "source": "OpenStax University Physics, Vol. 2, §1.1 Temperature and Thermal Equilibrium, §1.4 Heat Transfer, Specific Heat, and Calorimetry; historisches core.js relations.",
    "limit": "Kein Nexus-Wissensfortschritt, keine Aussage über zulässige Fusionen. Endpunkte und Plättchenbudget gehören nur zu diesem Übungsrätsel.",
    "disciplineId": "Arcana",
    "level": 1,
    "leadMentorId": "npc_magister-corvin-hale",
    "deputyMentorId": "npc_meisterin-liora-vane",
    "revision": "w17a-local-004",
    "taskId": "ARC-003",
    "learningGoalId": "ARC-003-goal",
    "runeKey": []
  },
  "ARC-004": {
    "name": "Sphärenverschiebung",
    "designLearningGoal": "Phasenverschiebung zweier Wellen",
    "relatedEffectIds": [],
    "intro": "Aus zwei schlanken Glockentürmen auf dem Runentisch klingt derselbe regelmäßige Ton. Ihre schwebenden Schriftrollen zeichnen zwei gleichförmige Wellen in blauem und goldfarbenem Licht. Liora Vane hält die zweite Glocke einen Augenblick zurück, bevor sie sie wieder im selben Takt erklingen lässt. Die goldenen Berge erscheinen nun später als die blauen, obwohl beide Reihen unverändert rasch fortschreiten. Corvin Hale zieht mit einer Kreiderune einen Kreis auf die Tischplatte. „Eine volle Runde führt uns an denselben Punkt zurück. Doch ein Viertelkreis kann den Unterschied zwischen zwei Sphären ausmachen. Wie weit muss die zweite zurückbleiben, damit ihr Berg genau unsere Zielmarke trifft?“",
    "theory": "Der Verzögerungswinkel φ (Versatzsiegel) einer gleichfrequenten zweiten Lehrwelle beträgt 360° · Δt/T. Für die Kurve cos(2πt/T − φ) wird φ im Bogenmaß eingesetzt. Eine volle Periode Versatz entspricht keiner Verschiebung.",
    "demo": "Verzögere die zweite Welle um 90°. Ihr erster Berg nach t = 0 liegt bei einem Viertel der Periodendauer. Das Original beginnt mit einem Berg bei t = 0.",
    "exercise": "Verschiebe die zweite Welle so, dass ihr Berg bei einem Viertel der Periode auf der markierten Ziellinie liegt.",
    "hints": [
      "Eine volle Periode entspricht 360°. Die Ziellinie zeigt den gewünschten Berg der zweiten Welle.",
      "Die waagerechte Achse ist in Achtelperioden geteilt. Ein Achtel entspricht 45°.",
      "Multipliziere die markierte Zahl der Achtelperioden mit 45°. Verwende den Winkel zwischen 0° und 315°."
    ],
    "book": "Für gleiche Frequenzen ist die Phasenverschiebung zeitlich konstant. Δφ = 2π·Δt/T im Bogenmaß (hier als positiver Verzögerungswinkel), oder 360°·Δt/T. Die resultierende Amplitude gleichfrequenter Wellen wird im überlieferten Modell über die Phasendifferenz bestimmt. Bei 0° addieren sich gleiche Amplituden, bei 180° löschen sie sich idealisiert aus. Das ist noch keine Regel für reale magische Bannung.",
    "source": "OpenStax University Physics, Vol. 1, §16.2 Mathematics of Waves und §16.5 Interference of Waves.",
    "limit": "Zwei sinusförmige Wellen gleicher Frequenz und Amplitude; Phasen in 45°-Schritten. Keine Magie- oder Kampfmutation.",
    "disciplineId": "Arcana",
    "level": 1,
    "leadMentorId": "npc_magister-corvin-hale",
    "deputyMentorId": "npc_meisterin-liora-vane",
    "revision": "w17a-local-004",
    "taskId": "ARC-004",
    "learningGoalId": "ARC-004-goal",
    "runeKey": [
      [
        "φ",
        "Versatzsiegel",
        "positiver Verzögerungswinkel (Grad oder Bogenmaß)"
      ],
      [
        "Δt",
        "Nachklangsiegel",
        "Zeitverzögerung"
      ],
      [
        "T",
        "Umlaufsiegel",
        "Periodendauer"
      ],
      [
        "t",
        "Zeitsiegel",
        "Zeit"
      ]
    ]
  },
  "ARC-005": {
    "name": "Konstruktive Inkursion",
    "designLearningGoal": "Konstruktive Interferenz und Verstärkung",
    "relatedEffectIds": [
      "pair:015:G-034"
    ],
    "intro": "Die Vorhänge der Lehrhalle sind geschlossen; über einer schwarzen Schieferplatte schweben zwei helle Sphärenquellen. Ihre einzelnen Lichtspuren enden in derselben Messrune. Corvin Hale lässt zunächst jede Quelle für sich schwingen. Als beide gemeinsam erklingen, hebt sich die Spitze der leuchtenden Messlinie höher als zuvor. Ein Murmeln geht durch die Reihen der Lehrlinge. Der Magister verdreht behutsam das Versatzsiegel einer Quelle, und der hohe Ausschlag sinkt wieder. „Die Sphären haben ihre eigene Potenz nicht vergrößert. Was ihr seht, entsteht dort, wo ihre Auslenkungen zusammentreffen. Bringt ihre Berge zum gleichen Augenblick an den Messort und prüft, wie weit sich der Einklang steigern lässt.“",
    "theory": "Bei gleichfrequenten harmonischen Wellen ist die Summe eine harmonische Welle. Treffen ihre Berge gleichzeitig ein (0° Phasendifferenz), ist ihre resultierende Amplitude A₁ + A₂ maximal. Andere Phasen ergeben eine kleinere Amplitude.",
    "demo": "Stelle A₁ = 2, A₂ = 3 und Phase 0° im Übungsversuch ein. Vergleiche die Einzelkurven und die Summe; bei 90° fällt die Resultierende kleiner aus.",
    "exercise": "Erzeuge eine resultierende Amplitude von 5 bei phasengleicher Überlagerung. Danach variieren Referenz und Ziel.",
    "hints": [
      "Welche Phasenstellung lässt beide Berge gleichzeitig eintreffen?",
      "Bei 0° sind die Einzelamplituden direkt addierbar.",
      "Wähle 0° und stelle die zweite Amplitude auf Ziel minus erste Amplitude ein."
    ],
    "book": "Superposition: y = y₁ + y₂. Für zwei gleichfrequente Sinuswellen gilt R² = A₁² + A₂² + 2A₁A₂ cos φ. Bei φ = 0° gilt R = A₁ + A₂. Energieerhaltung bleibt bestehen; lokale Amplitudenverstärkung ist keine neue Energiequelle.",
    "source": "OpenStax University Physics Vol. 1, §16.5 Interference of Waves; historisches core.js models.wave.",
    "limit": "Ideales lineares Modell an einem Messort, keine Aussage über Manaverbrauch, Schaden oder globale Fusionsharmonie.",
    "disciplineId": "Arcana",
    "level": 2,
    "leadMentorId": "npc_magister-corvin-hale",
    "deputyMentorId": "npc_meisterin-liora-vane",
    "revision": "w17a-local-004",
    "taskId": "ARC-005",
    "learningGoalId": "ARC-005-goal",
    "runeKey": [
      [
        "A₁, A₂",
        "Potenzsiegel I und II",
        "Einzelamplituden"
      ],
      [
        "R",
        "Einklangsiegel",
        "resultierende Amplitude"
      ],
      [
        "φ",
        "Versatzsiegel",
        "Phasendifferenz"
      ],
      [
        "y, y₁, y₂",
        "Schwingungsspur",
        "momentane Auslenkungen"
      ]
    ]
  },
  "ARC-006": {
    "name": "Destruktive Inkursion",
    "designLearningGoal": "Destruktive Interferenz und Auslöschung",
    "relatedEffectIds": [
      "pair:G-034:arkanschild"
    ],
    "intro": "In einer Seitenkammer des Arkanums hallt ein gleichmäßiger Sphärenton wider. Zwei Kristalle auf gegenüberliegenden Sockeln werfen blaue und violette Linien auf dieselbe Messrolle. Liora Vane stellt die zweite Linie um eine halbe Runde zurück. Plötzlich liegt die gemeinsame Spur beinahe glatt, während an beiden Sockeln die Kristalle weiter schwingen. Corvin Hale tritt zur ruhigen Messrune und deutet mit dem Stab auf die beiden Quellen. „Wer hier nur auf die Summe blickt, könnte meinen, die Magie sei verschwunden. Doch der Sphärengesang ist nicht verstummt.“ Er lässt einen kleinen Rest sichtbar werden. „Findet heraus, welchen Anteil ihr ausgleichen müsst und weshalb die Stille an diesem Ort nicht für den ganzen Saal gilt.“",
    "theory": "Bei 180° Phasendifferenz trifft der Berg auf das Tal. Die resultierende Amplitude ist |A₁ − A₂|. Vollständige lokale Auslöschung verlangt zusätzlich gleiche Amplituden.",
    "demo": "Wähle bei A₁ = 3 zunächst A₂ = 2 und 180°. Ein Rest von 1 bleibt. Mit A₂ = 3 verschwindet er.",
    "exercise": "Erreiche bei Gegenphase den verlangten Restwert. Bei einem Rest ungleich null können zwei Potenzen gültig sein.",
    "hints": [
      "Wie muss die zweite Welle stehen, damit ihr Tal den ersten Berg trifft?",
      "In Gegenphase bleibt die Betragsdifferenz der Potenzen.",
      "Wähle 180°; probiere A₁ minus oder plus den Zielrest, sofern die Potenz wählbar ist."
    ],
    "book": "Bei φ = 180° gilt R = |A₁ − A₂|. Bei A₁ = A₂ ist R = 0. Die Quellen bleiben angeregt. Ein ruhiger Ort beweist keine räumlich vollständige Auslöschung.",
    "source": "OpenStax University Physics Vol. 1, §16.5 Interference of Waves; historisches core.js models.wave.",
    "limit": "Keine Änderung der Nullzonen-, Bann- oder Schildregeln; ideales lokales Überlagerungsmodell.",
    "disciplineId": "Arcana",
    "level": 2,
    "leadMentorId": "npc_magister-corvin-hale",
    "deputyMentorId": "npc_meisterin-liora-vane",
    "revision": "w17a-local-004",
    "taskId": "ARC-006",
    "learningGoalId": "ARC-006-goal",
    "runeKey": [
      [
        "A₁, A₂",
        "Potenzsiegel I und II",
        "Einzelamplituden"
      ],
      [
        "R",
        "Einklangsiegel",
        "Restamplitude"
      ],
      [
        "φ",
        "Versatzsiegel",
        "Phasendifferenz"
      ]
    ]
  },
  "ARC-007": {
    "name": "Sphärenspektroskopie",
    "designLearningGoal": "Spektrale Unterscheidung von Signalen",
    "relatedEffectIds": [
      "ERK-01",
      "ERK-02"
    ],
    "intro": "Liora Vane hebt den Deckel eines Kästchens aus geschwärztem Silber. Darin ruht ein geschliffener Spektralkristall, in dessen Facetten eine unregelmäßig zitternde Lichtspur gefangen scheint. Aus dem Kristall dringt ein vielstimmiges Summen, dessen einzelne Töne kaum zu unterscheiden sind. Liora schiebt eine Messrolle darunter; neben der verwobenen Kurve erscheinen zwei getrennte leuchtende Marken. Corvin Hale neigt sich über die Schrift. „Eine scheinbar wirre Spur kann aus wenigen geordneten Stimmen bestehen. Doch die Lautstärke einer Stimme und ihr Takt sind nicht dieselbe Eigenschaft.“ Er reicht euch zwei unbespielte Sphärentafeln. „Entschlüsselt den Gesang und lasst beide Quellen so erklingen, dass sie gemeinsam genau diese Spur ergeben.“",
    "theory": "Ein Signal kann als Summe harmonischer Anteile beschrieben werden. Das Amplitudenspektrum zeigt, welche Frequenzen mit welcher Amplitude beteiligt sind. Frequenz und Amplitude sind unterschiedliche Messgrößen.",
    "demo": "Im Übungsbild sind zwei Frequenzbalken sichtbar. Wähle ihre Frequenzen und Höhen und vergleiche die rekonstruierte Zeitkurve mit dem Messsignal.",
    "exercise": "Rekonstruiere beide Anteile. Die Reihenfolge der beiden Quellen ist beliebig, aber die Frequenzen müssen verschieden sein.",
    "hints": [
      "Suche zuerst die beiden Balken mit Höhe größer null.",
      "Lies zu jedem belegten Balken die Frequenz auf der Achse und die Amplitude an der Skala ab.",
      "Stelle je einen Generator auf eine der beiden abgelesenen Frequenzen und seine Amplitude. Die Reihenfolge spielt keine Rolle."
    ],
    "book": "Im Modell s(t) = Σ Aₖ cos(2πfₖt) über eine Sekunde, fₖ ∈ {1,2,3,4} Hz. Die ganzzahligen Frequenzen sind über dieses Fenster orthogonal. Das Amplitudenspektrum ist kein Energiespektrum.",
    "source": "OpenStax University Physics Vol. 1, §16.2 Mathematics of Waves und §16.5 Interference of Waves; neues lokales lineares Messmodell.",
    "limit": "Zwei phasengleiche Kosinuskomponenten, kein Rauschen, keine unbekannten Phasen, keine globale Erkenntnisengine.",
    "disciplineId": "Arcana",
    "level": 2,
    "leadMentorId": "npc_magister-corvin-hale",
    "deputyMentorId": "npc_meisterin-liora-vane",
    "revision": "w17a-local-004",
    "taskId": "ARC-007",
    "learningGoalId": "ARC-007-goal",
    "runeKey": [
      [
        "s(t)",
        "Sphärenlied",
        "Signal als Funktion der Zeit"
      ],
      [
        "Aₖ",
        "Stimmenpotenz",
        "Amplitude des Anteils k"
      ],
      [
        "fₖ",
        "Stimmentakt",
        "Frequenz des Anteils k"
      ],
      [
        "t",
        "Zeitsiegel",
        "Zeit"
      ]
    ]
  },
  "ARC-008": {
    "name": "Ätherische Harmonie",
    "designLearningGoal": "Resonanz und ätherische Harmonie",
    "relatedEffectIds": [
      "pair:ERK-01:ERK-03"
    ],
    "intro": "Ein filigraner Messingrahmen hält eine schwingende Rune über einem Bett aus dunklem Filz. Corvin Hale tippt sie an; ihr Lichtbogen wird allmählich kleiner, bis nur noch ein Funke in der Mitte steht. Dann regt er sie mit regelmäßigem Sphärentakt an. Bei manchen Takten antwortet sie kaum, bei anderen schlägt sie so weit aus, dass sich die goldene Grenzmarke rot färbt. Der Magister verstärkt die Dämpfung und der Ausschlag beruhigt sich. „Ein unkundiger Magier würde stets nach der größten Antwort greifen. Ein kundiger weiß, dass Einklang auch Grenzen hat.“ Er weist auf die Grenzrune. „Sucht die kräftigste Antwort, die unsere Lehrbank noch zulässt.“",
    "theory": "Ein gedämpfter harmonischer Oszillator antwortet auf periodische Anregung mit einer frequenzabhängigen stationären Amplitude. Bei kleiner Dämpfung liegt ein Resonanzmaximum nahe der Eigenfrequenz. Stärkere Dämpfung vermindert die Antwort.",
    "demo": "Vergleiche bei unveränderter Eigenfrequenz verschiedene Anregungsfrequenzen und beide Dämpfungsstufen. Beobachte die normierte Antwortkurve und die Sicherheitsgrenze.",
    "exercise": "Finde die größte zulässige Antwort unter der vorgegebenen Grenze. Die Zielfrequenz ist nicht zwingend die Eigenfrequenz.",
    "hints": [
      "Suche den Gipfel der Antwortkurve, aber überschreite nicht die Sicherheitslinie.",
      "Vergleiche beide Dämpfungskurven. Die größere Dämpfung vermindert die Antwort bei gleicher Frequenz.",
      "Prüfe alle markierten Frequenzen beider Kurven. Wähle den höchsten Messwert, der die Grenze nicht überschreitet."
    ],
    "book": "Für einen linear gedämpften, sinusförmig erzwungenen Oszillator lautet die auf den statischen Ausschlag normierte stationäre Amplitude R = 1/√((1−r²)²+(2ζr)²), r=f/f₀ und ζ>0. Die Sicherheitsgrenze gehört nur zur Messkammer.",
    "source": "OpenStax University Physics Vol. 1, §15.6 Forced Oscillations; neues lokales Oszillatormodell.",
    "limit": "Stationärer linearer Oszillator, diskrete Frequenzwahl und Messwert in Hundertsteln; kein Fusionsharmonie- oder XP-Wert.",
    "disciplineId": "Arcana",
    "level": 2,
    "leadMentorId": "npc_magister-corvin-hale",
    "deputyMentorId": "npc_meisterin-liora-vane",
    "revision": "w17a-local-004",
    "taskId": "ARC-008",
    "learningGoalId": "ARC-008-goal",
    "runeKey": [
      [
        "R",
        "Einklangsiegel",
        "normierte stationäre Amplitude"
      ],
      [
        "f",
        "Taktsiegel",
        "Anregungsfrequenz"
      ],
      [
        "f₀",
        "Eigentaktsiegel",
        "Eigenfrequenz"
      ],
      [
        "r",
        "Taktverhältnis",
        "f/f₀"
      ],
      [
        "ζ",
        "Dämpfungssiegel",
        "Dämpfungsverhältnis"
      ]
    ]
  },
  "ARC-009": {
    "name": "Das stabile Trugbild",
    "designLearningGoal": "Stabilität und Grenzen optischer Täuschung",
    "relatedEffectIds": [
      "trugbild",
      "001",
      "007"
    ],
    "intro": "Liora Vane führt euch vor eine dunkle Samtnische. In ihr schwebt scheinbar ein kleiner leuchtender Turm; seine Spitze steht genau vor einer eingravierten Marke. Die Meisterin bittet euch, zum zweiten Sichtfenster zu wechseln. Von dort scheint derselbe Turm plötzlich neben der vorgesehenen Linie zu stehen. Corvin Hale legt die beiden Beobachtungsmarken auf eine Messrolle, ohne die Illusion zu verändern. „Euer Auge hat euch nicht belogen“, sagt Liora. „Es hat nur von einem anderen Ort aus gesehen.“ Sie lässt die Tiefe des Trugbildes langsam wandern. „Ein Bild, das aus einer Richtung überzeugend wirkt, muss aus der anderen noch lange nicht stimmen. Richtet den Turm so ein, dass beide Wächterfenster dieselbe Täuschung tragen.“",
    "theory": "Ein Objekt erscheint aus verschiedenen Blickrichtungen an verschiedenen Orten vor einem Hintergrund. In unserem vereinfachten Projektionsmodell lautet die Sichtmarke s = x − b·d. x ist die Objektposition, d die Tiefe und b die Blickrichtung (−1 oder +1). Zwei unterschiedliche Beobachtungen können die unbekannten Größen bestimmen. Eine Übereinstimmung in nur einem Sichtfenster beweist noch keine stabile Illusion.",
    "demo": "Verschiebe den Kristall und ändere seine Tiefe. Vergleiche beide Sichtmarken. Eine Verschiebung von x bewegt beide Marken gleich; eine größere Tiefe bewegt sie in entgegengesetzte Richtungen.",
    "exercise": "Im Lehrbeispiel sind die Zielmarken 4 und 0. Stelle Position 2 und Tiefe 2 ein und beobachte, dass beide Ansichten zugleich passen.",
    "hints": [
      "Prüfe nicht nur das linke Sichtfenster.",
      "Die Mitte beider Zielmarken ergibt die Position; ihr Abstand hängt von der Tiefe ab.",
      "Addiere beide Marken und halbiere die Summe. Halbiere dann die Differenz der linken und rechten Marke."
    ],
    "book": "Stereoskopie und Bewegungsparallaxe helfen, räumliche Tiefe zu erschließen. Im Lehrmodell sind sₗ=x+d und sᵣ=x−d; daher x=(sₗ+sᵣ)/2 und d=(sₗ−sᵣ)/2. Stabilität bedeutet hier Übereinstimmung aus zwei festgelegten Richtungen, nicht perfekte Täuschung aller Sinne. Transfer: Trugbild, Trugzwilling und Sphärentrug.",
    "source": "OpenStax Astronomy 2e, §19.2 (Parallaxe); Psychology 2e, §5.3 (Tiefenwahrnehmung); vereinfachte Parallelprojektion als lokale Lehranalogie.",
    "limit": "Kein vollständiger perspektivischer Strahlengang, keine realen Illusionskosten oder Wahrnehmungswürfe.",
    "disciplineId": "Arcana",
    "level": 3,
    "leadMentorId": "npc_magister-corvin-hale",
    "deputyMentorId": "npc_meisterin-liora-vane",
    "revision": "w17a-local-004",
    "taskId": "ARC-009",
    "learningGoalId": "ARC-009-goal",
    "runeKey": [
      [
        "s, sₗ, sᵣ",
        "Sichtmarken",
        "projizierte Marke, links und rechts"
      ],
      [
        "x",
        "Lagesiegel",
        "seitliche Objektposition"
      ],
      [
        "d",
        "Tiefensiegel",
        "Tiefe"
      ],
      [
        "b",
        "Blicksiegel",
        "Blickrichtung −1 oder +1"
      ]
    ]
  },
  "ARC-010": {
    "name": "Das wandernde Bewusstsein",
    "designLearningGoal": "Bewusstsein und Trennung von Körper und Projektion",
    "relatedEffectIds": [
      "011"
    ],
    "intro": "Über dem Tisch liegt eine Karte aus schwarzem Pergament, deren Wege im Licht der Kugellampen wie feine Silberadern erscheinen. Corvin Hale setzt ein Körpersiegel an den Rand und Liora Vane lässt am anderen Ende ein winziges Auge aufleuchten. Dazwischen öffnen und schließen sich markierte Durchgänge. Ein blasser Lichtfunke stellt die Lehrprojektion dar; kein Lehrling muss seinen eigenen Körper verlassen. Liora zieht den Funken zum Auge und zeigt auf einen Rückweg, dessen Richtungssiegel anders liegen. „Ankommen ist nicht dasselbe wie heimkehren.“ Corvin deutet auf die begrenzte Reserve am Kartenrand. „Wählt einen Hinweg und einen Rückweg, die zusammen tragbar bleiben. Der Körperanker weicht dabei keinen Fingerbreit.“",
    "theory": "Wir modellieren die Sphärenwanderung durch einen gerichteten Graphen. Knoten sind Orte; Kanten sind zulässige Wege mit ganzzahligen Laboraufwänden. Die Projektion muss den Beobachtungsort erreichen und zum Körper zurückkehren. Die Summe der vier gerichteten Teilwege darf die verfügbare Reserve nicht überschreiten. Hin- und Rückwege müssen nicht gleich sein.",
    "demo": "Wähle zuerst einen günstigen Hinweg; prüfe anschließend die Rückroute. Vergleiche die kumulierten Aufwände. Ein kurzer Hinweg kann durch einen teuren Rückweg ungeeignet werden.",
    "exercise": "Wähle je einen Zwischenknoten für den Hin- und Rückweg. Der Körperanker bleibt K. Erreiche das Auge O und kehre innerhalb der Laborreserve zurück.",
    "hints": [
      "Was muss nach der Beobachtung noch möglich sein?",
      "Lies die Pfeilrichtung und addiere Hin- und Rückaufwand.",
      "Vergleiche die Summe K→Zwischenort→O und O→Zwischenort→K mit der Reserve; jeder zulässige Gesamtweg genügt."
    ],
    "book": "Ein gerichteter gewichteter Graph trennt Orte, erlaubte Übergänge und Aufwand. Für einen geschlossenen Lehrweg muss der Ausgangsknoten wieder erreicht werden. Eine Projektion ist in Valcrest nicht gleichbedeutend mit der körperlichen Ortsänderung. Anwendung: Sphärenwanderung.",
    "source": "Graphentheorie als Lehrmodell; Entscheidung 46, Sphärenwanderung und bestehende Trennung von Körper und Projektion.",
    "limit": "Keine Aussage über reale Bewusstseinswanderung, Zauberreichweite, Mana, Weltnavigation oder Rückkehrregeln; Reserve ist ausschließlich Laborgröße.",
    "disciplineId": "Arcana",
    "level": 3,
    "leadMentorId": "npc_magister-corvin-hale",
    "deputyMentorId": "npc_meisterin-liora-vane",
    "revision": "w17a-local-004",
    "taskId": "ARC-010",
    "learningGoalId": "ARC-010-goal",
    "runeKey": [
      [
        "K",
        "Körpersiegel",
        "Ausgangs-/Rückkehrort"
      ],
      [
        "O",
        "Augensiegel",
        "Beobachtungsort"
      ]
    ]
  },
  "ARC-011": {
    "name": "Die Sprache der Runen",
    "designLearningGoal": "Symbol, Auslöser und Berechtigung einer Rune",
    "relatedEffectIds": [
      "002",
      "009",
      "runenwall"
    ],
    "intro": "Eine Laterne aus grünlichem Glas steht auf einem Runenpult neben drei kleinen Siegeltafeln. Corvin Hale berührt die erste; nichts geschieht. Liora Vane gibt vom anderen Ende der Lehrbank ein Lichtsignal, und die Laterne flammt auf, sobald die eingestellte Regel erfüllt ist. Als sie das Erlaubnissiegel wechselt, bleibt dieselbe Laterne beim nächsten Versuch dunkel. Corvin dreht die Tafeln so, dass ihre Schrift zu den Lehrlingen weist. „Eine Rune ist keine Bitte, sondern eine sorgfältig gefasste Bedingung. Berührung, Zeichen und Erlaubnis können verschiedene Dinge bedeuten.“ Er stellt acht kleine Prüffiguren neben die Laterne. „Schreibt eine Regel, die nicht nur einmal richtig wirkt, sondern in jeder dieser Prüfungen.“",
    "theory": "Ein Symbol bezeichnet eine Wirkung oder Bedingung; ein Auslöser liefert ein Ereignis. Eine Berechtigung entscheidet unabhängig davon, für wen die Wirkung ausgelöst werden darf. Die Übungsrune kennt vier Sensorregeln: Berührung, Signal, mindestens eines (ODER) und beide (UND). Dazu kommt der Personfilter: alle, nur Berechtigte oder nur Unberechtigte. Wir prüfen die acht möglichen Kombinationen dreier binärer Eingaben.",
    "demo": "Wähle UND und nur Berechtigte. Die Laterne leuchtet ausschließlich dann, wenn Berührung und Signal vorliegen und die Person berechtigt ist. Wechsle auf ODER und beobachte, welche Zeilen sich ändern.",
    "exercise": "Konfiguriere Sensorregel und Personfilter so, dass sämtliche Sollzustände in der Wahrheitstabelle getroffen werden. Ein einzelner passender Fall genügt nicht.",
    "hints": [
      "Suche zwei Zeilen, die sich nur in der Berechtigung unterscheiden.",
      "Vergleiche dann die Fälle mit nur einem Sensor und mit beiden Sensoren.",
      "Bestimme zuerst den Personfilter; prüfe anschließend Berührung, Signal, UND und ODER gegen alle acht Fälle."
    ],
    "book": "Wahrheitstabellen zeigen den Ausgabewert für jede Eingabekombination. Die Lehrwirkung lautet Auslöser UND Personfilter. A∨B bedeutet mindestens eines, A∧B bedeutet beide. Ein Auslöser ist keine Zugriffsberechtigung. Thematische Bezüge: Wächterrune, Arkane Siegelrune, Runenwall.",
    "source": "Formale Aussagenlogik und Entscheidung 46; lokales Lehrmodell.",
    "limit": "Unabhängige binäre Prüfsignale; keine Autorisierung echter Runen, kein Bann, kein Schaden, keine neue NPC-Berechtigung.",
    "disciplineId": "Arcana",
    "level": 3,
    "leadMentorId": "npc_magister-corvin-hale",
    "deputyMentorId": "npc_meisterin-liora-vane",
    "revision": "w17a-local-004",
    "taskId": "ARC-011",
    "learningGoalId": "ARC-011-goal",
    "runeKey": [
      [
        "A, B",
        "Prüfzeichen I und II",
        "boolesche Eingangswerte"
      ],
      [
        "∧",
        "Doppelsiegel",
        "logisches UND"
      ],
      [
        "∨",
        "Wahlsiegel",
        "inklusives ODER"
      ]
    ]
  },
  "ARC-012": {
    "name": "Elementare Verschmelzung",
    "designLearningGoal": "Elementkombination und Wechselwirkung",
    "relatedEffectIds": [
      "dampfstoss",
      "feuersturm"
    ],
    "intro": "Über einer flachen Wärmeplatte steht ein offenes Glasgefäß, dessen Rand im Licht einer Feuerrune kupferfarben glänzt. Corvin Hale hält eine Messrune in das Wasser. Zunächst steigt ihre Anzeige stetig; bald ziehen feine Dampfschwaden über den Rand, während im Gefäß noch Wasser zurückbleibt. Der Magister weist auf die Wärmemarken, die weiterhin verbraucht werden, obwohl die Temperatur in diesem Abschnitt des Lehrversuchs nicht weiter steigt. „Wer Feuer und Wasser nur als gegensätzliche Zeichen betrachtet, verpasst den Wandel, den sie gemeinsam bewirken können.“ Er stellt frische Lehrgefäße bereit. „Erzeugt die geforderte Dampfmenge, ohne alles Wasser zu verlieren oder die Bilanz der Wärmemarken offen zu lassen.“",
    "theory": "Das Lehrmodell trennt Erwärmung und Verdampfung. Je Masseneinheit kostet jeder Temperaturanstieg um 20 °C eine Laboreinheit. Bei 100 °C (angenommener Normaldruck) benötigt jede verdampfte Masseneinheit weitere fünf Laboreinheiten. Erst nach Erwärmung der gesamten Flüssigkeit beginnt die Verdampfung. Bei verbleibender Flüssigkeit bleibt die Temperatur im Modell bei 100 °C. Wir zählen nur ganze Dampfeinheiten; nicht vollständig verbuchte Phasenwechselenergie erscheint als Restmarken. Diese müssen zusammen mit der verbleibenden Flüssigkeit zur Vorgabe passen.",
    "demo": "Vergleiche dieselbe Wärmezufuhr für zwei Wassermengen. Mehr Wasser braucht mehr Energie, um die Siedetemperatur zu erreichen. Beobachte erst die Temperatur und dann die Anzahl der verdampften Einheiten.",
    "exercise": "Stelle Wasser und Wärmeeintrag so ein, dass die geforderte Dampfmenge entsteht, noch Flüssigkeit verbleibt und keine Restmarken verbleiben.",
    "hints": [
      "Vor der Verdampfung muss das ganze Wasser die Siedetemperatur erreichen.",
      "Berechne Erwärmungsaufwand = Masse × (100 − Starttemperatur)/20. Jede Dampfeinheit braucht zusätzlich fünf.",
      "Wähle eine Wassermenge oberhalb der Zieldampfmenge und addiere Erwärmungs- und Verdampfungsaufwand. Prüfe, ob die Einstellung verfügbar ist."
    ],
    "book": "Bei konstantem Druck kann Wärmeübertragung die Temperatur erhöhen oder einen Phasenwechsel bewirken. Q=m·c·ΔT und Qᵥ=mᵥ·Lᵥ beschreiben idealisierte Teilprozesse. Hier werden bewusst normierte, nicht reale Stoffkonstanten eingesetzt. Thematischer Transfer: Dampfstoss und Feuersturm; tatsächliche Fusionen folgen ihren vorhandenen Rezepten und Wirkungsprofilen.",
    "source": "Kalorimetrisches Lehrmodell; OpenStax University Physics Vol. 2, §1.4 Heat Transfer, Specific Heat, and Calorimetry; §1.5 Phase Changes.",
    "limit": "Nur idealisiertes Wasser im offenen Lehrgefäß, keine Druckberechnung, keine reale Versuchsanleitung, keine neuen Manakosten oder Fusionsregeln.",
    "disciplineId": "Arcana",
    "level": 3,
    "leadMentorId": "npc_magister-corvin-hale",
    "deputyMentorId": "npc_meisterin-liora-vane",
    "revision": "w17a-local-004",
    "taskId": "ARC-012",
    "learningGoalId": "ARC-012-goal",
    "runeKey": [
      [
        "Q / Qᵥ",
        "Wärmesiegel / Wandlungswärme",
        "Wärmeübertragung / Verdampfungswärme (J)"
      ],
      [
        "m / mᵥ",
        "Massesiegel / Dampfmasse",
        "Masse / verdampfte Masse (kg)"
      ],
      [
        "c",
        "Wärmemaß",
        "spezifische Wärmekapazität (J/(kg·K))"
      ],
      [
        "ΔT",
        "Wärmegradschritt",
        "Temperaturänderung (K)"
      ],
      [
        "Lᵥ",
        "Wandlungsmaß",
        "spezifische Verdampfungsenthalpie (J/kg)"
      ]
    ]
  },
  "ARC-013": {
    "name": "Funktionsfusion",
    "designLearningGoal": "Funktionale Kombination von zwei Wirkprinzipien",
    "relatedEffectIds": [
      "pair:heiligeslicht:umlenkfeld",
      "pair:arkanschild:runenwall"
    ],
    "intro": "Auf einem Messingrahmen liegen vier schmale Funktionsplatten, jede mit einem anderen Zeichen. Eine davon entzündet einen blassen Lehrstrahl; eine andere vermag einen vorhandenen Strahl umzulenken. Corvin Hale setzt die zweite allein in den Rahmen, doch die Zielrune bleibt dunkel. Erst als eine passende Quelle hinzukommt, wandert das Licht zur vorgesehenen Marke. „Nicht jede Verbindung ist eine Vermischung von Feuer, Frost oder anderen Elementen. Manchmal ergänzt eine Wirkung genau das, was einer anderen fehlt.“ Er löst die beiden Platten wieder aus ihrer Fassung. „Heute beurteilt ihr Funktionen, keine wirklichen Fusionsrezepte. Findet die beiden Zeichen, die gemeinsam den Auftrag der Lehrbank erfüllen.“",
    "theory": "Ein Funktionsmodell beschreibt Eingaben, Wirkprinzipien und gewünschte Ausgaben. Die Lehrplatten tragen je eine Funktion; die Vereinigung ihrer Funktionsmengen wird mit dem Soll verglichen. Eine reale Fusion kann zusätzliche Wechselwirkungen besitzen.",
    "demo": "Vergleiche Lichtquelle + Schild mit Lichtquelle + Umlenkfeld. Die Messbank markiert fehlende und unerwünschte Funktionen.",
    "exercise": "Erfülle den Auftrag Licht erzeugen und lenken mit genau zwei unterschiedlichen Platten.",
    "hints": [
      "Welche zwei Funktionen fordert der Auftrag?",
      "Prüfe jede Platte einzeln; zusätzliche Funktionen sind hier unerwünscht.",
      "Wähle die beiden Platten, deren Funktionsmenge exakt dem Soll entspricht. Die Reihenfolge spielt hier keine Rolle."
    ],
    "book": "Funktionsfusion verbindet komplementäre Prinzipien. Eine Funktionsmenge ist keine Rezeptfreigabe. Lichtlenkung und Schild/Runenwall sind die genehmigten thematischen Beispiele.",
    "limit": "Abstrakte Funktionsanalyse; keine neue Rezept-, Wirkungs- oder Freischaltregel.",
    "source": "Entscheidung 46; historisches Valcrest_Research_1.5/KONZEPT.md und core.js; lokales Lehrmodell (keine neue externe Fachprüfung).",
    "disciplineId": "Arcana",
    "level": 4,
    "leadMentorId": "npc_magister-corvin-hale",
    "deputyMentorId": "npc_meisterin-liora-vane",
    "revision": "w17a-local-004",
    "taskId": "ARC-013",
    "learningGoalId": "ARC-013-goal",
    "runeKey": []
  },
  "ARC-014": {
    "name": "Störung des Äthers",
    "designLearningGoal": "Störung und Unterbrechung magischer Wirkungen",
    "relatedEffectIds": [
      "pair:004:ERK-02",
      "004"
    ],
    "intro": "In der verdunkelten Sphärenkammer tanzen zwei Lichtspuren über einen Kristall. Eine davon folgt dem ruhigen Takt der Messrune; die andere zeichnet einen unerwünschten, regelmäßigen Ausschlag darüber. Liora Vane lässt die beiden Quellen hinter einer Blende verborgen und schiebt euch die Messrolle mit ihren getrennten Stimmen hin. Corvin Hale warnt davor, auf gut Glück eine Gegenwelle zu wirken. „Wer sämtliche Stimmen zum Schweigen bringt, hat die Störung vielleicht beseitigt, aber auch den Gesang vernichtet, den er bewahren sollte.“ Der Magister markiert eine der beiden Linien. „Trefft nur diese Stimme mit eurem Gegenklang. Die andere muss unverändert weiter erklingen.“",
    "theory": "Superposition addiert Auslenkungen. Bei gleicher Frequenz gilt für die resultierende Amplitude Aᵣ²=A₁²+A₂²+2A₁A₂ cos φ. Verschiedene Spektrallinien werden getrennt ausgewertet.",
    "demo": "Verändere Frequenz, Potenz und Phase der Gegenwelle und beobachte getrennt beide Kanäle.",
    "exercise": "Unterdrücke die markierte Störlinie, ohne die zweite Linie zu verändern.",
    "hints": [
      "Welche Spektrallinie ist als Störung gekennzeichnet?",
      "Gleiche Frequenz und gleiche Amplitude sind notwendig.",
      "Stelle die Störfrequenz und ihre Potenz ein; wähle 180° Gegenphase."
    ],
    "book": "Selektive Störung verlangt Diagnose, passenden Eingriff und Kontrolle des verbleibenden Signals. Die Nullzone und der Erkenntnisbezug bleiben thematische Transfers; echte Bannregeln folgen den überlieferten Regeln wirklicher Zauber.",
    "limit": "Lineares Zweifrequenzmodell am Messpunkt; keine tatsächliche Nullzonen- oder Gegenzauberausführung.",
    "source": "Entscheidung 46; historisches Valcrest_Research_1.5/KONZEPT.md und core.js; lokales Lehrmodell (keine neue externe Fachprüfung).",
    "disciplineId": "Arcana",
    "level": 4,
    "leadMentorId": "npc_magister-corvin-hale",
    "deputyMentorId": "npc_meisterin-liora-vane",
    "revision": "w17a-local-004",
    "taskId": "ARC-014",
    "learningGoalId": "ARC-014-goal",
    "runeKey": [
      [
        "A₁, A₂",
        "Potenzsiegel I und II",
        "Einzelamplituden"
      ],
      [
        "Aᵣ",
        "Einklangsiegel",
        "resultierende Amplitude"
      ],
      [
        "φ",
        "Versatzsiegel",
        "Phasendifferenz"
      ]
    ]
  },
  "ARC-015": {
    "name": "Die perfekte Nullzone",
    "designLearningGoal": "Räumliche Begrenzung und Unterdrückung von Magie",
    "relatedEffectIds": [
      "004"
    ],
    "intro": "Auf einem Grundriss der Lehrhalle stehen drei leuchtende Marken, zwei für störende Wirkungen und eine für eine harmlose Laterne. Corvin Hale schiebt einen matten, dreifeldbreiten Rahmen über die Karte; die erfassten Marken werden schattiert, während außerhalb des Rahmens alles sichtbar bleibt. Daneben ruht eine überlieferte Tafel, auf der verschiedene Arten von Wirkungen und ihre Grenzen verzeichnet sind. „Eine Nullzone ist kein Riss im Gefüge der Welt, und ein Schatten auf unserer Karte ist noch kein Beweis, dass jede Magie dort verstummt.“ Er gibt euch den Rahmen zurück. „Erfasst die beiden Störungen, lasst die Laterne frei und achtet darauf, welche Meisterschaft die alte Tafel verlangt.“",
    "theory": "Für den Lehrplan gilt |x−c|≤1 bei festem 3×3-Querschnitt. Die überlieferte Nullzonentafel unterscheidet die Meisterschaftsbedingungen je Objektart. Die Modellstufe ist keine tatsächliche Meisterschaft des Magiers.",
    "demo": "Verschiebe die Zone über den Hallenplan und prüfe das Siegel mit gleicher und höherer Modellstufe.",
    "exercise": "Erfasse beide markierten Störungen, lasse die Lehrlaterne außerhalb und erfülle die überlieferte Meisterschaftsbedingung.",
    "hints": [
      "Beginne mit der räumlichen Überdeckung.",
      "Für Siegel ist Gleichstand nicht genug; für Fallen reicht Gleichstand.",
      "Bestimme alle Mittelpunkte, die beide Störungen, aber nicht die Laterne erfassen; prüfe dann die beiden Meisterschaftsbedingungen."
    ],
    "book": "Nullzonen sind räumlich begrenzt. Unterdrückung ist nicht Vernichtung, physische Wirkungen bleiben bestehen. Die Bedingungen des überlieferten Modells sind nicht als neue Regeln wirklicher Zauber auszulegen.",
    "limit": "Eindimensionaler Ausschnitt eines festen 3×3-Lehrfeldes, keine laufenden Effekte, kein Kampf, keine Änderung der globalen Nullzonenengine.",
    "source": "Entscheidung 46; historisches Valcrest_Research_1.5/KONZEPT.md und core.js; lokales Lehrmodell (keine neue externe Fachprüfung).",
    "disciplineId": "Arcana",
    "level": 4,
    "leadMentorId": "npc_magister-corvin-hale",
    "deputyMentorId": "npc_meisterin-liora-vane",
    "revision": "w17a-local-004",
    "taskId": "ARC-015",
    "learningGoalId": "ARC-015-goal",
    "runeKey": [
      [
        "x",
        "Ortsmarke",
        "Position auf dem Hallenplan"
      ],
      [
        "c",
        "Mittelsiegel",
        "Zentrum der Lehrzone"
      ]
    ]
  },
  "ARC-016": {
    "name": "Meisterprüfung der Verbindung",
    "designLearningGoal": "Meisterprüfung: Sphärische Verbindung und Kostenoptimierung",
    "relatedEffectIds": [],
    "intro": "Am Abend sind nur noch die Lampen über der Meisterbank entzündet. Auf einem Pult aus dunklem Stein liegen zwei verbundene Kernzeichen, eine Reihe Harmoniemarken und die Abschrift einer alten Kostentafel. Corvin Hale lässt eine goldene Zählrune über die Einträge wandern; manche Verbesserungen des Einklangs verändern ihre Anzeige, andere lassen sie unverändert. „Ein schöneres Gefüge ist nicht immer ein sparsameres. Und Rundungen können dafür sorgen, dass zwei verschiedene Verbindungen denselben Preis fordern.“ Der Magister schiebt euch die Tafel der Verbindung zu. „Beweist, dass ihr den geringsten zulässigen Aufwand gefunden habt. Wir prüfen die überlieferte Rechnung, nicht eure Berechtigung, eine Meisterrune zu wirken.“",
    "theory": "Überlieferte Kostentafel: C = a + max(1, ⌈b·f(H)·(1−0,05·(t−1))⌉); Cᵣ = max(1, ⌈0,75·C⌉). Harmoniemaße ab 90/75/50/25 Prozent: 0,4/0,5/0,75/1; darunter 1,5. Wähle die geringste zulässige Runenlast.",
    "demo": "Vergleiche zwei zulässige Harmoniewerte und die Kosten vor und nach der Meisterrune. Beobachte Rundungsplateaus.",
    "exercise": "Wähle einen zulässigen Harmoniewert mit minimalen Endkosten und nenne diese Kosten.",
    "hints": [
      "Trenne Mindestharmonie und Kostenminimum.",
      "Berechne zuerst die regulären Kosten mit dem passenden Faktor.",
      "Runde erst den zweiten Kernanteil auf, addiere den ersten Kern, multipliziere die Summe mit 0,75 und runde erneut auf. Vergleiche alle zulässigen Werte."
    ],
    "book": "Sphärische Verbindung: überliefert 25 % Abschlag auf endgültige Kosten, Aufrundung und Mindestwert 1. Optimierung kann Gleichstände besitzen. Die Meisterrune bleibt an die bestehenden Voraussetzungen gebunden; Theorie allein gewährt keine Rune.",
    "limit": "Historische core.fusion als Lehrreferenz, keine aktuelle Spellcraft-Kostenautorität und keine neue Rune.",
    "source": "Entscheidung 46; historisches Valcrest_Research_1.5/KONZEPT.md und core.js; lokales Lehrmodell (keine neue externe Fachprüfung).",
    "disciplineId": "Arcana",
    "level": 5,
    "leadMentorId": "npc_magister-corvin-hale",
    "deputyMentorId": "npc_meisterin-liora-vane",
    "revision": "w17a-local-004",
    "taskId": "ARC-016",
    "learningGoalId": "ARC-016-goal",
    "runeKey": [
      [
        "C / Cᵣ",
        "Manalastsiegel / Runenlast",
        "Gesamtkosten ohne / mit Meisterrune"
      ],
      [
        "a, b",
        "Kernlast I und II",
        "Grundkosten der Kerne"
      ],
      [
        "H",
        "Harmoniesiegel",
        "Harmonie in Prozent"
      ],
      [
        "f(H)",
        "Harmoniemaß",
        "Harmonie-Faktor, nicht Frequenz"
      ],
      [
        "t",
        "Stufensiegel",
        "Fusionsstufe"
      ],
      [
        "⌈…⌉",
        "Aufrundungszeichen",
        "nächsthöhere oder gleiche ganze Zahl"
      ]
    ]
  },
  "ARC-017": {
    "name": "Meisterprüfung der Brillanz",
    "designLearningGoal": "Meisterprüfung: Brillanz und begrenzte Durchdringung",
    "relatedEffectIds": [],
    "intro": "Liora Vane stellt vier gleichartige versiegelte Lose auf einen Samtstreifen. Dahinter stehen kleine Widerstandstafeln, deren Licht beim Verändern der Lehrmarken schwächer wird. Eine davon trägt zusätzlich ein unversehrtes Schutzzeichen. Corvin Hale hebt eines der Lose an, ohne es zu öffnen. „Ein günstiges Los unter vieren verspricht euch keinen Erfolg bei jedem vierten Versuch. Und ein schwächerer gewöhnlicher Widerstand ist noch lange kein aufgehobenes Schutzgesetz.“ Liora trennt die Schutztafel von den übrigen. „Die alte Kunst der Brillanz verlangt, dass ihr Chance, Durchdringung und Grenzen auseinanderhaltet. Lest die Lose und die Widerstandszeichen, bevor ihr euer Ergebnis auf die Prüfrolle schreibt.“",
    "theory": "25 % entspricht 1 von 4 gleich wahrscheinlichen Ergebnissen. Restresistenz im vereinfachten Bereich 0–100: max(0,R−25). Immunität und Meisterschaftsgrenzen werden getrennt behandelt.",
    "demo": "Vergleiche relative Verringerung mit der Subtraktion von Prozentpunkten und beobachte die vier Lose. Die Grenztafeln bleiben gesperrt.",
    "exercise": "Berechne die verbleibende gewöhnliche Resistenz, wähle die Zahl der günstigen Lose und bestätige beide Grenzen.",
    "hints": [
      "Ein Prozentpunkt ist keine relative Prozentänderung.",
      "Vier gleich wahrscheinliche Lose: ein Viertel davon ist günstig.",
      "Ziehe 25 Punkte ab, begrenze bei null, wähle ein günstiges Los und erhalte Immunität und Meisterschaftsgrenzen."
    ],
    "book": "Brillanz: überliefert 25 % Chance einmal je Zauberwirkung gegen Nullfeld/Gegenzauber und 25 Prozentpunkte elementare Resistenzdurchdringung. Echte Immunität und Meisterschaftsgrenzen bleiben erhalten.",
    "limit": "Statische Lehrtafel; kein Wurf, kein Eingriff in native Widerstände oder Host-Gates.",
    "source": "Entscheidung 46; historisches Valcrest_Research_1.5/KONZEPT.md und core.js; lokales Lehrmodell (keine neue externe Fachprüfung).",
    "disciplineId": "Arcana",
    "level": 5,
    "leadMentorId": "npc_magister-corvin-hale",
    "deputyMentorId": "npc_meisterin-liora-vane",
    "revision": "w17a-local-004",
    "taskId": "ARC-017",
    "learningGoalId": "ARC-017-goal",
    "runeKey": [
      [
        "R",
        "Widerstandssiegel",
        "gewöhnliche elementare Resistenz in Prozent"
      ]
    ]
  },
  "ARC-018": {
    "name": "Meisterprüfung des Cataclym",
    "designLearningGoal": "Meisterprüfung: Cataclym und Überschussschaden",
    "relatedEffectIds": [],
    "intro": "Die letzte Lehrbank gleicht einer kleinen Arena aus schwarzem Schiefer. Winzige Messfiguren stehen in eingravierten Feldern; einige tragen goldene Zeichen der Verbündeten, andere rote Gegnerzeichen. Corvin Hale legt drei versiegelte Primärtafeln neben das Feld. Beim Vorführen einer Tafel glüht eine Zielmarke auf, und die Messrolle verzeichnet, welcher Anteil der vorgegebenen Wirkung über die verbleibende Lebenskraft hinausreicht. Weitere Marken erscheinen nur an den nach der alten Cataclym-Tafel zulässigen Stellen. „Dies ist kein Wettstreit um den größten ersten Schlag. Die Kunst liegt darin, den Überschuss und seine Grenzen zu verstehen.“ Er lässt die drei Tafeln vor euch liegen. „Vergleicht ihre Folgen und wählt diejenige, deren zulässige Gesamtwirkung am größten ist.“",
    "theory": "Überschuss U=max(0,D−LP) aus dem bestätigten Primärschaden D. Die überlieferte Cataclym-Tafel liefert für jeden nicht verbündeten Gegner in Distanz ≤2 einen gerundeten, resistenzbereinigten Einzelwert. Primärwerte sind hier vorgegeben; kein neues Schadensrundungsrecht.",
    "demo": "Vergleiche Primärtafeln mit unterschiedlichen Rest-LP und prüfe die Wirkung auf nahen Gegner, entfernten Gegner und Verbündeten.",
    "exercise": "Wähle die Primärtafel mit maximaler Summe zulässiger Überschusswerte und gib diese Summe an.",
    "hints": [
      "Berechne zunächst nur den Überschuss des Primärziels.",
      "Entferne Verbündete und Gegner außerhalb von zwei Feldern aus der Bilanz.",
      "Wende die angegebenen Widerstände auf jeden verbleibenden Einzelwert an, runde wie in der Lehrbank und addiere. Vergleiche alle Primärtafeln."
    ],
    "book": "Cataclym: überliefert +25 % Primärschaden; voller Überschuss je Gegner bis zwei Felder, Widerstände, keine Wirkung auf Verbündete, keine weitere Überschusskette, kein erneuter Bonus. Der tatsächliche Kampf folgt den tatsächlichen Zauberregeln.",
    "limit": "Historische core.blast; vorgegebene ganzzahlige Primärwerte, keine neue Schadens-, Ziel- oder Kampfregel.",
    "source": "Entscheidung 46; historisches Valcrest_Research_1.5/KONZEPT.md und core.js; lokales Lehrmodell (keine neue externe Fachprüfung).",
    "disciplineId": "Arcana",
    "level": 5,
    "leadMentorId": "npc_magister-corvin-hale",
    "deputyMentorId": "npc_meisterin-liora-vane",
    "revision": "w17a-local-004",
    "taskId": "ARC-018",
    "learningGoalId": "ARC-018-goal",
    "runeKey": [
      [
        "U",
        "Überhangsiegel",
        "Überschussschaden"
      ],
      [
        "D",
        "Erstschlagsiegel",
        "bestätigter Primärschaden"
      ],
      [
        "LP",
        "Lebenssiegel",
        "verbleibende Lebenspunkte"
      ]
    ]
  }
};
if(typeof module!=='undefined')module.exports=data;else root.ArcanaLessons=data;
})(typeof globalThis!=='undefined'?globalThis:this);
