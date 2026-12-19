(function(root){'use strict';
const data={
  "MEC-001": {
    "name": "Die Waage des Händlers",
    "designLearningGoal": "Drehmoment und Gleichgewicht einer Waage",
    "relatedEffectIds": [],
    "intro": "Durch die schmalen Fenster der Werkhalle fällt das erste Morgenlicht auf einen Tisch aus dunklem Eichenholz. Es riecht nach Bienenwachs, Eisen und dem Tau, der an den Mänteln der Lehrlinge hängt. Zwischen Werkzeugen und zerlegten Uhrwerken steht eine Hafenwaage, deren Messingbalken vom vielen Gebrauch blank geworden ist. Mutter Wispel zieht einen schweren Gewichtstein aus der Schürzentasche und hängt ihn dicht neben die Achse. Auf der anderen Seite befestigt sie einen kleineren Stein am äußersten Haken. Der Balken neigt sich; feine goldene Striche auf seinem Rand leuchten auf, als hätte jemand eine verborgene Schrift geweckt. Wispel hält die Hand unter den sinkenden Arm, ohne ihn zu berühren. „Der Händler hat das schwerere Gewicht. Und doch verliert er. Sagt mir, Lehrlinge: Was hat die Waage bemerkt, das seine Augen übersehen haben?“ Sie legt die freie Kette vor euch auf den Tisch.",
    "theory": "Das Drehwuchtsiegel M bezeichnet die drehende Wirkung einer Kraft um die Achse. Bei senkrechtem Zug gilt M = F·l: Kraftsiegel mal Hebelarm. Drehen die beiden Lasten in entgegengesetzte Richtungen, ruht der Balken im Gleichgewicht, wenn ihre Drehwuchten gleich groß sind.",
    "demo": "Verschiebe die rechte Last von Haken 1 zu Haken 4. Beobachte Balken und Messrunen. Die linke Last zieht mit 2 N in 2 m Abstand, die rechte mit 1 N. Bei Haken 4 gleichen sich die beiden Drehwuchten aus.",
    "exercise": "Bringe die Hafenwaage ins Gleichgewicht. Nur der rechte Haken darf versetzt werden. Die Kerben bezeichnen im Lehrmaß jeweils einen Meter.",
    "hints": [
      "Sieh nicht nur auf die Last. Welche Wirkung hat der Abstand von der Achse?",
      "Vergleiche das Produkt aus Kraftsiegel und Hebelarm auf beiden Seiten.",
      "Teile die linke Drehwucht F₁·l₁ durch das Kraftsiegel F₂. Wähle diesen Abstand rechts."
    ],
    "book": "Drehmoment (Drehwucht) M = F·l bei senkrechter Kraft, Einheit N·m. Im statischen Gleichgewicht ist die Summe der vorzeichenbehafteten Drehmomente um die Achse null. Gleiche Gewichte sind nicht notwendig, gleiche entgegengesetzte Drehmomente schon. Die Achse trägt die Kräfte. Die Erkenntnis hilft beim Auslegen mechanischer Konstruktionen, verleiht aber keine magische Fähigkeit.",
    "source": "Fachlicher Bezugsrahmen: Mechanica-Sprachvertrag und Hydraulik-Designnachtrag; klassische Statik und Mechanik (Lehrmodell). Externe Fachprüfung noch offen.",
    "limit": "Waage ohne Eigenmoment und Lagerreibung; senkrechte konstante Kräfte. Balkenneigung in der Skizze dient nur als qualitative Rückmeldung. Die drei Referenzstufen und Haken 1–4 sind unverändert; 006 ist nur der bestehende Vergleichszauber im Hostvertrag, kein neuer Design-Zauberbezug.",
    "disciplineId": "Mechanica",
    "level": 1,
    "leadMentorId": "npc_mutter-wispel",
    "deputyMentorId": "npc_magister-corvin-hale",
    "revision": "w17b-local-003",
    "taskId": "MEC-001",
    "learningGoalId": "MEC-001-goal",
    "runeKey": [
      [
        "F",
        "Kraftsiegel",
        "Kraft (N)"
      ],
      [
        "l",
        "Hebelarm",
        "Senkrechter Abstand der Wirkungslinie von der Achse (m)"
      ],
      [
        "M",
        "Drehwuchtsiegel",
        "Drehmoment (N·m)"
      ]
    ]
  },
  "MEC-002": {
    "name": "Der Hebel des Titanen",
    "designLearningGoal": "Hebelgesetz, Kraft und Hebelarm",
    "relatedEffectIds": [
      "kraftstoss",
      "006"
    ],
    "intro": "Ein dumpfer Schlag hallt aus der hinteren Werkhalle. Unter einer steinernen Lehrplatte hat sich eine Eichenkeilung verkantet; Staub tanzt in dem schmalen Lichtstreifen einer Hextech-Kugellampe. Mutter Wispel schiebt eine lange, mit Messingringen verstärkte Stange unter den Rand. Eine Prüfrune am Griff glimmt rot, als sie kurz dagegen drückt. Dann setzt sie einen kleinen Auflagerstein weiter unter die Stange, sodass der freie Arm länger wird. Diesmal genügt ein sanfter Zug, um die Platte einen Fingerbreit anzuheben. Die Rune wechselt zu kühlem Blau. „Manche meinen, ein Titan müsse gewaltige Arme haben. Aber eine gute Stange und ein richtig gesetztes Lager sind manchmal mächtiger als ein Zauber. Was hat sich verändert? Der Stein ist noch immer derselbe.“ Corvin Hale zieht mit Kreide zwei Linien auf den Boden: von der Achse zu jeder der beiden Kräfte.",
    "theory": "Für den idealen Hebel im Gleichgewicht gilt F₁·l₁ = F₂·l₂. Ein längerer Kraftarm verlangt bei gleicher Last eine geringere Kraft. Bei einer kleinen Drehung legt der längere Arm zugleich den größeren Weg zurück. Kraftgewinn ist kein Gewinn an Arbeit.",
    "demo": "Lass bei unveränderter Last den Kraftarm länger werden und vergleiche die erforderliche Kraft. 60 N an 2 m verlangen bei einem Kraftarm von 4 m genau 30 N, bei 2 m dagegen 60 N.",
    "exercise": "Halte die Lehrplatte im Gleichgewicht, ohne die Kraftgrenze der Prüfrune zu überschreiten. Wähle Hebelarm und Kraft gemeinsam.",
    "hints": [
      "Die Last bleibt an ihrem Haken. Du darfst den eigenen Arm verlängern.",
      "Die Lastdrehwucht muss deiner Drehwucht entsprechen.",
      "Berechne M = F_Last·l_Last; teile durch einen zulässigen Kraftarm. Prüfe, ob die Kraft die Grenze einhält."
    ],
    "book": "Das Hebelgesetz folgt aus dem Gleichgewicht der Drehmomente. Bei konstanten tangentialen Kräften auf einem idealen Hebel gilt zusätzlich W = F·s, und die Wege sind bei gleicher Drehung proportional zu den Armen. Die Ätherische Hand und ein Kraftstoß können Kräfte ausüben; die Lehrbank beschreibt ihre mechanische Analogie, keine neuen Reichweiten oder Wirkungen.",
    "source": "Fachlicher Bezugsrahmen: Mechanica-Sprachvertrag und Hydraulik-Designnachtrag; klassische Statik und Mechanik (Lehrmodell). Externe Fachprüfung noch offen.",
    "limit": "Idealisiertes starres Hebelgestell mit festen Lastarmen, keine Reibung, Gewicht der Stange vernachlässigt. Kräfte senkrecht zum Balken; Wegvergleich für kleine Drehung bzw. tangentiale Kraft entlang des Kreisbogens.",
    "disciplineId": "Mechanica",
    "level": 1,
    "leadMentorId": "npc_mutter-wispel",
    "deputyMentorId": "npc_magister-corvin-hale",
    "revision": "w17b-local-003",
    "taskId": "MEC-002",
    "learningGoalId": "MEC-002-goal",
    "runeKey": [
      [
        "F",
        "Kraftsiegel",
        "Kraft (N)"
      ],
      [
        "l",
        "Hebelarm",
        "Senkrechter Abstand (m)"
      ],
      [
        "M",
        "Drehwuchtsiegel",
        "Drehmoment (N·m)"
      ],
      [
        "s",
        "Wegsiegel",
        "Weg (m)"
      ],
      [
        "W",
        "Werksiegel",
        "Mechanische Arbeit (J)"
      ]
    ]
  },
  "MEC-003": {
    "name": "Der Weg des geringsten Widerstands",
    "designLearningGoal": "Reibung, Bewegung und mechanische Arbeit",
    "relatedEffectIds": [],
    "intro": "Die Tür der Werkhalle steht offen. Von draußen dringt das Rufen der Fuhrleute herein, und eine kühle Brise trägt den Geruch nassen Pflasters über die Dielen. Auf einem Modell des Gildenrings liegen drei Wege: eine lange, geölte Eichenbahn, eine kurze Gasse aus rauen Steinwürfeln und eine glänzende Strecke aus Messingschienen. Mutter Wispel setzt eine winzige Frachtkiste auf die erste Bahn. Ein kupferner Zugstab zieht sie gleichmäßig vorwärts; im Griff zählt eine Werkrune die aufgewandte Arbeit mit jedem zurückgelegten Stück Weg. Auf dem Pflaster kratzt die Kiste hörbar und die Kraftrune leuchtet heller. „Ein kurzer Weg ist nicht immer ein billiger Weg“, sagt Wispel und streicht über die rauen Steine. „Und der Weg, auf dem ihr am wenigsten ziehen müsst, muss noch lange nicht derjenige sein, auf dem ihr am wenigsten arbeitet.“ Sie schiebt euch die Frachtliste hinüber.",
    "theory": "Bei gleichförmiger Bewegung auf waagerechter Bahn muss die Zugkraft die entgegenwirkende Reibung ausgleichen. Bei konstanter, in Wegrichtung wirkender Kraft zählt das Werksiegel W = F·s. Eine schwache Kraft über einen langen Weg kann mehr Arbeit verlangen als eine stärkere Kraft über einen kurzen Weg. Eine Rampe verändert zusätzlich die Lageenergie; das ist nicht dasselbe wie Reibung.",
    "demo": "Vergleiche 10 N über 8 m mit 30 N über 5 m und 20 N über 8 m. Die Werkrune zählt 80, 150 und 160 J. Die kraftschwächste Eichenbahn ist hier auch die günstigste, muss es aber nicht in jeder Prüfung sein.",
    "exercise": "Wähle unter allen Wegen, die deine Zugkraftgrenze einhalten, denjenigen mit der geringsten Arbeit. Trage das Werksiegel des gewählten Weges ein.",
    "hints": [
      "Streiche zuerst alle Wege, auf denen die Kraftgrenze nicht ausreicht.",
      "Kraft allein genügt nicht: multipliziere für jeden übrigen Weg Kraft und Weglänge.",
      "Vergleiche die Produkte F·s und wähle den kleinsten zulässigen Wert. Gleiche kleinste Werte sind gleichwertig."
    ],
    "book": "W = F·s gilt für konstante Kraft parallel zum Weg; 1 J = 1 N·m. Reibung wandelt mechanische Energie in innere Energie um. Bei konstanter Drift und gleicher Höhe ändert sich die kinetische bzw. potenzielle Energie der Last nicht; die Zug-Arbeit gleicht die dissipierte Energie aus. An einer Rampe kommt bei Höhengewinn Lageenergie hinzu. Daraus folgt keine neue Ausdauer- oder Bewegungsregel des Spiels.",
    "source": "Fachlicher Bezugsrahmen: Mechanica-Sprachvertrag und Hydraulik-Designnachtrag; klassische Statik und Mechanik (Lehrmodell). Externe Fachprüfung noch offen.",
    "limit": "Konstante gemessene Zugkräfte auf waagerechten Bahnen, gleichförmige Bewegung, Anfahren und Bremsen nicht bilanziert. Keine neue Bewegungsengine; Rampen nur in der Theorie als Abgrenzung.",
    "disciplineId": "Mechanica",
    "level": 1,
    "leadMentorId": "npc_mutter-wispel",
    "deputyMentorId": "npc_magister-corvin-hale",
    "revision": "w17b-local-003",
    "taskId": "MEC-003",
    "learningGoalId": "MEC-003-goal",
    "runeKey": [
      [
        "F",
        "Kraftsiegel",
        "Zugkraft (N)"
      ],
      [
        "s",
        "Wegsiegel",
        "Weg in Kraftrichtung (m)"
      ],
      [
        "W",
        "Werksiegel",
        "Mechanische Arbeit (J)"
      ]
    ]
  },
  "MEC-004": {
    "name": "Der Hafenkran",
    "designLearningGoal": "Flaschenzug, Last und Weg",
    "relatedEffectIds": [
      "006",
      "kraftzug"
    ],
    "intro": "Vom hohen Fenster der Lehrhalle aus erkennt ihr die Masten im Hafen. Nebel liegt zwischen den Segeln, und aus der Ferne antworten sich die Glocken der Schiffe. Mutter Wispel hat auf einer breiten Werkbank einen Kai aus grauen Steinplatten nachgebaut. Über einem winzigen Frachtschiff hängt ein Kran aus dunklem Holz und angelaufenem Messing; feine Seile laufen durch seine Rollen. Als die Meisterin am freien Ende zieht, hebt sich die Kiste lautlos aus dem Rumpf, während die Wegmarken am Seil erstaunlich schnell vorbeiziehen. Daneben schimmert eine zweite Vorrichtung: zwei Kolben, verbunden durch eine gläserne Leitung voller blau erleuchteten Wassers. Wispel drückt den schmalen Kolben hinein. Die breite Platte hebt einen Stein, doch nur um ein kleines Stück. „Zwei Maschinen, ein Auftrag. Die Gilde will die Fracht oben haben, bevor die Tide dreht. Unsere Zugrune hat nur begrenzte Kraft, unsere Winde nur begrenzten Weg. Findet heraus, was wir dafür bauen müssen.“ Corvin legt eine leere Bilanztafel auf den Kai.",
    "theory": "Ein idealer Flaschenzug verteilt die Gewichtskraft F_G gleichmäßig auf n tragende Seilstränge: F = F_G/n und Zugweg s = n·h für Hub h. Bei einer idealen Flüssigkeitskraftbank auf gleicher Höhe gilt F₁/A₁ = F₂/A₂ (Drucksiegel p); wegen unverändertem Flüssigkeitsvolumen gilt A₁·s₁ = A₂·s₂. Beide Maschinen tauschen Kraft gegen Weg, nicht gegen Energie aus dem Nichts.",
    "demo": "Hebe 120 N um 2 m: Zwei tragende Stränge benötigen 60 N und 4 m Zugweg. Ein Flüssigkeitssystem mit 10 cm² Eingangs- und 20 cm² Lastkolben benötigt ideal dieselbe Kraft und denselben Eingangshub. Vergleiche die Arbeitsbilanz: 240 J.",
    "exercise": "Rüste den Kran und die Flüssigkeitskraftbank jeweils so aus, dass dieselbe Last den geforderten Hub erreicht. Halte bei beiden die Kraft- und Weggrenzen ein; alle passenden Paarungen zählen.",
    "hints": [
      "Zähle nur die Seilabschnitte, die den beweglichen Lastblock tragen.",
      "Mehr tragende Seilstränge oder eine größere Lastkolbenfläche verringern die benötigte Kraft, vergrößern aber den Eingangsweg.",
      "Prüfe für das Seil F_G/n ≤ F_max und n·h ≤ s_max. Für die Kolben ersetze n durch A₂/A₁."
    ],
    "book": "Idealer Flaschenzug: n gleich gespannte tragende Seilstränge, F = F_G/n, s = n·h. Eine feste Umlenkrolle allein ändert nur die Zugrichtung. Ideale Hydraulik: Druckänderung p = F/A, gleiche Druckänderung bei gleicher Höhe, F₁/A₁ = F₂/A₂; Volumenerhaltung A₁·s₁ = A₂·s₂. Daraus F₁·s₁ = F₂·s₂ = F_G·h. 1 Pa = 1 N/m² und 1 cm² = 10⁻⁴ m². Kraftzug und Ätherische Hand haben thematische Bezüge; die Werkstatt legt keine Zauberwerte fest.",
    "source": "Fachlicher Bezugsrahmen: Mechanica-Sprachvertrag und Hydraulik-Designnachtrag; klassische Statik und Mechanik (Lehrmodell). Externe Fachprüfung noch offen.",
    "limit": "Massenlose Seile, Rollen ohne Reibung, gleich gespannte senkrechte Stränge; ideale inkompressible Flüssigkeit, verlustfreie Kolben auf gleicher Höhe, quasistatische Rechnung. Die Kraftgrenze und Weggrenze sind Laborparameter; keine reale Maschinen- oder Sicherheitsauslegung. Druckvertiefung folgt in MEC-005; Vertiefung mit Ventilen und Verlusten in MEC-014/015.",
    "disciplineId": "Mechanica",
    "level": 2,
    "leadMentorId": "npc_mutter-wispel",
    "deputyMentorId": "npc_magister-corvin-hale",
    "revision": "w17b-local-003",
    "taskId": "MEC-004",
    "learningGoalId": "MEC-004-goal",
    "runeKey": [
      [
        "F",
        "Kraftsiegel",
        "Eingangskraft (N)"
      ],
      [
        "F_G",
        "Lastsiegel",
        "Gewichtskraft (N)"
      ],
      [
        "n",
        "Tragschnurzahl",
        "Anzahl tragender Stränge (einheitenlos)"
      ],
      [
        "s",
        "Wegsiegel",
        "Eingangsweg (m)"
      ],
      [
        "h",
        "Hubsiegel",
        "Hub der Last (m)"
      ],
      [
        "A",
        "Flächensiegel",
        "Kolbenfläche (m² oder cm²)"
      ],
      [
        "p",
        "Drucksiegel",
        "Druck (Pa)"
      ],
      [
        "W",
        "Werksiegel",
        "Arbeit (J)"
      ]
    ]
  },
  "MEC-005": {
    "name": "Die Last des Riesen",
    "intro": "In der unteren Halle des Arkanums steht eine steinerne Faust, so groß wie ein Fass, auf einem niedrigen Prüfgestell. Über ihr glimmen kupferne Zugrunen; auf dem Boden liegen Tonplatten, in die ein Netz aus feinen Goldadern eingelassen ist. Mutter Wispel lässt die Faust auf einen schmalen Fuß herabsinken. Ein trockenes Knacken ertönt, und die Adern flammen rot auf. Sie zieht die Last wieder hoch und schiebt eine breite Platte darunter. Nun bleibt das Licht ruhig, obwohl der Stein kein Körnchen leichter geworden ist. Neben dem Gestell erhebt sich ein gläserner Wasserschacht. Winzige Schwimmlichter treiben an den Marken vorbei, während drei Messrunen in verschiedenen Tiefen unterschiedlich hell erstrahlen. Wispel streicht sich den Staub von der Schürze. „Der Riese ist nicht leichter geworden. Und das Wasser dort oben drückt nicht so wie unten. Heute lernt ihr, wie viel eine Fläche ertragen muss, ehe sie nachgibt.“",
    "theory": "Das Drucksiegel p ist die senkrechte Kraft je Fläche: p = F/A. Die Gewichtskraft einer Last beträgt F_G = m·g. Im ruhenden Wasser nimmt der Druck mit der Tiefe zu: Δp = ρ·g·h. Das Tiefensiegel h wird von der freien Wasseroberfläche nach unten gelesen. In dieser Lehrbank gilt g = 10 m/s² und für Wasser ρ = 1000 kg/m³; jeder Meter Tiefe fügt 10 kPa zum Oberflächendruck hinzu.",
    "demo": "Wähle bei 400 N zunächst 100 cm², dann 200 und 400 cm². Vergleiche 40, 20 und 10 kPa auf der Grundplatte. Der Wasserschacht bleibt drei Meter tief; seine Druckrune zeigt stets 30 kPa über dem Oberflächendruck.",
    "exercise": "Wähle eine ausreichend breite Tragplatte und trage den zusätzlichen Wasserdruck für die angegebene Schachttiefe ein. Die Traggrenze darf erreicht, aber nicht überschritten werden.",
    "hints": [
      "Die Faust zieht gleich stark, gleichgültig wie breit ihr Fuß ist.",
      "Teile die Gewichtskraft durch die Fläche in Quadratmetern. Für den Schacht zählt die Tiefe, nicht die Breite.",
      "Bei A in cm² gilt p in kPa = 10·F/A. Für das Wasser der Lehrbank gilt Δp in kPa = 10·h."
    ],
    "book": "Druck ist Kraft pro Fläche (Pa = N/m²). Große Auflager verteilen eine senkrechte Last auf mehr Fläche; bei gleichmäßiger Druckverteilung nimmt der Druck ab. In einer ruhenden Flüssigkeit wächst der hydrostatische Überdruck proportional zu Dichte, Erdzugmaß und Tiefe. Ein breiteres Gefäß allein ändert den Druck bei gleicher Tiefe nicht. Das Prinzip erklärt die mechanische Belastung, die eine Ätherische Hand oder ein Schwebefeld in einer Konstruktion verändern kann; es legt keine Zauberwerte fest.",
    "limit": "Gleichmäßig belastete starre Auflager, kein Kippen, keine punktförmigen Spannungsspitzen. Wasser in Ruhe, konstante Dichte, vereinfachtes g=10 m/s² (in Erdnähe etwa 9,81). Wasserdruck relativ zur Oberfläche, kein Absolutdruck. Keine Aussage über echte Bauwerksfreigabe.",
    "level": 2,
    "designLearningGoal": "Last, Gewichtskraft und Tragfähigkeit",
    "relatedEffectIds": [
      "006",
      "schwebefeld"
    ],
    "source": "Entscheidung 46; Mechanica-Sprachvertrag; klassische Mechanik im idealisierten Lehrmodell. Externe Fachprüfung ausstehend.",
    "disciplineId": "Mechanica",
    "leadMentorId": "npc_mutter-wispel",
    "deputyMentorId": "npc_magister-corvin-hale",
    "revision": "w17b-local-003",
    "taskId": "MEC-005",
    "learningGoalId": "MEC-005-goal",
    "runeKey": [
      [
        "F",
        "Kraftsiegel",
        "Kraft (N)"
      ],
      [
        "m",
        "Massesiegel",
        "Masse (kg)"
      ],
      [
        "g",
        "Erdzugmaß",
        "Fallbeschleunigung (m/s²)"
      ],
      [
        "A",
        "Flächensiegel",
        "Fläche (m²)"
      ],
      [
        "p",
        "Drucksiegel",
        "Druck (Pa)"
      ],
      [
        "ρ",
        "Dichtesiegel",
        "Dichte (kg/m³)"
      ],
      [
        "h",
        "Tiefensiegel",
        "Tiefe (m)"
      ]
    ]
  },
  "MEC-006": {
    "name": "Die Zahnräder des Uhrmachers",
    "intro": "Aus einer Seitentür dringt ein vielstimmiges Ticken in den Lehrsaal. Auf einem hohen Pult hat Mutter Wispel das Gehäuse einer Gildenuhr geöffnet. Zwischen polierten Messingrädern glimmen kleine blaue Funken, immer dann, wenn zwei markierte Zähne ineinandergreifen. Ein großes Rad trägt eine silberne Mondsichel, ein kleines eine goldene Sonne. Die Sonne rast durch ihre Runde; der Mond folgt bedächtig und in entgegengesetztem Sinn. Wispel löst mit einer Zange das große Rad und setzt ein zweites zwischen beide. Der Mond kehrt seinen Lauf um. Über der Werkbank zählt eine schmale Runenleiste die Umdrehungen. „Die Uhr ist nicht verhext, Lehrlinge. Jedes Rad schuldet seinem Nachbarn genau so viele Zähne, wie es von ihm empfängt. Und wer die Drehrichtung vergisst, lässt den Morgen rückwärts über die Ziffern wandern.“",
    "theory": "Das Umlaufmaß n zählt Umdrehungen je Minute. Bei zwei außenverzahnten Rädern gilt n₂ = n₁·z₁/z₂; ihre Drehsinne sind entgegengesetzt. Ein einzelnes Zwischenrad dreht den Drehsinn nochmals um. Seine Zähnezahl kürzt sich aus der Gesamtübersetzung heraus. Die Lehrbank übernimmt die vorhandene Zahnradberechnung des Forschungsprototyps.",
    "demo": "Stelle den Antrieb auf 12 Zähne und das Zielrad auf 24. Bei 120 U/min erhältst du 60 U/min. Schalte das Zwischenrad ein oder aus; beobachte, dass sich nur der Drehsinn ändert.",
    "exercise": "Setze aus dem Räderkasten einen passenden Antrieb und ein Zielrad zusammen. Das Zielrad muss im geforderten Umlaufmaß und Drehsinn laufen. Ein Zwischenrad ist wahlweise verfügbar.",
    "hints": [
      "Zähle nicht die Räder, sondern die Zähne, die pro Minute aneinander vorbeilaufen.",
      "Das Verhältnis der Zähnezahlen bestimmt das Umlaufmaß; jeder äußere Zahneingriff kehrt den Drehsinn um.",
      "Suche z₁/z₂ = n₂/n₁. Für Gleichsinn brauchst du zwei Eingriffe, für Gegensinn einen."
    ],
    "book": "Zahnradübersetzung: n₂/n₁ = z₁/z₂ (Beträge). Ein äußeres Zahnradpaar kehrt die Drehrichtung um; ein loses Zwischenrad erzeugt einen zweiten Eingriff ohne Änderung der Gesamtübersetzung. Im idealen verlustfreien Getriebe entspricht geringerer Drehzahl bei gegebener Leistung größerem Drehmoment. Die Lehrbank behandelt das mechanische Prinzip einer Baugruppe, nicht die tatsächliche Zauberwirkung der zugeordneten Fusion.",
    "limit": "Starre Räder, gleiches Zahnmodul, frei anpassbare Achsabstände, keine Kollisionen außerhalb der dargestellten Kette, kein Schlupf und keine Reibung. Zwischenrad schematisch; Drehmoment nur Theorie.",
    "level": 2,
    "designLearningGoal": "Zahnradübersetzung und Drehzahl",
    "relatedEffectIds": [
      "pair:006:016"
    ],
    "source": "Entscheidung 46; Mechanica-Sprachvertrag; klassische Mechanik im idealisierten Lehrmodell. Externe Fachprüfung ausstehend.",
    "disciplineId": "Mechanica",
    "leadMentorId": "npc_mutter-wispel",
    "deputyMentorId": "npc_magister-corvin-hale",
    "revision": "w17b-local-003",
    "taskId": "MEC-006",
    "learningGoalId": "MEC-006-goal",
    "runeKey": [
      [
        "n",
        "Umlaufmaß",
        "Drehzahl (U/min)"
      ],
      [
        "z",
        "Zahnzahl",
        "Anzahl Zähne"
      ],
      [
        "M",
        "Drehwuchtsiegel",
        "Drehmoment (N·m)"
      ]
    ]
  },
  "MEC-007": {
    "name": "Der fallende Stein",
    "intro": "Im Treppenturm des Arkanums zieht ein schmaler Lichtschacht über mehrere Stockwerke hinab. An seinen Wänden schweben silberne Marken, die jede Sekunde gemeinsam aufglimmen. Am oberen Sims hält eine blasse Rune zwei kleine Steine fest, einen aus schwarzem Schiefer und einen aus hellem Marmor. Mutter Wispel legt zwei Finger auf das Freigabesiegel. Beide Steine lösen sich im gleichen Augenblick. Erst wandern sie gemächlich an den Marken vorüber, dann immer schneller, bis zwei weiche Fanglichter am Fuß des Schachtes aufleuchten. Kein Stein erreicht sein Licht vor dem anderen. Aus dem Halbdunkel tritt Corvin Hale an das Geländer. „Die Erde ruft beide mit derselben Änderung ihrer Falldrift, sofern kein Wind und kein Widerstand dazwischenreden. Seht euch die Abstände der Lichtmarken an: Sie erzählen, wie lange die Erde bereits gerufen hat.“",
    "theory": "Beim freien Fall aus der Ruhe in konstantem Erdzug gilt s = ½·g·t² und v = g·t. Das Zeitsiegel t misst die Dauer seit dem Loslassen. Das Fallwegsiegel s wächst quadratisch, die Falldrift v linear. In der Lehrbank gilt g = 10 m/s², ohne Luftwiderstand.",
    "demo": "Der Fangring liegt 20 m tiefer. Nach einer Sekunde sind 5 m durchfallen; nach zwei Sekunden 20 m. Vergleiche die unterschiedlich langen Wege in gleichen Zeitabschnitten.",
    "exercise": "Stimme die Fangrune auf die richtige Fallzeit und die Falldrift beim Erreichen der Tiefenmarke ab. Die Zeitwahl beschreibt den Versuch; sie verändert nicht den Erdzug.",
    "hints": [
      "Die Fallstrecke wächst nicht gleichmäßig mit der Zeit.",
      "Multipliziere das Quadrat des Zeitsiegels mit der Hälfte des Erdzugmaßes.",
      "Aus s=5·t² folgt t=√(s/5). Die Falldrift ist dann v=10·t."
    ],
    "book": "Freier Fall aus Ruhe: s=½gt², v=gt. Ohne Luftwiderstand ist die Fallbeschleunigung bei gleichem Ort unabhängig von der Masse. Bei konstantem g wächst der Weg quadratisch in der Zeit; die Falldrift wächst linear. Das Schwerefeld steht thematisch mit der Veränderung von Kräften in Verbindung; diese Lehrbank verändert keine Zauberparameter.",
    "limit": "Homogenes Schwerefeld, Start aus Ruhe, keine Luftreibung. Vereinfachtes Lehrmaß g=10 m/s². Nach Erreichen des Fangrings endet der Fall; berechnete größere Wege sind nur hypothetische freie Fallwerte.",
    "level": 2,
    "designLearningGoal": "Freier Fall und Schwerebeschleunigung",
    "relatedEffectIds": [
      "schwerefeld"
    ],
    "source": "Entscheidung 46; Mechanica-Sprachvertrag; klassische Mechanik im idealisierten Lehrmodell. Externe Fachprüfung ausstehend.",
    "disciplineId": "Mechanica",
    "leadMentorId": "npc_mutter-wispel",
    "deputyMentorId": "npc_magister-corvin-hale",
    "revision": "w17b-local-003",
    "taskId": "MEC-007",
    "learningGoalId": "MEC-007-goal",
    "runeKey": [
      [
        "s",
        "Fallwegsiegel",
        "Fallstrecke (m)"
      ],
      [
        "t",
        "Zeitsiegel",
        "Zeit (s)"
      ],
      [
        "g",
        "Erdzugmaß",
        "Beschleunigung (m/s²)"
      ],
      [
        "v",
        "Falldrift",
        "Geschwindigkeit nach unten (m/s)"
      ]
    ]
  },
  "MEC-008": {
    "name": "Die Flugbahn des Geschosses",
    "intro": "Über der kreisrunden Übungsarena des Arkanums spannt sich eine Kuppel aus mattem Glas. In der Mitte schweben kleine Lichtkörner über einer bronzenen Startschale, und aus dem Boden wachsen dünne Messstäbe wie Schilf. Liora Vane hat ihnen für heute eine harmlose Lichtspur verliehen: Jede Bewegung hinterlässt einen goldenen Faden, ehe das Korn im Bodenlicht verlischt. Mutter Wispel lässt eines seitwärts treiben; sofort senkt sich sein Faden in einem Bogen. Ein zweites erhält vor dem Loslösen einen aufwärts gerichteten Impuls. Es steigt über die ersten Marken hinweg, wendet sich in stiller Höhe und sinkt wieder. Corvin Hale schiebt einen leuchtenden Ring auf einen Messstab. „Wir suchen keinen stärkeren Zauber. Wir suchen eine Bahn, die durch diese Öffnung führt. Lest ihren Seitenschritt und ihren Aufstieg getrennt, und ihr werdet sehen, wie beide vom selben Zeitsiegel geführt werden.“",
    "theory": "Das Lichtkorn ist ein idealisiertes frei fliegendes Lehrteilchen. Nach der einmaligen Startumlenkung gilt x=vₓ·t, y=y₀+vᵧ·t−½·g·t². Der Seitenschritt bleibt gleichmäßig, während der Erdzug die Aufwärtsdrift fortlaufend verringert. Am höchsten Punkt ist nur die senkrechte Drift null. Die Lehrbank nutzt g=10 m/s² und endet am Bodenlicht.",
    "demo": "Lass das Korn aus 5 m Höhe mit 4 m/s seitwärts und 10 m/s aufwärts starten. Nach einer Sekunde befindet es sich bei x=4 m und y=10 m. Variiere nur die Seitendrift, dann nur die Aufwärtsdrift und beobachte den Lichtfaden.",
    "exercise": "Führe das harmlose Lichtkorn durch die Ringtafel. Wähle die beiden Anfangstempi. Die Ringöffnung reicht einen Meter über und unter die Zielhöhe; das Korn darf vorher nicht den Boden berühren.",
    "hints": [
      "Seitendrift und Aufwärtsdrift erfüllen unterschiedliche Aufgaben.",
      "Bestimme zuerst die Zeit bis zur Ringtafel aus ihrer seitlichen Entfernung und der Seitendrift.",
      "Setze t=x/vₓ in y=y₀+vᵧ·t−5·t² ein. Vergleiche die Höhe mit der Öffnung; akzeptiert werden auch andere passende Bahnen."
    ],
    "book": "Die idealisierte Wurfbewegung ist eine Überlagerung gleichförmiger horizontaler und gleichmäßig beschleunigter vertikaler Bewegung. Ohne Luftwiderstand ergibt sich bei nichtverschwindender horizontaler Drift eine Parabel. Ein einmaliger Impuls kann die Anfangsdrift ändern, danach bestimmt das Schwerefeld die Bahn. Die Übung erläutert das Prinzip einer Umlenkung, ohne reale Kampfdaten, Reichweiten oder Zauberregeln festzulegen.",
    "limit": "Harmloses Lichtteilchen im Lehrmodell; gleichförmiger Erdzug, kein Wind, keine Luftreibung, keine weiteren Impulse nach dem Start, keine Kollisionen außer Boden und Prüföffnung. Schematische Darstellung, keine Kampf- oder Zielerfassungsengine.",
    "level": 3,
    "designLearningGoal": "Geschossbahn und Richtungsänderung",
    "relatedEffectIds": [
      "umlenkfeld"
    ],
    "source": "Entscheidung 46; Mechanica-Sprachvertrag; klassische Mechanik im idealisierten Lehrmodell. Externe Fachprüfung ausstehend.",
    "disciplineId": "Mechanica",
    "leadMentorId": "npc_mutter-wispel",
    "deputyMentorId": "npc_magister-corvin-hale",
    "revision": "w17b-local-003",
    "taskId": "MEC-008",
    "learningGoalId": "MEC-008-goal",
    "runeKey": [
      [
        "x",
        "Seitensiegel",
        "Horizontale Position (m)"
      ],
      [
        "y",
        "Höhensiegel",
        "Vertikale Position (m)"
      ],
      [
        "y₀",
        "Ursprungshöhe",
        "Starthöhe (m)"
      ],
      [
        "vₓ",
        "Seitendrift",
        "Horizontale Geschwindigkeit (m/s)"
      ],
      [
        "vᵧ",
        "Aufwärtsdrift",
        "Vertikale Anfangsgeschwindigkeit (m/s)"
      ],
      [
        "t",
        "Zeitsiegel",
        "Zeit (s)"
      ],
      [
        "g",
        "Erdzugmaß",
        "Fallbeschleunigung (m/s²)"
      ]
    ]
  },
  "MEC-009": {
    "name": "Der Stoß des Titanen",
    "designLearningGoal": "Impulsübertragung und Rückstoß",
    "relatedEffectIds": [
      "kraftstoss",
      "005"
    ],
    "intro": "Durch die Fenster der Lehrhalle fällt ein Streifen Abendgold auf zwei blank polierte Messingschienen. Mutter Wispel hat darauf einen kleinen Wagen mit einem Kopf aus schwarzem Basalt gesetzt. Sein Gegenstück trägt einen silbernen Fangring. Mit einem dumpfen Klacken rasten beide Wagen aneinander, als Wispel den ersten losschickt. Blaue Lichtfäden ziehen hinter ihnen her; die vereinten Wagen rollen gemächlicher weiter. Auf einer zweiten Schiene ruht ein Sockel mit einer federnden Kugel. Die Meisterin löst die Halterune: Die Kugel gleitet nach rechts, der Sockel weicht nach links. „Ein Stoß hinterlässt immer eine Geschichte auf beiden Seiten“, murmelt sie und hält euch die Messrolle hin. Corvin Hale zieht einen goldenen Pfeil in jede Bewegungsrichtung.",
    "theory": "Das Schwungsiegel I (in den Scholien Impuls p) ist Masse mal Drift mit Richtung. Auf der abgeschlossenen Lehrschiene bleibt die Summe der Schwungsiegel erhalten. Eine ausgeglichene Kraftbilanz bedeutet gleichbleibende Drift, nicht Stillstand. Das Kraftsiegel F bestimmt zusammen mit der Masse die Driftänderung a; eine Kraft über eine Zeitspanne verändert den Impuls. Kraft und Gegenkraft wirken auf unterschiedliche Körper. Beim Zusammenrasten wird ein Teil der Bewegungsenergie in innere Energie umgewandelt; beim Abstoßen aus der Ruhe zeigen beide Schwungsiegel in Gegenrichtung.",
    "demo": "Kopple einen Wagen von 2 kg bei 6 m/s an einen ruhenden Wagen von 2 kg. Gemeinsam rollen sie mit 3 m/s. An der Abstoßbank gleitet eine Kugel von 2 kg mit 6 m/s nach rechts; ein Sockel von 1 kg muss mit 12 m/s nach links laufen.",
    "exercise": "Erprobe Trägheit, Beschleunigung, Gegenkraft und Rücklauf. Vergleiche an der Stoßbahn vollständige Kopplung mit dem ideal elastischen Stoß und prüfe Impuls- und Energiebilanz.",
    "hints": [
      "Betrachte zuerst die resultierende Kraft: Null bedeutet unveränderte Drift. Beim Stoß zählt das Schwungsiegel aller beteiligten Wagen, auch wenn einer ruht.",
      "Für konstante Masse gilt a = F/m, für konstante Beschleunigung v = v₀ + a·t. Die beiden Wechselwirkungskräfte sind gleich groß und entgegengesetzt; größere Masse bedeutet kleinere Driftänderung.",
      "Kopplung: gemeinsame Drift = (m₁u₁ + m₂u₂)/(m₁+m₂). Abstoß: beide Impulse addieren sich aus der Ruhe zu null. Elastisch: Impuls und kinetische Energie bleiben erhalten; die relative Annäherungsdrift kehrt ihr Vorzeichen um."
    ],
    "book": "Die Summe der Impulse bleibt in einem abgeschlossenen System erhalten. Ein vollkommen unelastischer Stoß führt zu gemeinsamer Drift; kinetische Energie bleibt dabei nicht vollständig erhalten. Rückstoß folgt aus derselben Bilanz. Die Lehrbank verdeutlicht Kraftstoß und Ätherischen Impuls, ohne ihre Kampfdaten zu ändern. Newtons Gesetze: Ohne resultierende Kraft bleibt die gerichtete Drift erhalten; bei konstanter Masse gilt F = m·a. Wechselwirkungskräfte sind gleich groß, entgegengesetzt gerichtet und greifen an verschiedenen Körpern an. Beim ideal elastischen Stoß bleibt zusätzlich die gesamte kinetische Energie erhalten.",
    "source": "Fachlicher Bezugsrahmen: klassische Mechanik; genehmigte Forschungszuordnung 46. Externe Fachprüfung ausstehend.",
    "limit": "Eindimensionale reibungsfreie Lehrschienen. Nur vorgegebene Kräfte wirken im Trägheits- und Beschleunigungsversuch; das jeweilige Stoß- oder Abstoßsystem ist längs der Lehrbahn abgeschlossen. Die vier Prüfstände sind unabhängige Versuche. Kein tatsächlicher Kampfimpuls.",
    "disciplineId": "Mechanica",
    "level": 3,
    "leadMentorId": "npc_mutter-wispel",
    "deputyMentorId": "npc_magister-corvin-hale",
    "revision": "w17b-local-003",
    "taskId": "MEC-009",
    "learningGoalId": "MEC-009-goal",
    "runeKey": [
      [
        "I (p)",
        "Schwungsiegel",
        "Impuls (kg·m/s)"
      ],
      [
        "m",
        "Massesiegel",
        "Masse (kg)"
      ],
      [
        "v",
        "Drift",
        "Geschwindigkeit mit Richtung (m/s)"
      ]
    ]
  },
  "MEC-010": {
    "name": "Die Brücke der Ingenieure",
    "designLearningGoal": "Statische Lastverteilung und Stabilität",
    "relatedEffectIds": [
      "pair:arkanschild:runenwall"
    ],
    "intro": "Unter einem Gewölbe aus dunklem Stein hat die Gilde einen Wasserlauf auf die Werkbank gesetzt. Türkise Lichtschuppen treiben zwischen seinen Ufern, über denen ein schmaler Eichensteg liegt. Mutter Wispel schiebt eine mit Bleikies gefüllte Frachtkiste zur Mitte. Unter den beiden Pfeilern glimmen Druckrunen auf; im Balken zieht sich ein dünner goldener Faden straff. Als sie die Kiste näher ans linke Ufer rollt, flammt dort die Prüfrune heller, während die andere verblasst. Neben dem Modell liegt ein knapp bemessener Vorrat an Fundamentplatten. „Der Rat zahlt nicht für eine Brücke, die nur hübsch aussieht. Und auch nicht für einen Berg unnötigen Steins. Gebt jedem Ufer, was es tragen muss.“ Corvin Hale zeichnet zwei Kraftpfeile in die feuchte Kreide auf der Tischkante.",
    "theory": "Eine ruhende Brücke trägt ihre Eigenlast und die Fracht über zwei Auflager. Die Summe der Auflagerkräfte entspricht der Gesamtlast; ihre Verteilung folgt dem Drehwuchtgleichgewicht. Das Drucksiegel eines Fundaments ist seine Kraft geteilt durch seine Fläche. Die Lehrbank prüft zusätzlich eine konservative obere Grenze der Biegewucht.",
    "demo": "Bei 10 m Spannweite, 200 N gleichmäßig verteilter Eigenlast und 400 N Fracht in 4 m Abstand links tragen die Pfeiler 340 N und 260 N. Mit 200 cm² je Fundament entstehen 17 und 13 kPa.",
    "exercise": "Platziere die Fracht auf einem der markierten Felder. Wähle beide Fundamentplatten unter Einhaltung von Druckgrenze, Flächenvorrat und Biegewuchtgrenze.",
    "hints": [
      "Die nähere Stütze trägt mehr von der Fracht. Beide tragen je die Hälfte des Eigengewichts.",
      "Bestimme die rechte Stützkraft aus der Drehwucht um die linke Stütze; ziehe sie von der Gesamtlast ab.",
      "Rechts R = G/2 + F·x/L, links G+F−R. Druck in kPa = 10·R/A bei cm². Prüfe die Gesamtfläche und die obere Biegewucht G·L/8 + F·x·(L−x)/L."
    ],
    "book": "Für einen einfach gelagerten Balken mit gleichmäßig verteilter Eigenlast und einer Einzellast ergeben sich die Auflagerreaktionen aus Kraft- und Momentengleichgewicht. Die Summe der Einzelmaxima der Biegemomente ist eine sichere obere Schranke, nicht zwingend das wirkliche Maximum. Die magische Analogie verbindet tragende Strukturen und Schutzwälle, ohne ihre Spielwerte abzuleiten.",
    "source": "Fachlicher Bezugsrahmen: klassische Mechanik; genehmigte Forschungszuordnung 46. Externe Fachprüfung ausstehend.",
    "limit": "Idealisiertes statisches Balkenmodell mit zwei Gelenklagern, keine Material-, Knick-, Schwingungs-, Ermüdungs- oder Bodenmechanikprüfung. Nicht als realer Bauplan verwendbar.",
    "disciplineId": "Mechanica",
    "level": 3,
    "leadMentorId": "npc_mutter-wispel",
    "deputyMentorId": "npc_magister-corvin-hale",
    "revision": "w17b-local-003",
    "taskId": "MEC-010",
    "learningGoalId": "MEC-010-goal",
    "runeKey": [
      [
        "R",
        "Stützsiegel",
        "Auflagerkraft (N)"
      ],
      [
        "x",
        "Lastort",
        "Abstand links (m)"
      ],
      [
        "L",
        "Spannsiegel",
        "Spannweite (m)"
      ],
      [
        "p",
        "Drucksiegel",
        "Druck (kPa)"
      ],
      [
        "M",
        "Drehwuchtsiegel",
        "Moment (N·m)"
      ]
    ]
  },
  "MEC-011": {
    "name": "Mechanische Kettenreaktion",
    "designLearningGoal": "Energieübertragung in mechanischen Ketten",
    "relatedEffectIds": [],
    "intro": "Beim Öffnen der schweren Werkstatttür klingt ein leises Rasseln aus der Ecke. Über einer kupfernen Bahn hängt ein Gewicht an einer Kette; darunter stehen ein Räderwerk, eine kleine Winde und ein Frachtschlitten. Wispel löst das Gewicht. Es sinkt, das Räderwerk setzt sich in Bewegung, und die Winde zieht den Schlitten ein Stück empor. Am rauen Lager kräuselt sich ein rötlicher Lichtfaden; eine Messrune zählt weniger Werk am Ausgang als am Eingang. Wispel hält den Mechanismus an und legt einen geölten Übertragungsring daneben. „Jede Maschine reicht etwas weiter. Manche lassen unterwegs einen Teil des Werks als Wärme zurück.“ Hale entfaltet eine Messrolle, auf der drei goldene Felder durch schmale Linien verbunden sind.",
    "theory": "Der fallende Speicherstein besitzt Lageenergie E=m·g·h. Das Übertragungswerk stellt den Anteil η·E als nutzbares Werk bereit. Die nachgeschaltete ideale Seilbank fordert F_Last/n und n·s; die Nutzarbeit bleibt F_Last·s. Energie, Kraft und Weg müssen gleichzeitig ausreichen.",
    "demo": "4 kg bei 2 m liefern beim Erdzugmaß 10 m/s² 80 J. Ein Übertragungswerk mit 75 % gibt 60 J weiter. Eine Last von 20 N um 2 m zu heben verlangt 40 J. Zwei tragende Stränge benötigen 10 N und 4 m Eingangsweg.",
    "exercise": "Wähle die Höhe des Speichersteins, das Übertragungswerk und die Seilführung. Halte den Werkvorrat, die Zuggrenze und den verfügbaren Weg ein.",
    "hints": [
      "Der Speicherstein liefert umso mehr Werk, je höher er hängt.",
      "Das Gütesiegel vermindert das verfügbare Werk. Die Seilbank tauscht Kraft gegen Weg.",
      "Prüfe η·m·g·h ≥ F·s, F/n ≤ Kraftgrenze und n·s ≤ Weggrenze. η als Anteil einsetzen."
    ],
    "book": "Mechanische Ketten übertragen und wandeln Energie. Wirkungsgrade multiplizieren sich bei aufeinanderfolgenden Verluststufen. Das Modell trennt einen begrenzten Werkvorrat vom idealen Übersetzer; seine Verlustenergie bleibt als nicht nutzbare Energie im Bilanzmodell erhalten.",
    "source": "Fachlicher Bezugsrahmen: klassische Mechanik; genehmigte Forschungszuordnung 46. Externe Fachprüfung ausstehend.",
    "limit": "Quasistatische, ideal gekoppelte Seilbank mit separat begrenzter Eingangskraft und Weg. Keine zeitaufgelöste Dynamik oder automatische Energie-/Manaerzeugung. Übertragungsgrade sind Lehrwerte.",
    "disciplineId": "Mechanica",
    "level": 3,
    "leadMentorId": "npc_mutter-wispel",
    "deputyMentorId": "npc_magister-corvin-hale",
    "revision": "w17b-local-003",
    "taskId": "MEC-011",
    "learningGoalId": "MEC-011-goal",
    "runeKey": [
      [
        "E",
        "Energiesiegel",
        "Energie (J)"
      ],
      [
        "η",
        "Gütesiegel",
        "Wirkungsgrad (Anteil)"
      ],
      [
        "n",
        "Tragschnurzahl",
        "Anzahl tragender Stränge"
      ],
      [
        "W",
        "Werksiegel",
        "Arbeit (J)"
      ]
    ]
  },
  "MEC-012": {
    "name": "Die Ätherische Hand",
    "designLearningGoal": "Kraft, Reichweite und Präzision der Ätherischen Hand",
    "relatedEffectIds": [
      "006"
    ],
    "intro": "Zwischen den hohen Regalen der Lehrhalle schwebt eine kleine gläserne Laterne über einer gravierten Steinplatte. In ihrem Inneren schlägt ein bläuliches Licht wie ein ruhiger Herzschlag. Wispel zieht einen kupfernen Handschuh über und bewegt zwei Finger; ein durchsichtiger Griff aus Äther umfasst die Laterne. Doch auf dem direkten Weg zum Regal steht ein steinerner Dorn. Als der Griff sich ihm nähert, färbt sich die Grenzrune bernsteinfarben. Wispel hebt die Laterne erst nach oben und führt sie um den Dorn herum. Am Rand des Lehrkreises verblassen die Lichtfäden. „Kraft allein genügt nicht. Ihr könnt einen Krug zerschlagen, wenn ihr ihn fest genug packt, und ihn doch niemals an seinen Platz bringen.“ Hale setzt eine Messmarke an den Kreisrand.",
    "theory": "Die Lehrhand benötigt ausreichend Haltekraft gegen das Gewicht m·g, einen passenden Lehrgriff und einen vollständig freien Pfad innerhalb des markierten Reichweitenrasters. Die Grenzwerte sind rein didaktisch. Präzision wird hier durch die passende Griffweite und die Wegplanung dargestellt.",
    "demo": "Eine 2-kg-Laterne benötigt im Lehrmaß 20 N Haltekraft. Der Pfad zuerst quer trifft den Dorn bei (1,0); zuerst hoch und dann quer führt an ihm vorbei. Der Griff muss zur eingravierten Öffnung passen.",
    "exercise": "Wähle eine Pfadrolle, die Griffweite und die Haltekraft. Die Laterne muss den Zielpunkt erreichen, ohne den Dorn oder den Rand des Lehrkreises zu überschreiten.",
    "hints": [
      "Lies den ganzen Weg, nicht nur den Zielpunkt.",
      "Das Kraftsiegel muss mindestens m·g als verfügbaren Kraftvorrat bereitstellen; der Lehrgriff muss genau zur Öffnung passen.",
      "Lies die Dornkoordinate. Prüfe jeden der drei Pfade Feld für Feld und halte den verfügbaren Kraftvorrat F zwischen Gewicht und zulässiger Obergrenze."
    ],
    "book": "Die Gewichtskraft einer ruhenden Last ist m·g; eine gleich große aufwärts gerichtete Haltekraft gleicht sie aus. Die vereinfachte Rasteraufgabe trennt Kraftbudget, Reichweite und geometrische Erreichbarkeit. Sie erklärt die Ätherische Hand, ohne tatsächliche Reichweiten, Kosten, Kollisionsregeln oder Meisterschaftseffekte zu definieren.",
    "source": "Fachlicher Bezugsrahmen: klassische Mechanik; genehmigte Forschungszuordnung 46. Externe Fachprüfung ausstehend.",
    "limit": "Punktförmige Last im Raster, Lehrreichweite als Manhattan-Abstand, diskrete Lehrgriffweiten, angenommene Haltekraftgrenze. Kein dynamisches Greifen oder produktiver Zauberpfad.",
    "disciplineId": "Mechanica",
    "level": 4,
    "leadMentorId": "npc_mutter-wispel",
    "deputyMentorId": "npc_magister-corvin-hale",
    "revision": "w17b-local-003",
    "taskId": "MEC-012",
    "learningGoalId": "MEC-012-goal",
    "runeKey": [
      [
        "F",
        "Kraftsiegel",
        "Haltekraft (N)"
      ],
      [
        "m",
        "Massesiegel",
        "Masse (kg)"
      ],
      [
        "g",
        "Erdzugmaß",
        "Fallbeschleunigung (m/s²)"
      ]
    ]
  }
};
if(typeof module==='object')module.exports=data;else root.MechanicaLessons=data;
})(globalThis);
