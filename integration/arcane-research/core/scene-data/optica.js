(function(root){"use strict";
const data={
  "OPT-001": {
    "lesson": {
      "taskId": "OPT-001",
      "name": "Der Spiegel des Lichts",
      "disciplineId": "Optica",
      "level": 1,
      "designLearningGoal": "Reflexionsgesetz und Spiegelstellung",
      "learningGoalId": "OPT-001-goal",
      "relatedEffectIds": [
        "pair:heiligeslicht:umlenkfeld"
      ],
      "leadMentorId": "npc_meisterin-liora-vane",
      "deputyMentorId": "npc_magistra-ilvane-sorrel",
      "mentorDisplay": "Liora Vane · Vertretung: Ilvane Sorrel",
      "intro": "Liora Vane löscht die Kugellampen der oberen Galerie. Aus einem schmalen Spalt in einem bronzenen Schrein fällt ein goldener Strahl auf einen Silberdiskus. Ein Lichtfleck gleitet über die Wand, als Liora den Diskus nur um eine Kerbe dreht. Auf der schwarzen Lehrbank zeichnen hauchdünne Nebelranken den Weg des Lichts nach. Sie stellt einen kleinen Sternfänger auf die andere Seite. „Nicht euer Blick soll den Weg erraten. Lasst die Winkel sprechen.“",
      "theory": "Beim Reflexionsgesetz sind Einfalls- und Reflexionswinkel zum Lot gleich: α=β. Einfallsstrahl, Lot und Reflexionsstrahl liegen in einer Ebene. Wird der Spiegel bei festem Einfallsstrahl um δ gedreht, dreht sich der reflektierte Strahl um 2δ.",
      "demo": "Der Strahl begegnet der spiegelnden Fläche an einem Punkt. Zieht dort ein Lot, das senkrecht zur Fläche steht. Vergleicht den einfallenden mit dem zurückgeworfenen Strahl an diesem Lot, nicht an der Fläche.",
      "exercise": "Dreht den Diskus Kerbe für Kerbe und fangt den Strahl mit dem Sternfänger. Erklärt den Weg, bevor ihr ihn erneut erprobt.",
      "hints": [
        "Zeichne die Senkrechte.",
        "Vergleiche Einfalls- und Ausfallswinkel.",
        "Wähle die Stellung, deren reflektierter Strahl den Sternfänger trifft."
      ],
      "book": "Reflexion folgt dem Winkelgesetz relativ zum Lot. Lichtlenkung nutzt diese Geometrie, nicht eine frei wählbare Ablenkung.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Ideale ebene Spiegel, Strahlenmodell; Referenzvertrag unverändert.",
      "runeKey": [
        [
          "α",
          "Einfallswinkel",
          "Winkel zum Lot (°)"
        ],
        [
          "β",
          "Rückstrahlwinkel",
          "Reflexionswinkel (°)"
        ]
      ],
      "gameDesign": "Vorhandenes mirror-Referenzmodell verwenden: fünf Spiegelstellungen, drei Zielrichtungen. Zeige einfallenden Strahl, Lot, reflektierten Strahl und Ziel; unveränderte Stufen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Beobachten – vergleichen – beschreiben",
      "paragraphs": [
        [
          "Liora Vane",
          "Der Strahl begegnet der spiegelnden Fläche an einem Punkt. Zieht dort ein Lot, das senkrecht zur Fläche steht. Vergleicht den einfallenden mit dem zurückgeworfenen Strahl an diesem Lot, nicht an der Fläche."
        ],
        [
          "Ilvane Sorrel",
          "Beim Reflexionsgesetz sind Einfalls- und Reflexionswinkel zum Lot gleich: α=β. Einfallsstrahl, Lot und Reflexionsstrahl liegen in einer Ebene. Wird der Spiegel bei festem Einfallsstrahl um δ gedreht, dreht sich der reflektierte Strahl um 2δ."
        ],
        [
          "Liora Vane",
          "Dreht den Diskus Kerbe für Kerbe und fangt den Strahl mit dem Sternfänger. Erklärt den Weg, bevor ihr ihn erneut erprobt."
        ]
      ],
      "question": "Zu welcher Linie werden die beiden Winkel gemessen?",
      "choices": [
        "Zur Spiegelkante.",
        "Zur Wand des Lehrsaals.",
        "Zum Lot auf der Spiegeloberfläche."
      ],
      "correct": 2,
      "explanation": "Zum Lot auf der Spiegeloberfläche."
    }
  },
  "OPT-002": {
    "lesson": {
      "taskId": "OPT-002",
      "name": "Die verborgene Lichtkammer",
      "disciplineId": "Optica",
      "level": 1,
      "designLearningGoal": "Lichtweg und Sichtbarkeit",
      "learningGoalId": "OPT-002-goal",
      "relatedEffectIds": [
        "008",
        "pair:heiligeslicht:umlenkfeld"
      ],
      "leadMentorId": "npc_meisterin-liora-vane",
      "deputyMentorId": "npc_magistra-ilvane-sorrel",
      "mentorDisplay": "Liora Vane · Vertretung: Ilvane Sorrel",
      "intro": "Hinter einem Wandteppich öffnet sich eine Kammer aus dunklem Glas. Eine geschnitzte Eule sitzt in ihrer Mitte, doch aus dem Türspalt ist nichts von ihr zu erkennen. Liora schiebt einen schmalen Spiegel in eine Nische. Plötzlich erscheint der goldene Augenring der Eule im Spiegel. Sie deckt die Laterne ab; das Auge verschwindet. „Sehen ist kein Griff, mit dem ihr Dinge aus der Ferne ertastet. Findet die Reise des Lichts bis zu eurem Auge.“",
      "theory": "Im Strahlenmodell breitet sich Licht in einem homogenen Medium geradlinig aus. Sichtbarkeit verlangt einen ununterbrochenen optischen Weg von einer Quelle über das Objekt zur Beobachtungsstelle; Reflexion kann den Weg umlenken.",
      "demo": "Die Eule muss beleuchtet sein, und Licht von ihr muss zu euch gelangen. Eine verdeckte direkte Sicht lässt sich manchmal über einen Spiegel wiederherstellen. Ein Spiegel allein erzeugt kein Licht.",
      "exercise": "Plant in der dunklen Kammer erst den Beleuchtungsweg und dann den Beobachtungsweg. Beide müssen gelingen; ein Lichtfleck irgendwo ist kein Beweis, dass ihr die Eule seht.",
      "hints": [
        "Beginne an der Quelle.",
        "Verfolge Licht bis zum Objekt und weiter zum Auge.",
        "Prüfe jede Strecke auf Hindernisse und jeden Spiegel auf die Reflexionsrichtung."
      ],
      "book": "Licht muss das Auge oder einen Detektor erreichen. Bei nicht selbstleuchtenden Gegenständen braucht es zusätzlich Beleuchtung.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Geometrische Optik; keine Beugung, Streuung nur als modellierter Objektpunkt.",
      "runeKey": [],
      "gameDesign": "Raster aus Quelle, Objekt, Blenden und Spiegeln; Lichtweg bis Objekt sowie reflektierter Sichtweg bis Auge verfolgen. Mehrere Spiegelanordnungen akzeptieren; core.trace als historische Referenz.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Beobachten – vergleichen – beschreiben",
      "paragraphs": [
        [
          "Liora Vane",
          "Die Eule muss beleuchtet sein, und Licht von ihr muss zu euch gelangen. Eine verdeckte direkte Sicht lässt sich manchmal über einen Spiegel wiederherstellen. Ein Spiegel allein erzeugt kein Licht."
        ],
        [
          "Ilvane Sorrel",
          "Im Strahlenmodell breitet sich Licht in einem homogenen Medium geradlinig aus. Sichtbarkeit verlangt einen ununterbrochenen optischen Weg von einer Quelle über das Objekt zur Beobachtungsstelle; Reflexion kann den Weg umlenken."
        ],
        [
          "Liora Vane",
          "Plant in der dunklen Kammer erst den Beleuchtungsweg und dann den Beobachtungsweg. Beide müssen gelingen; ein Lichtfleck irgendwo ist kein Beweis, dass ihr die Eule seht."
        ]
      ],
      "question": "Warum verschwindet die Eule beim Abdecken der Laterne?",
      "choices": [
        "Der Spiegel verliert dauerhaft seine Form.",
        "Es gelangt kein Licht von ihr zum Auge.",
        "Das Auge sendet zu wenig Licht aus."
      ],
      "correct": 1,
      "explanation": "Es gelangt kein Licht von ihr zum Auge."
    }
  },
  "OPT-003": {
    "lesson": {
      "taskId": "OPT-003",
      "name": "Schatten und Halbschatten",
      "disciplineId": "Optica",
      "level": 1,
      "designLearningGoal": "Schattenbildung und mehrere Lichtquellen",
      "learningGoalId": "OPT-003-goal",
      "relatedEffectIds": [
        "trugbild",
        "007"
      ],
      "leadMentorId": "npc_meisterin-liora-vane",
      "deputyMentorId": "npc_magistra-ilvane-sorrel",
      "mentorDisplay": "Liora Vane · Vertretung: Ilvane Sorrel",
      "intro": "Zwei Kugellampen hängen über einer kleinen Burg aus Elfenbein. Auf dem Pergament dahinter liegen drei Zonen: eine tiefe Finsternis zwischen zwei sanfteren Schatten. Liora schiebt die Lampen auseinander. Die Umrisse der Türme lösen sich in getrennte Silhouetten auf, und das Pergament schimmert an manchen Stellen wieder. „Ein Schatten erzählt euch, welche Lichtwege fehlen. Er ist nicht bloß ein Fleck schwarzer Farbe.“",
      "theory": "Für zwei gleich helle, idealisierte Punktquellen bestimmt die Anzahl unversperrter Wege die Beleuchtung. Bei ausgedehnten Quellen ist auch der sichtbare Anteil der leuchtenden Fläche wichtig; die Übergänge können weich sein.",
      "demo": "Deckt eine Lampe ab und beobachtet, welcher Schatten übrig bleibt. Wo beide Lichtwege versperrt sind, liegt der Kernschatten; wo nur einer fehlt, erreicht noch Licht den Schirm.",
      "exercise": "Verschiebt die Burg und die beiden Lampen so, dass die geforderten Schattenzonen auf den Marken liegen. Prüft jede Schirmmarke aus Sicht beider Quellen.",
      "hints": [
        "Verfolge einen Lichtweg nach dem anderen.",
        "Zähle die sichtbaren Quellen je Markierung.",
        "Ordne 0 dem Kernschatten, 1 dem Halbschatten und 2 der vollen Beleuchtung zu."
      ],
      "book": "Kernschatten: keine direkte Quelle sichtbar. Halbschatten: nur ein Teil der Quellenfläche oder der einzelnen Quellen sichtbar.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Punktquellen mit gleich gewichteten Beiträgen, keine diffuse Reflexion.",
      "runeKey": [],
      "gameDesign": "Lichtquellen, Hindernis und Schirm verschieben; pro Rasterpunkt zwei Strahlen prüfen; Zielmuster aus 0/1/2 sichtbaren Quellen nachbilden.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Beobachten – vergleichen – beschreiben",
      "paragraphs": [
        [
          "Liora Vane",
          "Deckt eine Lampe ab und beobachtet, welcher Schatten übrig bleibt. Wo beide Lichtwege versperrt sind, liegt der Kernschatten; wo nur einer fehlt, erreicht noch Licht den Schirm."
        ],
        [
          "Ilvane Sorrel",
          "Für zwei gleich helle, idealisierte Punktquellen bestimmt die Anzahl unversperrter Wege die Beleuchtung. Bei ausgedehnten Quellen ist auch der sichtbare Anteil der leuchtenden Fläche wichtig; die Übergänge können weich sein."
        ],
        [
          "Liora Vane",
          "Verschiebt die Burg und die beiden Lampen so, dass die geforderten Schattenzonen auf den Marken liegen. Prüft jede Schirmmarke aus Sicht beider Quellen."
        ]
      ],
      "question": "Was verursacht den Halbschatten im Zweilampenversuch?",
      "choices": [
        "Eine Lampe ist vom Schirmpunkt verdeckt, die andere sichtbar.",
        "Beide Lampen sind vollständig verdeckt.",
        "Der Schirm ist von selbst halb durchsichtig."
      ],
      "correct": 0,
      "explanation": "Eine Lampe ist vom Schirmpunkt verdeckt, die andere sichtbar."
    }
  },
  "OPT-004": {
    "lesson": {
      "taskId": "OPT-004",
      "name": "Der gebrochene Lichtstrahl",
      "disciplineId": "Optica",
      "level": 2,
      "designLearningGoal": "Brechung beim Medienwechsel",
      "learningGoalId": "OPT-004-goal",
      "relatedEffectIds": [
        "pair:heiligeslicht:umlenkfeld"
      ],
      "leadMentorId": "npc_meisterin-liora-vane",
      "deputyMentorId": "npc_magistra-ilvane-sorrel",
      "mentorDisplay": "Liora Vane · Vertretung: Ilvane Sorrel",
      "intro": "In einer kristallenen Schale schwimmt ein silberner Stab. Liora stellt eine schmale Leuchtquelle so auf, dass ihr Strahl schräg durch die Wasseroberfläche tritt. Im Glas erscheint ein Knick; eine Messrune bildet das Lot an der Grenze ab. Als sie Wasser gegen einen klaren Kristall tauscht, wandert der Sternfleck am Boden weiter. „Das Licht hat seinen Weg geändert, weil sich seine Wanderweise geändert hat. Seht euch die Grenze genau an.“",
      "theory": "Das Brechsiegel n=c₀/v beschreibt das Verhältnis der Lichtgeschwindigkeit im Vakuum zur Geschwindigkeit im Medium. Snells Gesetz lautet n₁ sin α=n₂ sin β, Winkel zum Lot. Bei senkrechtem Einfall ändert sich die Richtung nicht.",
      "demo": "Der Knick liegt an der Stoffgrenze. Tritt ein Strahl vom optisch dünneren ins dichtere Medium, biegt er zum Lot; beim umgekehrten Übergang vom Lot weg, sofern Transmission möglich ist.",
      "exercise": "Stellt Grenzstoff und Einfallswinkel so ein, dass der Lichtfleck eine vorgegebene Marke erreicht. Vergleicht vorher, auf welcher Seite des Lots er landen sollte.",
      "hints": [
        "Vergleiche die Brechsiegel.",
        "Schreibe n₁ sin α=n₂ sin β.",
        "Löse nach β auf und prüfe, ob ein transmittierter Strahl möglich ist."
      ],
      "book": "Brechung folgt aus unterschiedlicher Ausbreitungsgeschwindigkeit und dem Winkelgesetz. Bei senkrechtem Einfall kein Richtungswechsel.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Ebene Grenzfläche, monochromatisches Licht; bei Totalreflexion kein transmittierter Strahl.",
      "runeKey": [
        [
          "n",
          "Brechsiegel",
          "Brechungsindex"
        ],
        [
          "α",
          "Einfallswinkel",
          "Winkel zum Lot (°)"
        ],
        [
          "β",
          "Brechwinkel",
          "Winkel zum Lot (°)"
        ]
      ],
      "gameDesign": "Wähle Brechungsindex und Einfallswinkel, zeichne beide Strahlstücke; treffe den Zielwinkel oder Zielpunkt mit Toleranz.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Vorhersagen – erproben – erklären",
      "paragraphs": [
        [
          "Liora Vane",
          "Der Knick liegt an der Stoffgrenze. Tritt ein Strahl vom optisch dünneren ins dichtere Medium, biegt er zum Lot; beim umgekehrten Übergang vom Lot weg, sofern Transmission möglich ist."
        ],
        [
          "Ilvane Sorrel",
          "Das Brechsiegel n=c₀/v beschreibt das Verhältnis der Lichtgeschwindigkeit im Vakuum zur Geschwindigkeit im Medium. Snells Gesetz lautet n₁ sin α=n₂ sin β, Winkel zum Lot. Bei senkrechtem Einfall ändert sich die Richtung nicht."
        ],
        [
          "Liora Vane",
          "Stellt Grenzstoff und Einfallswinkel so ein, dass der Lichtfleck eine vorgegebene Marke erreicht. Vergleicht vorher, auf welcher Seite des Lots er landen sollte."
        ]
      ],
      "question": "Wie verhält sich der Strahl beim Übergang von Luft in optisch dichteres Glas?",
      "choices": [
        "Immer um 90° gedreht.",
        "Immer vom Lot weg gebrochen.",
        "Er wird bei schrägem Einfall zum Lot gebrochen."
      ],
      "correct": 2,
      "explanation": "Er wird bei schrägem Einfall zum Lot gebrochen."
    }
  },
  "OPT-005": {
    "lesson": {
      "taskId": "OPT-005",
      "name": "Das Auge der Farben",
      "disciplineId": "Optica",
      "level": 2,
      "designLearningGoal": "Lichtfarbe und Spektrum",
      "learningGoalId": "OPT-005-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_meisterin-liora-vane",
      "deputyMentorId": "npc_magistra-ilvane-sorrel",
      "mentorDisplay": "Liora Vane · Vertretung: Ilvane Sorrel",
      "intro": "Auf einem Gestell ruhen drei Laternen, rubinrot, smaragdgrün und tiefblau. Liora lässt ihr Licht auf dieselbe weiße Wand fallen. Wo sich die Kreise berühren, entstehen neue Farben; in der Mitte glimmt ein heller Fleck. Dann legt sie rote und grüne Glasfilter übereinander. Das Ergebnis wird dunkler statt heller. „Ein Maler mischt Pigmente. Eine Lichtweberin mischt Strahlen. Verwechselt ihre Künste nicht.“",
      "theory": "Additive Farbmischung addiert Lichtanteile. Filter lassen bestimmte Wellenlängen bevorzugt durch und entziehen anderen Licht. Die wahrgenommene Farbe hängt von der spektralen Verteilung und der Empfindlichkeit des Auges ab.",
      "demo": "Ein Auge kann unterschiedliche Spektren als gleiche Farbe wahrnehmen. Drei passende Lichtanteile genügen für viele Farbeindrücke; sie sind aber nicht identisch mit einem vollständigen Sonnenspektrum.",
      "exercise": "Findet mehrere Leuchtmischungen mit dem geforderten Farbanteil und unterscheidet sie vom Ergebnis zweier übereinander gelegter Filter.",
      "hints": [
        "Unterscheide Lampen von Filtern.",
        "Addiere Quellen, schneide Filterbereiche.",
        "Prüfe, welche Farbkanäle nach beiden Filtern noch übrig sind."
      ],
      "book": "Lichtfarben werden additiv kombiniert; Filter wirken durch selektive Transmission. Gleicher Farbeindruck kann aus unterschiedlichen Spektren entstehen.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Vereinfachtes lineares RGB-Modell; Bildschirmfarben sind Annäherungen, keine Spektrometerwerte.",
      "runeKey": [
        [
          "λ",
          "Wellenschrittsiegel",
          "Wellenlänge (nm)"
        ]
      ],
      "gameDesign": "Drei diskrete RGB-Lichtquellen und idealisierte Filtermasken, Sollkanäle einstellen; additive Summe und Filtermultiplikation getrennt zeigen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Vorhersagen – erproben – erklären",
      "paragraphs": [
        [
          "Liora Vane",
          "Ein Auge kann unterschiedliche Spektren als gleiche Farbe wahrnehmen. Drei passende Lichtanteile genügen für viele Farbeindrücke; sie sind aber nicht identisch mit einem vollständigen Sonnenspektrum."
        ],
        [
          "Ilvane Sorrel",
          "Additive Farbmischung addiert Lichtanteile. Filter lassen bestimmte Wellenlängen bevorzugt durch und entziehen anderen Licht. Die wahrgenommene Farbe hängt von der spektralen Verteilung und der Empfindlichkeit des Auges ab."
        ],
        [
          "Liora Vane",
          "Findet mehrere Leuchtmischungen mit dem geforderten Farbanteil und unterscheidet sie vom Ergebnis zweier übereinander gelegter Filter."
        ]
      ],
      "question": "Warum wird das Licht durch zwei Filter häufig schwächer?",
      "choices": [
        "Farben können nur durch Dunkelheit gemischt werden.",
        "Nur gemeinsam durchgelassene Spektralanteile bleiben.",
        "Filter erschaffen neue Photonen jeder Farbe."
      ],
      "correct": 1,
      "explanation": "Nur gemeinsam durchgelassene Spektralanteile bleiben."
    }
  },
  "OPT-006": {
    "lesson": {
      "taskId": "OPT-006",
      "name": "Das Prisma des Arkanums",
      "disciplineId": "Optica",
      "level": 2,
      "designLearningGoal": "Dispersion und Prisma",
      "learningGoalId": "OPT-006-goal",
      "relatedEffectIds": [
        "pair:heiligeslicht:umlenkfeld"
      ],
      "leadMentorId": "npc_meisterin-liora-vane",
      "deputyMentorId": "npc_magistra-ilvane-sorrel",
      "mentorDisplay": "Liora Vane · Vertretung: Ilvane Sorrel",
      "intro": "Über Lioras Tisch hängt ein dreieckiger Bergkristall. Ein weißer Strahl tritt in ihn ein und öffnet sich an der gegenüberliegenden Wand zu einem farbigen Fächer. Die Magistra dreht das Prisma langsam; die Farben wandern gemeinsam, aber ihre Abstände ändern sich. Ilvane stellt einen zweiten Kristall bereit und zeichnet zwei Grenzflächen in die Messrolle. „Das Prisma hat keine Farbe in den Strahl gemalt. Es hat den Gesang des Lichts in seine Stimmen getrennt.“",
      "theory": "Dispersion bedeutet, dass n von λ abhängt. Bei normaler Dispersion in transparentem Glas ist n für kürzere sichtbare Wellenlängen größer. Jeder Strahl folgt an beiden Grenzflächen Snells Gesetz.",
      "demo": "Vergleicht rote und violette Randstrahlen. Gewöhnliches Glas bricht sie unterschiedlich stark. Der Fächer entsteht durch unterschiedliche Brechsiegel bei unterschiedlichen Wellenlängen.",
      "exercise": "Dreht das Prisma so, dass zwei ausgewählte Farben in getrennte Fänger gelangen. Prüft, ob der Unterschied wirklich aus Brechung und nicht aus einer erfundenen Farbquelle stammt.",
      "hints": [
        "Lies die Brechsiegel für Rot und Violett.",
        "Berechne jede Grenzfläche je Farbe.",
        "Wähle die Stellung, bei der beide berechneten Ausfallsrichtungen ihre Zielmarken treffen."
      ],
      "book": "Dispersion trennt Licht nach Wellenlängen durch unterschiedliche Brechung. Ein Prisma erzeugt keine neuen Farben aus nichts.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Vereinfachte transparente Medien mit tabellierten n-Werten; kein vollständiges Spektralmodell.",
      "runeKey": [
        [
          "λ",
          "Wellenschrittsiegel",
          "Wellenlänge (nm)"
        ],
        [
          "n",
          "Brechsiegel",
          "Brechungsindex"
        ]
      ],
      "gameDesign": "Zwei Grenzflächen mit farbabhängigen Brechungsindizes; Zielmarken für Rot und Violett, Prismendrehung und Stoffwahl; Strahlverlauf berechnen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Vorhersagen – erproben – erklären",
      "paragraphs": [
        [
          "Liora Vane",
          "Vergleicht rote und violette Randstrahlen. Gewöhnliches Glas bricht sie unterschiedlich stark. Der Fächer entsteht durch unterschiedliche Brechsiegel bei unterschiedlichen Wellenlängen."
        ],
        [
          "Ilvane Sorrel",
          "Dispersion bedeutet, dass n von λ abhängt. Bei normaler Dispersion in transparentem Glas ist n für kürzere sichtbare Wellenlängen größer. Jeder Strahl folgt an beiden Grenzflächen Snells Gesetz."
        ],
        [
          "Liora Vane",
          "Dreht das Prisma so, dass zwei ausgewählte Farben in getrennte Fänger gelangen. Prüft, ob der Unterschied wirklich aus Brechung und nicht aus einer erfundenen Farbquelle stammt."
        ]
      ],
      "question": "Warum fächert weißes Licht im Prisma auf?",
      "choices": [
        "Verschiedene Wellenlängen besitzen unterschiedliche Brechungsindizes.",
        "Der Kristall färbt jeden Strahl durch Reibung.",
        "Die Lichtgeschwindigkeit im Vakuum ist für jede Farbe verschieden."
      ],
      "correct": 0,
      "explanation": "Verschiedene Wellenlängen besitzen unterschiedliche Brechungsindizes."
    }
  },
  "OPT-007": {
    "lesson": {
      "taskId": "OPT-007",
      "name": "Der Brennpunkt",
      "disciplineId": "Optica",
      "level": 2,
      "designLearningGoal": "Bündelung und Brennpunkt",
      "learningGoalId": "OPT-007-goal",
      "relatedEffectIds": [
        "pair:heiligeslicht:umlenkfeld",
        "pair:008:heiligeslicht"
      ],
      "leadMentorId": "npc_meisterin-liora-vane",
      "deputyMentorId": "npc_magistra-ilvane-sorrel",
      "mentorDisplay": "Liora Vane · Vertretung: Ilvane Sorrel",
      "intro": "Eine Reihe blasser Strahlen läuft parallel über die Lehrbank. Liora senkt eine gewölbte Kristallscheibe in ihre Bahn. Hinter ihr vereinigen sich die Linien an einem hellen Punkt auf einem hitzefesten Lehrschirm. Beim Austausch der Linse wandert der Punkt näher heran. Sie legt einen Maßstab zwischen Kristall und Schirm. „Die Lichtweberin sammelt Strahlen, aber sie schenkt ihnen keine zusätzliche Energie.“",
      "theory": "Für eine ideale dünne Sammellinse treffen achsenparallele Strahlen in der Brennebene zusammen. Das Brennsiegel f bezeichnet die Brennweite; die Brechkraft D=1/f mit f in Metern hat die Einheit dpt.",
      "demo": "Schiebt den Schirm vor und hinter den hellsten Ort. Die Lichtspur wird breiter. Eine Linse mit kurzer Brennweite bündelt parallele Strahlen näher an der Linse.",
      "exercise": "Wählt eine Linse und eine Schirmstellung, um den parallelen Lichtfächer am Sternfänger zu bündeln. Lest auch, was beim Verschieben des Schirms geschieht.",
      "hints": [
        "Folge den Randstrahlen.",
        "Vergleiche Abstand und Brennweite.",
        "Setze den Schirm bei x=f hinter die Linse."
      ],
      "book": "Eine Sammellinse bündelt parallele Strahlen in ihrer Brennebene. Stärkere Brechkraft bedeutet kürzere Brennweite.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Paraxiale Strahlen, ideale dünne Linse, kein echtes Feuerexperiment.",
      "runeKey": [
        [
          "f",
          "Brennsiegel",
          "Brennweite (m)"
        ],
        [
          "D",
          "Brechkraftsiegel",
          "Brechkraft (dpt)"
        ]
      ],
      "gameDesign": "Linsenauswahl und Schirmverschiebung; berechne Strahlbündelbreite hinter der Linse, treffe Sollfleck ohne Erhöhung der Gesamtenergie.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Vorhersagen – erproben – erklären",
      "paragraphs": [
        [
          "Liora Vane",
          "Schiebt den Schirm vor und hinter den hellsten Ort. Die Lichtspur wird breiter. Eine Linse mit kurzer Brennweite bündelt parallele Strahlen näher an der Linse."
        ],
        [
          "Ilvane Sorrel",
          "Für eine ideale dünne Sammellinse treffen achsenparallele Strahlen in der Brennebene zusammen. Das Brennsiegel f bezeichnet die Brennweite; die Brechkraft D=1/f mit f in Metern hat die Einheit dpt."
        ],
        [
          "Liora Vane",
          "Wählt eine Linse und eine Schirmstellung, um den parallelen Lichtfächer am Sternfänger zu bündeln. Lest auch, was beim Verschieben des Schirms geschieht."
        ]
      ],
      "question": "Wo treffen parallele achsennahe Strahlen hinter der Sammellinse zusammen?",
      "choices": [
        "Immer an der Linsenoberfläche.",
        "Unabhängig von der Brennweite genau einen Meter dahinter.",
        "In der Brennebene."
      ],
      "correct": 2,
      "explanation": "In der Brennebene."
    }
  },
  "OPT-008": {
    "lesson": {
      "taskId": "OPT-008",
      "name": "Das vergrößerte Geheimnis",
      "disciplineId": "Optica",
      "level": 3,
      "designLearningGoal": "Vergrößerung und Bildentstehung",
      "learningGoalId": "OPT-008-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_meisterin-liora-vane",
      "deputyMentorId": "npc_magistra-ilvane-sorrel",
      "mentorDisplay": "Liora Vane · Vertretung: Ilvane Sorrel",
      "intro": "Auf einem winzigen Pergament steht eine so feine Runenschrift, dass sie aus der letzten Reihe nicht zu lesen ist. Liora hält eine gewölbte Linse darüber; die Buchstaben erscheinen groß und aufrecht. Dann stellt sie das Pergament weiter von der Linse weg und fängt ein umgekehrtes Bild auf einer Mattscheibe. „Ein großes Bild und ein Bild, das auf dem Schirm ruht, sind nicht dasselbe Versprechen.“",
      "theory": "Für die dünne Linse gilt 1/f=1/g+1/b. g ist Gegenstandsweite, b Bildweite. Der Betrag der linearen Vergrößerung ist abs(b/g); ein negatives b steht bei dieser Konvention für ein virtuelles Bild.",
      "demo": "Steht das Objekt innerhalb der Brennweite, erscheint das virtuelle Bild der Lupe aufrecht und vergrößert. Jenseits der Brennweite kann eine Sammellinse ein reelles, umgekehrtes Bild auf den Schirm werfen.",
      "exercise": "Richtet die Lehrlinse für ein reelles Bild vorgegebener Größe ein und vergleicht danach die Stellung einer Lupe. Entscheidet, welches Bild ihr auf einem Schirm auffangen könnt.",
      "hints": [
        "Markiere die Brennweite.",
        "Vergleiche g mit f.",
        "Rechne b=f·g/(g−f) und prüfe Vorzeichen und abs(b/g)."
      ],
      "book": "Bildart und Vergrößerung hängen von der Stellung des Gegenstands relativ zur Brennweite ab. Virtuelle Bilder können nicht direkt auf einem Schirm am scheinbaren Ort aufgefangen werden.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Ideale dünne Linse, kein Aberrationsmodell.",
      "runeKey": [
        [
          "f",
          "Brennsiegel",
          "Brennweite (m)"
        ],
        [
          "g",
          "Gegenstandsmaß",
          "Gegenstandsweite (m)"
        ],
        [
          "b",
          "Bildmaß",
          "Bildweite (m)"
        ]
      ],
      "gameDesign": "Wähle Brennweite, Gegenstands- und Schirmabstand, Sollvergrößerung und Bildart; zwei getrennte Versuche mit Strahlenkonstruktion.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Modell anwenden – verknüpfen – begründen",
      "paragraphs": [
        [
          "Liora Vane",
          "Steht das Objekt innerhalb der Brennweite, erscheint das virtuelle Bild der Lupe aufrecht und vergrößert. Jenseits der Brennweite kann eine Sammellinse ein reelles, umgekehrtes Bild auf den Schirm werfen."
        ],
        [
          "Ilvane Sorrel",
          "Für die dünne Linse gilt 1/f=1/g+1/b. g ist Gegenstandsweite, b Bildweite. Der Betrag der linearen Vergrößerung ist abs(b/g); ein negatives b steht bei dieser Konvention für ein virtuelles Bild."
        ],
        [
          "Liora Vane",
          "Richtet die Lehrlinse für ein reelles Bild vorgegebener Größe ein und vergleicht danach die Stellung einer Lupe. Entscheidet, welches Bild ihr auf einem Schirm auffangen könnt."
        ]
      ],
      "question": "Was entsteht bei g<f an einer Sammellinse?",
      "choices": [
        "Kein sichtbares Bild unter allen Umständen.",
        "Ein virtuelles aufrechtes vergrößertes Bild.",
        "Immer ein reelles umgekehrtes Schirmbild."
      ],
      "correct": 1,
      "explanation": "Ein virtuelles aufrechtes vergrößertes Bild."
    }
  },
  "OPT-009": {
    "lesson": {
      "taskId": "OPT-009",
      "name": "Der Blick in die Ferne",
      "disciplineId": "Optica",
      "level": 3,
      "designLearningGoal": "Fernsicht und Grenzen der Auflösung",
      "learningGoalId": "OPT-009-goal",
      "relatedEffectIds": [
        "008"
      ],
      "leadMentorId": "npc_meisterin-liora-vane",
      "deputyMentorId": "npc_magistra-ilvane-sorrel",
      "mentorDisplay": "Liora Vane · Vertretung: Ilvane Sorrel",
      "intro": "Auf dem Dach des Arkanums steht ein langes Messingrohr, gerichtet auf die Turmspitzen Kronstadts. Liora löst zwei Linsenfassungen und lässt den Lehrling hindurchsehen. Die fernen Zinnen rücken scheinbar näher; zwei winzige Markierungen verschwimmen dennoch zu einem Lichtpunkt. Ilvane setzt einen breiteren Objektivring auf. Die Markierungen trennen sich. „Vergrößern ist leicht. Dinge auseinanderzuhalten, die das erste Auge nicht trennen konnte, ist die schwierigere Kunst.“",
      "theory": "Beim idealen Kepler-Fernrohr beträgt die Winkelvergrößerung V (Betrag)=f_obj/f_ok. Die beugungsbegrenzte Winkelauflösung einer kreisförmigen Öffnung ist ungefähr θ_min=1,22·λ/D. Große Öffnung verbessert die Auflösung.",
      "demo": "Ein Fernrohr sammelt Licht mit seinem Objektiv und macht kleine Sehwinkel größer. Ist ein Detail schon durch Beugung verwischt, kann ein stärkeres Okular allein es nicht zurückholen.",
      "exercise": "Wählt für zwei unterschiedlich weit entfernte Turmmarken Objektiv und Okular. Genügend Vergrößerung und Auflösung sind getrennte Anforderungen.",
      "hints": [
        "Trenne Vergrößerung und Auflösung.",
        "Vergleiche Winkelabstand mit 1,22λ/D.",
        "Prüfe Objektivöffnung und f_obj/f_ok getrennt."
      ],
      "book": "Fernsicht vergrößert Sehwinkel. Auflösung ist durch Öffnung, Wellenlänge und Abbildungsfehler begrenzt; Vergrößerung erzeugt keine verlorenen Details.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Idealisiertes monochromatisches Fernrohr; keine Atmosphäre, keine Beobachtung der Sonne.",
      "runeKey": [
        [
          "D",
          "Öffnungssiegel",
          "Durchmesser (m)"
        ],
        [
          "f",
          "Brennsiegel",
          "Brennweite (m)"
        ],
        [
          "θ",
          "Winkelsiegel",
          "Winkel (rad)"
        ]
      ],
      "gameDesign": "Linsen- und Öffnungsbaukasten; Winkelabstand vorgegeben, Mindestvergrößerung und Beugungsgrenze prüfen, unnötige Übervergrößerung erkennen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Modell anwenden – verknüpfen – begründen",
      "paragraphs": [
        [
          "Liora Vane",
          "Ein Fernrohr sammelt Licht mit seinem Objektiv und macht kleine Sehwinkel größer. Ist ein Detail schon durch Beugung verwischt, kann ein stärkeres Okular allein es nicht zurückholen."
        ],
        [
          "Ilvane Sorrel",
          "Beim idealen Kepler-Fernrohr beträgt die Winkelvergrößerung V (Betrag)=f_obj/f_ok. Die beugungsbegrenzte Winkelauflösung einer kreisförmigen Öffnung ist ungefähr θ_min=1,22·λ/D. Große Öffnung verbessert die Auflösung."
        ],
        [
          "Liora Vane",
          "Wählt für zwei unterschiedlich weit entfernte Turmmarken Objektiv und Okular. Genügend Vergrößerung und Auflösung sind getrennte Anforderungen."
        ]
      ],
      "question": "Was hilft gegen eine durch zu kleine Öffnung begrenzte Auflösung?",
      "choices": [
        "Eine größere wirksame Öffnung.",
        "Nur ein immer kürzeres Okular.",
        "Nur ein längeres Rohr ohne Änderung der Optik."
      ],
      "correct": 0,
      "explanation": "Eine größere wirksame Öffnung."
    }
  },
  "OPT-010": {
    "lesson": {
      "taskId": "OPT-010",
      "name": "Der geteilte Lichtstrahl",
      "disciplineId": "Optica",
      "level": 3,
      "designLearningGoal": "Strahlteilung und Energieerhaltung",
      "learningGoalId": "OPT-010-goal",
      "relatedEffectIds": [
        "pair:heiligeslicht:umlenkfeld"
      ],
      "leadMentorId": "npc_meisterin-liora-vane",
      "deputyMentorId": "npc_magistra-ilvane-sorrel",
      "mentorDisplay": "Liora Vane · Vertretung: Ilvane Sorrel",
      "intro": "Ein einzelner Lichtfaden trifft eine halbverspiegelte Glasplatte. Ein Teil zieht gerade hindurch, der andere biegt zur Seitenwand. Zwei Lichtwaagen leuchten in verschiedenen Stärken. Liora legt ein dunkleres Plättchen ein; nun sinkt die Summe der beiden Anzeigen. Ein warmer Hauch steigt über der Platte auf. „Zwei Strahlen aus einem sind kein doppelter Vorrat. Zählt alles, auch das Werk, das im Glas zurückbleibt.“",
      "theory": "Für Leistung oder Energieanteile einer passiven Platte gilt R+T+A=1, Reflexion, Transmission und Absorption. Bei ideal verlustfreier Platte ist A=0. Die Ausgangsleistungen sind R·P und T·P.",
      "demo": "Ein Teiler kann Licht nach zwei Wegen verteilen. Was absorbiert wird, erscheint nicht mehr in den austretenden Strahlen. Beide Fänger müssen aus demselben Eingangsvorrat gespeist werden.",
      "exercise": "Wählt einen Teiler und eine Eingangsleistung, die beide Lichtfänger versorgen. Der zweite darf nicht allein deshalb gewinnen, weil ihr den ersten vergessen habt.",
      "hints": [
        "Summiere alle Anteile.",
        "Berechne beide Ausgangsleistungen.",
        "Prüfe R·P und T·P gegen beide Ziele; bilanziere den Rest."
      ],
      "book": "Passive Strahlteilung erhält die Energie einschließlich absorbiertem Anteil. Intensitäten können ohne Energiezufuhr nicht beliebig verdoppelt werden.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Konstante Leistung und inkohärente Energiebilanz, keine Interferenz im Teiler.",
      "runeKey": [
        [
          "R",
          "Rückstrahlsiegel",
          "Reflexionsanteil"
        ],
        [
          "T",
          "Durchlasssiegel",
          "Transmissionsanteil"
        ],
        [
          "P",
          "Werktaktsiegel",
          "Leistung (W)"
        ]
      ],
      "gameDesign": "Strahlteiler mit verschiedenen Reflexions-/Transmissionsanteilen; beide Zielbänder und Eingangslimit erfüllen; Energiebalken anzeigen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Modell anwenden – verknüpfen – begründen",
      "paragraphs": [
        [
          "Liora Vane",
          "Ein Teiler kann Licht nach zwei Wegen verteilen. Was absorbiert wird, erscheint nicht mehr in den austretenden Strahlen. Beide Fänger müssen aus demselben Eingangsvorrat gespeist werden."
        ],
        [
          "Ilvane Sorrel",
          "Für Leistung oder Energieanteile einer passiven Platte gilt R+T+A=1, Reflexion, Transmission und Absorption. Bei ideal verlustfreier Platte ist A=0. Die Ausgangsleistungen sind R·P und T·P."
        ],
        [
          "Liora Vane",
          "Wählt einen Teiler und eine Eingangsleistung, die beide Lichtfänger versorgen. Der zweite darf nicht allein deshalb gewinnen, weil ihr den ersten vergessen habt."
        ]
      ],
      "question": "Was bedeutet R+T<1 bei einer passiven Platte?",
      "choices": [
        "Die Platte erzeugt zusätzliche Energie.",
        "Licht hat keine Energie.",
        "Ein Anteil wird absorbiert oder in nicht erfasste Wege gestreut."
      ],
      "correct": 2,
      "explanation": "Ein Anteil wird absorbiert oder in nicht erfasste Wege gestreut."
    }
  },
  "OPT-011": {
    "lesson": {
      "taskId": "OPT-011",
      "name": "Das Labyrinth der Totalreflexion",
      "disciplineId": "Optica",
      "level": 4,
      "designLearningGoal": "Totalreflexion und Lichtführung",
      "learningGoalId": "OPT-011-goal",
      "relatedEffectIds": [
        "pair:heiligeslicht:umlenkfeld"
      ],
      "leadMentorId": "npc_meisterin-liora-vane",
      "deputyMentorId": "npc_magistra-ilvane-sorrel",
      "mentorDisplay": "Liora Vane · Vertretung: Ilvane Sorrel",
      "intro": "In einer Kiste aus schwarzem Holz liegt eine gebogene klare Lichtader. Liora speist am einen Ende eine schmale Leuchtrune ein; am anderen erglimmt ein blauer Stern, während die Seiten dunkel bleiben. Sie ersetzt einen Abschnitt durch eine flachere Kurve, an deren Außenwand Licht austritt. „Die Ader hat keine Mauer aus Metall. Ihre Grenze selbst führt den Strahl zurück, solange der Winkel stimmt.“",
      "theory": "Der Grenzwinkel α_c erfüllt sin α_c=n₂/n₁ bei n₁>n₂. Für α>α_c tritt im idealen Strahlenmodell Totalreflexion ein. Unterhalb gibt es einen gebrochenen Anteil.",
      "demo": "Totalreflexion ist nur beim Übergang vom optisch dichteren zum dünneren Stoff möglich. Wird der Winkel zum Lot groß genug, kann kein propagierender gebrochener Strahl austreten.",
      "exercise": "Verbindet drei Lichtaderstücke so, dass der Lichtfaden an jeder vorgesehenen Wand totalreflektiert wird und den letzten Stern erreicht.",
      "hints": [
        "Vergleiche die beiden Brechsiegel.",
        "Berechne arcsin(n₂/n₁).",
        "Prüfe für jedes Segment n₁>n₂ und α>α_c."
      ],
      "book": "Totalreflexion erfordert n₁>n₂ und einen Einfallswinkel oberhalb des Grenzwinkels. Sie ermöglicht Lichtführung in geeigneten Fasern.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Ideales Strahlenmodell, keine evaneszenten Felder, Biegeverluste nur als diskrete Geometrie.",
      "runeKey": [
        [
          "n",
          "Brechsiegel",
          "Brechungsindex"
        ],
        [
          "α_c",
          "Grenzwinkelsiegel",
          "Grenzwinkel (°)"
        ]
      ],
      "gameDesign": "Pfad aus Segmenten mit variierenden Innen-/Außenindizes und Einfallswinkeln; jede Grenze prüfen; mehrere Wege zum Ziel, Verlust bei nicht erfüllter Bedingung.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Varianten analysieren – Grenzen prüfen – Hypothesen testen",
      "paragraphs": [
        [
          "Liora Vane",
          "Totalreflexion ist nur beim Übergang vom optisch dichteren zum dünneren Stoff möglich. Wird der Winkel zum Lot groß genug, kann kein propagierender gebrochener Strahl austreten."
        ],
        [
          "Ilvane Sorrel",
          "Der Grenzwinkel α_c erfüllt sin α_c=n₂/n₁ bei n₁>n₂. Für α>α_c tritt im idealen Strahlenmodell Totalreflexion ein. Unterhalb gibt es einen gebrochenen Anteil."
        ],
        [
          "Liora Vane",
          "Verbindet drei Lichtaderstücke so, dass der Lichtfaden an jeder vorgesehenen Wand totalreflektiert wird und den letzten Stern erreicht."
        ]
      ],
      "question": "Wann ist Totalreflexion möglich?",
      "choices": [
        "Bei senkrechtem Einfall auf jede Grenze.",
        "Von höherem zu niedrigerem n oberhalb des Grenzwinkels.",
        "Von niedrigerem zu höherem n bei jedem Winkel."
      ],
      "correct": 1,
      "explanation": "Von höherem zu niedrigerem n oberhalb des Grenzwinkels."
    }
  },
  "OPT-012": {
    "lesson": {
      "taskId": "OPT-012",
      "name": "Das Licht der Inkursion",
      "disciplineId": "Optica",
      "level": 4,
      "designLearningGoal": "Interferenz von Lichtwellen",
      "learningGoalId": "OPT-012-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_meisterin-liora-vane",
      "deputyMentorId": "npc_magistra-ilvane-sorrel",
      "mentorDisplay": "Liora Vane · Vertretung: Ilvane Sorrel",
      "intro": "Liora schiebt zwei haarfeine Öffnungen in einen gemeinsamen Lichtfaden. Auf dem dunklen Schirm erscheinen abwechselnd helle und schwarze Streifen, schärfer als die Schatten einer Burg. Sie verschiebt eine der Öffnungen um einen Bruchteil des Wellenschritts. Die hellen Linien wandern. Ein Lehrling blickt verwundert auf die dunkle Stelle, zu der beide Strahlen führen. „Erinnert euch an Corvins Sphärenwellen. Licht kann am selben Ort einander verstärken oder auslöschen.“",
      "theory": "Die Wegdifferenz Δs ergibt Δφ=2πΔs/λ. Maxima liegen bei Δs=mλ, Minima gleich starker kohärenter Wellen bei Δs=(m+½)λ. Bei gleichen Amplituden gilt die Intensität proportional zu 4A² cos²(Δφ/2).",
      "demo": "Für ein ruhiges Streifenbild müssen die Wellen eine beständige Phasenbeziehung haben. Wo sie gleichphasig ankommen, ist ihre Summe groß; wo gleich große Wellen gegenphasig sind, kann sie verschwinden.",
      "exercise": "Stellt Wellenschritt und Wegversatz ein, sodass die markierten Fänger hell und dunkel werden. Vergleicht die Karte mit der Sphärenwerkstatt aus Arcana.",
      "hints": [
        "Beziehe den Wegversatz auf den Wellenschritt.",
        "Rechne Δφ=2πΔs/λ.",
        "Suche für den dunklen Fänger einen ungeraden halben Wellenschritt."
      ],
      "book": "Interferenz folgt aus Superposition kohärenter Lichtwellen. Dunkle Stellen bedeuten keine globale Energievernichtung.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Zwei gleiche monochromatische kohärente Wellen, idealisierte Geometrie.",
      "runeKey": [
        [
          "λ",
          "Wellenschrittsiegel",
          "Wellenlänge"
        ],
        [
          "Δs",
          "Wegversatzsiegel",
          "Wegdifferenz"
        ],
        [
          "φ",
          "Versatzsiegel",
          "Phase"
        ]
      ],
      "gameDesign": "Zwei kohärente Quellen, Wegdifferenz und λ verändern; Interferenzkurve bzw. Schirmmuster; zwei Zielpunkte gleichzeitig erfüllen, Arcana-Wellenmodell wiederverwenden.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Varianten analysieren – Grenzen prüfen – Hypothesen testen",
      "paragraphs": [
        [
          "Liora Vane",
          "Für ein ruhiges Streifenbild müssen die Wellen eine beständige Phasenbeziehung haben. Wo sie gleichphasig ankommen, ist ihre Summe groß; wo gleich große Wellen gegenphasig sind, kann sie verschwinden."
        ],
        [
          "Ilvane Sorrel",
          "Die Wegdifferenz Δs ergibt Δφ=2πΔs/λ. Maxima liegen bei Δs=mλ, Minima gleich starker kohärenter Wellen bei Δs=(m+½)λ. Bei gleichen Amplituden gilt die Intensität proportional zu 4A² cos²(Δφ/2)."
        ],
        [
          "Liora Vane",
          "Stellt Wellenschritt und Wegversatz ein, sodass die markierten Fänger hell und dunkel werden. Vergleicht die Karte mit der Sphärenwerkstatt aus Arcana."
        ]
      ],
      "question": "Welche Wegdifferenz erzeugt für gleiche Wellen ein Minimum?",
      "choices": [
        "Ein halbzahliges Vielfaches der Wellenlänge.",
        "Jedes ganzzahlige Vielfache.",
        "Immer null."
      ],
      "correct": 0,
      "explanation": "Ein halbzahliges Vielfaches der Wellenlänge."
    }
  },
  "OPT-013": {
    "lesson": {
      "taskId": "OPT-013",
      "name": "Der Schleier der Illusion",
      "disciplineId": "Optica",
      "level": 4,
      "designLearningGoal": "Illusionsschleier und Wahrnehmung",
      "learningGoalId": "OPT-013-goal",
      "relatedEffectIds": [
        "001",
        "007"
      ],
      "leadMentorId": "npc_meisterin-liora-vane",
      "deputyMentorId": "npc_magistra-ilvane-sorrel",
      "mentorDisplay": "Liora Vane · Vertretung: Ilvane Sorrel",
      "intro": "Zwischen den Marmorsäulen hängt ein Vorhang aus Licht, auf dem ein Tor erscheint. Von der Mitte wirkt es täuschend echt; beim Seitwärtsschritt rutscht der Türgriff vor die Mauerfuge. Liora tritt lächelnd neben die Projektion und setzt zwei weitere Sichtfenster in den Rahmen. Das Tor bleibt nun auch beim zweiten Blickwinkel an derselben Stelle. „Eine Illusion ist ein Versprechen an eure Sinne. Wer zwei Sinne oder zwei Blickrichtungen verspricht, muss beide einlösen.“",
      "theory": "Perspektivische Projektion und Parallaxe hängen von Beobachtungsort und scheinbarer Tiefe ab. Ein vereinfachtes Lichtfeld kann für mehrere Stichproben konsistent oder widersprüchlich sein. Wahrnehmung folgt aus Lichtreizen und ihrer Interpretation.",
      "demo": "Unser Schleier muss für verschiedene Beobachter passende Lichtinformationen liefern. Ein einzelnes korrektes Bild genügt nicht immer. Bewegungen und Widersprüche sind wichtige Hinweise auf Täuschung.",
      "exercise": "Richtet das Tor aus zwei Sichtfenstern ein und prüft dann eine dritte Position, an der der Schleier bisher nicht erprobt wurde.",
      "hints": [
        "Teste mehr als einen Standort.",
        "Vergleiche Sollmarken und scheinbare Tiefe.",
        "Wähle die Projektion, die alle vorgegebenen Sichtfenster erfüllt."
      ],
      "book": "Eine glaubhafte Illusion braucht konsistente Sinnesinformation in ihrem vorgesehenen Bereich; außerhalb dieses Bereichs können Widersprüche auftreten.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Diskrete optische Lehrprojektion; keine neue Illusions-/Erkenntnisregel.",
      "runeKey": [
        [
          "x",
          "Lagesiegel",
          "Position"
        ],
        [
          "d",
          "Tiefensiegel",
          "scheinbare Tiefe"
        ]
      ],
      "gameDesign": "Mehransichtsprojektion mit Position, scheinbarer Tiefe und begrenzten Lichtkanälen; Zielmarken an mehreren Blickwinkeln, Transfer aus ARC-009.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Varianten analysieren – Grenzen prüfen – Hypothesen testen",
      "paragraphs": [
        [
          "Liora Vane",
          "Unser Schleier muss für verschiedene Beobachter passende Lichtinformationen liefern. Ein einzelnes korrektes Bild genügt nicht immer. Bewegungen und Widersprüche sind wichtige Hinweise auf Täuschung."
        ],
        [
          "Ilvane Sorrel",
          "Perspektivische Projektion und Parallaxe hängen von Beobachtungsort und scheinbarer Tiefe ab. Ein vereinfachtes Lichtfeld kann für mehrere Stichproben konsistent oder widersprüchlich sein. Wahrnehmung folgt aus Lichtreizen und ihrer Interpretation."
        ],
        [
          "Liora Vane",
          "Richtet das Tor aus zwei Sichtfenstern ein und prüft dann eine dritte Position, an der der Schleier bisher nicht erprobt wurde."
        ]
      ],
      "question": "Warum kann ein Schleier aus seitlicher Sicht auffallen?",
      "choices": [
        "Weil Licht an jedem Blickwinkel dieselbe Netzhautposition hat.",
        "Weil optische Täuschungen niemals sichtbar sind.",
        "Die Perspektive oder Parallaxe stimmt nicht mit der behaupteten Tiefe überein."
      ],
      "correct": 2,
      "explanation": "Die Perspektive oder Parallaxe stimmt nicht mit der behaupteten Tiefe überein."
    }
  },
  "OPT-014": {
    "lesson": {
      "taskId": "OPT-014",
      "name": "Die vollkommene Lichtkammer",
      "disciplineId": "Optica",
      "level": 5,
      "designLearningGoal": "Meisterprojekt: mehrstufige Lichtführung",
      "learningGoalId": "OPT-014-goal",
      "relatedEffectIds": [
        "pair:heiligeslicht:umlenkfeld"
      ],
      "leadMentorId": "npc_meisterin-liora-vane",
      "deputyMentorId": "npc_magistra-ilvane-sorrel",
      "mentorDisplay": "Liora Vane · Vertretung: Ilvane Sorrel",
      "intro": "Die Türen der großen Dunkelkammer schließen sich, und nur ein einziger Stern über dem Eingang bleibt hell. In der Mitte warten zwei Fänger, einer hinter einer gläsernen Wand, der andere am Ende einer gekrümmten Lichtader. Auf Samt liegen Spiegel, Prisma, Linse und Teiler; jeder trägt ein Prüfsiegel der Gilde. Liora reicht euch eine Karte, auf der beide Fänger verzeichnet sind. „Nicht der längste Strahlweg wird das Werk gewinnen. Bringt das Licht dorthin, wo es gebraucht wird, und beweist, dass unterwegs kein Vorrat verschwunden ist.“",
      "theory": "Verkettete geometrische Optik verbindet Reflexionsgesetz, Snell, Linsengleichung und gegebenenfalls Totalreflexion. Für passive Teilung gilt Energieerhaltung; Verlustanteile multiplizieren sich entlang des Pfads.",
      "demo": "Plant die Wege zuerst rückwärts vom Ziel, prüft danach die einzelnen Grenzen vorwärts. Ein Spiegel, eine Linse und ein Teiler erfüllen verschiedene Aufgaben; das richtige Bauteil am falschen Ort bleibt falsch.",
      "exercise": "Baut eine Lichtkammer mit zwei verschiedenen Zielaufträgen. Testet beide Strahlen in jeder zulässigen Anordnung und vergleicht erst danach die Zahl der nötigen Bauteile.",
      "hints": [
        "Plane jeden Zielpfad einzeln.",
        "Verfolge Strahlen durch alle Bauteile.",
        "Prüfe beide Ziele, Verluste und Bauteilzahl; akzeptiere gleich sparsame Lösungen."
      ],
      "book": "Optische Systeme sind Ketten lokaler Gesetzmäßigkeiten. Ein Gesamtentwurf muss Wege, Winkel, Bild- oder Fokuseigenschaften und Energiebilanz zugleich erfüllen.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Diskreter Strahlverfolger mit idealisierten Spiegeln, Teiler und Linse. Brechung und Totalreflexion werden in OPT-004 und OPT-011 geübt; sie sind hier nicht als eigene Bauteile prüfbar. Volle Wellenoptik nicht simuliert.",
      "runeKey": [
        [
          "n",
          "Brechsiegel",
          "Brechungsindex"
        ],
        [
          "f",
          "Brennsiegel",
          "Brennweite"
        ],
        [
          "P",
          "Werktaktsiegel",
          "Leistung"
        ]
      ],
      "gameDesign": "Mehrstufiges Raster mit Spiegeln, Teiler, Grenzflächen und Linse; zyklusbegrenzter Strahlverfolger, Energieanteile und Zielfänger prüfen; minimale Bauteile unter gültigen Wegen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Planen – bewerten – unter mehreren Anforderungen optimieren",
      "paragraphs": [
        [
          "Liora Vane",
          "Plant die Wege zuerst rückwärts vom Ziel, prüft danach die einzelnen Grenzen vorwärts. Ein Spiegel, eine Linse und ein Teiler erfüllen verschiedene Aufgaben; das richtige Bauteil am falschen Ort bleibt falsch."
        ],
        [
          "Ilvane Sorrel",
          "Verkettete geometrische Optik verbindet Reflexionsgesetz, Snell, Linsengleichung und gegebenenfalls Totalreflexion. Für passive Teilung gilt Energieerhaltung; Verlustanteile multiplizieren sich entlang des Pfads."
        ],
        [
          "Liora Vane",
          "Baut eine Lichtkammer mit zwei verschiedenen Zielaufträgen. Testet beide Strahlen in jeder zulässigen Anordnung und vergleicht erst danach die Zahl der nötigen Bauteile."
        ]
      ],
      "question": "Wann ist ein kürzerer Lichtweg vorzuziehen?",
      "choices": [
        "Nur wenn unterwegs zusätzliche Energie entsteht.",
        "Wenn beide Zielfänger und alle übrigen Bedingungen erfüllt sind.",
        "Immer, auch wenn ein Ziel dunkel bleibt."
      ],
      "correct": 1,
      "explanation": "Wenn beide Zielfänger und alle übrigen Bedingungen erfüllt sind."
    }
  }
};
if(typeof module==="object")module.exports=data;else Object.assign(root.ResearchScenes??={},data);
})(globalThis);
