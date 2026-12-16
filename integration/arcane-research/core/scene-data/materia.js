(function(root){"use strict";
const data={
  "MAT-001": {
    "lesson": {
      "taskId": "MAT-001",
      "name": "Das Gewicht der Materie",
      "disciplineId": "Materia",
      "level": 1,
      "designLearningGoal": "Masse, Volumen und Dichte",
      "learningGoalId": "MAT-001-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_magister-corvin-hale",
      "deputyMentorId": "npc_mutter-wispel",
      "mentorDisplay": "Corvin Hale · Vertretung: Mutter Wispel",
      "intro": "Auf Corvins Werkbank liegen drei gleich große Würfel aus Holz, Stein und Messing. Jeder trägt dieselbe Kerbe an seiner Kante, doch als Mutter Wispel sie nacheinander auf die Hafenwaage legt, senkt sich der Balken unterschiedlich weit. Neben den Würfeln steht ein Glas mit Wasser, dessen Pegel beim Eintauchen eines Probestücks ansteigt. Corvin hält einen Würfel gegen das Licht. „Gleiche Gestalt verspricht kein gleiches Massesiegel. Die Materie kann ihren Raum sehr verschieden füllen.“",
      "theory": "Das Dichtesiegel ρ=m/V bezeichnet Masse pro Volumen. Bei homogener Materie ist m=ρV. Das verdrängte Flüssigkeitsvolumen eines vollständig eingetauchten, nicht saugenden Körpers entspricht seinem Volumen.",
      "demo": "Masse und Volumen beschreiben unterschiedliche Eigenschaften. Ein Stoff mit höherer Dichte besitzt bei gleichem Volumen eine größere Masse. Gewichtskraft ist außerdem von der örtlichen Fallbeschleunigung abhängig.",
      "exercise": "Vergleicht die Würfel und bestimmt die Dichte des unbekannten Probestücks anhand von Waage und Raumsiegel. Wählt ein Material, das zur vorgegebenen Masse bei gleichem Raum passt.",
      "hints": [
        "Vergleiche gleich große Würfel.",
        "Teile Masse durch Volumen.",
        "Setze ρ=m/V ein und prüfe die Referenzwerte."
      ],
      "book": "Dichte verbindet Masse und Volumen; bei gleicher Größe sind verschiedene Stoffe unterschiedlich schwer. Die Dichte allein identifiziert einen Stoff nicht immer eindeutig.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Homogene nicht poröse Modellkörper, vollständige Eintauchung; keine Temperaturabhängigkeit.",
      "runeKey": [
        [
          "ρ",
          "Dichtesiegel",
          "Dichte (kg/m³)"
        ],
        [
          "m",
          "Massesiegel",
          "Masse (kg)"
        ],
        [
          "V",
          "Raumsiegel",
          "Volumen (m³)"
        ]
      ],
      "gameDesign": "Waage und virtuelle Verdrängungsbank mit unbekannten Probestücken; Dichte bestimmen und aus Referenzkarten identifizieren, mehrdeutige Stoffe nicht erzwingen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Beobachten – vergleichen – beschreiben",
      "paragraphs": [
        [
          "Corvin Hale",
          "Masse und Volumen beschreiben unterschiedliche Eigenschaften. Ein Stoff mit höherer Dichte besitzt bei gleichem Volumen eine größere Masse. Gewichtskraft ist außerdem von der örtlichen Fallbeschleunigung abhängig."
        ],
        [
          "Mutter Wispel",
          "Das Dichtesiegel ρ=m/V bezeichnet Masse pro Volumen. Bei homogener Materie ist m=ρV. Das verdrängte Flüssigkeitsvolumen eines vollständig eingetauchten, nicht saugenden Körpers entspricht seinem Volumen."
        ],
        [
          "Corvin Hale",
          "Vergleicht die Würfel und bestimmt die Dichte des unbekannten Probestücks anhand von Waage und Raumsiegel. Wählt ein Material, das zur vorgegebenen Masse bei gleichem Raum passt."
        ]
      ],
      "question": "Welche Größe unterscheidet gleich große Würfel verschiedener Masse?",
      "choices": [
        "Immer ihr Volumen.",
        "Die Anzahl ihrer sichtbaren Kanten.",
        "Ihre Dichte."
      ],
      "correct": 2,
      "explanation": "Ihre Dichte."
    }
  },
  "MAT-002": {
    "lesson": {
      "taskId": "MAT-002",
      "name": "Die Ordnung der Kristalle",
      "disciplineId": "Materia",
      "level": 1,
      "designLearningGoal": "Kristallgitter und Struktur",
      "learningGoalId": "MAT-002-goal",
      "relatedEffectIds": [
        "pair:016:steinhaut"
      ],
      "leadMentorId": "npc_magister-corvin-hale",
      "deputyMentorId": "npc_mutter-wispel",
      "mentorDisplay": "Corvin Hale · Vertretung: Mutter Wispel",
      "intro": "Hinter einer Linse steht ein großer gezeichneter Kristall aus Licht. Seine Knoten wiederholen sich in regelmäßigen Abständen; ein kleiner Schatten unterbricht das Muster an der Ecke. Corvin schiebt zwei weitere Lagen über die erste, und aus einer flachen Ordnung entsteht ein räumliches Gitter. Wispel hält daneben ein unregelmäßig erstarrtes Glasstück. „Die Oberfläche verrät manches. Doch wer einen Kristall verstehen will, muss den Takt seiner inneren Ordnung lesen.“",
      "theory": "Ein Kristallgitter beschreibt periodische Translationssymmetrie; eine Basis aus Bausteinen wiederholt sich an Gitterpunkten. In einfachen zweidimensionalen Lehrmustern lässt sich die kleinste wiederkehrende Zelle durch Verschiebungen prüfen.",
      "demo": "In einem Kristall wiederholen sich Bausteine im Raum regelmäßig. Nicht jede regelmäßige Außenform beweist dasselbe innere Gitter. Ein ungeordnet erstarrter Stoff besitzt keine entsprechende langreichweitige periodische Ordnung.",
      "exercise": "Ergänzt die fehlenden Knoten im Lehrgitter, ohne dessen Wiederholung zu verändern. Findet in einem zweiten Muster die kleinste wiederkehrende Zelle.",
      "hints": [
        "Suche eine wiederkehrende Gruppe.",
        "Verschiebe das Motiv entlang der Gitterrichtungen.",
        "Ergänze jede fehlende Position mit der korrekten wiederkehrenden Gruppe."
      ],
      "book": "Kristalle besitzen langreichweitige regelmäßige Struktur. Gitterfehler stören die ideale Ordnung und können Eigenschaften verändern.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Zweidimensionales Lehrgitter, keine vollständige Kristallographie oder direkte Steinhautwirkung.",
      "runeKey": [
        [
          "a",
          "Gittermaß",
          "Abstand wiederkehrender Gitterpunkte"
        ]
      ],
      "gameDesign": "Gitterbaukasten mit Motiv, Translationen und fehlenden Plätzen; Periodizität, Stoffbilanz und kleinste Zelle prüfen, mehrere gleichwertige Ursprungslagen zulassen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Beobachten – vergleichen – beschreiben",
      "paragraphs": [
        [
          "Corvin Hale",
          "In einem Kristall wiederholen sich Bausteine im Raum regelmäßig. Nicht jede regelmäßige Außenform beweist dasselbe innere Gitter. Ein ungeordnet erstarrter Stoff besitzt keine entsprechende langreichweitige periodische Ordnung."
        ],
        [
          "Mutter Wispel",
          "Ein Kristallgitter beschreibt periodische Translationssymmetrie; eine Basis aus Bausteinen wiederholt sich an Gitterpunkten. In einfachen zweidimensionalen Lehrmustern lässt sich die kleinste wiederkehrende Zelle durch Verschiebungen prüfen."
        ],
        [
          "Corvin Hale",
          "Ergänzt die fehlenden Knoten im Lehrgitter, ohne dessen Wiederholung zu verändern. Findet in einem zweiten Muster die kleinste wiederkehrende Zelle."
        ]
      ],
      "question": "Was kennzeichnet ein Kristallgitter im idealen Modell?",
      "choices": [
        "Nur eine glänzende Außenfläche.",
        "Periodische Wiederholung im Raum.",
        "Völlig zufällige Anordnung."
      ],
      "correct": 1,
      "explanation": "Periodische Wiederholung im Raum."
    }
  },
  "MAT-003": {
    "lesson": {
      "taskId": "MAT-003",
      "name": "Hart oder zäh?",
      "disciplineId": "Materia",
      "level": 1,
      "designLearningGoal": "Härte, Zähigkeit und Sprödigkeit",
      "learningGoalId": "MAT-003-goal",
      "relatedEffectIds": [
        "steinhaut"
      ],
      "leadMentorId": "npc_magister-corvin-hale",
      "deputyMentorId": "npc_mutter-wispel",
      "mentorDisplay": "Corvin Hale · Vertretung: Mutter Wispel",
      "intro": "Mutter Wispel hält zwei kleine Lehrplättchen unter eine Prüfrune. Das erste widersteht der gezeichneten Ritzspitze, bekommt aber bei einer Belastungsprobe einen langen Sprung. Das zweite trägt eine sichtbare Kerbe und verformt sich, ohne sofort zu brechen. Corvin stellt die beiden Messrollen auf getrennte Ständer. „Wer nur die erste Rolle liest, baut womöglich einen Panzer, der unter dem ersten Stoß zerreißt.“",
      "theory": "Härte, Festigkeit, Duktilität und Zähigkeit sind unterschiedliche Kennwerte. Im einfachen Zugversuch entspricht die Fläche unter einer Spannungs-Dehnungs-Kurve bis zum Bruch der aufgenommenen Energie pro Volumen.",
      "demo": "Härte beschreibt Widerstand gegen Eindringen oder Ritzen. Zähigkeit beschreibt die Fähigkeit, bis zum Bruch Energie aufzunehmen. Ein harter Werkstoff kann spröde sein; ein zäher Werkstoff muss nicht besonders hart sein.",
      "exercise": "Ordnet Materialien den beiden virtuellen Prüfaufträgen zu: eine Oberfläche soll Ritzern widerstehen, eine Halterung soll Stoßenergie aufnehmen. Wählt nicht automatisch denselben Stoff.",
      "hints": [
        "Lies beide Prüfrollen getrennt.",
        "Vergleiche Ritzwiderstand und Energieaufnahme.",
        "Filtere die Materialkarten nach beiden vorgegebenen Kennwerten."
      ],
      "book": "Härte ist nicht gleich Zähigkeit. Werkstoffwahl richtet sich nach der verlangten Eigenschaft und dem Belastungsfall.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Synthetische Kennwerte, kein reales Rüstungsbalancing oder mechanischer Sicherheitsnachweis.",
      "runeKey": [],
      "gameDesign": "Materialproben mit Härtewerten und vereinfachten Kraft-/Verformungskurven; passende Probe für getrennte Anforderungen wählen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Beobachten – vergleichen – beschreiben",
      "paragraphs": [
        [
          "Corvin Hale",
          "Härte beschreibt Widerstand gegen Eindringen oder Ritzen. Zähigkeit beschreibt die Fähigkeit, bis zum Bruch Energie aufzunehmen. Ein harter Werkstoff kann spröde sein; ein zäher Werkstoff muss nicht besonders hart sein."
        ],
        [
          "Mutter Wispel",
          "Härte, Festigkeit, Duktilität und Zähigkeit sind unterschiedliche Kennwerte. Im einfachen Zugversuch entspricht die Fläche unter einer Spannungs-Dehnungs-Kurve bis zum Bruch der aufgenommenen Energie pro Volumen."
        ],
        [
          "Corvin Hale",
          "Ordnet Materialien den beiden virtuellen Prüfaufträgen zu: eine Oberfläche soll Ritzern widerstehen, eine Halterung soll Stoßenergie aufnehmen. Wählt nicht automatisch denselben Stoff."
        ]
      ],
      "question": "Kann ein sehr hartes Material spröde sein?",
      "choices": [
        "Ja.",
        "Nein, Härte garantiert Zähigkeit.",
        "Nein, Sprödigkeit hängt nur von der Farbe ab."
      ],
      "correct": 0,
      "explanation": "Ja."
    }
  },
  "MAT-004": {
    "lesson": {
      "taskId": "MAT-004",
      "name": "Die Bindung der Materie",
      "disciplineId": "Materia",
      "level": 2,
      "designLearningGoal": "Materialbindung und strukturelle Integrität",
      "learningGoalId": "MAT-004-goal",
      "relatedEffectIds": [
        "016"
      ],
      "leadMentorId": "npc_magister-corvin-hale",
      "deputyMentorId": "npc_mutter-wispel",
      "mentorDisplay": "Corvin Hale · Vertretung: Mutter Wispel",
      "intro": "In einem Leuchtrahmen hängen kleine Kugeln durch goldene Bindungsfäden zusammen. Wispel entfernt in der Projektion einen einzelnen Faden; die übrigen tragen den Zug weiter, bis mehrere nebeneinander fehlen. Corvin legt eine zweite Tafel mit einem anders vernetzten Stoff darunter. Die gleiche Zahl verlorener Bindungen wirkt dort weniger schwer. „Nicht jede Bindung steht an derselben Stelle des Werkes. Die Ordnung entscheidet mit.“",
      "theory": "Mikroskopische Bindungen und makroskopische Festigkeit sind nicht identisch. In einem vereinfachten Netz kann ein unterbrochener Lastpfad die Integrität aufheben, während alternative Pfade Last übertragen. Die echte Tragfähigkeit verlangt zusätzlich Kraft- und Materialkennwerte.",
      "demo": "Materialbindungen übertragen Kräfte zwischen Bausteinen. Die Eigenschaften eines Stoffes hängen von Bindungsarten, Anordnung und Defekten ab. Ein beschädigter Verbund kann trotz gleicher Teilchenzahl strukturell geschwächt sein.",
      "exercise": "Stellt fehlende Bindungen im Lehrnetz wieder her, sodass beide Stützpunkte verbunden sind. Verwendet die kleinste Anzahl zulässiger Reparaturfäden.",
      "hints": [
        "Suche die unterbrochenen Wege.",
        "Verfolge Verbindungen zwischen den Stützen.",
        "Ergänze zulässige Kanten bis alle geforderten Pfade bestehen."
      ],
      "book": "Materialbindung und Anordnung bestimmen strukturelle Integrität; Verbindung allein ist keine Garantie für reale Tragfähigkeit.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Diskretes Lehrnetz, kein mikroskopisch realistisches Kraftmodell oder neue Reparaturwirkung.",
      "runeKey": [],
      "gameDesign": "Gittergraph mit Knoten und Bindungen, beschädigte Kanten, zulässige Ersatzkanten und Materialvorrat; zusammenhängende Lastpfade und Redundanz prüfen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Vorhersagen – erproben – erklären",
      "paragraphs": [
        [
          "Corvin Hale",
          "Materialbindungen übertragen Kräfte zwischen Bausteinen. Die Eigenschaften eines Stoffes hängen von Bindungsarten, Anordnung und Defekten ab. Ein beschädigter Verbund kann trotz gleicher Teilchenzahl strukturell geschwächt sein."
        ],
        [
          "Mutter Wispel",
          "Mikroskopische Bindungen und makroskopische Festigkeit sind nicht identisch. In einem vereinfachten Netz kann ein unterbrochener Lastpfad die Integrität aufheben, während alternative Pfade Last übertragen. Die echte Tragfähigkeit verlangt zusätzlich Kraft- und Materialkennwerte."
        ],
        [
          "Corvin Hale",
          "Stellt fehlende Bindungen im Lehrnetz wieder her, sodass beide Stützpunkte verbunden sind. Verwendet die kleinste Anzahl zulässiger Reparaturfäden."
        ]
      ],
      "question": "Kann ein Verbund bei unveränderter Gesamtmasse geschwächt sein?",
      "choices": [
        "Nein, Masse bestimmt immer die gesamte Festigkeit.",
        "Nur wenn sich seine Farbe ändert.",
        "Ja, wenn tragende Bindungen oder Lastpfade fehlen."
      ],
      "correct": 2,
      "explanation": "Ja, wenn tragende Bindungen oder Lastpfade fehlen."
    }
  },
  "MAT-005": {
    "lesson": {
      "taskId": "MAT-005",
      "name": "Die Belastung des Stahls",
      "disciplineId": "Materia",
      "level": 2,
      "designLearningGoal": "Spannung, Dehnung und Belastungsgrenzen",
      "learningGoalId": "MAT-005-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_magister-corvin-hale",
      "deputyMentorId": "npc_mutter-wispel",
      "mentorDisplay": "Corvin Hale · Vertretung: Mutter Wispel",
      "intro": "Ein blanker Lehrstab liegt zwischen zwei Messingbacken. Wispel dreht das virtuelle Zugsiegel; eine goldene Markierung entfernt sich langsam von ihrer Nachbarin. Solange die Belastung klein bleibt, kehrt die Markierung beim Lösen zurück. Bei einer stärkeren, rein gezeichneten Probe bleibt eine Lücke. Corvin legt die Kurve auf den Tisch. „Die Länge sagt euch nicht alles. Schreibt auch auf, über welche Fläche die Kraft in den Stab eintritt.“",
      "theory": "Die Normalspannung σ=F/A und die Dehnung ε=Δl/l₀ beschreiben den einfachen Zugversuch. Im linearen elastischen Bereich gilt σ=E·ε. Die zulässigen Spannungsgrenzen sind getrennt von E zu prüfen.",
      "demo": "Elastische Verformung bildet sich nach Entlastung zurück. Jenseits bestimmter Grenzen kann dauerhafte Verformung einsetzen; noch größere Belastung kann zum Bruch führen. Ein größerer Querschnitt verteilt eine gegebene Zugkraft.",
      "exercise": "Wählt Querschnitt und Werkstoff so, dass die vorgegebene Last weder die Lehrgrenze noch die erlaubte Längenänderung überschreitet.",
      "hints": [
        "Lies die Kraft und Fläche.",
        "Berechne σ und danach ε=σ/E.",
        "Prüfe σ unter der Grenze und Δl=εl₀ unter dem Soll."
      ],
      "book": "Spannung ist Kraft pro Querschnitt, Dehnung relative Längenänderung. Elastizitätsmodul beschreibt Steifigkeit, nicht automatisch Festigkeit.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Einachsiger linear-elastischer Lehrversuch, keine reale Statik oder Stahlfreigabe.",
      "runeKey": [
        [
          "σ",
          "Spannsiegel",
          "mechanische Spannung (Pa)"
        ],
        [
          "ε",
          "Dehnungsmaß",
          "relative Dehnung"
        ],
        [
          "E",
          "Steifheitssiegel",
          "Elastizitätsmodul (Pa)"
        ]
      ],
      "gameDesign": "Stabprüfbank mit Materialkarten E, zulässiger Spannung, Länge und Querschnitt; Kraft-/Dehnungskurve, zwei Grenzwerte und Materialbudget.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Vorhersagen – erproben – erklären",
      "paragraphs": [
        [
          "Corvin Hale",
          "Elastische Verformung bildet sich nach Entlastung zurück. Jenseits bestimmter Grenzen kann dauerhafte Verformung einsetzen; noch größere Belastung kann zum Bruch führen. Ein größerer Querschnitt verteilt eine gegebene Zugkraft."
        ],
        [
          "Mutter Wispel",
          "Die Normalspannung σ=F/A und die Dehnung ε=Δl/l₀ beschreiben den einfachen Zugversuch. Im linearen elastischen Bereich gilt σ=E·ε. Die zulässigen Spannungsgrenzen sind getrennt von E zu prüfen."
        ],
        [
          "Corvin Hale",
          "Wählt Querschnitt und Werkstoff so, dass die vorgegebene Last weder die Lehrgrenze noch die erlaubte Längenänderung überschreitet."
        ]
      ],
      "question": "Was geschieht mit der Spannung bei doppeltem Querschnitt und gleicher Kraft?",
      "choices": [
        "Sie bleibt stets gleich.",
        "Sie halbiert sich.",
        "Sie verdoppelt sich."
      ],
      "correct": 1,
      "explanation": "Sie halbiert sich."
    }
  },
  "MAT-006": {
    "lesson": {
      "taskId": "MAT-006",
      "name": "Das spröde Glas",
      "disciplineId": "Materia",
      "level": 2,
      "designLearningGoal": "Sprödbruch und Kerbwirkung",
      "learningGoalId": "MAT-006-goal",
      "relatedEffectIds": [
        "pair:015:ERK-01:ALT-066"
      ],
      "leadMentorId": "npc_magister-corvin-hale",
      "deputyMentorId": "npc_mutter-wispel",
      "mentorDisplay": "Corvin Hale · Vertretung: Mutter Wispel",
      "intro": "Unter Corvins Prüfglas liegen zwei durchsichtige Stäbe, einer mit glatter Kante, der andere mit einer kleinen Kerbe. Eine projizierte Kraft lässt im zweiten Stab an der Kerbspitze eine rote Leuchtzone aufblühen, während die übrige Fläche kaum verändert scheint. Wispel fährt mit einem hölzernen Zeiger an der Kante entlang. „Ein Splitter kündigt seinen Weg manchmal an einer Stelle an, die man beim Wiegen überhaupt nicht bemerkt.“",
      "theory": "Ein vereinfachtes Kerbmodell nutzt σ_lokal=K_t·σ_nenn. Der Kerbfaktor hängt von Geometrie und Belastung ab. Für echte Risse gelten weiterführende bruchmechanische Modelle; ein gewöhnlicher Kerbfaktor ist dort nicht universell ausreichend.",
      "demo": "Spröde Werkstoffe können bei begrenzter plastischer Verformung brechen. Kerben und Risse konzentrieren Spannungen örtlich. Deshalb kann eine kleine Unregelmäßigkeit bei gleicher Nennspannung bedeutsam sein.",
      "exercise": "Vergleicht die vier virtuell gekerbten Proben. Wählt eine zulässige Geometrie und Belastung, bei der die lokale Lehrgrenze an keiner Stelle überschritten wird.",
      "hints": [
        "Suche die rot leuchtende Zone.",
        "Multipliziere Nennspannung mit dem Kerbfaktor.",
        "Vergleiche die größte lokale Lehrspannung mit der zulässigen Grenze."
      ],
      "book": "Kerben können lokale Spannungen erhöhen; spröder Bruch hängt von Defekten, Material und Belastung ab.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Tabellierte fiktive Faktoren, keine Bruchvorhersage für reale Glasbauteile.",
      "runeKey": [
        [
          "K_t",
          "Kerbsiegel",
          "Spannungskonzentrationsfaktor"
        ],
        [
          "σ",
          "Spannsiegel",
          "Spannung (Pa)"
        ]
      ],
      "gameDesign": "Proben mit tabellierten Kerbfaktoren, Nennspannung, lokaler Grenze; Last oder Querschnitt wählen, kritischen Ort anzeigen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Vorhersagen – erproben – erklären",
      "paragraphs": [
        [
          "Corvin Hale",
          "Spröde Werkstoffe können bei begrenzter plastischer Verformung brechen. Kerben und Risse konzentrieren Spannungen örtlich. Deshalb kann eine kleine Unregelmäßigkeit bei gleicher Nennspannung bedeutsam sein."
        ],
        [
          "Mutter Wispel",
          "Ein vereinfachtes Kerbmodell nutzt σ_lokal=K_t·σ_nenn. Der Kerbfaktor hängt von Geometrie und Belastung ab. Für echte Risse gelten weiterführende bruchmechanische Modelle; ein gewöhnlicher Kerbfaktor ist dort nicht universell ausreichend."
        ],
        [
          "Corvin Hale",
          "Vergleicht die vier virtuell gekerbten Proben. Wählt eine zulässige Geometrie und Belastung, bei der die lokale Lehrgrenze an keiner Stelle überschritten wird."
        ]
      ],
      "question": "Warum kann ein gekerbter Stab früher versagen?",
      "choices": [
        "An der Kerbe kann die lokale Spannung größer sein als die Nennspannung.",
        "Kerben erzeugen zusätzliche Masse.",
        "Glas wird durch jede Kerbe elastischer."
      ],
      "correct": 0,
      "explanation": "An der Kerbe kann die lokale Spannung größer sein als die Nennspannung."
    }
  },
  "MAT-007": {
    "lesson": {
      "taskId": "MAT-007",
      "name": "Die Legierung des Schmieds",
      "disciplineId": "Materia",
      "level": 3,
      "designLearningGoal": "Legierungen und Werkstoffeigenschaften",
      "learningGoalId": "MAT-007-goal",
      "relatedEffectIds": [
        "pair:016:funke"
      ],
      "leadMentorId": "npc_magister-corvin-hale",
      "deputyMentorId": "npc_mutter-wispel",
      "mentorDisplay": "Corvin Hale · Vertretung: Mutter Wispel",
      "intro": "Im Lehrfeuer der Gilde schwebt eine Schnittzeichnung aus kupferfarbenen und silbernen Zeichen. Wispel schiebt eine kleine Menge der zweiten Atomsorte in das erste Gitter. Die Leuchtstruktur verändert sich; auf der Messrolle verschieben sich Härte und Leitfähigkeit nicht in dieselbe Richtung. Corvin legt drei weitere Rezeptkarten vor. „Wer zwei Metalle verbindet, erhält nicht einfach einen Mittelwert all ihrer Eigenschaften.“",
      "theory": "Der Massenanteil w_i=m_i/m_ges bilanziert die Zusammensetzung. Eigenschaftswerte sind material- und gefügeabhängig; die Lehrbank liefert dafür tabellierte Kurven statt einer erfundenen universellen Mischregel.",
      "demo": "Eine Legierung enthält mehrere Elemente, mindestens eines metallisch. Zusammensetzung und Verarbeitung können das Gefüge und damit die Eigenschaften verändern. Härte, Leitfähigkeit und Zähigkeit lassen sich nicht pauschal linear aus den Bestandteilen berechnen.",
      "exercise": "Wählt aus den vorgegebenen Lehrlegierungen die passende Zusammensetzung für eine Lastplatte und eine leitende Rune. Rechnet aus, wie viele Materialmarken der Ansatz benötigt.",
      "hints": [
        "Bilanziere erst die Massenanteile.",
        "Lies die tabellierten Eigenschaften der Legierung.",
        "Wähle die Karte, die alle Zielgrenzen und den Vorrat erfüllt."
      ],
      "book": "Legierungen besitzen von Zusammensetzung und Gefüge abhängige Eigenschaften. Stoffbilanz und empirische Eigenschaftsdaten sind getrennte Werkzeuge.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Fiktive Legierungskarten, kein realer Schmelz- oder Herstellungsprozess.",
      "runeKey": [
        [
          "w",
          "Anteilssiegel",
          "Massenanteil"
        ],
        [
          "m",
          "Massesiegel",
          "Masse"
        ]
      ],
      "gameDesign": "Legierungskarten mit tabellierter Zusammensetzung und Eigenschaftswerten; Zielkorridore für Härte, Leitfähigkeit und Materialbudget prüfen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Modell anwenden – verknüpfen – begründen",
      "paragraphs": [
        [
          "Corvin Hale",
          "Eine Legierung enthält mehrere Elemente, mindestens eines metallisch. Zusammensetzung und Verarbeitung können das Gefüge und damit die Eigenschaften verändern. Härte, Leitfähigkeit und Zähigkeit lassen sich nicht pauschal linear aus den Bestandteilen berechnen."
        ],
        [
          "Mutter Wispel",
          "Der Massenanteil w_i=m_i/m_ges bilanziert die Zusammensetzung. Eigenschaftswerte sind material- und gefügeabhängig; die Lehrbank liefert dafür tabellierte Kurven statt einer erfundenen universellen Mischregel."
        ],
        [
          "Corvin Hale",
          "Wählt aus den vorgegebenen Lehrlegierungen die passende Zusammensetzung für eine Lastplatte und eine leitende Rune. Rechnet aus, wie viele Materialmarken der Ansatz benötigt."
        ]
      ],
      "question": "Kann man jede Legierungseigenschaft aus dem einfachen Mittel der Bestandteile berechnen?",
      "choices": [
        "Ja, immer.",
        "Nur wenn beide Metalle gleich aussehen.",
        "Nein."
      ],
      "correct": 2,
      "explanation": "Nein."
    }
  },
  "MAT-008": {
    "lesson": {
      "taskId": "MAT-008",
      "name": "Der innere Riss",
      "disciplineId": "Materia",
      "level": 3,
      "designLearningGoal": "Risse und strukturelle Schwachstellen",
      "learningGoalId": "MAT-008-goal",
      "relatedEffectIds": [
        "pair:015:ERK-01:ALT-066"
      ],
      "leadMentorId": "npc_magister-corvin-hale",
      "deputyMentorId": "npc_mutter-wispel",
      "mentorDisplay": "Corvin Hale · Vertretung: Mutter Wispel",
      "intro": "Ein steinerner Modellpfeiler steht scheinbar unversehrt auf Corvins Bank. Als er die Durchsichtsrune über die Oberfläche führt, zeichnen sich im Inneren dünne dunkle Linien ab. Eine reicht bis an einen belasteten Rand; eine andere liegt in einer weniger beanspruchten Zone. Wispel setzt verschiedene Kraftpfeile an. Die Prüfrune zeigt je nach Richtung andere kritische Stellen. „Ein Riss ist kein bloßer Punkt auf einer Karte. Seine Lage und sein Verlauf entscheiden mit.“",
      "theory": "In einer vereinfachten Bruchmechanik kann der Spannungsintensitätsfaktor K_I=Y·σ·√(πa) für bestimmte Geometrien und Öffnungsbelastung verwendet werden. Die Vergleichsgröße K_IC ist ein Materialkennwert. Andere Rissmodi und Geometrien verlangen weitere Modelle.",
      "demo": "Risse schwächen Material auf unterschiedliche Weise. Länge, Orientierung und Belastungsrichtung beeinflussen die Gefahr; ein äußerlich unversehrtes Stück kann innere Schäden besitzen.",
      "exercise": "Ordnet die sichtbaren Risskarten den Lehrlasten zu und findet den kritischen Prüfpunkt. Wählt anschließend aus vorgegebenen zulässigen Entlastungsvarianten.",
      "hints": [
        "Lies die Last am Riss.",
        "Vergleiche Y·σ·√(πa).",
        "Prüfe jede Karte gegen ihre Lehrbruchgrenze und wähle zulässige Entlastung."
      ],
      "book": "Rissgefahr hängt von Rissgröße, Geometrie, Belastung und Material ab. Eine Diagnose muss die relevanten Bedingungen mitprüfen.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Vereinfachtes linear-elastisches Lehrmodell, kein realer Schadens- oder Sicherheitsnachweis.",
      "runeKey": [
        [
          "K_I",
          "Risswuchtsiegel",
          "Spannungsintensität (Pa√m)"
        ],
        [
          "a",
          "Rissmaß",
          "Risslänge (m)"
        ]
      ],
      "gameDesign": "Synthetische Risskarten mit Länge, Geometriefaktor und Last; K_I und Lehrgrenze vergleichen, gefährdeten Ort statt nur längsten Riss erkennen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Modell anwenden – verknüpfen – begründen",
      "paragraphs": [
        [
          "Corvin Hale",
          "Risse schwächen Material auf unterschiedliche Weise. Länge, Orientierung und Belastungsrichtung beeinflussen die Gefahr; ein äußerlich unversehrtes Stück kann innere Schäden besitzen."
        ],
        [
          "Mutter Wispel",
          "In einer vereinfachten Bruchmechanik kann der Spannungsintensitätsfaktor K_I=Y·σ·√(πa) für bestimmte Geometrien und Öffnungsbelastung verwendet werden. Die Vergleichsgröße K_IC ist ein Materialkennwert. Andere Rissmodi und Geometrien verlangen weitere Modelle."
        ],
        [
          "Corvin Hale",
          "Ordnet die sichtbaren Risskarten den Lehrlasten zu und findet den kritischen Prüfpunkt. Wählt anschließend aus vorgegebenen zulässigen Entlastungsvarianten."
        ]
      ],
      "question": "Ist der längste Riss immer der kritischste?",
      "choices": [
        "Nein, Risse beeinflussen Festigkeit nie.",
        "Nein, Belastung und Geometrie sind ebenfalls entscheidend.",
        "Ja, unabhängig von Material und Last."
      ],
      "correct": 1,
      "explanation": "Nein, Belastung und Geometrie sind ebenfalls entscheidend."
    }
  },
  "MAT-009": {
    "lesson": {
      "taskId": "MAT-009",
      "name": "Die Arkane Rekonstruktion",
      "disciplineId": "Materia",
      "level": 3,
      "designLearningGoal": "Reparatur, Materialersatz und Erhalt der Objektidentität",
      "learningGoalId": "MAT-009-goal",
      "relatedEffectIds": [
        "016"
      ],
      "leadMentorId": "npc_magister-corvin-hale",
      "deputyMentorId": "npc_mutter-wispel",
      "mentorDisplay": "Corvin Hale · Vertretung: Mutter Wispel",
      "intro": "Auf einem schwarzen Samtkissen liegt das gebrochene Wappen einer Gilde. Corvin legt die beiden vorhandenen Stücke in einen Leuchtrahmen; eine dritte, fehlende Ecke erscheint als blasser Umriss. Wispel stellt passende und unpassende Ersatzsteine daneben. Die Identitätsrune über dem Wappen leuchtet nur, wenn die ursprüngliche Zuordnung erhalten bleibt. „Rekonstruktion heißt nicht, das alte Werk aus dem Gedächtnis zu löschen und ein beliebiges neues hinzulegen.“",
      "theory": "Eine Materialbilanz erfasst vorhandenes, fehlendes und eingesetztes Material. Ein Lehrzustand kann Objektidentität, Geometrie und strukturelle Integrität getrennt festhalten. Die tatsächliche magische Reparatur folgt den bestehenden Spellcraft-Regeln.",
      "demo": "Wenn Material fehlt, braucht eine stoffliche Reparatur Ersatz. Erhaltene Teile, Form und Materialverträglichkeit sind getrennte Bedingungen. Ein neues Aussehen allein beweist keine wiederhergestellte Tragfähigkeit.",
      "exercise": "Ergänzt den fehlenden Teil mit passenden Materialmarken, verbindet die erhaltenen Stücke und lasst das ursprüngliche Wappensiegel unverändert. Prüft Form und Lastpfad.",
      "hints": [
        "Zähle vorhandene und fehlende Teile getrennt.",
        "Wähle kompatible Ersatzmarken.",
        "Ergänze Form und Bindungen, ohne die Identitätsmarke zu ändern."
      ],
      "book": "Reparatur erfordert passende Materie und Wiederherstellung relevanter Funktion. Objektidentität und Materialzustand dürfen nicht unbemerkt ersetzt werden.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Lehrmodell ohne Zugriff auf Inventar, Haltbarkeit, Meisterschaft oder tatsächliche Rekonstruktionskosten.",
      "runeKey": [
        [
          "m",
          "Massesiegel",
          "Masse"
        ]
      ],
      "gameDesign": "Rasterobjekt mit unveränderter Identitätsmarke, beschädigten und fehlenden Feldern, begrenztem kompatiblem Ersatz; Form, Materialbilanz und Verbindungen prüfen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Modell anwenden – verknüpfen – begründen",
      "paragraphs": [
        [
          "Corvin Hale",
          "Wenn Material fehlt, braucht eine stoffliche Reparatur Ersatz. Erhaltene Teile, Form und Materialverträglichkeit sind getrennte Bedingungen. Ein neues Aussehen allein beweist keine wiederhergestellte Tragfähigkeit."
        ],
        [
          "Mutter Wispel",
          "Eine Materialbilanz erfasst vorhandenes, fehlendes und eingesetztes Material. Ein Lehrzustand kann Objektidentität, Geometrie und strukturelle Integrität getrennt festhalten. Die tatsächliche magische Reparatur folgt den bestehenden Spellcraft-Regeln."
        ],
        [
          "Corvin Hale",
          "Ergänzt den fehlenden Teil mit passenden Materialmarken, verbindet die erhaltenen Stücke und lasst das ursprüngliche Wappensiegel unverändert. Prüft Form und Lastpfad."
        ]
      ],
      "question": "Was muss bei einer fehlenden materiellen Ecke gesondert bilanziert werden?",
      "choices": [
        "Das Ersatzmaterial.",
        "Nur die Farbe der Rune.",
        "Nichts, Materie entsteht automatisch."
      ],
      "correct": 0,
      "explanation": "Das Ersatzmaterial."
    }
  },
  "MAT-010": {
    "lesson": {
      "taskId": "MAT-010",
      "name": "Arkane Desintegration",
      "disciplineId": "Materia",
      "level": 4,
      "designLearningGoal": "Zerfall, Materialgrenzen und Energieeintrag",
      "learningGoalId": "MAT-010-goal",
      "relatedEffectIds": [
        "015"
      ],
      "leadMentorId": "npc_magister-corvin-hale",
      "deputyMentorId": "npc_mutter-wispel",
      "mentorDisplay": "Corvin Hale · Vertretung: Mutter Wispel",
      "intro": "Corvin setzt einen künstlichen Kristall in den Mittelpunkt einer abgeschirmten Lehrtafel. Die Projektion zeigt keine Explosion, sondern ein Netz aus Bindungen, das sich bei wachsendem Energieeintrag an ausgewählten Stellen löst. Wispel schiebt eine zweite Probe mit dichterem Netz daneben; sie reagiert anders. Neben dem Rahmen sammeln sich weiterhin alle freigewordenen Teilchenzeichen. „Zerfall ist keine Lizenz, die Bilanz auszulöschen.“",
      "theory": "Bei einer idealisierten Bindungsbilanz kostet jede definierte Trennung eine vorgegebene Energiemenge. Gewöhnliche mechanische oder chemische Zersetzung vernichtet keine Atome. Die reale Desintegrationsmagie besitzt eigene genehmigte Wirkungen und Grenzen.",
      "demo": "Um eine Struktur zu zerlegen, müssen bestimmte Bindungen überwunden oder Verbindungen getrennt werden. Unterschiedliche Werkstoffe und Belastungen haben unterschiedliche Grenzen. Energieeintrag und tatsächliche Stoffumwandlung sind getrennte Fragen.",
      "exercise": "Löst im sicheren Lehrnetz nur die markierten Verbindungen, ohne die Nachbarstruktur zu verlieren. Bilanziert sämtliche verbleibenden und getrennten Bausteine.",
      "hints": [
        "Markiere die zu trennenden Verbindungen.",
        "Addiere die vorgesehenen Energiezeichen.",
        "Prüfe Zieltrennung und geschützte Nachbarwege, zähle alle Bausteine."
      ],
      "book": "Strukturzerfall verändert Verbindungen und kann Energie erfordern. Stoff- und Energiebilanzen bleiben für gewöhnliche Vorgänge gültig.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Reine virtuelle Modellmarken, keine Aussagen über reale Zerstörungsverfahren oder neue Schadensregeln.",
      "runeKey": [
        [
          "E",
          "Energiesiegel",
          "Energie (J oder Lehrmarken)"
        ]
      ],
      "gameDesign": "Abstrakter Bindungsgraph mit Energiebedarf pro zulässiger Kante, Zieltrennung und geschützten Knoten; Ressourcenminimum, Stoffbilanz. Keine reale Zerstörungsanleitung.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Varianten analysieren – Grenzen prüfen – Hypothesen testen",
      "paragraphs": [
        [
          "Corvin Hale",
          "Um eine Struktur zu zerlegen, müssen bestimmte Bindungen überwunden oder Verbindungen getrennt werden. Unterschiedliche Werkstoffe und Belastungen haben unterschiedliche Grenzen. Energieeintrag und tatsächliche Stoffumwandlung sind getrennte Fragen."
        ],
        [
          "Mutter Wispel",
          "Bei einer idealisierten Bindungsbilanz kostet jede definierte Trennung eine vorgegebene Energiemenge. Gewöhnliche mechanische oder chemische Zersetzung vernichtet keine Atome. Die reale Desintegrationsmagie besitzt eigene genehmigte Wirkungen und Grenzen."
        ],
        [
          "Corvin Hale",
          "Löst im sicheren Lehrnetz nur die markierten Verbindungen, ohne die Nachbarstruktur zu verlieren. Bilanziert sämtliche verbleibenden und getrennten Bausteine."
        ]
      ],
      "question": "Verschwinden Atome bei gewöhnlichem Strukturzerfall aus der Bilanz?",
      "choices": [
        "Ja, bei jedem Bruch.",
        "Ja, wenn die Stücke klein genug werden.",
        "Nein."
      ],
      "correct": 2,
      "explanation": "Nein."
    }
  },
  "MAT-011": {
    "lesson": {
      "taskId": "MAT-011",
      "name": "Thermische Werkstoffbehandlung",
      "disciplineId": "Materia",
      "level": 4,
      "designLearningGoal": "Wärmebehandlung und Eigenschaftsänderung",
      "learningGoalId": "MAT-011-goal",
      "relatedEffectIds": [
        "pair:016:funke"
      ],
      "leadMentorId": "npc_magister-corvin-hale",
      "deputyMentorId": "npc_mutter-wispel",
      "mentorDisplay": "Corvin Hale · Vertretung: Mutter Wispel",
      "intro": "Auf einer Messrolle wandert ein goldener Punkt durch drei aufgezeichnete Temperaturzonen. Daneben zeigt Wispels Lehrglas, wie sich das modellierte Metallgefüge nach unterschiedlichen Wärmeverläufen verändert. Zwei Proben gleicher Zusammensetzung besitzen anschließend verschiedene Härtewerte. Corvin tippt nicht auf die höchste Kerbe, sondern auf den ganzen Verlauf. „Die Wärme schreibt nicht nur eine Zahl in das Werk. Sie hinterlässt eine Geschichte.“",
      "theory": "Gefügeänderungen folgen materialabhängiger Kinetik und Phasengleichgewichten. Die Lehrbank verwendet ausschließlich vorgegebene Zeit-Temperatur-Pfade mit empirisch gedachten Eigenschaftskarten; keine universelle Härtungsregel.",
      "demo": "Werkstoffe können durch Wärmebehandlung ihr Gefüge und damit ihre Eigenschaften ändern. Zusammensetzung, Temperaturverlauf, Dauer und Abkühlung spielen zusammen. Ein einzelner Höchstwert reicht nicht zur Vorhersage.",
      "exercise": "Wählt eine virtuelle Pfadrolle, deren Endgefüge die geforderten Härte- und Zähigkeitswerte erreicht. Schließt Pfade aus, die das erlaubte Lehrband verlassen.",
      "hints": [
        "Lies die gesamte Pfadrolle.",
        "Vergleiche die dazugehörigen Ergebnisdaten.",
        "Wähle einen Pfad, der Härte, Zähigkeit und Lehrgrenzen erfüllt."
      ],
      "book": "Wärmebehandlung kann Gefüge und Eigenschaften bei gleicher Zusammensetzung verändern. Der gesamte Verlauf zählt.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Fiktive Materialpfade ohne reale Temperaturen, Zeiten oder Fertigungsanleitungen.",
      "runeKey": [
        [
          "T",
          "Wärmegrad",
          "Temperatur"
        ],
        [
          "t",
          "Zeitsiegel",
          "Zeit"
        ]
      ],
      "gameDesign": "Zeit-Temperatur-Karten mit fiktiven Ergebniswerten; mehrere Pfade vergleichen, Eigenschaftsziele und Energieaufwand, keine praktische Wärmebehandlung.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Varianten analysieren – Grenzen prüfen – Hypothesen testen",
      "paragraphs": [
        [
          "Corvin Hale",
          "Werkstoffe können durch Wärmebehandlung ihr Gefüge und damit ihre Eigenschaften ändern. Zusammensetzung, Temperaturverlauf, Dauer und Abkühlung spielen zusammen. Ein einzelner Höchstwert reicht nicht zur Vorhersage."
        ],
        [
          "Mutter Wispel",
          "Gefügeänderungen folgen materialabhängiger Kinetik und Phasengleichgewichten. Die Lehrbank verwendet ausschließlich vorgegebene Zeit-Temperatur-Pfade mit empirisch gedachten Eigenschaftskarten; keine universelle Härtungsregel."
        ],
        [
          "Corvin Hale",
          "Wählt eine virtuelle Pfadrolle, deren Endgefüge die geforderten Härte- und Zähigkeitswerte erreicht. Schließt Pfade aus, die das erlaubte Lehrband verlassen."
        ]
      ],
      "question": "Garantiert dieselbe Höchsttemperatur dieselben Werkstoffeigenschaften?",
      "choices": [
        "Ja, solange die Farbe gleich ist.",
        "Nein, auch Zeitverlauf und Material spielen eine Rolle.",
        "Ja, unabhängig von Abkühlung und Stoff."
      ],
      "correct": 1,
      "explanation": "Nein, auch Zeitverlauf und Material spielen eine Rolle."
    }
  },
  "MAT-012": {
    "lesson": {
      "taskId": "MAT-012",
      "name": "Der Hextech-Verbundstoff",
      "disciplineId": "Materia",
      "level": 4,
      "designLearningGoal": "Verbundwerkstoff und Hextech-Instandsetzung",
      "learningGoalId": "MAT-012-goal",
      "relatedEffectIds": [
        "pair:016:hexblitz:ALT-047"
      ],
      "leadMentorId": "npc_magister-corvin-hale",
      "deputyMentorId": "npc_mutter-wispel",
      "mentorDisplay": "Corvin Hale · Vertretung: Mutter Wispel",
      "intro": "Wispel legt zwei hauchdünne Platten in einen bronzenen Rahmen: eine trägt goldene Kraftfäden, die andere eine blaue Schutzschrift. Im verbundenen Lehrstück laufen die Lastpfeile entlang der Fäden. Nach einer Vierteldrehung sinkt die Steifigkeitsanzeige. Corvin legt eine Schicht quer darüber; an der Grenzfläche bleiben kleine Prüfsiegel sichtbar. „Ein guter Verbund vereinigt Fähigkeiten. Aber seine Schichten müssen ihre Last auch miteinander teilen können.“",
      "theory": "Bei ideal gleich gedehnten parallelen Komponenten ist E_eff≈Σv_i E_i eine einfache obere Mischannahme in Längsrichtung. Quer dazu gilt nicht dieselbe Beziehung. Die Lehrbank nutzt vorgegebene richtungsabhängige Kennwerte und Grenzflächenprüfung.",
      "demo": "Verbundwerkstoffe verbinden unterschiedliche Bestandteile, etwa eine tragende Faser und eine umgebende Matrix. Eigenschaften können richtungsabhängig sein. Schlechte Verbindung zwischen Schichten kann die gemeinsame Wirkung beeinträchtigen.",
      "exercise": "Entwerft eine Schichtfolge für zwei vorgegebene Belastungsrichtungen. Verwendet passende Verbindungsmarken und prüft, dass die leitende Hextech-Bahn funktionsfähig bleibt.",
      "hints": [
        "Lies die Richtung der Kraftfäden.",
        "Vergleiche die Kennwerte für beide Lastachsen.",
        "Wähle Schichtfolge und Haftung, die beide Ziele und die Leitung erfüllen."
      ],
      "book": "Verbundwerkstoffe können Eigenschaften kombinieren, aber Richtungsabhängigkeit und Grenzflächen beeinflussen die Funktion.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Vereinfachte tabellierte Schichten, keine reale Verbundkonstruktion oder Spellcraft-Reparaturfreigabe.",
      "runeKey": [
        [
          "E",
          "Steifheitssiegel",
          "Elastizitätsmodul"
        ],
        [
          "v",
          "Raumanteilsiegel",
          "Volumenanteil"
        ]
      ],
      "gameDesign": "Schichtplättchen mit Richtungswerten, Masse und Haftung; Zielsteifigkeit in zwei Richtungen, Leitungskontinuität und Materialvorrat prüfen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Varianten analysieren – Grenzen prüfen – Hypothesen testen",
      "paragraphs": [
        [
          "Corvin Hale",
          "Verbundwerkstoffe verbinden unterschiedliche Bestandteile, etwa eine tragende Faser und eine umgebende Matrix. Eigenschaften können richtungsabhängig sein. Schlechte Verbindung zwischen Schichten kann die gemeinsame Wirkung beeinträchtigen."
        ],
        [
          "Mutter Wispel",
          "Bei ideal gleich gedehnten parallelen Komponenten ist E_eff≈Σv_i E_i eine einfache obere Mischannahme in Längsrichtung. Quer dazu gilt nicht dieselbe Beziehung. Die Lehrbank nutzt vorgegebene richtungsabhängige Kennwerte und Grenzflächenprüfung."
        ],
        [
          "Corvin Hale",
          "Entwerft eine Schichtfolge für zwei vorgegebene Belastungsrichtungen. Verwendet passende Verbindungsmarken und prüft, dass die leitende Hextech-Bahn funktionsfähig bleibt."
        ]
      ],
      "question": "Warum kann eine Faserschicht bei einer Vierteldrehung anders reagieren?",
      "choices": [
        "Ihre Eigenschaften können richtungsabhängig sein.",
        "Die Masse verdoppelt sich.",
        "Ein Verbund muss immer isotrop sein."
      ],
      "correct": 0,
      "explanation": "Ihre Eigenschaften können richtungsabhängig sein."
    }
  },
  "MAT-013": {
    "lesson": {
      "taskId": "MAT-013",
      "name": "Die perfekte Kristallstruktur",
      "disciplineId": "Materia",
      "level": 5,
      "designLearningGoal": "Kristallstruktur und Rekonstruktion",
      "learningGoalId": "MAT-013-goal",
      "relatedEffectIds": [
        "pair:016:steinhaut"
      ],
      "leadMentorId": "npc_magister-corvin-hale",
      "deputyMentorId": "npc_mutter-wispel",
      "mentorDisplay": "Corvin Hale · Vertretung: Mutter Wispel",
      "intro": "Unter dem Kuppeldach dreht sich ein dreidimensionaler Lichtkristall. Mehrere Schichten tragen Fehlstellen und eine eingewachsene fremde Marke. Corvin öffnet das Gitter an einer Seite; Wispel reicht nur eine begrenzte Schale passender Bausteine. Eine Fehlstelle verschiebt sich in der Projektion, doch die Gesamtzahl bleibt zunächst gleich. „Wer das Muster bloß an der Oberfläche glättet, kann den inneren Fehler tiefer ins Werk treiben.“",
      "theory": "Periodische Gitterstruktur wird mit Motiv und Translation beschrieben. Eine Defektbilanz unterscheidet fehlende und falsch besetzte Gitterplätze; Ladungsneutralität kann bei Ionengittern eine zusätzliche Bedingung sein.",
      "demo": "Kristallfehler können Leerstellen, fremde Atome oder Verschiebungen sein. Rekonstruktion verlangt nicht zwingend absolute Fehlerfreiheit: Manche Defekte sind funktional. Entscheidend ist, welche Struktur der Auftrag tatsächlich verlangt.",
      "exercise": "Rekonstruiert das Modellgitter Schicht für Schicht, erhaltet den vorgegebenen funktionalen Einschluss und schließt alle unerwünschten Fehlstellen unter Materialgrenze.",
      "hints": [
        "Lies das verlangte Zielmuster.",
        "Unterscheide unerwünschte Fehlstelle und gewünschten Einschluss.",
        "Ergänze nur zulässige Plätze und prüfe Gitter- und Ladungsbilanz."
      ],
      "book": "Kristallstruktur und Defekte bestimmen Eigenschaften. Rekonstruktion folgt dem verlangten Muster und seiner Stoffbilanz, nicht pauschal maximaler Ordnung.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Diskretes Lehrgitter, keine atomistische Materialsimulation oder neue Steinhautregeln.",
      "runeKey": [
        [
          "a",
          "Gittermaß",
          "Gitterabstand"
        ],
        [
          "z",
          "Ladungszahl",
          "Ladungseinheiten"
        ]
      ],
      "gameDesign": "Mehrlagiges Gitter, Defekttypen, begrenzte Ersatzmarken und gewünschter Einschluss; Periodizität außerhalb des Einschlusses, Ladungsbilanz und Ressourcen prüfen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Planen – bewerten – unter mehreren Anforderungen optimieren",
      "paragraphs": [
        [
          "Corvin Hale",
          "Kristallfehler können Leerstellen, fremde Atome oder Verschiebungen sein. Rekonstruktion verlangt nicht zwingend absolute Fehlerfreiheit: Manche Defekte sind funktional. Entscheidend ist, welche Struktur der Auftrag tatsächlich verlangt."
        ],
        [
          "Mutter Wispel",
          "Periodische Gitterstruktur wird mit Motiv und Translation beschrieben. Eine Defektbilanz unterscheidet fehlende und falsch besetzte Gitterplätze; Ladungsneutralität kann bei Ionengittern eine zusätzliche Bedingung sein."
        ],
        [
          "Corvin Hale",
          "Rekonstruiert das Modellgitter Schicht für Schicht, erhaltet den vorgegebenen funktionalen Einschluss und schließt alle unerwünschten Fehlstellen unter Materialgrenze."
        ]
      ],
      "question": "Muss jeder Defekt in einem Werkstoff grundsätzlich entfernt werden?",
      "choices": [
        "Ja, jeder Defekt zerstört alle Eigenschaften.",
        "Nein, Defekte können niemals schaden.",
        "Nein, manche sind gezielt funktional."
      ],
      "correct": 2,
      "explanation": "Nein, manche sind gezielt funktional."
    }
  },
  "MAT-014": {
    "lesson": {
      "taskId": "MAT-014",
      "name": "Das Werkstoffmeisterstück",
      "disciplineId": "Materia",
      "level": 5,
      "designLearningGoal": "Meisterprojekt: Werkstoffauswahl, Prüfung und Reparatur",
      "learningGoalId": "MAT-014-goal",
      "relatedEffectIds": [
        "016",
        "pair:006:016"
      ],
      "leadMentorId": "npc_magister-corvin-hale",
      "deputyMentorId": "npc_mutter-wispel",
      "mentorDisplay": "Corvin Hale · Vertretung: Mutter Wispel",
      "intro": "Unter dem Zeichen der Werkstoffgilde ruht ein beschädigter Modellarm eines Messingwächters. Sein Gelenk soll steif bleiben, die Schutzplatte einen Stoß aufnehmen und eine feine Leitung ununterbrochen bleiben. Corvin legt eine Reihe Materialproben aus; Mutter Wispel stellt eine Waage und zwei getrennte Lastprüfungen bereit. Eine besonders schwere Platte erfüllt nur eine der Forderungen. „Euer Meisterstück wird nicht an der glänzendsten Stelle beurteilt, sondern an jeder Stelle, an der es seinen Auftrag erfüllen muss.“",
      "theory": "Masse folgt ρV, Spannung F/A, Dehnung im linearen Bereich σ/E. Weitere Eigenschaften werden aus Materialkarten übernommen. Ein Mehrzielproblem besitzt mehrere mögliche zulässige Lösungen; ein Optimum verlangt ein klar benanntes Kriterium.",
      "demo": "Werkstoffwahl beginnt mit Anforderungen: Steifigkeit, Zähigkeit, Masse, Leitfähigkeit und Reparierbarkeit sind nicht gleichwertig und können einander widersprechen. Prüft erst die Pflichtgrenzen, danach die gewünschte Verbesserung.",
      "exercise": "Wählt Material und Schichtstärken, rekonstruiert die fehlende Stelle, testet alle Lehrlasten und die Leitung. Vergleicht zulässige Varianten nach dem vorgegebenen geringsten Materialbedarf.",
      "hints": [
        "Schreibe alle Pflichtanforderungen auf.",
        "Berechne und prüfe jede Variante in jedem Lastfall.",
        "Filtere unzulässige Lösungen; vergleiche dann Masse oder Materialverbrauch."
      ],
      "book": "Meisterliche Werkstoffwahl kombiniert Stoffbilanz, Struktur, Belastung, Funktion und dokumentierte Prüfgrenzen. Optimierung beginnt nach der Machbarkeit.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Fiktive Bauteilwerte und Lasten, keine reale Bauteilfreigabe oder neue Spielökonomie.",
      "runeKey": [
        [
          "ρ",
          "Dichtesiegel",
          "Dichte"
        ],
        [
          "σ",
          "Spannsiegel",
          "Spannung"
        ],
        [
          "E",
          "Steifheitssiegel",
          "Elastizitätsmodul"
        ]
      ],
      "gameDesign": "Kombination aus Materialkarten, Schichtstärken, Defekt-/Reparaturzustand und mehreren Lastfällen; Masse, Grenzen, Leitung und Identität prüfen, beste gleichwertige Lösungen zulassen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Planen – bewerten – unter mehreren Anforderungen optimieren",
      "paragraphs": [
        [
          "Corvin Hale",
          "Werkstoffwahl beginnt mit Anforderungen: Steifigkeit, Zähigkeit, Masse, Leitfähigkeit und Reparierbarkeit sind nicht gleichwertig und können einander widersprechen. Prüft erst die Pflichtgrenzen, danach die gewünschte Verbesserung."
        ],
        [
          "Mutter Wispel",
          "Masse folgt ρV, Spannung F/A, Dehnung im linearen Bereich σ/E. Weitere Eigenschaften werden aus Materialkarten übernommen. Ein Mehrzielproblem besitzt mehrere mögliche zulässige Lösungen; ein Optimum verlangt ein klar benanntes Kriterium."
        ],
        [
          "Corvin Hale",
          "Wählt Material und Schichtstärken, rekonstruiert die fehlende Stelle, testet alle Lehrlasten und die Leitung. Vergleicht zulässige Varianten nach dem vorgegebenen geringsten Materialbedarf."
        ]
      ],
      "question": "Darf die leichteste Platte gewählt werden, wenn sie einen Pflichtlastfall verfehlt?",
      "choices": [
        "Ja, wenn sie schön glänzt.",
        "Nein.",
        "Ja, Masse ist immer das einzige Ziel."
      ],
      "correct": 1,
      "explanation": "Nein."
    }
  }
};
if(typeof module==="object")module.exports=data;else Object.assign(root.ResearchScenes??={},data);
})(globalThis);
