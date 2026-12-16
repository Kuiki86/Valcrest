(function(root){"use strict";
const data={
  "MEC-013": {
    "lesson": {
      "taskId": "MEC-013",
      "name": "Das Gravitationsfeld",
      "disciplineId": "Mechanica",
      "level": 4,
      "designLearningGoal": "Kräftefelder und Überlagerung",
      "learningGoalId": "MEC-013-goal",
      "relatedEffectIds": [
        "pair:schwerefeld:umlenkfeld"
      ],
      "leadMentorId": "npc_mutter-wispel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Mutter Wispel · Vertretung: Corvin Hale",
      "intro": "Unter der Kuppel der Werkhalle schweben zwei schwarze Kugeln über einem in Silber geritzten Koordinatennetz. Zwischen ihnen hängt ein winziger bleierner Stern, gehalten von einem kaum sichtbaren Faden aus Ätherlicht. Mutter Wispel verschiebt die linke Kugel auf ihrer Schiene. Der Stern neigt sich; blaue Pfeilrunen auf den Steinplatten richten sich neu aus. Hinter der Messwand scheint das ganze Feld zu atmen. Wispel legt zwei Finger auf die Messrolle, gerade dort, wo die Pfeile einander entgegenstehen. „Nicht nur die Nähe entscheidet, wohin er fällt. Findet die Stelle, an der die beiden Riesen einander die Waage halten.“",
      "theory": "Das Erdzugmaß g bezeichnet eine Beschleunigung; die Zugwirkung auf eine Probemasse m ist F=m·g. Im Lehrnetz gilt für zwei punktförmige Quellen g=K/r² mit festem Quellensiegel K in m³/s². Links gerichtete Züge sind negativ, rechts gerichtete positiv. Zwischen den Quellen ist der Summenzug g_R=−K_L/x²+K_R/(L−x)². Null bedeutet hier Gleichgewicht der Kräfte, nicht notwendig einen stabilen Ruheort.",
      "demo": "Seht euch zuerst jede Kugel für sich an. Schiebt den kleinen Stern näher heran und merkt, wie rasch sein Zug wächst. Erst danach erweckt ihr die zweite Kugel. Dass beide am Stern ziehen, heißt noch lange nicht, dass er in beide Richtungen zugleich wandert. Die Summe der beiden Züge entscheidet.",
      "exercise": "Schaltet zunächst jede Quelle einzeln ein und lest die Pfeile an der Probemarke. Dann stellt beide Quellensiegel so ein, dass der Stern am verlangten Ort im Einklang ruht. Für die Schlussprüfung verschiebe ich den Ort; behaltet eure Rechenrolle, nicht die alte Lösung.",
      "hints": [
        "Betrachte die Richtung der beiden Pfeile.",
        "Vergleiche K_L/x² mit K_R/(L−x)².",
        "Setze die Beträge gleich, also K_L·(L−x)²=K_R·x²."
      ],
      "book": "Ein Feld kann an einem Punkt durch mehrere Quellen erzeugt werden. Ihre gerichteten Beiträge werden addiert; Nullresultat bedeutet nicht Abwesenheit der Quellen oder stabile Lage.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Eindimensionales Modell punktförmiger Quellen, ohne Eigenfeld des Sterns; K ist ein Lehrparameter, keine Spellcraft-Stärke. Gleichgewicht zwischen den Quellen ist entlang der Achse instabil.",
      "runeKey": [
        [
          "g",
          "Erdzugmaß",
          "Beschleunigung (m/s²)"
        ],
        [
          "K",
          "Quellensiegel",
          "Quellenstärke G·M (m³/s²)"
        ],
        [
          "r",
          "Abstandssiegel",
          "Abstand (m)"
        ]
      ],
      "gameDesign": "Zwei Quellen am Rand einer Zahlenschiene; ein Probepunkt liegt dazwischen. Wähle beide Quellensiegel so, dass sich ihre gerichteten Beschleunigungen exakt aufheben. Vergleiche die Einzelpfeile und den Summenpfeil.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Varianten analysieren – Grenzen prüfen – Hypothesen testen",
      "paragraphs": [
        [
          "Mutter Wispel",
          "Seht euch zuerst jede Kugel für sich an. Schiebt den kleinen Stern näher heran und merkt, wie rasch sein Zug wächst. Erst danach erweckt ihr die zweite Kugel. Dass beide am Stern ziehen, heißt noch lange nicht, dass er in beide Richtungen zugleich wandert. Die Summe der beiden Züge entscheidet."
        ],
        [
          "Corvin Hale",
          "Das Erdzugmaß g bezeichnet eine Beschleunigung; die Zugwirkung auf eine Probemasse m ist F=m·g. Im Lehrnetz gilt für zwei punktförmige Quellen g=K/r² mit festem Quellensiegel K in m³/s². Links gerichtete Züge sind negativ, rechts gerichtete positiv. Zwischen den Quellen ist der Summenzug g_R=−K_L/x²+K_R/(L−x)². Null bedeutet hier Gleichgewicht der Kräfte, nicht notwendig einen stabilen Ruheort."
        ],
        [
          "Mutter Wispel",
          "Schaltet zunächst jede Quelle einzeln ein und lest die Pfeile an der Probemarke. Dann stellt beide Quellensiegel so ein, dass der Stern am verlangten Ort im Einklang ruht. Für die Schlussprüfung verschiebe ich den Ort; behaltet eure Rechenrolle, nicht die alte Lösung."
        ]
      ],
      "question": "Warum kann der Stern trotz zweier starker Züge am Prüfpunkt keine Nettobeschleunigung erfahren?",
      "choices": [
        "Die beiden Quellen haben ihre Wirkung verloren.",
        "Gravitation wirkt nur auf eine Seite.",
        "Die entgegengesetzten Züge sind gleich groß."
      ],
      "correct": 2,
      "explanation": "Die entgegengesetzten Züge sind gleich groß."
    }
  },
  "MEC-014": {
    "lesson": {
      "taskId": "MEC-014",
      "name": "Die Maschine der Gilden",
      "disciplineId": "Mechanica",
      "level": 4,
      "designLearningGoal": "Maschinenelemente und Funktion einer Baugruppe",
      "learningGoalId": "MEC-014-goal",
      "relatedEffectIds": [
        "pair:006:016"
      ],
      "leadMentorId": "npc_mutter-wispel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Mutter Wispel · Vertretung: Corvin Hale",
      "intro": "Unter der Galerie hängen die Wappen der Mechanikergilden. In einer offenen Messingmaschine führen drei gläserne Leitungen vom schmalen Pumpenkolben zu einer breiten Hubplatte. Goldene Schwimmer zeigen, wohin die Flüssigkeit strömt. Als Wispel ein Ventil dreht, wandert ein blauer Lichtstreifen in den Behälter zurück; die Platte rührt sich nicht. Am nächsten Ventil erglimmt ein Drucksiegel, und die Kiste darüber hebt sich langsam. Eine dritte Leitung tropft in eine Auffangschale. „Die Maschine kann viel Kraft sammeln. Doch wenn ihr ihren Weg nicht beherrscht, geht der ganze Gewinn durch eine Ritze verloren.“",
      "theory": "Für gleich hohe Kolben ohne Verluste gilt p=F/A und F₂=F₁·A₂/A₁. Die Volumenbilanz lautet A₁s₁=A₂s₂. Unser Lehrventil gibt beim Hub den Arbeitsweg frei und schließt den Rücklauf. Für die Prüfbank gelten getrennte Übertragungsgrade: Kraftgrad η_F und Volumengrad η_V; damit F₂=η_F·F₁·A₂/A₁ und s₂=η_V·s₁·A₁/A₂. Ihr Produkt begrenzt den nutzbaren Werkanteil; beide sind vereinfachte Verlustmodelle.",
      "demo": "Eine Leitung muss nicht offen sein, nur weil sie vorhanden ist. Im Rücklauf kann Flüssigkeit den Behälter erreichen, ohne die Last zu heben. Ein leckender Kreis verliert nutzbaren Hub. Stellt erst den richtigen Weg her und wählt dann die Kolben. Ich werde euch nicht mit zusätzlicher Kraft aus einer schlecht gebauten Maschine retten.",
      "exercise": "Wählt zuerst ein Ventil, dann einen Hubkolben und eine Dichtung. Haltet Kraft und Hub im Blick. Wenn ihr mit einer größeren Platte die Last gerade hebt, kann sie dennoch am letzten Wegzeichen scheitern. Die Messrolle verrät euch, welches Siegel fehlt.",
      "hints": [
        "Verfolge die Flüssigkeit: Arbeitsweg oder Rücklauf?",
        "Berechne Kraftübersetzung und Hub getrennt.",
        "Prüfe F₂≥Last und s₂≥Sollhub unter Einbezug der beiden Übertragungsgrade."
      ],
      "book": "Flüssigkeitskraft übersetzt Kraft gegen Weg. Ventile lenken Strömung; eine Dichtung mindert den Verlust nutzbarer Flüssigkeit. Ohne passende Kraft und Volumenbilanz kann eine Maschine ihren Auftrag nicht erfüllen.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Quasistatisches Lehrmodell mit festem Kraftgrad und gewähltem Volumengrad; keine druckabhängige Leckrate, keine reale Hydraulikkonstruktion. Alle Zahlen sind lokale Lehrwerte.",
      "runeKey": [
        [
          "p",
          "Drucksiegel",
          "Druck (Pa)"
        ],
        [
          "A",
          "Flächensiegel",
          "Kolbenfläche (cm²)"
        ],
        [
          "s",
          "Wegsiegel",
          "Weg (m)"
        ],
        [
          "η_F",
          "Kraftgüte",
          "Kraftübertragungsgrad"
        ],
        [
          "η_V",
          "Flussgüte",
          "Volumenübertragungsgrad"
        ]
      ],
      "gameDesign": "Konfiguriere Kolbenfläche, Ventilstellung und Dichtung. Mit begrenztem Pumpenweg und Kraftvorrat muss die Fracht die Sollhöhe erreichen; beobachte Kraft, Hub und nutzbaren Werkanteil.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Varianten analysieren – Grenzen prüfen – Hypothesen testen",
      "paragraphs": [
        [
          "Mutter Wispel",
          "Eine Leitung muss nicht offen sein, nur weil sie vorhanden ist. Im Rücklauf kann Flüssigkeit den Behälter erreichen, ohne die Last zu heben. Ein leckender Kreis verliert nutzbaren Hub. Stellt erst den richtigen Weg her und wählt dann die Kolben. Ich werde euch nicht mit zusätzlicher Kraft aus einer schlecht gebauten Maschine retten."
        ],
        [
          "Corvin Hale",
          "Für gleich hohe Kolben ohne Verluste gilt p=F/A und F₂=F₁·A₂/A₁. Die Volumenbilanz lautet A₁s₁=A₂s₂. Unser Lehrventil gibt beim Hub den Arbeitsweg frei und schließt den Rücklauf. Für die Prüfbank gelten getrennte Übertragungsgrade: Kraftgrad η_F und Volumengrad η_V; damit F₂=η_F·F₁·A₂/A₁ und s₂=η_V·s₁·A₁/A₂. Ihr Produkt begrenzt den nutzbaren Werkanteil; beide sind vereinfachte Verlustmodelle."
        ],
        [
          "Mutter Wispel",
          "Wählt zuerst ein Ventil, dann einen Hubkolben und eine Dichtung. Haltet Kraft und Hub im Blick. Wenn ihr mit einer größeren Platte die Last gerade hebt, kann sie dennoch am letzten Wegzeichen scheitern. Die Messrolle verrät euch, welches Siegel fehlt."
        ]
      ],
      "question": "Warum kann ein sehr großer Hubkolben die Prüfung verfehlen, obwohl er genug Kraft liefert?",
      "choices": [
        "Ein größerer Kolben verbraucht keine Flüssigkeit.",
        "Bei gegebenem Pumpenweg wird sein Hub kleiner.",
        "Der Druck verschwindet in großen Kolben immer."
      ],
      "correct": 1,
      "explanation": "Bei gegebenem Pumpenweg wird sein Hub kleiner."
    }
  },
  "MEC-015": {
    "lesson": {
      "taskId": "MEC-015",
      "name": "Das mechanische Meisterwerk",
      "disciplineId": "Mechanica",
      "level": 5,
      "designLearningGoal": "Meisterprojekt: effiziente und sichere Mechanik",
      "learningGoalId": "MEC-015-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_mutter-wispel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Mutter Wispel · Vertretung: Corvin Hale",
      "intro": "Am Ende der Werkhalle steht das Siegel des Gildenrats über einem Modellkai, an dem ein Lastkahn im künstlichen Wasser schaukelt. Auf drei Bänken warten Zahnräder, Seilrollen und Kolben; in einer Schale liegen abgezählte Messingmarken für den Bau. Die kleine Last soll vom Schiff über einen Höhenversatz auf ein Frachtpodest gelangen. Die Zugrune des Lehrkrans flackert nur schwach. Mutter Wispel stellt die Sanduhr aufrecht und schiebt die stärksten Bauteile bewusst an den Rand. „Ein Meister baut nicht das Größte. Ein Meister baut, was trägt, ohne zu brechen, und lässt seinem Nachfolger noch genug Messing für die nächste Reparatur.“",
      "theory": "Im Lehrmodell eines Zahnradsatzes, Seilzugs und Flüssigkeitskolbens multiplizieren sich die idealen Kraftübersetzungen i_G, n und A₂/A₁. Der Gesamtfaktor i ist ihr Produkt. Mit Wirkungsgrad η ist F_out=η·i·F_in und s_out=s_in/i. Damit W_out=η·W_in. Für die Prüfung sind Eingangsweg, Kraft, Bauteilvorrat und Mindestgüte getrennte Grenzen. Die Kraftgrenze gilt für die tragenden Lehrteile; sie ist keine reale Sicherheitszertifizierung.",
      "demo": "Ihr kennt die Waage, den Seilzug und den Flüssigkeitskreis. Heute soll aus mehreren Werkteilen ein einziger brauchbarer Zug entstehen. Die Last bestimmt, wie viel Kraft ankommen muss; das Podest bestimmt den Hub. Mehr Übersetzung nimmt euch Kraftarbeit nicht ab, und jede schlechte Verbindung frisst einen Teil eures Werkvorrats.",
      "exercise": "Baut zuerst eine Maschine, die die Fracht wirklich hebt. Vergleicht dann zulässige Anordnungen anhand ihrer Baukosten. Behaltet jede gleich sparsame Lösung; die Gilde verlangt keinen bestimmten Bauplan. Erklärt mir abschließend, warum ein stärkerer Zug nicht zwangsläufig eine bessere Maschine ist.",
      "hints": [
        "Schreibe zuerst Last und Sollhub auf.",
        "Multipliziere Übersetzungen und Wirkungsgrade, statt sie zu addieren.",
        "Filtere alle Bauvarianten nach Kraft, Hub und Mindestgüte; vergleiche erst dann die Baumarken."
      ],
      "book": "Bei idealisierten Maschinen bleiben Kraft- und Weggewinn gekoppelt. In einer Kette multiplizieren sich Übersetzungen und Wirkungsgrade. Ein technisch geeignetes Optimum berücksichtigt alle Randbedingungen statt nur eines Maximalwertes.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Diskretes quasistatisches Lehrmodell, vereinfachte Kostenmarken und Gütegrenzen, keine echte Spielökonomie oder reale Bau-/Sicherheitsfreigabe.",
      "runeKey": [
        [
          "i",
          "Übersetzungssiegel",
          "Kraftübersetzung ideal"
        ],
        [
          "n",
          "Tragschnurzahl",
          "tragende Stränge"
        ],
        [
          "η",
          "Gütesiegel",
          "Wirkungsgrad"
        ],
        [
          "W",
          "Werksiegel",
          "Arbeit (J)"
        ]
      ],
      "gameDesign": "Wähle Zahnradübersetzung, Tragschnurzahl und Kolbenverhältnis. Zwei Bauweisen der Übertragung kosten unterschiedlich viel und verlieren unterschiedlich viel Energie. Erfülle Kraft, Hub und Mindestgüte und minimiere den Bauaufwand; gleichwertige Lösungen gelten.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Planen – bewerten – unter mehreren Anforderungen optimieren",
      "paragraphs": [
        [
          "Mutter Wispel",
          "Ihr kennt die Waage, den Seilzug und den Flüssigkeitskreis. Heute soll aus mehreren Werkteilen ein einziger brauchbarer Zug entstehen. Die Last bestimmt, wie viel Kraft ankommen muss; das Podest bestimmt den Hub. Mehr Übersetzung nimmt euch Kraftarbeit nicht ab, und jede schlechte Verbindung frisst einen Teil eures Werkvorrats."
        ],
        [
          "Corvin Hale",
          "Im Lehrmodell eines Zahnradsatzes, Seilzugs und Flüssigkeitskolbens multiplizieren sich die idealen Kraftübersetzungen i_G, n und A₂/A₁. Der Gesamtfaktor i ist ihr Produkt. Mit Wirkungsgrad η ist F_out=η·i·F_in und s_out=s_in/i. Damit W_out=η·W_in. Für die Prüfung sind Eingangsweg, Kraft, Bauteilvorrat und Mindestgüte getrennte Grenzen. Die Kraftgrenze gilt für die tragenden Lehrteile; sie ist keine reale Sicherheitszertifizierung."
        ],
        [
          "Mutter Wispel",
          "Baut zuerst eine Maschine, die die Fracht wirklich hebt. Vergleicht dann zulässige Anordnungen anhand ihrer Baukosten. Behaltet jede gleich sparsame Lösung; die Gilde verlangt keinen bestimmten Bauplan. Erklärt mir abschließend, warum ein stärkerer Zug nicht zwangsläufig eine bessere Maschine ist."
        ]
      ],
      "question": "Warum ist eine beliebig große Gesamtübersetzung keine Meisterlösung?",
      "choices": [
        "Der erreichbare Hub sinkt, und Kraft- sowie Materialgrenzen bleiben bestehen.",
        "Die Energie wird mit jedem Zahnrad kostenlos größer.",
        "Eine große Übersetzung hebt jede Last beliebig weit."
      ],
      "correct": 0,
      "explanation": "Der erreichbare Hub sinkt, und Kraft- sowie Materialgrenzen bleiben bestehen."
    }
  }
};
if(typeof module==="object")module.exports=data;else Object.assign(root.ResearchScenes??={},data);
})(globalThis);
