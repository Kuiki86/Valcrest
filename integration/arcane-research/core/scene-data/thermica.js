(function(root){"use strict";
const data={
  "THE-001": {
    "lesson": {
      "taskId": "THE-001",
      "name": "Wärme oder Temperatur?",
      "disciplineId": "Thermica",
      "level": 1,
      "designLearningGoal": "Unterschied zwischen Temperatur und Wärmeübertragung",
      "learningGoalId": "THE-001-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Auf Ilvanes Lehrbank liegen ein kleiner Messingring und ein großes Wassergefäß. Beide Temperaturzeichen glimmen auf derselben Kerbe. Die Magistra nimmt den Ring mit einer isolierten Lehrzange auf und hält ihn neben das Gefäß, ohne dass die Anzeigen sich ändern. Corvin stellt zwei identische Wärmemarken bereit und lässt die Modelltemperaturen unterschiedlich steigen. „Eine heiße Nadel und ein heißer Kessel können gleich heiß sein. Aber wer ihre Wärmevorräte verwechselt, hat die Gildenrechnung nicht verstanden.“",
      "theory": "Bei unverändertem Zustand ohne Phasenwechsel gilt für die Wärmezufuhr Q=m·c·ΔT, wenn die spezifische Wärmekapazität c näherungsweise konstant ist. Die Temperatur ist keine gespeicherte Wärmemenge; innere Energie ist eine Zustandsgröße.",
      "demo": "Temperatur beschreibt einen thermischen Zustand. Wärme ist Energie, die wegen eines Temperaturunterschieds übertragen wird. Eine größere Masse desselben Stoffes benötigt mehr Energie für denselben Temperaturanstieg.",
      "exercise": "Gebt zwei Lehrkörpern dieselbe Wärmemarke und vergleicht den Anstieg der Temperatur. Dann ändert die Masse so, dass beide dieselbe Endtemperatur erreichen.",
      "hints": [
        "Halte den Stoff fest und ändere die Masse.",
        "Vergleiche m·c.",
        "Setze Q=m·c·ΔT ein."
      ],
      "book": "Temperatur charakterisiert einen Zustand; Wärme ist Energieübertragung. Masse und Wärmekapazität bestimmen den Temperaturanstieg bei gegebener Wärmezufuhr.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Konstantes c, keine Verluste oder Phasenwechsel.",
      "runeKey": [
        [
          "Q",
          "Wärmesiegel",
          "übertragene Wärme (J)"
        ],
        [
          "T",
          "Wärmegrad",
          "Temperatur (°C)"
        ],
        [
          "c",
          "Wärmefassmaß",
          "spezifische Wärmekapazität (J/(kg·K))"
        ]
      ],
      "gameDesign": "Wärmebank mit Massen, Stoffkapazitäten und Energiepaketen; Temperaturanstieg einstellen und gleichen Temperaturwert bei unterschiedlichen Energiebilanzen erkennen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Beobachten – vergleichen – beschreiben",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Temperatur beschreibt einen thermischen Zustand. Wärme ist Energie, die wegen eines Temperaturunterschieds übertragen wird. Eine größere Masse desselben Stoffes benötigt mehr Energie für denselben Temperaturanstieg."
        ],
        [
          "Corvin Hale",
          "Bei unverändertem Zustand ohne Phasenwechsel gilt für die Wärmezufuhr Q=m·c·ΔT, wenn die spezifische Wärmekapazität c näherungsweise konstant ist. Die Temperatur ist keine gespeicherte Wärmemenge; innere Energie ist eine Zustandsgröße."
        ],
        [
          "Ilvane Sorrel",
          "Gebt zwei Lehrkörpern dieselbe Wärmemarke und vergleicht den Anstieg der Temperatur. Dann ändert die Masse so, dass beide dieselbe Endtemperatur erreichen."
        ]
      ],
      "question": "Brauchen zwei unterschiedlich große Wasserportionen für dieselbe Temperaturerhöhung gleich viel Energie?",
      "choices": [
        "Ja, Temperatur und Energie sind dasselbe.",
        "Die kleinere Masse braucht immer mehr.",
        "Nein, die größere Masse braucht mehr."
      ],
      "correct": 2,
      "explanation": "Nein, die größere Masse braucht mehr."
    }
  },
  "THE-002": {
    "lesson": {
      "taskId": "THE-002",
      "name": "Die schmelzende Eisrune",
      "disciplineId": "Thermica",
      "level": 1,
      "designLearningGoal": "Schmelzen und Phasenwechsel",
      "learningGoalId": "THE-002-goal",
      "relatedEffectIds": [
        "frostsplitter"
      ],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "In einer flachen silbernen Schale liegt ein sternförmiger Eisstein. Ilvane schaltet die Wärmerune auf die erste Stufe. Die Temperaturmarke steigt bis zum Schmelzpunkt und verharrt dort, während sich das Eis in glänzende Tropfen verwandelt. Corvin hebt die Messrolle an: Die zugeführte Energie wächst weiter, obwohl der Temperaturzeiger ruht. „Seht ihr, wie der Stoff das Werk aufnimmt, ohne seinen Wärmegrad zu erhöhen?“",
      "theory": "Vor und nach dem Schmelzen beschreibt Q=m·c·ΔT die Temperaturänderung. Für den Phasenwechsel gilt Q_S=m·L_S, mit spezifischer Schmelzenthalpie L_S. Die Gesamtenergie ist die Summe der notwendigen Abschnitte.",
      "demo": "Beim Schmelzen muss Energie übertragen werden, um den festen Zustand aufzulösen. Während reines Eis und Wasser bei konstantem Druck gemeinsam im Gleichgewicht vorliegen, bleibt die Temperatur näherungsweise am Schmelzpunkt.",
      "exercise": "Dosiert virtuelle Wärmemarken zunächst zum Erwärmen, dann zum Schmelzen. Erreicht den geforderten Flüssigkeitsanteil, ohne den verbleibenden Eisanteil durch eine falsche Temperaturänderung zu erklären.",
      "hints": [
        "Lies zuerst den Schmelzpunkt.",
        "Trenne Erwärmen und Phasenwechsel.",
        "Ziehe die Erwärmungsenergie ab und teile den Rest durch L_S."
      ],
      "book": "Schmelzen benötigt Energie, selbst bei konstantem Wärmegrad während des Gleichgewichtsphasenwechsels. Gefrieren gibt diese Energie wieder ab.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Reines Wasser bei festem Druck, vereinfachte Stoffdaten, keine Unterkühlung.",
      "runeKey": [
        [
          "L_S",
          "Schmelzsiegel",
          "spezifische Schmelzenthalpie (J/kg)"
        ],
        [
          "Q",
          "Wärmesiegel",
          "Wärme (J)"
        ]
      ],
      "gameDesign": "Stückweise Wärmebilanz; Anfangstemperatur, Masse und Wärmepakete variieren, Zielanteil geschmolzen und Energiegrenze; Phasendiagramm anzeigen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Beobachten – vergleichen – beschreiben",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Beim Schmelzen muss Energie übertragen werden, um den festen Zustand aufzulösen. Während reines Eis und Wasser bei konstantem Druck gemeinsam im Gleichgewicht vorliegen, bleibt die Temperatur näherungsweise am Schmelzpunkt."
        ],
        [
          "Corvin Hale",
          "Vor und nach dem Schmelzen beschreibt Q=m·c·ΔT die Temperaturänderung. Für den Phasenwechsel gilt Q_S=m·L_S, mit spezifischer Schmelzenthalpie L_S. Die Gesamtenergie ist die Summe der notwendigen Abschnitte."
        ],
        [
          "Ilvane Sorrel",
          "Dosiert virtuelle Wärmemarken zunächst zum Erwärmen, dann zum Schmelzen. Erreicht den geforderten Flüssigkeitsanteil, ohne den verbleibenden Eisanteil durch eine falsche Temperaturänderung zu erklären."
        ]
      ],
      "question": "Warum kann die Temperatur trotz weiterer Wärmezufuhr zeitweise konstant bleiben?",
      "choices": [
        "Das Eis hat plötzlich keine Masse.",
        "Die Energie wird für den Phasenwechsel benötigt.",
        "Die Wärmerune überträgt gar keine Energie."
      ],
      "correct": 1,
      "explanation": "Die Energie wird für den Phasenwechsel benötigt."
    }
  },
  "THE-003": {
    "lesson": {
      "taskId": "THE-003",
      "name": "Thermische Balance",
      "disciplineId": "Thermica",
      "level": 2,
      "designLearningGoal": "Thermisches Gleichgewicht",
      "learningGoalId": "THE-003-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Zwei Glasgefäße sind über eine kupferne Kontaktplatte verbunden. Im einen leuchten rote, im anderen blaue Wärmerunen. Ilvane öffnet das Kontaktsiegel; die Anzeigen bewegen sich aufeinander zu. Als beide dieselbe Kerbe erreichen, hört das wandernde Licht auf, sich bevorzugt in eine Richtung zu bewegen. Corvin schließt den Rahmen um beide Gefäße. „Gleichgewicht heißt nicht, dass die Welt ihre Bewegung verloren hat. Es heißt, dass kein gerichteter Überschuss mehr fließt.“",
      "theory": "Ohne Verluste und Phasenwechsel gilt m₁c₁(T₁−T_f)=m₂c₂(T_f−T₂). Für denselben Stoff ergibt sich der massengewichtete Mittelwert. Bei unterschiedlichen Stoffen sind m·c die Gewichte.",
      "demo": "Wärme fließt ohne weitere Antriebe netto vom wärmeren zum kälteren Körper. Bei thermischem Gleichgewicht haben beide dieselbe Temperatur. Wie nahe diese am jeweiligen Ausgangswert liegt, hängt von den Wärmefassmaßen ab.",
      "exercise": "Wählt aus den vorgegebenen Warm- und Kaltmengen eine Kombination, die nach dem Kontakt genau im Zielband ruht. Erklärt, warum der Mittelwert nicht immer das arithmetische Mittel ist.",
      "hints": [
        "Vergleiche die Wärmefassmaße.",
        "Setze abgegebene gleich aufgenommener Energie.",
        "Berechne T_f=(m₁c₁T₁+m₂c₂T₂)/(m₁c₁+m₂c₂)."
      ],
      "book": "Thermisches Gleichgewicht bedeutet gleicher Wärmegrad und kein Netto-Wärmefluss. Die Gleichgewichtstemperatur folgt aus Energieerhaltung.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Isoliertes Zweikörpersystem, konstante Wärmekapazitäten, keine Phasenwechsel.",
      "runeKey": [
        [
          "T_f",
          "Ausgleichsgrad",
          "Gleichgewichtstemperatur (°C)"
        ],
        [
          "c",
          "Wärmefassmaß",
          "spezifische Wärmekapazität"
        ]
      ],
      "gameDesign": "Mischungs-/Kontaktbank mit core.thermal für gleiche Stoffe, sonst gewichtete Wärmebilanz; Masse, Starttemperatur und Zielband variieren.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Vorhersagen – erproben – erklären",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Wärme fließt ohne weitere Antriebe netto vom wärmeren zum kälteren Körper. Bei thermischem Gleichgewicht haben beide dieselbe Temperatur. Wie nahe diese am jeweiligen Ausgangswert liegt, hängt von den Wärmefassmaßen ab."
        ],
        [
          "Corvin Hale",
          "Ohne Verluste und Phasenwechsel gilt m₁c₁(T₁−T_f)=m₂c₂(T_f−T₂). Für denselben Stoff ergibt sich der massengewichtete Mittelwert. Bei unterschiedlichen Stoffen sind m·c die Gewichte."
        ],
        [
          "Ilvane Sorrel",
          "Wählt aus den vorgegebenen Warm- und Kaltmengen eine Kombination, die nach dem Kontakt genau im Zielband ruht. Erklärt, warum der Mittelwert nicht immer das arithmetische Mittel ist."
        ]
      ],
      "question": "Wovon hängt die Endtemperatur außer den Anfangstemperaturen ab?",
      "choices": [
        "Von den Wärmekapazitäten m·c der Körper.",
        "Nur von der Farbe der Gefäße.",
        "Von keiner weiteren Größe."
      ],
      "correct": 0,
      "explanation": "Von den Wärmekapazitäten m·c der Körper."
    }
  },
  "THE-004": {
    "lesson": {
      "taskId": "THE-004",
      "name": "Die verlorene Wärme",
      "disciplineId": "Thermica",
      "level": 2,
      "designLearningGoal": "Wärmeverluste und Isolierung",
      "learningGoalId": "THE-004-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Vor einem offenen Fenster stehen drei kleine Modellhäuser. In jedem glimmt ein gleicher Wärmestein. Das erste besitzt blanke Metallwände, das zweite eine dicke Faserschicht, das dritte einen schmalen Spalt am Dach. Als die Sanduhr abläuft, sinkt der Wärmegrad im Spalthaus schneller. Ilvane zieht die Messrollen nebeneinander und schließt das Fenster. „Die Gilde zahlt für jedes Wärmesiegel, das ihr durch die Wand verschenkt.“",
      "theory": "In einem einfachen stationären Modell beträgt der Wärmeleistungsverlust P=H·ΔT, wobei H der gesamte Wärmeleitwert in W/K ist. Parallele Verlustwege addieren sich. Für konstante Bedingungen ist Q=P·t.",
      "demo": "Eine Dämmung vermindert Wärmeübertragung, erzeugt aber keine Wärme. Ein Spalt oder eine leitende Brücke kann trotz guter Wanddämmung einen großen Verlustpfad bilden.",
      "exercise": "Schließt geeignete Verlustwege und wählt Dämmschichten unter einem festen Bauvorrat. Vergleicht den Heizbedarf vor und nach dem Umbau.",
      "hints": [
        "Suche alle Wege nach draußen.",
        "Addiere ihre Leitwerte.",
        "Berechne H_ges·ΔT und vergleiche die zulässigen Bauvarianten."
      ],
      "book": "Isolierung reduziert Wärmeübertragung. Gesamte Verluste können durch einzelne Wärmebrücken oder Öffnungen bestimmt werden.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Konstanter Temperaturunterschied, lineares stationäres Lehrmodell; keine reale Gebäudeberechnung.",
      "runeKey": [
        [
          "H",
          "Verlustsiegel",
          "Wärmeleitwert (W/K)"
        ],
        [
          "P",
          "Werktaktsiegel",
          "Wärmeleistung (W)"
        ]
      ],
      "gameDesign": "Modellhaus mit tabellierten Wand-, Dach- und Spaltleitwerten; Kombinationen aus Dämmung und Dichtung, Mindestverlust unter Budget.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Vorhersagen – erproben – erklären",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Eine Dämmung vermindert Wärmeübertragung, erzeugt aber keine Wärme. Ein Spalt oder eine leitende Brücke kann trotz guter Wanddämmung einen großen Verlustpfad bilden."
        ],
        [
          "Corvin Hale",
          "In einem einfachen stationären Modell beträgt der Wärmeleistungsverlust P=H·ΔT, wobei H der gesamte Wärmeleitwert in W/K ist. Parallele Verlustwege addieren sich. Für konstante Bedingungen ist Q=P·t."
        ],
        [
          "Ilvane Sorrel",
          "Schließt geeignete Verlustwege und wählt Dämmschichten unter einem festen Bauvorrat. Vergleicht den Heizbedarf vor und nach dem Umbau."
        ]
      ],
      "question": "Kann eine gute Wanddämmung durch einen offenen Spalt entwertet werden?",
      "choices": [
        "Nein, die dickste Wand bestimmt immer alles.",
        "Nur wenn die Dämmung Wärme erzeugt.",
        "Ja, der Spalt schafft einen zusätzlichen Verlustweg."
      ],
      "correct": 2,
      "explanation": "Ja, der Spalt schafft einen zusätzlichen Verlustweg."
    }
  },
  "THE-005": {
    "lesson": {
      "taskId": "THE-005",
      "name": "Die wachsende Metallstange",
      "disciplineId": "Thermica",
      "level": 2,
      "designLearningGoal": "Thermische Ausdehnung von Festkörpern",
      "learningGoalId": "THE-005-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Unter einem Maßbogen liegt eine blanke Messingstange, deren Ende einen hauchdünnen Zeiger berührt. Ilvane erwärmt die virtuelle Stange; der Zeiger schiebt sich langsam über die Goldkerben. Eine zweite, gleich lange Stange aus einem anderen Lehrmetall bewegt ihn weniger weit. Corvin zeigt auf eine schmale Lücke zwischen zwei Schienenstücken. „Wer diese Fuge aus Geiz schließt, wird an einem heißen Tag eine andere Form seiner Schiene kennenlernen.“",
      "theory": "Bei kleinen Temperaturänderungen gilt Δl=α·l₀·ΔT. α ist der materialspezifische lineare Ausdehnungskoeffizient in 1/K. Ein fest eingespannter Stab kann thermische Spannungen entwickeln.",
      "demo": "Viele Festkörper dehnen sich beim Erwärmen aus, doch nicht alle im selben Maß. Je länger das Werkstück und je größer der Temperaturwechsel, desto größer die Längenänderung im einfachen Modell.",
      "exercise": "Wählt das Metall und die nötige Fugenweite so, dass sich die Lehrschienen im vorgegebenen Temperaturbereich nicht gegenseitig blockieren.",
      "hints": [
        "Lies Material und Ausgangslänge.",
        "Multipliziere α, l₀ und ΔT.",
        "Wähle die Fuge mindestens so groß wie der geforderte Lehrzuwachs."
      ],
      "book": "Thermische Ausdehnung ist materialabhängig und proportional zur Ausgangslänge und Temperaturänderung im linearen Modell.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Kleine Verformung, freie Ausdehnung; keine Berechnung realer Schienen- oder Brückensicherheit.",
      "runeKey": [
        [
          "α",
          "Dehnungssiegel",
          "Ausdehnungskoeffizient (1/K)"
        ],
        [
          "l",
          "Längensiegel",
          "Länge (m)"
        ]
      ],
      "gameDesign": "Materialkarten mit α, Längen und Temperaturbereich; Fugenbreite einstellen, maximalen Längenzuwachs berechnen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Vorhersagen – erproben – erklären",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Viele Festkörper dehnen sich beim Erwärmen aus, doch nicht alle im selben Maß. Je länger das Werkstück und je größer der Temperaturwechsel, desto größer die Längenänderung im einfachen Modell."
        ],
        [
          "Corvin Hale",
          "Bei kleinen Temperaturänderungen gilt Δl=α·l₀·ΔT. α ist der materialspezifische lineare Ausdehnungskoeffizient in 1/K. Ein fest eingespannter Stab kann thermische Spannungen entwickeln."
        ],
        [
          "Ilvane Sorrel",
          "Wählt das Metall und die nötige Fugenweite so, dass sich die Lehrschienen im vorgegebenen Temperaturbereich nicht gegenseitig blockieren."
        ]
      ],
      "question": "Was passiert mit Δl bei doppelter Ausgangslänge unter gleichen Bedingungen?",
      "choices": [
        "Es bleibt stets unverändert.",
        "Es verdoppelt sich.",
        "Es halbiert sich."
      ],
      "correct": 1,
      "explanation": "Es verdoppelt sich."
    }
  },
  "THE-006": {
    "lesson": {
      "taskId": "THE-006",
      "name": "Der Strom der Wärme",
      "disciplineId": "Thermica",
      "level": 3,
      "designLearningGoal": "Wärmeleitung und Materialabhängigkeit",
      "learningGoalId": "THE-006-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Von einer gläsernen Wärmekugel laufen drei Stäbe zu kalten Messplatten. In der Kupferdarstellung wandert das Licht schnell bis zum Ende, im Holzmodell nur ein matter Saum. Ilvane ersetzt einen Stab durch einen längeren und eine zweite Variante durch einen breiteren. Die stationären Messanzeigen verändern sich. „Das Material ist eine Frage. Der Weg, den es der Wärme bietet, ist eine zweite.“",
      "theory": "Stationäre eindimensionale Leitung durch eine homogene Platte: P=λ·A·ΔT/d. λ ist Wärmeleitfähigkeit. Größere Fläche erhöht die Leistung, größere Dicke senkt sie bei gleichen Randbedingungen.",
      "demo": "Ein guter Wärmeleiter kann erwünscht sein, wenn Wärme an einen anderen Ort gelangen soll. Zur Dämmung sucht ihr das Gegenteil. Querschnitt und Länge wirken ebenso wie das Material.",
      "exercise": "Koppelt einen warmen Speicher an den geforderten Wärmefänger und schützt einen zweiten. Wählt Plattenstärken und Stoffe für zwei verschiedene Zwecke.",
      "hints": [
        "Lies den Wärmeweg.",
        "Vergleiche λ·A/d.",
        "Setze die Werte in P=λAΔT/d ein und prüfe beide Ziele."
      ],
      "book": "Wärmeleitung hängt von Material, Fläche, Weglänge und Temperaturunterschied ab. Die gewünschte Wirkung entscheidet zwischen Leitung und Dämmung.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Stationäres eindimensionales Modell ohne Kontaktwiderstände.",
      "runeKey": [
        [
          "λ",
          "Wärmeleitsiegel",
          "Wärmeleitfähigkeit (W/(m·K))"
        ],
        [
          "d",
          "Dickensiegel",
          "Dicke (m)"
        ]
      ],
      "gameDesign": "Bauteile mit λ, A, d; zwei Wärmewege, Mindest-/Höchstleistung, Materialvorrat. Live Messrollen und Wärmeflussbalken.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Modell anwenden – verknüpfen – begründen",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Ein guter Wärmeleiter kann erwünscht sein, wenn Wärme an einen anderen Ort gelangen soll. Zur Dämmung sucht ihr das Gegenteil. Querschnitt und Länge wirken ebenso wie das Material."
        ],
        [
          "Corvin Hale",
          "Stationäre eindimensionale Leitung durch eine homogene Platte: P=λ·A·ΔT/d. λ ist Wärmeleitfähigkeit. Größere Fläche erhöht die Leistung, größere Dicke senkt sie bei gleichen Randbedingungen."
        ],
        [
          "Ilvane Sorrel",
          "Koppelt einen warmen Speicher an den geforderten Wärmefänger und schützt einen zweiten. Wählt Plattenstärken und Stoffe für zwei verschiedene Zwecke."
        ]
      ],
      "question": "Welche Änderung senkt den Wärmestrom bei sonst gleichen Größen?",
      "choices": [
        "Eine größere Plattendicke.",
        "Eine größere Querschnittsfläche.",
        "Eine größere Wärmeleitfähigkeit."
      ],
      "correct": 0,
      "explanation": "Eine größere Plattendicke."
    }
  },
  "THE-007": {
    "lesson": {
      "taskId": "THE-007",
      "name": "Die tanzende Luft",
      "disciplineId": "Thermica",
      "level": 3,
      "designLearningGoal": "Konvektion und Auftrieb",
      "learningGoalId": "THE-007-goal",
      "relatedEffectIds": [
        "sturmruf"
      ],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Über einer kleinen Lehrflamme steigen farbige Luftfäden in einem gläsernen Modellraum auf. An der kalten Fensterseite sinken sie wieder. Ilvane dreht den Raum in der Projektion; die Strömung richtet sich erneut nach oben und unten aus, nicht nach der gezeichneten Wand. Corvin setzt einen Faden an den Boden, wo die kühlere Luft zurückkehrt. „Der Wind ist nicht einfach die Wärme selbst. Er ist die Bewegung eines Stoffes, der sie mitführt.“",
      "theory": "Auftrieb hängt von verdrängtem Fluid und Dichteunterschied ab. Bei freier Konvektion transportiert die Strömung innere Energie. Erzwungene Konvektion nutzt einen äußeren Antrieb. In unserem Modell entscheidet die Lage warmer und kühler Zonen über mögliche Umläufe.",
      "demo": "Erwärmte Luft ist bei vergleichbarem Druck oft weniger dicht als kühlere. In einem Schwerefeld kann der Dichteunterschied Auftrieb und Strömung hervorrufen. Ein vollständiger Umlauf braucht einen Rückweg.",
      "exercise": "Legt Wärme- und Kühlrune sowie Durchgänge so, dass ein vollständiger Luftumlauf die entfernte Zielkammer erreicht. Blockiert den Rückweg und vergleicht den Befund.",
      "hints": [
        "Suche warme und kalte Zonen.",
        "Verfolge Aufstieg, Abstieg und Rückweg.",
        "Schließe einen durchgängigen Umlauf mit dem Zielraum auf dem Pfad."
      ],
      "book": "Konvektion transportiert Energie durch Fluidbewegung; Dichteunterschiede können im Schwerefeld natürliche Strömung antreiben.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Qualitatives Rastermodell, keine CFD oder Wetterengine; Dichteannahme für Luft bei vergleichbarem Druck.",
      "runeKey": [
        [
          "ρ",
          "Dichtesiegel",
          "Dichte (kg/m³)"
        ]
      ],
      "gameDesign": "Raumraster mit Warm-/Kaltzonen, Auf-/Abstieg und Verbindungen; vereinfachte gerichtete Strömungsschleifen prüfen, mehrere gültige Layouts.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Modell anwenden – verknüpfen – begründen",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Erwärmte Luft ist bei vergleichbarem Druck oft weniger dicht als kühlere. In einem Schwerefeld kann der Dichteunterschied Auftrieb und Strömung hervorrufen. Ein vollständiger Umlauf braucht einen Rückweg."
        ],
        [
          "Corvin Hale",
          "Auftrieb hängt von verdrängtem Fluid und Dichteunterschied ab. Bei freier Konvektion transportiert die Strömung innere Energie. Erzwungene Konvektion nutzt einen äußeren Antrieb. In unserem Modell entscheidet die Lage warmer und kühler Zonen über mögliche Umläufe."
        ],
        [
          "Ilvane Sorrel",
          "Legt Wärme- und Kühlrune sowie Durchgänge so, dass ein vollständiger Luftumlauf die entfernte Zielkammer erreicht. Blockiert den Rückweg und vergleicht den Befund."
        ]
      ],
      "question": "Warum steigt erwärmte Luft in diesem Lehrraum häufig auf?",
      "choices": [
        "Wärme besitzt eine eigene Aufwärtskraft unabhängig vom Stoff.",
        "Luft kann niemals sinken.",
        "Sie ist weniger dicht als die Umgebung und erfährt Auftrieb."
      ],
      "correct": 2,
      "explanation": "Sie ist weniger dicht als die Umgebung und erfährt Auftrieb."
    }
  },
  "THE-008": {
    "lesson": {
      "taskId": "THE-008",
      "name": "Das Feuer ohne Berührung",
      "disciplineId": "Thermica",
      "level": 3,
      "designLearningGoal": "Wärmestrahlung und Energieaufnahme",
      "learningGoalId": "THE-008-goal",
      "relatedEffectIds": [
        "feuerball"
      ],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Zwischen einem heißen Lehrstein und zwei Messplatten liegt ein luftleeres Glasfenster. Eine Platte ist matt und dunkel, die andere glänzt wie ein Spiegel. Auch ohne sichtbare Luftströmung steigen die Temperaturzeichen; das matte Stück nimmt in diesem Versuch mehr Energie auf. Ilvane schiebt einen reflektierenden Schirm zwischen die Platten und den Stein. „Kein Finger berührt sie, kein Luftzug erreicht sie. Und dennoch kann Werk den Raum durchqueren.“",
      "theory": "Für idealisierte graue Körper ist die Nettoleistung näherungsweise P=εσA(T⁴−T_U⁴) bei geeigneter Umgebung, mit absoluten Temperaturen in Kelvin. Ein einfacher Abschirmversuch nutzt tabellierte Absorptionsanteile und Einstrahlleistung.",
      "demo": "Wärmestrahlung ist elektromagnetische Strahlung. Sie braucht kein stoffliches Medium. Wie viel ein Körper aufnimmt, hängt vom Spektrum, von seiner Oberfläche und von der Geometrie ab.",
      "exercise": "Stellt Empfängerfläche, Oberflächenkarte und Abschirmung so ein, dass der eine Fänger die geforderte Energie empfängt und der geschützte darunter bleibt.",
      "hints": [
        "Trenne Leitung, Strömung und Strahlung.",
        "Lies die aufgenommene Fraktion der Oberfläche.",
        "Multipliziere Einstrahlleistung mit Anteil und prüfe beide Fänger."
      ],
      "book": "Wärmestrahlung überträgt Energie auch durch Vakuum. Aufnahme und Abgabe sind spektral und oberflächenabhängig.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Grau-/Lehrflächenmodell, keine realen Flammen oder universellen Aussagen allein aus sichtbarer Farbe.",
      "runeKey": [
        [
          "ε",
          "Strahlgütesiegel",
          "Emissionsgrad"
        ],
        [
          "P",
          "Werktaktsiegel",
          "Leistung (W)"
        ],
        [
          "T",
          "Wärmegrad",
          "absolute Temperatur (K)"
        ]
      ],
      "gameDesign": "Strahlungsbank mit Geometrie-/Absorptionsanteilen und Wärmeleistung; zwei Empfänger, Schirmwahl, Bilanz.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Modell anwenden – verknüpfen – begründen",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Wärmestrahlung ist elektromagnetische Strahlung. Sie braucht kein stoffliches Medium. Wie viel ein Körper aufnimmt, hängt vom Spektrum, von seiner Oberfläche und von der Geometrie ab."
        ],
        [
          "Corvin Hale",
          "Für idealisierte graue Körper ist die Nettoleistung näherungsweise P=εσA(T⁴−T_U⁴) bei geeigneter Umgebung, mit absoluten Temperaturen in Kelvin. Ein einfacher Abschirmversuch nutzt tabellierte Absorptionsanteile und Einstrahlleistung."
        ],
        [
          "Ilvane Sorrel",
          "Stellt Empfängerfläche, Oberflächenkarte und Abschirmung so ein, dass der eine Fänger die geforderte Energie empfängt und der geschützte darunter bleibt."
        ]
      ],
      "question": "Braucht Wärmestrahlung Luft, um Energie zu übertragen?",
      "choices": [
        "Nur bei dunklen Flächen.",
        "Nein.",
        "Ja, immer."
      ],
      "correct": 1,
      "explanation": "Nein."
    }
  },
  "THE-009": {
    "lesson": {
      "taskId": "THE-009",
      "name": "Die Kunst des Dampfes",
      "disciplineId": "Thermica",
      "level": 4,
      "designLearningGoal": "Verdampfung, Kondensation und Druck",
      "learningGoalId": "THE-009-goal",
      "relatedEffectIds": [
        "dampfstoss"
      ],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Auf einem Podest steht das durchsichtige Lehrbild eines Dampfrades. In der virtuellen Kammer steigen helle Zeichen aus Wasser auf; eine bewegliche Grenze hält den Druck in einem festgelegten Lehrband. Hinter dem Rad sammelt eine kühle Platte wieder Tropfen. Ilvane legt drei Bilanzrollen auf den Tisch: Wärme, Stoff und Druck. „Die Gildenmaschine soll einen Kreislauf haben, keinen Kessel, dem man blind immer mehr Werk aufzwingt.“",
      "theory": "Für ideales Gas gilt pV=nRT. Bei Flüssigkeit und Dampf im Gleichgewicht gelten dagegen stoffabhängige Sättigungsdaten, nicht allein die ideale Gasgleichung für das Gesamtsystem. Der Lehrversuch benutzt gegebene Phasen- und Drucktabellen.",
      "demo": "Siedetemperatur hängt vom Druck ab. Verdampfung nimmt Energie auf, Kondensation gibt sie ab. Druck, Temperatur und Volumen eines Gases sind nicht unabhängig voneinander.",
      "exercise": "Wählt im virtuellen Kreislauf die vorgegebenen Zustandskarten so, dass Verdampfer und Kondensator Stoff und Wärme korrekt weitergeben. Schließt jede Karte aus, die das Lehrdruckband verletzt.",
      "hints": [
        "Lies die Druckkarte.",
        "Vergleiche zugehörige Sättigungswerte.",
        "Wähle ausschließlich Karten im Lehrband und bilanziere Stoff und Wärme."
      ],
      "book": "Dampfprozesse koppeln Phasenwechsel, Druck und Energie. Siedepunkt ist druckabhängig; Kondensation gibt latente Wärme ab.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Keine praktische Druck- oder Kesselanleitung; vereinfachte fiktive Betriebsdaten.",
      "runeKey": [
        [
          "p",
          "Drucksiegel",
          "Druck (Pa)"
        ],
        [
          "V",
          "Raumsiegel",
          "Volumen (m³)"
        ],
        [
          "T",
          "Wärmegrad",
          "Temperatur"
        ]
      ],
      "gameDesign": "Reine Simulation mit tabellierten ungefährlichen Zustandskarten, Stoff-/Wärmebilanz und Druckband; keine Bedienung eines realen Druckbehälters.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Varianten analysieren – Grenzen prüfen – Hypothesen testen",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Siedetemperatur hängt vom Druck ab. Verdampfung nimmt Energie auf, Kondensation gibt sie ab. Druck, Temperatur und Volumen eines Gases sind nicht unabhängig voneinander."
        ],
        [
          "Corvin Hale",
          "Für ideales Gas gilt pV=nRT. Bei Flüssigkeit und Dampf im Gleichgewicht gelten dagegen stoffabhängige Sättigungsdaten, nicht allein die ideale Gasgleichung für das Gesamtsystem. Der Lehrversuch benutzt gegebene Phasen- und Drucktabellen."
        ],
        [
          "Ilvane Sorrel",
          "Wählt im virtuellen Kreislauf die vorgegebenen Zustandskarten so, dass Verdampfer und Kondensator Stoff und Wärme korrekt weitergeben. Schließt jede Karte aus, die das Lehrdruckband verletzt."
        ]
      ],
      "question": "Ist die Siedetemperatur eines Stoffs bei jedem Druck gleich?",
      "choices": [
        "Nein.",
        "Ja, immer.",
        "Nur das Volumen bestimmt sie."
      ],
      "correct": 0,
      "explanation": "Nein."
    }
  },
  "THE-010": {
    "lesson": {
      "taskId": "THE-010",
      "name": "Feuer und Frost",
      "disciplineId": "Thermica",
      "level": 4,
      "designLearningGoal": "Gegensätzliche Temperaturwirkungen und Phasenwechsel",
      "learningGoalId": "THE-010-goal",
      "relatedEffectIds": [
        "funke",
        "frostsplitter",
        "dampfstoss"
      ],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Auf einer geteilten Lehrplatte liegt ein Eisstern in der einen und warmes Wasser in der anderen Hälfte. Ilvane lenkt goldene und blaue Energiebänder in zwei Sammelrollen. Als die Zeichen einander begegnen, bleibt zuerst ein Teil des Eises bestehen. Corvin ordnet die Bilanzkarten neu: Erwärmen, Schmelzen, weiteres Erwärmen. „Zwei gegensätzliche Zauberworte sind noch keine Rechnung. Zählt die übertragene Energie und fragt, in welchem Zustand der Stoff am Ende ruht.“",
      "theory": "Die Änderung der inneren Energie folgt im geschlossenen Lehrsystem ohne mechanische Arbeit aus der Netto-Wärmezufuhr. Stückweise gelten m·c·ΔT und m·L. Eine Temperaturbilanz allein reicht während des Phasenwechsels nicht.",
      "demo": "Wärmezufuhr und Wärmeentzug lassen sich mit Vorzeichen bilanzieren. Gleiche Energiemengen können einander im Gesamtbudget aufheben, doch der Zustand hängt auch von Anfangsbedingungen, Zeitfolge und Phasenwechsel ab.",
      "exercise": "Stellt zwei Wärmewege so ein, dass am Schluss die geforderte Mischung aus Eis und Wasser entsteht. Behaltet jede Reihenfolge nur dann bei, wenn die Modellgrenzen und die Zwischenbedingungen erfüllt sind.",
      "hints": [
        "Trenne Wärmegrad und Stoffzustand.",
        "Bilanziere Nettoenergie.",
        "Rechne abschnittsweise Erwärmen, Schmelzen oder Gefrieren."
      ],
      "book": "Gegensätzliche Wärmeübertragungen werden energetisch bilanziert. Temperatur und Phasenanteil sind getrennt zu bestimmen.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Ideales Wasserlehrmodell; keine Änderung von Feuer-/Frost-Schadensregeln.",
      "runeKey": [
        [
          "Q",
          "Wärmesiegel",
          "Wärme (J)"
        ],
        [
          "L",
          "Wandlungswärmesiegel",
          "Phasenwechselenthalpie"
        ]
      ],
      "gameDesign": "Kombination von positiven/negativen Wärmemarken und Phasenstufen; Zielzustand, Zwischenlimit und Energieerhaltung prüfen, ARC-012-Lehrreferenz berücksichtigen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Varianten analysieren – Grenzen prüfen – Hypothesen testen",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Wärmezufuhr und Wärmeentzug lassen sich mit Vorzeichen bilanzieren. Gleiche Energiemengen können einander im Gesamtbudget aufheben, doch der Zustand hängt auch von Anfangsbedingungen, Zeitfolge und Phasenwechsel ab."
        ],
        [
          "Corvin Hale",
          "Die Änderung der inneren Energie folgt im geschlossenen Lehrsystem ohne mechanische Arbeit aus der Netto-Wärmezufuhr. Stückweise gelten m·c·ΔT und m·L. Eine Temperaturbilanz allein reicht während des Phasenwechsels nicht."
        ],
        [
          "Ilvane Sorrel",
          "Stellt zwei Wärmewege so ein, dass am Schluss die geforderte Mischung aus Eis und Wasser entsteht. Behaltet jede Reihenfolge nur dann bei, wenn die Modellgrenzen und die Zwischenbedingungen erfüllt sind."
        ]
      ],
      "question": "Kann dieselbe Temperatur zwei unterschiedliche Eisanteile erlauben?",
      "choices": [
        "Nein, Temperatur legt immer den Phasenanteil fest.",
        "Nur wenn Masse vernichtet wird.",
        "Ja, während Eis und Wasser am Schmelzpunkt koexistieren."
      ],
      "correct": 2,
      "explanation": "Ja, während Eis und Wasser am Schmelzpunkt koexistieren."
    }
  },
  "THE-011": {
    "lesson": {
      "taskId": "THE-011",
      "name": "Das alchemistische Wärmenetz",
      "disciplineId": "Thermica",
      "level": 4,
      "designLearningGoal": "Wärmetransport im gekoppelten System",
      "learningGoalId": "THE-011-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Drei Werkstätten sind auf einer großen Kupferkarte durch farbige Linien verbunden. Eine gibt überschüssige Wärme ab, eine benötigt einen warmen Kreislauf, die dritte soll kühl bleiben. Ilvane öffnet eine Verbindung im Lehrmodell; der kalte Speicher gewinnt Energie, doch der Vorrat der ersten Werkstatt sinkt. Corvin legt kleine Verlustzeichen an die langen Wege. „Wer das Netz zeichnet, muss an jedem Knoten Rechenschaft ablegen.“",
      "theory": "Eine Knotengleichung bilanziert Energie: ΔE=ΣQ_in−ΣQ_out bei sonst unveränderter Arbeit. Ein lineares Leitmodell nutzt P=H·ΔT. Für aktive Wärmepumpen wäre eine zusätzliche Arbeitsbilanz erforderlich.",
      "demo": "Wärme kann zwischen gekoppelten Systemen übertragen werden. Jede Verbindung besitzt eine begrenzte Leistung und einen Verlustpfad. Ein passiver Weg kann nicht dauerhaft Wärme entgegen einem Temperaturgefälle liefern.",
      "exercise": "Lenkt den vorhandenen Wärmestrom von zwei Quellen zu den Zielräumen. Haltet die Kühlkammer unter ihrer Grenze und nutzt die kürzeren passenden Wege, ohne eine unzulässige Flussrichtung zu wählen.",
      "hints": [
        "Lies Temperaturen und Pfadkapazitäten.",
        "Bilanziere jeden Knoten.",
        "Suche eine zulässige Flussverteilung, die alle Zielgrenzen einhält."
      ],
      "book": "Gekoppelte Wärmesysteme erfordern Energieerhaltung an jedem Knoten, begrenzte Transportleistung und Berücksichtigung von Verlusten.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Diskretes stationäres Lehrnetz; keine reale Haustechnik oder Wettermodifikation.",
      "runeKey": [
        [
          "H",
          "Leitwertsiegel",
          "Wärmeleitwert"
        ],
        [
          "E",
          "Energiesiegel",
          "Energie (J)"
        ]
      ],
      "gameDesign": "Wärmenetz mit gerichteten zulässigen Kanten, Leitwerten, Verlusten, Quellvorräten und Zielbedarfen; Kapazitäts-/Energiebilanz, alternative Pfade optimieren.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Varianten analysieren – Grenzen prüfen – Hypothesen testen",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Wärme kann zwischen gekoppelten Systemen übertragen werden. Jede Verbindung besitzt eine begrenzte Leistung und einen Verlustpfad. Ein passiver Weg kann nicht dauerhaft Wärme entgegen einem Temperaturgefälle liefern."
        ],
        [
          "Corvin Hale",
          "Eine Knotengleichung bilanziert Energie: ΔE=ΣQ_in−ΣQ_out bei sonst unveränderter Arbeit. Ein lineares Leitmodell nutzt P=H·ΔT. Für aktive Wärmepumpen wäre eine zusätzliche Arbeitsbilanz erforderlich."
        ],
        [
          "Ilvane Sorrel",
          "Lenkt den vorhandenen Wärmestrom von zwei Quellen zu den Zielräumen. Haltet die Kühlkammer unter ihrer Grenze und nutzt die kürzeren passenden Wege, ohne eine unzulässige Flussrichtung zu wählen."
        ]
      ],
      "question": "Warum darf ein passiver Wärmepfad nicht beliebig umgedreht werden?",
      "choices": [
        "Weil Knoten niemals Energie austauschen.",
        "Netto-Wärme fließt ohne Antrieb vom wärmeren zum kälteren Körper.",
        "Weil Wärme immer nach Norden fließt."
      ],
      "correct": 1,
      "explanation": "Netto-Wärme fließt ohne Antrieb vom wärmeren zum kälteren Körper."
    }
  },
  "THE-012": {
    "lesson": {
      "taskId": "THE-012",
      "name": "Die thermische Meistermaschine",
      "disciplineId": "Thermica",
      "level": 5,
      "designLearningGoal": "Meisterprojekt: Wärmebilanz und Wirkungsgrad",
      "learningGoalId": "THE-012-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "In der großen Halle rollt Ilvane den Entwurf einer Lehrmaschine aus. Ein warmer Speicher, ein Rad und ein kühler Sammelraum sind durch goldene Pfeile verbunden. Das Rad bewegt eine kleine Fracht, während das Kühlzeichen heller wird. Auf der Nebenbank liegt ein verlockender Entwurf, der jede eingehende Wärmemarke in Werk verwandeln will. Die Magistra schiebt ihn schweigend zurück. „Ein Meisterwerk gewinnt seine Güte nicht, indem es das Abwärmesiegel aus der Zeichnung radiert.“",
      "theory": "Für einen Kreisprozess gilt W=Q_H−Q_C. Der Wirkungsgrad η=W/Q_H; die reversible Obergrenze zwischen zwei Reservoiren ist η_C=1−T_C/T_H mit Kelvinwerten. Reale und Lehrverluste liegen unter dieser Grenze.",
      "demo": "Eine Wärmekraftmaschine braucht im zyklischen Betrieb eine Wärmequelle und eine Wärmesenke. Nicht die gesamte aufgenommene Wärme kann in mechanische Arbeit verwandelt werden. Ein besonders heißer Speicher allein ist kein vollständiger Maschinenentwurf.",
      "exercise": "Wählt einen zulässigen Kreislauf und Kopplung an die Last. Erfüllt den Werkauftrag, prüft die Wärmeabgabe und vergleicht Energieverbrauch unter allen zulässigen Maschinen.",
      "hints": [
        "Bilanziere Quelle, Werk und Senke.",
        "Berechne η_C mit Kelvinwerten.",
        "Prüfe η≤η_C, W=ηQ_H und die Kühlgrenze; minimiere erst dann Q_H."
      ],
      "book": "Energieerhaltung und zweiter Hauptsatz begrenzen Wärmekraftmaschinen. Wirkungsgrad ist nutzbares Werk pro zugeführter Wärme.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Idealisierte Reservoirs und fiktive Maschinenkennwerte; die reversible Grenze darf im idealen Lehrmodell erreicht werden, reale Maschinen bleiben darunter. Keine reale Dampfmaschinenplanung.",
      "runeKey": [
        [
          "η",
          "Gütesiegel",
          "Wirkungsgrad"
        ],
        [
          "Q_H",
          "Quellwärmesiegel",
          "zugeführte Wärme (J)"
        ],
        [
          "W",
          "Werksiegel",
          "Arbeit (J)"
        ]
      ],
      "gameDesign": "Modellkarten mit Reservoirtemperaturen, Wirkungsgrad und Transportverlust; Kraft-/Wärmebilanz, Werkziel, Kühlgrenze und Optimierung.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Planen – bewerten – unter mehreren Anforderungen optimieren",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Eine Wärmekraftmaschine braucht im zyklischen Betrieb eine Wärmequelle und eine Wärmesenke. Nicht die gesamte aufgenommene Wärme kann in mechanische Arbeit verwandelt werden. Ein besonders heißer Speicher allein ist kein vollständiger Maschinenentwurf."
        ],
        [
          "Corvin Hale",
          "Für einen Kreisprozess gilt W=Q_H−Q_C. Der Wirkungsgrad η=W/Q_H; die reversible Obergrenze zwischen zwei Reservoiren ist η_C=1−T_C/T_H mit Kelvinwerten. Reale und Lehrverluste liegen unter dieser Grenze."
        ],
        [
          "Ilvane Sorrel",
          "Wählt einen zulässigen Kreislauf und Kopplung an die Last. Erfüllt den Werkauftrag, prüft die Wärmeabgabe und vergleicht Energieverbrauch unter allen zulässigen Maschinen."
        ]
      ],
      "question": "Warum ist eine Maschine mit 100 % Wärmewirkungsgrad zwischen endlichen Reservoirtemperaturen kein zulässiges Meisterwerk?",
      "choices": [
        "Die thermodynamische Obergrenze liegt darunter.",
        "Weil Energie im Modell immer vernichtet wird.",
        "Weil Kelvin und Celsius dasselbe Verhältnis liefern."
      ],
      "correct": 0,
      "explanation": "Die thermodynamische Obergrenze liegt darunter."
    }
  }
};
if(typeof module==="object")module.exports=data;else Object.assign(root.ResearchScenes??={},data);
})(globalThis);
