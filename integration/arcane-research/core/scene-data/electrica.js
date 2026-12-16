(function(root){"use strict";
const data={
  "ELE-001": {
    "lesson": {
      "taskId": "ELE-001",
      "name": "Die erste Ätherzelle",
      "disciplineId": "Electrica",
      "level": 1,
      "designLearningGoal": "Quelle, Potentialdifferenz und geschlossener Stromkreis",
      "learningGoalId": "ELE-001-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Im Messinggewölbe des Arkanums ruht eine Ätherzelle auf einem dunklen Schieferpult. Zwei Kupferzungen ragen aus ihrer Fassung, die eine von einer goldenen, die andere von einer blauen Rune umgeben. Ilvane Sorrel steckt einen Draht an die kleine Glaskugel daneben. Nichts geschieht. Erst als sie auch den zweiten Anschluss mit der Zelle verbindet, füllt sich die Kugel mit einem warmen Licht. Winzige Leuchtpunkte ziehen durch die geschlossene Drahtbahn. „Wir haben keinen Äther herbeigerufen. Wir haben ihm einen Weg eröffnet.“",
      "theory": "Das Drucksiegel der Zelle U bezeichnet elektrische Spannung, also Energie pro Ladung: U=W/Q. Der Ladungsstrom I=Q/t beschreibt Ladungsmenge pro Zeit. In einem geschlossenen Kreis kann eine Quelle Energie übertragen; ein offener Schalter unterbricht den Strom.",
      "demo": "Die Zelle hält zwischen ihren beiden Polen einen Sphärendruck aufrecht. Aber selbst der stärkste Druck bewegt keine Ladung auf Dauer durch einen unterbrochenen Weg. Betrachtet jeden Anschluss der Leuchtkugel; keiner ist bloß Zierrat.",
      "exercise": "Schließt erst einen Pol an und beobachtet die Kugel. Fügt den Rückweg hinzu. Danach öffnet das Trennsiegel an verschiedenen Stellen: Wo auch immer es liegt, der einzige Stromweg ist unterbrochen.",
      "hints": [
        "Verfolge die Bahn vom ersten Pol.",
        "Suche eine Unterbrechung auf dem Rückweg.",
        "Verbinde beide Lampenanschlüsse über Quelle und Leiter, nicht die Pole unmittelbar."
      ],
      "book": "Spannung kann ohne Strom vorhanden sein; dauerhafter Strom in diesem Modell erfordert eine geschlossene leitende Bahn. Die Lampe wandelt elektrische Energie um, verbraucht aber nicht die durchfließende Ladung.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Ideale Gleichstromquelle und Leitungen; keine reale Hochspannung oder Manaökonomie.",
      "runeKey": [
        [
          "U",
          "Sphärendrucksiegel",
          "Spannung (V)"
        ],
        [
          "I",
          "Stromsiegel",
          "Stromstärke (A)"
        ],
        [
          "Q",
          "Ladungssiegel",
          "Ladung (C)"
        ]
      ],
      "gameDesign": "Setze Quelle, Lampe, Leitungen und Schalter zu einer geschlossenen Bahn zusammen. Varianten mit offenen Stellen und mehreren möglichen Leitungswegen; kein direkter Polschluss ohne Verbraucher.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Beobachten – vergleichen – beschreiben",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Die Zelle hält zwischen ihren beiden Polen einen Sphärendruck aufrecht. Aber selbst der stärkste Druck bewegt keine Ladung auf Dauer durch einen unterbrochenen Weg. Betrachtet jeden Anschluss der Leuchtkugel; keiner ist bloß Zierrat."
        ],
        [
          "Corvin Hale",
          "Das Drucksiegel der Zelle U bezeichnet elektrische Spannung, also Energie pro Ladung: U=W/Q. Der Ladungsstrom I=Q/t beschreibt Ladungsmenge pro Zeit. In einem geschlossenen Kreis kann eine Quelle Energie übertragen; ein offener Schalter unterbricht den Strom."
        ],
        [
          "Ilvane Sorrel",
          "Schließt erst einen Pol an und beobachtet die Kugel. Fügt den Rückweg hinzu. Danach öffnet das Trennsiegel an verschiedenen Stellen: Wo auch immer es liegt, der einzige Stromweg ist unterbrochen."
        ]
      ],
      "question": "Was fehlt, wenn nur ein Pol mit der Leuchtkugel verbunden ist?",
      "choices": [
        "Eine zweite Leuchtkugel.",
        "Eine größere Ladung im Glas allein.",
        "Ein geschlossener Rückweg."
      ],
      "correct": 2,
      "explanation": "Ein geschlossener Rückweg."
    }
  },
  "ELE-002": {
    "lesson": {
      "taskId": "ELE-002",
      "name": "Das Gesetz des Sphärendrucks",
      "disciplineId": "Electrica",
      "level": 1,
      "designLearningGoal": "Spannung, Stromstärke und Widerstand",
      "learningGoalId": "ELE-002-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Über drei Messrollen hängen kupferne Spiralen mit unterschiedlich engen Windungen. Jede endet in einer matt glühenden Kugel. Ilvane legt das Drucksiegel der Zelle auf die erste Kerbe; ein Lichtfaden beginnt zu wandern. Bei der zweiten Kerbe steigt der Stromzeiger, während ein anderer Draht kaum heller wird. Sie tippt mit ihrem Griffel auf die zwei getrennten Skalen. „Wer hier Druck und Strom verwechselt, hat bald zwei geschmolzene Runen statt einer Erkenntnis.“",
      "theory": "Bei einem ohmschen Leiter unter konstanten Bedingungen gilt U=R·I. Das Hemmsiegel R wird in Ohm gemessen. Ein doppeltes U erzeugt bei gleichem R doppelten Strom; doppeltes R bei gleichem U halbiert ihn.",
      "demo": "Ändert nur den Sphärendruck, während dieselbe Hemmspirale eingebaut bleibt. Merkt euch, wie sich das Strommaß verändert. Danach kehrt zum ersten Druck zurück und tauscht die Spirale.",
      "exercise": "Stellt eine leuchtende Messkugel auf den geforderten Strom ein, ohne die zulässige Quellspannung zu überschreiten. Mehrere Kombinationen aus Zelle und Hemmung sind erlaubt.",
      "hints": [
        "Halte eine Größe fest.",
        "Lies I=U/R.",
        "Teile das gewählte Drucksiegel durch die Hemmung und vergleiche mit dem Soll."
      ],
      "book": "Ohmsches Gesetz U=R·I beschreibt ohmsche Leiter unter gleichbleibenden Bedingungen. Spannung, Stromstärke und Widerstand sind verschiedene Größen.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Ideale ohmsche Leiter mit unveränderter Temperatur.",
      "runeKey": [
        [
          "U",
          "Sphärendrucksiegel",
          "Spannung (V)"
        ],
        [
          "R",
          "Hemmsiegel",
          "Widerstand (Ω)"
        ],
        [
          "I",
          "Stromsiegel",
          "Stromstärke (A)"
        ]
      ],
      "gameDesign": "Wähle Spannung und Widerstand aus variierenden Bauteiltafeln; treffe den Zielstrom innerhalb der Quellgrenze. Zeige U, R und I gleichzeitig.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Beobachten – vergleichen – beschreiben",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Ändert nur den Sphärendruck, während dieselbe Hemmspirale eingebaut bleibt. Merkt euch, wie sich das Strommaß verändert. Danach kehrt zum ersten Druck zurück und tauscht die Spirale."
        ],
        [
          "Corvin Hale",
          "Bei einem ohmschen Leiter unter konstanten Bedingungen gilt U=R·I. Das Hemmsiegel R wird in Ohm gemessen. Ein doppeltes U erzeugt bei gleichem R doppelten Strom; doppeltes R bei gleichem U halbiert ihn."
        ],
        [
          "Ilvane Sorrel",
          "Stellt eine leuchtende Messkugel auf den geforderten Strom ein, ohne die zulässige Quellspannung zu überschreiten. Mehrere Kombinationen aus Zelle und Hemmung sind erlaubt."
        ]
      ],
      "question": "Was geschieht mit I, wenn U verdoppelt wird und R gleich bleibt?",
      "choices": [
        "I bleibt null.",
        "I verdoppelt sich.",
        "I halbiert sich."
      ],
      "correct": 1,
      "explanation": "I verdoppelt sich."
    }
  },
  "ELE-003": {
    "lesson": {
      "taskId": "ELE-003",
      "name": "Der Inhibitor",
      "disciplineId": "Electrica",
      "level": 1,
      "designLearningGoal": "Ohmsches Modell und Gültigkeitsgrenzen",
      "learningGoalId": "ELE-003-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Ilvane nimmt eine matte Metallschlinge aus einer Filzschatulle und stellt daneben eine dünne Glühwendel. Während die Messrolle bei der Schlinge eine beinahe gerade Lichtspur zeichnet, krümmt sich die Spur der Wendel mit zunehmendem Leuchten. Ein Hauch warmer Luft steigt über dem Glas auf. Corvin hält die Kreide über zwei Kurven an der Wand. Die Magistra sagt leise: „Ein Gesetz ist nur so mächtig wie die Kenntnis seiner Grenzen.“",
      "theory": "Bei konstantem ohmschem Widerstand ist U proportional zu I. Der Quotient U/I ist konstant. Bei einem nichtohmschen Bauteil ändert sich dieser Quotient mit dem Betriebszustand; das lineare Modell darf nicht blind extrapoliert werden.",
      "demo": "Nicht jede Hemmung bleibt dieselbe, wenn ihr die Zelle stärker treibt. Lest an jeder Kerbe Strom und Druck ab. Die Wendel erwärmt sich und verändert ihren Widerstand.",
      "exercise": "Findet durch drei Messpunkte heraus, welche der unbekannten Spiralen als gleichbleibender Inhibitor taugt. Achtet darauf, dass ein einzelner Punkt beide Kurven nicht unterscheidet.",
      "hints": [
        "Vergleiche mehrere Druckstufen.",
        "Berechne U/I für jede Stufe.",
        "Wähle die Spirale mit konstantem Quotienten, nicht die mit dem größten Strom."
      ],
      "book": "Eine Gerade durch den Ursprung in der U-I-Kennlinie kennzeichnet ohmsches Verhalten. Temperaturabhängige Bauteile können davon abweichen.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Synthetische Kennlinien, keine exakten Materialtemperaturkurven.",
      "runeKey": [
        [
          "R",
          "Hemmsiegel",
          "Widerstand (Ω)"
        ],
        [
          "U",
          "Sphärendrucksiegel",
          "Spannung (V)"
        ],
        [
          "I",
          "Stromsiegel",
          "Stromstärke (A)"
        ]
      ],
      "gameDesign": "Untersuche drei prozedurale Kennlinien; setze Messsonden an verschiedenen Spannungen, bestimme die konstante Hemmung und erkenne die nichtlineare Wendel.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Beobachten – vergleichen – beschreiben",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Nicht jede Hemmung bleibt dieselbe, wenn ihr die Zelle stärker treibt. Lest an jeder Kerbe Strom und Druck ab. Die Wendel erwärmt sich und verändert ihren Widerstand."
        ],
        [
          "Corvin Hale",
          "Bei konstantem ohmschem Widerstand ist U proportional zu I. Der Quotient U/I ist konstant. Bei einem nichtohmschen Bauteil ändert sich dieser Quotient mit dem Betriebszustand; das lineare Modell darf nicht blind extrapoliert werden."
        ],
        [
          "Ilvane Sorrel",
          "Findet durch drei Messpunkte heraus, welche der unbekannten Spiralen als gleichbleibender Inhibitor taugt. Achtet darauf, dass ein einzelner Punkt beide Kurven nicht unterscheidet."
        ]
      ],
      "question": "Warum reichen Messwerte an einer einzigen Spannung nicht zur Unterscheidung?",
      "choices": [
        "Beide Bauteile können dort denselben Quotienten U/I haben.",
        "Ohm ist nur bei ausgeschalteter Quelle definiert.",
        "Die Wendel besitzt immer exakt null Widerstand."
      ],
      "correct": 0,
      "explanation": "Beide Bauteile können dort denselben Quotienten U/I haben."
    }
  },
  "ELE-004": {
    "lesson": {
      "taskId": "ELE-004",
      "name": "Der verborgene Ätherfluss",
      "disciplineId": "Electrica",
      "level": 1,
      "designLearningGoal": "Strommessung und Ladungstransport",
      "learningGoalId": "ELE-004-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Ein schwarzes Rohr aus Ebonholz verschwindet unter der steinernen Lehrbank. Ilvane hat davor und dahinter je eine gläserne Zählrune in den Draht gesetzt. Die Leuchtpunkte darin laufen im selben Takt, obwohl eine Lampe zwischen den Fenstern glüht. Sie zieht die beiden Zähler nebeneinander und dreht die Sanduhr um. Im Halbdunkel bleiben die wandernden Pünktchen deutlich sichtbar. „Was glaubt ihr, verschlingt die Lampe? Ladung oder das Werk, das mit ihr reist?“",
      "theory": "Das Stromsiegel I=Q/t misst Ladung pro Zeit. In einem unverzweigten stationären Kreis ist I an jeder Stelle gleich. Ein Strommesser liegt im Stromweg; eine Druckmessung erfolgt zwischen zwei Punkten.",
      "demo": "Der Fluss wird nicht hinter der Lampe dünner, wenn nur eine geschlossene Bahn vorhanden ist. Die Ladung trägt Energie; die Lampe überträgt einen Teil dieser Energie an ihre Umgebung.",
      "exercise": "Setzt die Zählrune nacheinander an verschiedene Stellen. Wählt dann das passende Messfenster, um die geforderte Ladungsmenge in der vorgesehenen Zeit zu zählen.",
      "hints": [
        "Lies beide Zähler gleichzeitig.",
        "Strom ist Ladung pro Zeit.",
        "Berechne Q=I·t und setze das Zählwerk in die Bahn."
      ],
      "book": "Ladung bleibt im stationären unverzweigten Stromkreis erhalten. Stromstärke misst transportierte Ladung pro Zeit, nicht verbrauchte Energie.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Idealisierte Messgeräte, stationärer Gleichstrom.",
      "runeKey": [
        [
          "I",
          "Stromsiegel",
          "Stromstärke (A)"
        ],
        [
          "Q",
          "Ladungssiegel",
          "Ladung (C)"
        ],
        [
          "t",
          "Zeitsiegel",
          "Zeit (s)"
        ]
      ],
      "gameDesign": "Platziere einen idealen Strommesser in Reihe, stelle das Messintervall ein und bestimme Q aus I·t. Unterscheide eine fehlerhafte Parallelplatzierung.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Beobachten – vergleichen – beschreiben",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Der Fluss wird nicht hinter der Lampe dünner, wenn nur eine geschlossene Bahn vorhanden ist. Die Ladung trägt Energie; die Lampe überträgt einen Teil dieser Energie an ihre Umgebung."
        ],
        [
          "Corvin Hale",
          "Das Stromsiegel I=Q/t misst Ladung pro Zeit. In einem unverzweigten stationären Kreis ist I an jeder Stelle gleich. Ein Strommesser liegt im Stromweg; eine Druckmessung erfolgt zwischen zwei Punkten."
        ],
        [
          "Ilvane Sorrel",
          "Setzt die Zählrune nacheinander an verschiedene Stellen. Wählt dann das passende Messfenster, um die geforderte Ladungsmenge in der vorgesehenen Zeit zu zählen."
        ]
      ],
      "question": "Wo ist der Strom in einer einzigen geschlossenen Bahn am größten?",
      "choices": [
        "Unmittelbar vor der Lampe.",
        "Unmittelbar hinter dem Schalter.",
        "An keiner Stelle; er ist überall gleich."
      ],
      "correct": 2,
      "explanation": "An keiner Stelle; er ist überall gleich."
    }
  },
  "ELE-005": {
    "lesson": {
      "taskId": "ELE-005",
      "name": "Die Reihenschaltung",
      "disciplineId": "Electrica",
      "level": 2,
      "designLearningGoal": "Reihenschaltung: gleicher Strom und Teilspannungen",
      "learningGoalId": "ELE-005-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Zwei Glaslaternen liegen auf einem roten Samtband, das ihren einzigen Drahtweg nachzeichnet. Ilvane lässt die Quelle erwachen; die beiden Leuchtkörper schimmern verschieden hell. Zwischen ihnen bewegt sich ein gleichmäßiger Strom aus Lichtpunkten. Corvin hält an beiden Laternen eine Drucktafel an. Ihre getrennten Zahlen bilden zusammen den Wert an der Zelle. Die Magistra hebt einen Kontakt ab und der ganze Tisch fällt ins Dunkel. „Eine Straße, zwei Tore. Wer den einen Weg sperrt, hält jeden Reisenden auf.“",
      "theory": "In einer Reihenschaltung addieren sich Widerstände: R_ges=R₁+R₂. Der gleiche Strom I=U_ges/R_ges fließt durch beide. Die Teilspannungen U₁=I·R₁ und U₂=I·R₂ summieren sich zur Quellspannung.",
      "demo": "Die beiden Hemmungen stehen hintereinander. Sie teilen den Sphärendruck, nicht den Strom. Tauscht eine der Spiralen und beobachtet beide Teilanzeigen.",
      "exercise": "Baut zwei hintereinander liegende Lampenhemmer so, dass die zweite den gewünschten Anteil des Drucks erhält und der gemeinsame Strom innerhalb der Grenze liegt.",
      "hints": [
        "Folge dem einzigen Stromweg.",
        "Addiere die Hemmungen.",
        "Bestimme I aus U_ges/(R₁+R₂), danach U₂=I·R₂."
      ],
      "book": "Reihenschaltung: gleicher Strom, Summe der Teilspannungen und Widerstände. Größere Hemmung erhält bei gleichem Strom eine größere Spannung.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Ideale ohmsche Lasten; Helligkeit nicht allein aus Spannung abgeleitet.",
      "runeKey": [
        [
          "R",
          "Hemmsiegel",
          "Widerstand (Ω)"
        ],
        [
          "U",
          "Sphärendrucksiegel",
          "Spannung (V)"
        ],
        [
          "I",
          "Stromsiegel",
          "Stromstärke (A)"
        ]
      ],
      "gameDesign": "Bauteile an zwei Reihenplätzen einsetzen; Zielteilspannung und maximalen Gesamtstrom erfüllen. Messrune zeigt jede Teilspannung und den einen Strom.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Vorhersagen – erproben – erklären",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Die beiden Hemmungen stehen hintereinander. Sie teilen den Sphärendruck, nicht den Strom. Tauscht eine der Spiralen und beobachtet beide Teilanzeigen."
        ],
        [
          "Corvin Hale",
          "In einer Reihenschaltung addieren sich Widerstände: R_ges=R₁+R₂. Der gleiche Strom I=U_ges/R_ges fließt durch beide. Die Teilspannungen U₁=I·R₁ und U₂=I·R₂ summieren sich zur Quellspannung."
        ],
        [
          "Ilvane Sorrel",
          "Baut zwei hintereinander liegende Lampenhemmer so, dass die zweite den gewünschten Anteil des Drucks erhält und der gemeinsame Strom innerhalb der Grenze liegt."
        ]
      ],
      "question": "Welche Größe ist an beiden Hemmern gleich?",
      "choices": [
        "Immer die Leistung.",
        "Der Strom.",
        "Immer der Sphärendruck."
      ],
      "correct": 1,
      "explanation": "Der Strom."
    }
  },
  "ELE-006": {
    "lesson": {
      "taskId": "ELE-006",
      "name": "Die Parallelschaltung",
      "disciplineId": "Electrica",
      "level": 2,
      "designLearningGoal": "Parallelschaltung: gleiche Spannung und Teilströme",
      "learningGoalId": "ELE-006-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Vor Ilvane liegt eine Messingtafel mit zwei leuchtenden Nebenstraßen. Die Ströme trennen sich an einer gegabelten Rune und vereinigen sich am anderen Ende. Eine Laterne brennt ruhig, während ein dünner Lichtfaden durch die zweite Spirale eilt. Die Magistra löst den rechten Zweig; die linke Kugel bleibt hell. Über dem Knoten steht ein Zählwerk mit zwei getrennten Zeigern. „Wenn ihr die Reisegruppe an der Weggabelung zählt, wisst ihr, wie viele den zweiten Pfad nehmen.“",
      "theory": "An einem Knoten gilt im stationären Modell I_ges=I₁+I₂. Zwischen denselben beiden Knoten liegt an beiden Zweigen dieselbe Spannung. Die vorhandene Lehrbank misst in vierfach skalierten, gerundeten Zählmarken; der unbekannte Zweig ist die Differenz der angezeigten Marken.",
      "demo": "Im verzweigten Kreis gibt es mehrere Wege zwischen denselben beiden Punkten. Jede Seitenstraße steht unter demselben Sphärendruck; ihre Hemmung entscheidet über den Teilstrom.",
      "exercise": "Lest die Gesamtmarke und die Marke des Lampenzweigs. Setzt die fehlende Marke am zweiten Zweig ein. Öffnet anschließend zum Vergleich einen Zweig und beobachtet den anderen.",
      "hints": [
        "Betrachte den Knoten, nicht die Lampenfarbe.",
        "Ziehe die bekannte Zweigmarke von der Gesamtmarke ab.",
        "Setze other = all − lamp in den vorhandenen Prüfversuch ein."
      ],
      "book": "Parallelschaltung: gleiche Spannung an allen Zweigen, Gesamtstrom ist die Summe der Teilströme. Ein geöffneter Zweig unterbricht die übrigen idealen Zweige nicht.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Zählmarken sind gerundete historische Lehrwerte (vier Marken je Ampere), nicht Ampere selbst. Der bisherige nodeRead-Vertrag bleibt unverändert. Referenzvertrag beibehalten; gerundete Lehrmarken sind nicht exakte Stromwerte. Keine neue Modell-ID.",
      "runeKey": [
        [
          "I",
          "Stromsiegel",
          "Stromstärke (A bzw. Lehrmarken)"
        ],
        [
          "U",
          "Sphärendrucksiegel",
          "Spannung (V)"
        ]
      ],
      "gameDesign": "Vorhandenes nodeRead-Referenzmodell (Stufen 0–2) verwenden. Prüfe Knotenbilanz, Teilströme und gleiche Spannung; zusätzliche Varianten erst nach abgestimmter Modellinstallation.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Vorhersagen – erproben – erklären",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Im verzweigten Kreis gibt es mehrere Wege zwischen denselben beiden Punkten. Jede Seitenstraße steht unter demselben Sphärendruck; ihre Hemmung entscheidet über den Teilstrom."
        ],
        [
          "Corvin Hale",
          "An einem Knoten gilt im stationären Modell I_ges=I₁+I₂. Zwischen denselben beiden Knoten liegt an beiden Zweigen dieselbe Spannung. Die vorhandene Lehrbank misst in vierfach skalierten, gerundeten Zählmarken; der unbekannte Zweig ist die Differenz der angezeigten Marken."
        ],
        [
          "Ilvane Sorrel",
          "Lest die Gesamtmarke und die Marke des Lampenzweigs. Setzt die fehlende Marke am zweiten Zweig ein. Öffnet anschließend zum Vergleich einen Zweig und beobachtet den anderen."
        ]
      ],
      "question": "Was zählt die Messrune vor der Gabelung?",
      "choices": [
        "Die Summe beider Teilströme.",
        "Nur den größeren Teilstrom.",
        "Die Differenz der Zweigspannungen."
      ],
      "correct": 0,
      "explanation": "Die Summe beider Teilströme."
    }
  },
  "ELE-007": {
    "lesson": {
      "taskId": "ELE-007",
      "name": "Das Herz des Messingwächters",
      "disciplineId": "Electrica",
      "level": 2,
      "designLearningGoal": "Elektrische Leistung und Energieversorgung",
      "learningGoalId": "ELE-007-goal",
      "relatedEffectIds": [
        "pair:016:hexblitz:ALT-047"
      ],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Mitten im Werkraum kniet der Brustkorb eines ausgedienten Messingwächters. Hinter dem offenen Panzer sitzt ein gläsernes Herz, dessen Leuchten mit jedem Schritt des Probegetriebes kurz aufwallt. Ilvane verbindet es mit zwei unterschiedlich gefüllten Speicherzellen. Die eine lässt die Getriebefinger rascher arbeiten, die andere hält länger durch. Im warmen Ölgeruch klackt eine Zählrune. „Kraft für einen Herzschlag ist noch keine Kraft für eine Nachtwache.“",
      "theory": "Das Werktaktsiegel P=U·I bezeichnet elektrische Leistung in Watt. Bei konstanter Leistung ist W=P·t. Energiebedarf und Leistungsbedarf sind getrennt zu prüfen.",
      "demo": "Eine Zelle muss den geforderten Werkstrom liefern und genug Energie für die Dauer des Auftrags besitzen. Ein großer Vorrat nützt nichts, wenn der Antrieb zu wenig Leistung erhält.",
      "exercise": "Wählt eine Quelle und einen Betriebszweig, die den Wächter während seiner ganzen Lehrschicht antreiben. Lasst keinen anderen Zweig unnötig Energie verzehren.",
      "hints": [
        "Unterscheide Vorrat und Abgabe pro Zeit.",
        "Rechne P=U·I.",
        "Vergleiche W=P·t mit dem Vorrat und prüfe den Strom."
      ],
      "book": "Elektrische Leistung ist Energieübertragung pro Zeit. Ein Energievorrat begrenzt die Betriebsdauer, nicht automatisch die mögliche Leistung.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Konstante Spannung und Last; keine realen Batteriekennlinien oder Wächter-Spielwerte.",
      "runeKey": [
        [
          "P",
          "Werktaktsiegel",
          "Leistung (W)"
        ],
        [
          "W",
          "Werksiegel",
          "Energie (J)"
        ],
        [
          "t",
          "Zeitsiegel",
          "Zeit (s)"
        ]
      ],
      "gameDesign": "Dimensioniere Zelle und Last aus Lehrdaten, erfülle Mindestleistung, maximale Stromstärke und erforderliche Betriebsdauer; mehrere zulässige Lösungen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Vorhersagen – erproben – erklären",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Eine Zelle muss den geforderten Werkstrom liefern und genug Energie für die Dauer des Auftrags besitzen. Ein großer Vorrat nützt nichts, wenn der Antrieb zu wenig Leistung erhält."
        ],
        [
          "Corvin Hale",
          "Das Werktaktsiegel P=U·I bezeichnet elektrische Leistung in Watt. Bei konstanter Leistung ist W=P·t. Energiebedarf und Leistungsbedarf sind getrennt zu prüfen."
        ],
        [
          "Ilvane Sorrel",
          "Wählt eine Quelle und einen Betriebszweig, die den Wächter während seiner ganzen Lehrschicht antreiben. Lasst keinen anderen Zweig unnötig Energie verzehren."
        ]
      ],
      "question": "Was wächst bei gleicher Leistung mit der Betriebsdauer?",
      "choices": [
        "Die Spannung zwangsläufig.",
        "Der Widerstand auf null.",
        "Der Energiebedarf."
      ],
      "correct": 2,
      "explanation": "Der Energiebedarf."
    }
  },
  "ELE-008": {
    "lesson": {
      "taskId": "ELE-008",
      "name": "Die Rückkopplung",
      "disciplineId": "Electrica",
      "level": 2,
      "designLearningGoal": "Kurzschluss und Überlast im idealisierten Modell",
      "learningGoalId": "ELE-008-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Auf der Prüfbank steht ein kleines Modell eines Gildenhauses. In seinen Fenstern leuchten Laternen; darüber glimmt eine schmale Sicherungsrune. Ilvane legt eine zusätzliche Kupferbrücke auf eine ungefährliche Lehrtafel. Das Warnsiegel flammt rot auf, die Modellquelle schaltet ab, und alle Lichter verlöschen. Keine Funken verlassen das Glas. „Eine gute Leitung ist nicht an jeder Stelle ein guter Weg. Wer die Hemmungen umgeht, fordert der Zelle mehr ab, als sie tragen darf.“",
      "theory": "Bei idealer Quellspannung steigt I=U/R_ges, wenn die Gesamthemmung sinkt. Ein direkter idealer Kurzschluss ist mathematisch singulär; unsere Lehrquelle besitzt eine begrenzte Abgabe und ein Abschaltsiegel. Überlast kann auch ohne Kurzschluss entstehen.",
      "demo": "Ein sehr kleiner Gesamtwiderstand kann den Strom weit über die zulässige Grenze treiben. Eine schützende Unterbrechung soll das verhindern. Unser Modell zeigt nur den Warnzustand, nicht zerstörte Geräte.",
      "exercise": "Wählt eine passende Schutzrune und trennt den falschen Pfad, ohne die zulässigen Fensterlaternen unnötig abzuschalten.",
      "hints": [
        "Suche den Weg mit besonders kleiner Hemmung.",
        "Vergleiche Gesamtstrom und Quellgrenze.",
        "Entferne den Fehler und wähle ein Abschaltsiegel zwischen Normal- und Grenzstrom."
      ],
      "book": "Kurzschluss ist ein unerwünschter niederohmiger Weg. Überlast bedeutet zu hohen Betriebsstrom. Schutzgeräte unterbrechen den Stromkreis bei Grenzverletzung.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Reines Niedrigenergie-Lehrmodell; kein Aufbau am realen Stromnetz. Idealer Kurzschluss nicht als endlicher Ohm-Strom dargestellt.",
      "runeKey": [
        [
          "I",
          "Stromsiegel",
          "Stromstärke (A)"
        ],
        [
          "R",
          "Hemmsiegel",
          "Widerstand (Ω)"
        ]
      ],
      "gameDesign": "Virtuelle Leiterbahnen mit Lasten und fehlerhafter Brücke; erkenne Kurzschluss/Überlast, entferne Fehler und wähle Schutzgrenze oberhalb des Normalstroms, nicht oberhalb der Quellgrenze.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Vorhersagen – erproben – erklären",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Ein sehr kleiner Gesamtwiderstand kann den Strom weit über die zulässige Grenze treiben. Eine schützende Unterbrechung soll das verhindern. Unser Modell zeigt nur den Warnzustand, nicht zerstörte Geräte."
        ],
        [
          "Corvin Hale",
          "Bei idealer Quellspannung steigt I=U/R_ges, wenn die Gesamthemmung sinkt. Ein direkter idealer Kurzschluss ist mathematisch singulär; unsere Lehrquelle besitzt eine begrenzte Abgabe und ein Abschaltsiegel. Überlast kann auch ohne Kurzschluss entstehen."
        ],
        [
          "Ilvane Sorrel",
          "Wählt eine passende Schutzrune und trennt den falschen Pfad, ohne die zulässigen Fensterlaternen unnötig abzuschalten."
        ]
      ],
      "question": "Kann Überlast auch ohne direkte Kurzschlussbrücke entstehen?",
      "choices": [
        "Nein, jede Last senkt den Gesamtstrom immer.",
        "Ja, durch zu viele oder zu starke Lasten.",
        "Nein, nur eine Brücke erzeugt Überlast."
      ],
      "correct": 1,
      "explanation": "Ja, durch zu viele oder zu starke Lasten."
    }
  },
  "ELE-009": {
    "lesson": {
      "taskId": "ELE-009",
      "name": "Die Suche nach dem Fehler",
      "disciplineId": "Electrica",
      "level": 3,
      "designLearningGoal": "Fehlerdiagnose durch unterscheidende Messungen",
      "learningGoalId": "ELE-009-goal",
      "relatedEffectIds": [
        "pair:016:hexblitz:ALT-047"
      ],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "In einem abgedunkelten Winkel der Halle hängt ein kleiner Messingvogel reglos in seinem Käfig. Seine Flügelrunen sind erloschen, doch die Zellenanzeige glimmt. Ilvane öffnet die Rückwand und zeigt eine Reihe beinahe gleich aussehender Leitungen. Auf einem Kissen liegen drei Messsonden; eine davon reicht bis zu einem versteckten Knoten. „Ihr bekommt keine Ersatzteile auf Verdacht. Die Gilde will wissen, was kaputt ist, ehe wir es austauschen.“",
      "theory": "Diagnose trennt Hypothesen durch beobachtbare Messwerte. Spannung an einer intakten Quelle beweist keinen geschlossenen Lastpfad. Vergleicht Potentiale, Strom und erwartete Messbilder im bekannten Lehrschaltplan.",
      "demo": "Derselbe sichtbare Ausfall kann mehrere Ursachen haben. Formuliert vor der Messung, was ihr unter jeder Vermutung erwarten würdet. Wählt eine Stelle, an der sich diese Erwartungen unterscheiden.",
      "exercise": "Legt euch auf höchstens die vorgegebene Zahl an Messungen fest. Prüft zuerst einen Knoten, der mehrere Fehlerursachen trennt, und gebt dann den defekten Abschnitt an.",
      "hints": [
        "Notiere die möglichen Fehler.",
        "Vergleiche erwartete Werte je Messpunkt.",
        "Wähle einen Punkt mit verschiedenen Signaturen und streiche widersprochene Hypothesen."
      ],
      "book": "Eine gute Messung unterscheidet konkurrierende Erklärungen. Ein Befund ist nur zusammen mit Schaltplan und Modell interpretierbar.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Virtuelle bekannte Fehlerklassen, keine reale elektrische Reparatur oder zusätzliche Spielwirkung.",
      "runeKey": [
        [
          "U",
          "Sphärendrucksiegel",
          "Spannung (V)"
        ],
        [
          "I",
          "Stromsiegel",
          "Stromstärke (A)"
        ]
      ],
      "gameDesign": "Vorhandenen historischen Diagnoseprototyp analysieren; Fehlerkarten, Messpunktwahl und unterscheidbare Signaturen. Solver als Entscheidungsbaum/Informationsgewinn; gleiche Diagnosepfade zulassen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Modell anwenden – verknüpfen – begründen",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Derselbe sichtbare Ausfall kann mehrere Ursachen haben. Formuliert vor der Messung, was ihr unter jeder Vermutung erwarten würdet. Wählt eine Stelle, an der sich diese Erwartungen unterscheiden."
        ],
        [
          "Corvin Hale",
          "Diagnose trennt Hypothesen durch beobachtbare Messwerte. Spannung an einer intakten Quelle beweist keinen geschlossenen Lastpfad. Vergleicht Potentiale, Strom und erwartete Messbilder im bekannten Lehrschaltplan."
        ],
        [
          "Ilvane Sorrel",
          "Legt euch auf höchstens die vorgegebene Zahl an Messungen fest. Prüft zuerst einen Knoten, der mehrere Fehlerursachen trennt, und gebt dann den defekten Abschnitt an."
        ]
      ],
      "question": "Welche Messung ist für die Fehlersuche am nützlichsten?",
      "choices": [
        "Eine, deren Ergebnis zwischen den noch möglichen Fehlern unterscheidet.",
        "Immer die Messung direkt an der Lampe.",
        "Eine möglichst oft wiederholte identische Messung."
      ],
      "correct": 0,
      "explanation": "Eine, deren Ergebnis zwischen den noch möglichen Fehlern unterscheidet."
    }
  },
  "ELE-010": {
    "lesson": {
      "taskId": "ELE-010",
      "name": "Das unsichtbare Hexfeld",
      "disciplineId": "Electrica",
      "level": 3,
      "designLearningGoal": "Feldlinien und Wirkung eines elektrischen Feldes",
      "learningGoalId": "ELE-010-goal",
      "relatedEffectIds": [
        "hexblitz"
      ],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "In einer luftleeren Lehrglocke hängt ein goldener Probekristall zwischen zwei geladenen Sphären. Ilvane wischt Staub von der Schieferplatte; darauf erscheinen feine blaue Linien, die sich beim Verschieben einer Sphäre neu krümmen. Der Kristall schlägt nur wenig aus, bis sie ihn näher an die Quelle führt. Corvin zeichnet eine Pfeilspitze an die Linie, statt sie wie ein Seil zu malen. „Ein Feld ist keine Leine. Es sagt euch, welchen Zug ein kleines Prüfzeichen hier erfahren würde.“",
      "theory": "Das Feldsiegel E=F/q definiert das elektrische Feld über eine kleine positive Probeladung. Für eine Punktladung ist der Betrag E=k·abs(Q)/r². Richtungen werden überlagert; eine negative Probe erfährt eine entgegengesetzte Kraft.",
      "demo": "Setzt das positive Prüfkorn nacheinander an drei Orte. Vergleicht Richtung und Größe seiner Kraft. Dreht seine Ladung um; das Feld selbst ist noch dasselbe, doch die Kraft zeigt andersherum.",
      "exercise": "Lest die Feldpfeile an den ausgewählten Marken und stellt die Quellladung so ein, dass am Ziel die verlangte Kraft auftritt.",
      "hints": [
        "Trenne Feld und Probe.",
        "Lies E am Ort, dann F=q·E.",
        "Setze Vorzeichen und Betrag der Probeladung in die Kraftbilanz ein."
      ],
      "book": "Elektrische Felder beschreiben Kraft pro positiver Probeladung. Punktquellen zeigen im freien Raum quadratische Abstandsabhängigkeit.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Statisches Punktladungsmodell; keine reale Hochspannungsanordnung.",
      "runeKey": [
        [
          "E",
          "Hexfeldsiegel",
          "Feldstärke (N/C)"
        ],
        [
          "q",
          "Prüfladungssiegel",
          "Ladung (C)"
        ],
        [
          "r",
          "Abstandssiegel",
          "Abstand (m)"
        ]
      ],
      "gameDesign": "Variiere Abstand und Quellladung, wähle Vorzeichen des Prüfkorns und Zielkraft. Visualisiere Feldpfeile; Auswertung des gerichteten Feldes.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Modell anwenden – verknüpfen – begründen",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Setzt das positive Prüfkorn nacheinander an drei Orte. Vergleicht Richtung und Größe seiner Kraft. Dreht seine Ladung um; das Feld selbst ist noch dasselbe, doch die Kraft zeigt andersherum."
        ],
        [
          "Corvin Hale",
          "Das Feldsiegel E=F/q definiert das elektrische Feld über eine kleine positive Probeladung. Für eine Punktladung ist der Betrag E=k·abs(Q)/r². Richtungen werden überlagert; eine negative Probe erfährt eine entgegengesetzte Kraft."
        ],
        [
          "Ilvane Sorrel",
          "Lest die Feldpfeile an den ausgewählten Marken und stellt die Quellladung so ein, dass am Ziel die verlangte Kraft auftritt."
        ]
      ],
      "question": "Was ändert sich bei negativem statt positivem Prüfkorn am selben Ort?",
      "choices": [
        "Die Feldrichtung kehrt sich durch die Probe zwingend um.",
        "Der Abstand wird doppelt so groß.",
        "Die Richtung seiner Kraft kehrt sich um."
      ],
      "correct": 2,
      "explanation": "Die Richtung seiner Kraft kehrt sich um."
    }
  },
  "ELE-011": {
    "lesson": {
      "taskId": "ELE-011",
      "name": "Der gespeicherte Hexstrom",
      "disciplineId": "Electrica",
      "level": 3,
      "designLearningGoal": "Ladungsspeicherung und Entladung",
      "learningGoalId": "ELE-011-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Zwei blanke Metallplatten stehen in einem Glasrahmen, durch eine milchige Schicht getrennt. Ilvane berührt mit ihrer Messsonde die Anschlüsse; kleine Lichtzeichen sammeln sich auf gegenüberliegenden Flächen. Sie trennt die Zelle, und dennoch bleibt ein Sphärendruck lesbar. Erst als sie den Lehrwiderstand anschließt, wandern die Zeichen langsam zurück. Über der Bank zieht die Druckkurve eine abflachende Spur. „Hier wohnt keine unendliche Quelle. Hier ruht ein Vorrat, der sich verzehrt, sobald ihr ihm einen Weg gebt.“",
      "theory": "Das Fasssiegel C=Q/U bezeichnet Kapazität in Farad. Für eine ideale RC-Entladung gilt U(t)=U₀·exp(−t/(R·C)); die Zeitmarke τ=R·C. Die gespeicherte Energie beträgt W=½ C·U².",
      "demo": "Die Platten speichern getrennte Ladungen. Beim Entladen wird der Druck allmählich kleiner; ein stärkerer Hemmer lässt den Vorrat langsamer abfließen.",
      "exercise": "Wählt Speicher und Hemmer so, dass die Druckrune nach einer vorgegebenen Zeit im Zielband liegt. Vergleicht die Kurven statt nur des Startwerts.",
      "hints": [
        "Schau auf die Zeit, nicht nur den Startdruck.",
        "Vergleiche R·C der Bauvarianten.",
        "Setze t/(R·C) in die Entladekurve ein."
      ],
      "book": "Kapazität verbindet gespeicherte Ladung und Spannung. Eine RC-Entladung besitzt eine charakteristische Zeit R·C; Energie fällt mit dem Quadrat der Spannung.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Ideale Bauteile, keine realen Hochenergiespeicher.",
      "runeKey": [
        [
          "C",
          "Fasssiegel",
          "Kapazität (F)"
        ],
        [
          "R",
          "Hemmsiegel",
          "Widerstand (Ω)"
        ],
        [
          "τ",
          "Abklingmaß",
          "Zeitkonstante (s)"
        ]
      ],
      "gameDesign": "Nutze vorhandenes RC-Lehrmodell aus core-reference; variierende C, R, U₀ und Zielzeit, Zielband und zulässiger Vorrat; Kurve und Messrolle.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Modell anwenden – verknüpfen – begründen",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Die Platten speichern getrennte Ladungen. Beim Entladen wird der Druck allmählich kleiner; ein stärkerer Hemmer lässt den Vorrat langsamer abfließen."
        ],
        [
          "Corvin Hale",
          "Das Fasssiegel C=Q/U bezeichnet Kapazität in Farad. Für eine ideale RC-Entladung gilt U(t)=U₀·exp(−t/(R·C)); die Zeitmarke τ=R·C. Die gespeicherte Energie beträgt W=½ C·U²."
        ],
        [
          "Ilvane Sorrel",
          "Wählt Speicher und Hemmer so, dass die Druckrune nach einer vorgegebenen Zeit im Zielband liegt. Vergleicht die Kurven statt nur des Startwerts."
        ]
      ],
      "question": "Was bewirkt ein größerer Widerstand bei gleicher Kapazität?",
      "choices": [
        "Eine dauerhaft unveränderte Spannung bei jedem endlichen Widerstand.",
        "Langsamere Entladung.",
        "Sofort vollständige Entladung."
      ],
      "correct": 1,
      "explanation": "Langsamere Entladung."
    }
  },
  "ELE-012": {
    "lesson": {
      "taskId": "ELE-012",
      "name": "Die Kraft der Polarität",
      "disciplineId": "Electrica",
      "level": 3,
      "designLearningGoal": "Magnetische Polarität und Materialeigenschaften",
      "learningGoalId": "ELE-012-goal",
      "relatedEffectIds": [
        "pair:hexblitz:kraftzug"
      ],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "In einer langen Glaswanne liegen eiserne Späne wie feiner schwarzer Schnee. Ilvane schiebt einen Magnetstein darunter, und die Körnchen ordnen sich zu geschwungenen Bahnen. Zwei Stäbe auf einem drehbaren Lager ziehen sich an; nach einer halben Drehung weichen sie auseinander. Eine Messingkugel bleibt ruhig. „Manche Metalle folgen dem Ruf. Andere hören ihn kaum. Verlasst euch nicht auf den Glanz.“",
      "theory": "Das magnetische Feld ist gerichtet. Feldlinien verlaufen außerhalb eines Stabmagneten vom Nord- zum Südpol und schließen sich; es gibt hier keine isolierten Magnetpole. Ferromagnetische Materialien reagieren stark, viele andere Stoffe viel schwächer.",
      "demo": "Gleichartige Pole stoßen sich ab, ungleichartige ziehen sich an. Ein weiches Eisenstück kann durch das Feld selbst magnetisiert werden und zu beiden Polen hingezogen werden. Messing reagiert im Lehrversuch nicht merklich.",
      "exercise": "Dreht die Polplatten so, dass zwei Schlitten in die geforderten Richtungen bewegt werden. Sortiert zusätzlich die Probestücke nach beobachteter Reaktion.",
      "hints": [
        "Prüfe Stoff statt Farbe.",
        "Vergleiche gleiche und verschiedene Pole.",
        "Drehe die Stäbe passend zur Zielbewegung und wähle die Eisenprobe."
      ],
      "book": "Magnetische Pole bestimmen Wechselwirkung; Materialeigenschaften entscheiden über induzierte Magnetisierung. Nicht jedes Metall ist ferromagnetisch.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Qualitatives Magnetmodell; schwache dia-/paramagnetische Wirkungen vernachlässigt.",
      "runeKey": [
        [
          "B",
          "Magnetfeldsiegel",
          "magnetische Flussdichte (T)"
        ]
      ],
      "gameDesign": "Interaktive Polausrichtung und Materialproben (Eisen, Messing, Holz); Zielbewegungen und Anziehung/Abstoßung prüfen, Feldbild visualisieren.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Modell anwenden – verknüpfen – begründen",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Gleichartige Pole stoßen sich ab, ungleichartige ziehen sich an. Ein weiches Eisenstück kann durch das Feld selbst magnetisiert werden und zu beiden Polen hingezogen werden. Messing reagiert im Lehrversuch nicht merklich."
        ],
        [
          "Corvin Hale",
          "Das magnetische Feld ist gerichtet. Feldlinien verlaufen außerhalb eines Stabmagneten vom Nord- zum Südpol und schließen sich; es gibt hier keine isolierten Magnetpole. Ferromagnetische Materialien reagieren stark, viele andere Stoffe viel schwächer."
        ],
        [
          "Ilvane Sorrel",
          "Dreht die Polplatten so, dass zwei Schlitten in die geforderten Richtungen bewegt werden. Sortiert zusätzlich die Probestücke nach beobachteter Reaktion."
        ]
      ],
      "question": "Welches Stück wird im Lehrversuch stark angezogen?",
      "choices": [
        "Weiches Eisen.",
        "Jedes glänzende Metall gleich stark.",
        "Holz unabhängig von der Polstellung."
      ],
      "correct": 0,
      "explanation": "Weiches Eisen."
    }
  },
  "ELE-013": {
    "lesson": {
      "taskId": "ELE-013",
      "name": "Sphäreninduktion",
      "disciplineId": "Electrica",
      "level": 4,
      "designLearningGoal": "Induktion und Änderung des magnetischen Flusses",
      "learningGoalId": "ELE-013-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Die Magistra lässt einen Magnetstab über einem Kranz aus Kupferwindungen schweben. Die Zeigerrune schlägt aus, solange der Stab in den Kranz sinkt. Sobald er ruht, fällt sie auf null. Beim Herausziehen springt sie in die andere Richtung. Corvin öffnet eine Messrolle, auf der der zeitliche Verlauf des Feldes verzeichnet ist. „Nicht das bloße Vorhandensein des Feldes schreibt hier einen neuen Druck. Es ist sein Wandel.“",
      "theory": "Der magnetische Fluss Φ=B·A·cos θ beschreibt im homogenen Feld den senkrechten Feldanteil durch eine Fläche. Die Induktionsspannung ist U_ind=−N·ΔΦ/Δt im Mittel. Das Minuszeichen beschreibt die Lenzsche Richtung: die induzierte Wirkung widersetzt sich der Änderung.",
      "demo": "Versucht dieselbe Bewegung langsam und rasch. Achtet darauf, wann der Zeiger ausschlägt und wann nicht. Vertauscht die Bewegungsrichtung, ohne den Magneten umzudrehen.",
      "exercise": "Stellt Windungszahl, Feldänderung und Zeitfenster ein. Erzeugt ein Drucksiegel mit geforderter Richtung und Größe, ohne eine unbewegte Quelle als Induktion zu zählen.",
      "hints": [
        "Beobachte den Wandel der Feldlinien durch die Fläche.",
        "Bestimme ΔΦ/Δt.",
        "Multipliziere mit −N und vergleiche Vorzeichen und Betrag."
      ],
      "book": "Induktion entsteht durch Änderung des magnetischen Flusses, nicht durch ein zeitlich konstantes Feld allein.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Gemitteltes homogenes Feld, ideale Spule und keine Rückwirkung auf den Magneten.",
      "runeKey": [
        [
          "Φ",
          "Flusssiegel",
          "magnetischer Fluss (Wb)"
        ],
        [
          "N",
          "Windungszahl",
          "Spulenwindungen"
        ],
        [
          "U",
          "Induktionsdruck",
          "Spannung (V)"
        ]
      ],
      "gameDesign": "Diskrete Flussrampe, Windungszahl, Bewegungsrichtung und Dauer; visualisiere Fluss- und Induktionskurve, Zielspannung und Vorzeichen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Varianten analysieren – Grenzen prüfen – Hypothesen testen",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Versucht dieselbe Bewegung langsam und rasch. Achtet darauf, wann der Zeiger ausschlägt und wann nicht. Vertauscht die Bewegungsrichtung, ohne den Magneten umzudrehen."
        ],
        [
          "Corvin Hale",
          "Der magnetische Fluss Φ=B·A·cos θ beschreibt im homogenen Feld den senkrechten Feldanteil durch eine Fläche. Die Induktionsspannung ist U_ind=−N·ΔΦ/Δt im Mittel. Das Minuszeichen beschreibt die Lenzsche Richtung: die induzierte Wirkung widersetzt sich der Änderung."
        ],
        [
          "Ilvane Sorrel",
          "Stellt Windungszahl, Feldänderung und Zeitfenster ein. Erzeugt ein Drucksiegel mit geforderter Richtung und Größe, ohne eine unbewegte Quelle als Induktion zu zählen."
        ]
      ],
      "question": "Was zeigt die Messrune bei unverändertem Fluss?",
      "choices": [
        "Immer die größte Spannung.",
        "Eine beliebige positive Spannung.",
        "Null induzierte Spannung."
      ],
      "correct": 2,
      "explanation": "Null induzierte Spannung."
    }
  },
  "ELE-014": {
    "lesson": {
      "taskId": "ELE-014",
      "name": "Der Sphärenwandler",
      "disciplineId": "Electrica",
      "level": 4,
      "designLearningGoal": "Transformator und Spannungsübersetzung",
      "learningGoalId": "ELE-014-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Zwei Kupferwicklungen umarmen einen dunklen Eisenring. Zwischen ihnen liegt kein leitender Draht, dennoch flackert auf der zweiten Seite eine Lichtperle, sobald Ilvane die erste mit einem wechselnden Druckspeicher verbindet. Sie setzt einen Kranz mit doppelt so vielen Windungen auf; die zweite Druckrune steigt. Als sie den Wechsel anhält, erlischt die zweite Anzeige nach einem kurzen Zucken. „Was über den Ring reist, ist kein Strom, der heimlich durch Eisen kriecht.“",
      "theory": "Im idealen Transformator mit Wechselspannung gilt U₂/U₁=N₂/N₁ und I₂/I₁=N₁/N₂ bei verlustfreier Leistungsübertragung unter Last. Konstanter Gleichstrom erzeugt nach dem Einschwingvorgang keine dauerhafte Induktion.",
      "demo": "Der Wandler nutzt ein wechselndes Magnetfeld. Die Wicklungen müssen sich nicht elektrisch berühren. Mehr Windungen auf der Ausgangsseite bringen mehr Spannung, aber bei ideal gleicher Leistung weniger Strom.",
      "exercise": "Wählt passende Wicklungen und eine wechselnde Quelle, damit die Ausgangslampe ihr vorgesehenes Drucksiegel erhält und der verfügbare Ausgangsstrom genügt.",
      "hints": [
        "Lies die Windungen beider Kränze.",
        "Berechne N₂/N₁.",
        "Multipliziere U₁ mit dem Verhältnis; prüfe Leistung und Ausgangsstrom."
      ],
      "book": "Ein Transformator ändert Wechselspannungen durch magnetische Kopplung. Spannung und Strom tauschen sich im idealen Modell umgekehrt proportional.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Idealer Transformator; keine Sättigung, Verluste oder reale Netzspannung.",
      "runeKey": [
        [
          "N",
          "Windungszahl",
          "Windungen"
        ],
        [
          "U",
          "Sphärendrucksiegel",
          "Spannung (V)"
        ],
        [
          "I",
          "Stromsiegel",
          "Stromstärke (A)"
        ]
      ],
      "gameDesign": "Wicklungsbaukasten mit unterschiedlichen Windungszahlen; Sollspannung, Leistungsgrenze, Wechsel- statt Gleichquelle prüfen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Varianten analysieren – Grenzen prüfen – Hypothesen testen",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Der Wandler nutzt ein wechselndes Magnetfeld. Die Wicklungen müssen sich nicht elektrisch berühren. Mehr Windungen auf der Ausgangsseite bringen mehr Spannung, aber bei ideal gleicher Leistung weniger Strom."
        ],
        [
          "Corvin Hale",
          "Im idealen Transformator mit Wechselspannung gilt U₂/U₁=N₂/N₁ und I₂/I₁=N₁/N₂ bei verlustfreier Leistungsübertragung unter Last. Konstanter Gleichstrom erzeugt nach dem Einschwingvorgang keine dauerhafte Induktion."
        ],
        [
          "Ilvane Sorrel",
          "Wählt passende Wicklungen und eine wechselnde Quelle, damit die Ausgangslampe ihr vorgesehenes Drucksiegel erhält und der verfügbare Ausgangsstrom genügt."
        ]
      ],
      "question": "Was geschieht bei doppelt so vielen Ausgangswindungen im idealen Modell?",
      "choices": [
        "Die Ausgangsspannung bleibt unabhängig von der Windungszahl.",
        "Die Ausgangsspannung verdoppelt sich.",
        "Spannung und Strom verdoppeln sich beide."
      ],
      "correct": 1,
      "explanation": "Die Ausgangsspannung verdoppelt sich."
    }
  },
  "ELE-015": {
    "lesson": {
      "taskId": "ELE-015",
      "name": "Das abgeschirmte Sphärenfeld",
      "disciplineId": "Electrica",
      "level": 4,
      "designLearningGoal": "Abschirmung und Feldgrenzen",
      "learningGoalId": "ELE-015-goal",
      "relatedEffectIds": [
        "pair:arkanschild:funkenkugel"
      ],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Unter einer kupfernen Käfigglocke schwebt eine kleine Prüfperle. Ilvane erweckt außerhalb der Glocke eine geladene Sphäre; die Feldzeichen außen ordnen sich neu, doch im geschlossenen Metallinneren bleibt die Perle unbewegt. Dann hebt die Magistra eine Platte aus dem Käfigmodell. Nahe der Öffnung flackert eine Prüfmarke. „Eine Schutzhaut ist nur so vollständig wie ihre Grenzen. Und nicht jedes Feld gehorcht derselben Art von Schutz.“",
      "theory": "Im elektrostatischen Gleichgewicht ist das elektrische Feld im Leitermaterial null. Eine geschlossene leitende Hülle schirmt einen ladungsfreien Innenraum gegen äußere statische Felder ab. Öffnungen, innere Ladungen und zeitabhängige Felder erfordern andere Betrachtungen.",
      "demo": "Untersucht den geschlossenen Leiter und die Öffnung getrennt. Achtet darauf, dass unser heutiger Versuch ein ruhendes elektrisches Feld betrifft, nicht jedes Magnetfeld oder jede schnell wechselnde Welle.",
      "exercise": "Wählt aus den Hüllen eine, die die empfindliche Probe zuverlässig abschirmt, und prüft anschließend eine Öffnung mit mehreren Messorten.",
      "hints": [
        "Prüfe Feldart und Hülle.",
        "Unterscheide äußere und innere Quelle.",
        "Wähle eine geschlossene leitende Hülle ohne innere Quelle."
      ],
      "book": "Elektrostatische Abschirmung entsteht durch Ladungsumlagerung am Leiter. Eine geschlossene Hülle schützt gegen äußere statische elektrische Felder, nicht pauschal gegen alle Felder.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Ideales statisches Modell; Öffnungskarten qualitativ; keine universelle Hextech-/Kampfbarriere.",
      "runeKey": [
        [
          "E",
          "Hexfeldsiegel",
          "Feldstärke (N/C)"
        ]
      ],
      "gameDesign": "Vergleiche geschlossene leitende Hülle, offene Hülle, isolierende Hülle und innere Quelle; qualitative Feldkarte, Zielschutzpunkte, Grenzen dokumentieren.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Varianten analysieren – Grenzen prüfen – Hypothesen testen",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Untersucht den geschlossenen Leiter und die Öffnung getrennt. Achtet darauf, dass unser heutiger Versuch ein ruhendes elektrisches Feld betrifft, nicht jedes Magnetfeld oder jede schnell wechselnde Welle."
        ],
        [
          "Corvin Hale",
          "Im elektrostatischen Gleichgewicht ist das elektrische Feld im Leitermaterial null. Eine geschlossene leitende Hülle schirmt einen ladungsfreien Innenraum gegen äußere statische Felder ab. Öffnungen, innere Ladungen und zeitabhängige Felder erfordern andere Betrachtungen."
        ],
        [
          "Ilvane Sorrel",
          "Wählt aus den Hüllen eine, die die empfindliche Probe zuverlässig abschirmt, und prüft anschließend eine Öffnung mit mehreren Messorten."
        ]
      ],
      "question": "Wogegen schützt der hier geschlossene Leiter im ladungsfreien Inneren?",
      "choices": [
        "Gegen äußere statische elektrische Felder.",
        "Gegen jedes beliebige Magnetfeld vollständig.",
        "Gegen jede innere Ladung ohne Ausnahme."
      ],
      "correct": 0,
      "explanation": "Gegen äußere statische elektrische Felder."
    }
  },
  "ELE-016": {
    "lesson": {
      "taskId": "ELE-016",
      "name": "Der perfekte Hextech-Kern",
      "disciplineId": "Electrica",
      "level": 5,
      "designLearningGoal": "Meisterprojekt: Hextech-Energieversorgung und Fehlersicherheit",
      "learningGoalId": "ELE-016-goal",
      "relatedEffectIds": [
        "pair:016:hexblitz:ALT-047"
      ],
      "leadMentorId": "npc_magistra-ilvane-sorrel",
      "deputyMentorId": "npc_magister-corvin-hale",
      "mentorDisplay": "Ilvane Sorrel · Vertretung: Corvin Hale",
      "intro": "Im Zentrum des Werkraums erhebt sich das Herz eines stillgelegten Gildenautomaten. Drei Lastzweige führen zu Augen, Gelenken und Warnlaterne; eine vergoldete Sicherungsplatte wartet auf ihre Runen. Neben dem Kern liegen abgezählte Speichersteine und ein Satz Wandlerwicklungen. Ilvane setzt einen roten Prüfstein auf den Augen-Zweig. Der Rest des Automaten soll weiterarbeiten, selbst wenn dieses Licht erlischt. „Der Rat erwartet keine schöne Flamme. Er erwartet ein Herz, das seine Arbeit kennt und auch beim Fehler besonnen bleibt.“",
      "theory": "Bilanzierung verbindet U, I, P und W. Bei parallelen Zweigen gilt I_ges=ΣI_k. Aus P_ges und Einsatzdauer folgt der Energiebedarf. Schutzgrenzen sind für Normalbetrieb und ausgewählte Fehlerzustände getrennt zu prüfen; der Wandler kann Spannung und Strom nur innerhalb der Leistungsbilanz umformen.",
      "demo": "Die Maschine braucht gleichzeitig ausreichenden Druck, Leistung und Vorrat. Trennt die notwendigen von den verzichtbaren Verbrauchern. Entwerft einen Fehlerfall, ehe ihr die Quelle auswählt.",
      "exercise": "Baut zuerst eine funktionsfähige Anordnung, danach schalte ich einen Zweig fehlerhaft. Die Warnlaterne muss ihren vorgesehenen unabhängigen Weg behalten. Begründet eure sparsamste zulässige Wahl.",
      "hints": [
        "Trenne die Prüfzustände.",
        "Bilanziere für jeden Zustand die Zweigströme und Energie.",
        "Filtere alle Varianten nach Pflichtlasten und Schutz, dann minimiere den Bauvorrat."
      ],
      "book": "Systementwurf verlangt Energie- und Leistungsbilanz, korrekte Topologie, Schutzgrenzen und Fehlertoleranz. Optimierung folgt erst nach Erfüllung aller Pflichtbedingungen.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Reine Lehrlasten und Ausfälle, keine Produktionsparameter; keine echte Elektroinstallation.",
      "runeKey": [
        [
          "P",
          "Werktaktsiegel",
          "Leistung (W)"
        ],
        [
          "W",
          "Werksiegel",
          "Energie (J)"
        ],
        [
          "I",
          "Stromsiegel",
          "Stromstärke (A)"
        ],
        [
          "U",
          "Sphärendrucksiegel",
          "Spannung (V)"
        ]
      ],
      "gameDesign": "Kernbaukasten: Quelle, Reihen-/Parallelmodule, Wandler, Schutz je Zweig und Speichervorrat; normale und definierte Fehlerzustände durchspielen; unter zulässigen Lösungen Ressourcen minimieren.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Planen – bewerten – unter mehreren Anforderungen optimieren",
      "paragraphs": [
        [
          "Ilvane Sorrel",
          "Die Maschine braucht gleichzeitig ausreichenden Druck, Leistung und Vorrat. Trennt die notwendigen von den verzichtbaren Verbrauchern. Entwerft einen Fehlerfall, ehe ihr die Quelle auswählt."
        ],
        [
          "Corvin Hale",
          "Bilanzierung verbindet U, I, P und W. Bei parallelen Zweigen gilt I_ges=ΣI_k. Aus P_ges und Einsatzdauer folgt der Energiebedarf. Schutzgrenzen sind für Normalbetrieb und ausgewählte Fehlerzustände getrennt zu prüfen; der Wandler kann Spannung und Strom nur innerhalb der Leistungsbilanz umformen."
        ],
        [
          "Ilvane Sorrel",
          "Baut zuerst eine funktionsfähige Anordnung, danach schalte ich einen Zweig fehlerhaft. Die Warnlaterne muss ihren vorgesehenen unabhängigen Weg behalten. Begründet eure sparsamste zulässige Wahl."
        ]
      ],
      "question": "Wann darf eine sparsamere Konstruktion gewählt werden?",
      "choices": [
        "Sobald ihr Speichervorrat am kleinsten ist.",
        "Wenn nur das erste Auge leuchtet.",
        "Wenn sie alle Normal- und Fehlerprüfungen erfüllt."
      ],
      "correct": 2,
      "explanation": "Wenn sie alle Normal- und Fehlerprüfungen erfüllt."
    }
  }
};
if(typeof module==="object")module.exports=data;else Object.assign(root.ResearchScenes??={},data);
})(globalThis);
