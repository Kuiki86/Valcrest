(function(root){"use strict";
const data={
  "VIT-001": {
    "lesson": {
      "taskId": "VIT-001",
      "name": "Die erste Heilpflanze",
      "disciplineId": "Vitalis",
      "level": 1,
      "designLearningGoal": "Pflanzenwirkstoffe und Heilpflanzenbestimmung",
      "learningGoalId": "VIT-001-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_alt-druide-hesper-moos",
      "deputyMentorId": "npc_magister-varek-dunmoor",
      "mentorDisplay": "Hesper Moos · Vertretung: Varek Dunmoor",
      "intro": "Unter dem Glasdach des Lehrgartens hängt noch der Nebel des Morgens. Auf Hesper Moos’ Tisch liegen drei Blätter, beinahe gleich grün, aber mit verschiedenen Aderungen und Rändern. Der alte Druide dreht eines gegen das Licht und zeigt auf seine Blattstellung. Varek Dunmoor legt drei beschriftete Herbarrollen bereit; auf einer fehlen wichtige Merkmale. „Ein Wald schenkt euch viele Pflanzen, aber keine Gewissheit allein durch ihre Schönheit. Wer heilen will, muss zuerst sicher erkennen, was vor ihm wächst.“",
      "theory": "Pflanzen bilden vielfältige Stoffe, deren Wirkungen von Identität, Konzentration, Dosis und biologischem Zusammenhang abhängen. Eine Bestimmung verwendet unterscheidende Merkmale. Bei fehlenden Merkmalen bleibt die Zuordnung unsicher; eine sichere Anwendung folgt daraus nicht automatisch.",
      "demo": "Bestimmt eine Pflanze nie nur anhand eines Merkmals. Vergleicht Blattstellung, Rand, Wuchs und weitere sichere Merkmale. Dass eine Pflanze einen Stoff enthält, bedeutet noch nicht, dass er in jeder Menge oder Anwendung heilsam ist.",
      "exercise": "Ordnet die fiktiven Pflanzenkarten nach mehreren Merkmalen. Wenn zwei Karten passen, öffnet das zusätzliche Lehrfenster oder kennzeichnet die Probe als unbestimmt.",
      "hints": [
        "Lies alle vorhandenen Merkmale.",
        "Streiche nur widersprochene Karten.",
        "Suche ein unterscheidendes Merkmal; bleibt es unbekannt, kennzeichne die Unsicherheit."
      ],
      "book": "Heilpflanzenbestimmung verlangt mehrere zuverlässige Merkmale. Inhaltsstoff, Wirkung und sichere Anwendung sind getrennte Fragen.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Ausschließlich erfundene Pflanzen und Merkmalskarten; kein Sammel-, Verzehr- oder medizinischer Rat.",
      "runeKey": [],
      "gameDesign": "Fiktive Valcrest-Pflanzen mit Blatt-, Stängel-, Blüten- und Standortmerkmalen; dichotomer Schlüssel mit fehlenden Beobachtungen und Mehrdeutigkeit. Keine realen Heilrezepte.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Beobachten – vergleichen – beschreiben",
      "paragraphs": [
        [
          "Hesper Moos",
          "Bestimmt eine Pflanze nie nur anhand eines Merkmals. Vergleicht Blattstellung, Rand, Wuchs und weitere sichere Merkmale. Dass eine Pflanze einen Stoff enthält, bedeutet noch nicht, dass er in jeder Menge oder Anwendung heilsam ist."
        ],
        [
          "Varek Dunmoor",
          "Pflanzen bilden vielfältige Stoffe, deren Wirkungen von Identität, Konzentration, Dosis und biologischem Zusammenhang abhängen. Eine Bestimmung verwendet unterscheidende Merkmale. Bei fehlenden Merkmalen bleibt die Zuordnung unsicher; eine sichere Anwendung folgt daraus nicht automatisch."
        ],
        [
          "Hesper Moos",
          "Ordnet die fiktiven Pflanzenkarten nach mehreren Merkmalen. Wenn zwei Karten passen, öffnet das zusätzliche Lehrfenster oder kennzeichnet die Probe als unbestimmt."
        ]
      ],
      "question": "Was tut ihr, wenn zwei Pflanzen zu allen bisher beobachteten Merkmalen passen?",
      "choices": [
        "Die schönere als heilkräftig erklären.",
        "Beide ohne Prüfung verwenden.",
        "Weitere Merkmale prüfen oder die Identität offenlassen."
      ],
      "correct": 2,
      "explanation": "Weitere Merkmale prüfen oder die Identität offenlassen."
    }
  },
  "VIT-002": {
    "lesson": {
      "taskId": "VIT-002",
      "name": "Das Licht des Lebens",
      "disciplineId": "Vitalis",
      "level": 1,
      "designLearningGoal": "Licht und Lebensprozesse",
      "learningGoalId": "VIT-002-goal",
      "relatedEffectIds": [
        "heiligeslicht",
        "019"
      ],
      "leadMentorId": "npc_alt-druide-hesper-moos",
      "deputyMentorId": "npc_magister-varek-dunmoor",
      "mentorDisplay": "Hesper Moos · Vertretung: Varek Dunmoor",
      "intro": "Unter Hespers Laube ranken sich zwei Lehrpflanzen um schmale Silberstäbe. Durch die Scheiben fällt ein warmer Lichtstreifen auf das erste Blatt; über dem zweiten liegt ein Schattennetz. In der beschleunigten Messrune erscheinen winzige Zeichen für aufgenommene und abgegebene Stoffe. Hesper öffnet das Schattennetz halb und wartet, bis der grüne Zeiger steigt. „Das Licht ist Nahrung für das Werk, nicht selbst der Stoff, aus dem jedes Blatt gemacht ist.“",
      "theory": "Photosynthese lässt sich vereinfacht als 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂ mit Lichtenergie bilanzieren. Die Netto-Kohlenstoffaufnahme hängt von Photosynthese und Atmung ab. Lichtsteigerung ist nur bis zur Begrenzung durch andere Faktoren wirksam.",
      "demo": "Grüne Pflanzen nutzen Lichtenergie, um aus Kohlendioxid und Wasser organische Stoffe aufzubauen. Sauerstoff entsteht dabei als Produkt. Auch im Dunkeln betreiben lebende Pflanzen Zellatmung. Licht allein genügt nicht, wenn ein anderer notwendiger Faktor fehlt.",
      "exercise": "Stellt Licht, Wasser und Kohlendioxid in der virtuellen Laube ein. Vergleicht Bruttoaufnahme und Atmung bei Tag und Dunkelheit; erreicht das geforderte Nettowachstum ohne einen Faktor zu vernachlässigen.",
      "hints": [
        "Trenne Lichtenergie und Stoffbausteine.",
        "Vergleiche Aufbau und Abbau.",
        "Berechne den Nettozuwachs aus Bruttoassimilation minus Atmung."
      ],
      "book": "Photosynthese nutzt Lichtenergie zum Aufbau organischer Stoffe aus anorganischen Ausgangsstoffen. Pflanzen atmen ebenfalls; Wachstum hängt von mehreren Faktoren ab.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Vereinfachte Bilanz, fiktive Wachstumsraten, kein reales Pflanzenpflegeversprechen.",
      "runeKey": [
        [
          "P_net",
          "Lebenswerksiegel",
          "Nettoassimilation (Lehrmaß)"
        ]
      ],
      "gameDesign": "Wachstumsbank mit Licht-, Wasser- und CO₂-Faktoren, Atmung getrennt; Minimum-/Sättigungsmodell, Ziel-Nettoassimilation und Ressourcenlimit.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Beobachten – vergleichen – beschreiben",
      "paragraphs": [
        [
          "Hesper Moos",
          "Grüne Pflanzen nutzen Lichtenergie, um aus Kohlendioxid und Wasser organische Stoffe aufzubauen. Sauerstoff entsteht dabei als Produkt. Auch im Dunkeln betreiben lebende Pflanzen Zellatmung. Licht allein genügt nicht, wenn ein anderer notwendiger Faktor fehlt."
        ],
        [
          "Varek Dunmoor",
          "Photosynthese lässt sich vereinfacht als 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂ mit Lichtenergie bilanzieren. Die Netto-Kohlenstoffaufnahme hängt von Photosynthese und Atmung ab. Lichtsteigerung ist nur bis zur Begrenzung durch andere Faktoren wirksam."
        ],
        [
          "Hesper Moos",
          "Stellt Licht, Wasser und Kohlendioxid in der virtuellen Laube ein. Vergleicht Bruttoaufnahme und Atmung bei Tag und Dunkelheit; erreicht das geforderte Nettowachstum ohne einen Faktor zu vernachlässigen."
        ]
      ],
      "question": "Hören lebende Pflanzen bei Dunkelheit vollständig mit der Zellatmung auf?",
      "choices": [
        "Ja, wenn ihre Blätter grün sind.",
        "Nein.",
        "Ja, jede Stoffwechselreaktion endet."
      ],
      "correct": 1,
      "explanation": "Nein."
    }
  },
  "VIT-003": {
    "lesson": {
      "taskId": "VIT-003",
      "name": "Die Wurzeln der Erde",
      "disciplineId": "Vitalis",
      "level": 1,
      "designLearningGoal": "Wasseraufnahme und Wurzelfunktion",
      "learningGoalId": "VIT-003-goal",
      "relatedEffectIds": [
        "dornen"
      ],
      "leadMentorId": "npc_alt-druide-hesper-moos",
      "deputyMentorId": "npc_magister-varek-dunmoor",
      "mentorDisplay": "Hesper Moos · Vertretung: Varek Dunmoor",
      "intro": "In einem hohen, mit durchsichtigem Lehrboden gefüllten Gefäß liegt das Wurzelgeflecht einer kleinen Ranke offen. Feine goldene Fäden reichen in die dunklen Poren, wo blaue Wassermarken aufleuchten. Hesper berührt einen Seitenzweig des Wurzelbildes; die Ranke nimmt dort Wasser auf, während in einem überfluteten Vergleichsglas ein Atemsiegel verblasst. „Wurzeln sind weder bloße Trinkhalme noch Fesseln. Sie leben, verankern und suchen den Stoff, den die Pflanze braucht.“",
      "theory": "Wasseraufnahme hängt unter anderem von Wasserpotentialunterschieden, Wurzeloberfläche und Leitwegen ab. Mineralstoffaufnahme kann Energie benötigen. Im vereinfachten Lehrnetz sind erreichbare Bodenfelder, Wasser und Belüftung getrennte Bedingungen.",
      "demo": "Wurzeln nehmen Wasser und Mineralstoffe auf, verankern die Pflanze und brauchen selbst Sauerstoff für viele ihrer Lebensprozesse. Eine größere erreichbare Oberfläche kann helfen, doch Wasserstau kann Luft aus dem Boden verdrängen.",
      "exercise": "Legt das Wurzelnetz in die passenden Bodenzonen. Erreicht Wasser- und Mineralstofffelder, ohne alle Belüftungswege zu sperren.",
      "hints": [
        "Lies Wasser und Luft getrennt.",
        "Verfolge erreichbare Wurzelpfade.",
        "Wähle ein Netz, das alle benötigten Zonen erreicht und die Atemgrenze erfüllt."
      ],
      "book": "Wurzeln dienen Verankerung, Wasser- und Mineralstoffaufnahme. Ihre Funktion hängt von Bodenstruktur, Wasserverfügbarkeit und Belüftung ab.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Qualitatives fiktives Bodennetz, keine reale Bewässerungsempfehlung oder Dornenmechanik.",
      "runeKey": [],
      "gameDesign": "Raster mit trockenen, feuchten, sauerstoffarmen und mineralreichen Feldern; Wurzelpfade mit begrenzter Länge, Aufnahme- und Belüftungsziel.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Beobachten – vergleichen – beschreiben",
      "paragraphs": [
        [
          "Hesper Moos",
          "Wurzeln nehmen Wasser und Mineralstoffe auf, verankern die Pflanze und brauchen selbst Sauerstoff für viele ihrer Lebensprozesse. Eine größere erreichbare Oberfläche kann helfen, doch Wasserstau kann Luft aus dem Boden verdrängen."
        ],
        [
          "Varek Dunmoor",
          "Wasseraufnahme hängt unter anderem von Wasserpotentialunterschieden, Wurzeloberfläche und Leitwegen ab. Mineralstoffaufnahme kann Energie benötigen. Im vereinfachten Lehrnetz sind erreichbare Bodenfelder, Wasser und Belüftung getrennte Bedingungen."
        ],
        [
          "Hesper Moos",
          "Legt das Wurzelnetz in die passenden Bodenzonen. Erreicht Wasser- und Mineralstofffelder, ohne alle Belüftungswege zu sperren."
        ]
      ],
      "question": "Warum ist vollständig wassergefüllter Boden nicht automatisch optimal für jede Wurzel?",
      "choices": [
        "Die Sauerstoffversorgung kann eingeschränkt sein.",
        "Wasser besitzt keine Bedeutung für Pflanzen.",
        "Wurzeln bestehen nicht aus lebenden Zellen."
      ],
      "correct": 0,
      "explanation": "Die Sauerstoffversorgung kann eingeschränkt sein."
    }
  },
  "VIT-004": {
    "lesson": {
      "taskId": "VIT-004",
      "name": "Das Gewächshauslabor",
      "disciplineId": "Vitalis",
      "level": 2,
      "designLearningGoal": "Wachstumsbedingungen im Gewächshaus",
      "learningGoalId": "VIT-004-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_alt-druide-hesper-moos",
      "deputyMentorId": "npc_magister-varek-dunmoor",
      "mentorDisplay": "Hesper Moos · Vertretung: Varek Dunmoor",
      "intro": "Im Lehrgewächshaus des Arkanums öffnen sich kleine Fenster über drei gleichartigen Beeten. Warme Luft streicht aus einem, während eine Wasserleitrinne das zweite speist. Hesper dreht die Messrune am dritten Beet und zeigt, dass trotz heller Lampen kaum neue Blattzeichen entstehen. Varek legt die Protokolle der vergangenen Lehrtage nebeneinander. „Wer immer alles zugleich verändert, wird niemals erfahren, welcher Segen dem Saatgut gefehlt hat.“",
      "theory": "Ein kontrollierter Versuch verändert gezielt einen Faktor, hält andere Bedingungen gleich und vergleicht geeignete Wiederholungen. Das historische Wachstumsmodell kombiniert fiktive Faktorantworten; seine Werte sind Lehrwerte, keine echten optimalen Pflanzenbedingungen.",
      "demo": "Licht, Wasser, Temperatur und Nährstoffe beeinflussen das Wachstum. Zu wenig und zu viel können schaden; die günstigen Bereiche unterscheiden sich je nach Pflanzenart. Untersucht möglichst eine Änderung bei sonst gleichen Bedingungen.",
      "exercise": "Plant einen Vergleichsversuch und stellt anschließend die Gewächshausregler so ein, dass die Modellpflanze ihr Ziel erreicht. Begründet anhand der Messrolle, welcher Faktor zunächst begrenzte.",
      "hints": [
        "Vergleiche die Bedingungen beider Beete.",
        "Halte die übrigen Regler gleich.",
        "Verändere einen Faktor, protokolliere die Antwort und prüfe anschließend die Zielkombination."
      ],
      "book": "Wachstum ist multifaktoriell. Kontrollierte Experimente ermöglichen kausal besser begründete Vergleiche; ein gutes Modell nennt seine Grenzen.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Historische fiktive Parameter, keine Änderung der globalen Gartenengine oder Spielzeit.",
      "runeKey": [],
      "gameDesign": "Vorhandenes core.plant als historisches Lehrmodell wiederverwenden; vier Regler, Zielwachstum, Wasser-/Lichtbudget, Versuchsvergleich mit kontrollierter Variable.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Vorhersagen – erproben – erklären",
      "paragraphs": [
        [
          "Hesper Moos",
          "Licht, Wasser, Temperatur und Nährstoffe beeinflussen das Wachstum. Zu wenig und zu viel können schaden; die günstigen Bereiche unterscheiden sich je nach Pflanzenart. Untersucht möglichst eine Änderung bei sonst gleichen Bedingungen."
        ],
        [
          "Varek Dunmoor",
          "Ein kontrollierter Versuch verändert gezielt einen Faktor, hält andere Bedingungen gleich und vergleicht geeignete Wiederholungen. Das historische Wachstumsmodell kombiniert fiktive Faktorantworten; seine Werte sind Lehrwerte, keine echten optimalen Pflanzenbedingungen."
        ],
        [
          "Hesper Moos",
          "Plant einen Vergleichsversuch und stellt anschließend die Gewächshausregler so ein, dass die Modellpflanze ihr Ziel erreicht. Begründet anhand der Messrolle, welcher Faktor zunächst begrenzte."
        ]
      ],
      "question": "Warum soll in einem Vergleichsversuch zunächst nur ein Faktor geändert werden?",
      "choices": [
        "Damit nie mehrere Faktoren wichtig sind.",
        "Damit eine einzige Pflanze alle Arten vertritt.",
        "Damit Unterschiede besser diesem Faktor zugeordnet werden können."
      ],
      "correct": 2,
      "explanation": "Damit Unterschiede besser diesem Faktor zugeordnet werden können."
    }
  },
  "VIT-005": {
    "lesson": {
      "taskId": "VIT-005",
      "name": "Der Kreislauf der Natur",
      "disciplineId": "Vitalis",
      "level": 2,
      "designLearningGoal": "Stoffkreisläufe und Ökosysteme",
      "learningGoalId": "VIT-005-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_alt-druide-hesper-moos",
      "deputyMentorId": "npc_magister-varek-dunmoor",
      "mentorDisplay": "Hesper Moos · Vertretung: Varek Dunmoor",
      "intro": "Auf einem runden Steintisch wächst ein winziges Lehrtal aus Moos, Wasseradern und gezeichneten Tieren. Ein fallendes Blatt löst sich in kleine Stoffmarken auf, die über den Boden in eine junge Pflanze zurückkehren. Über dem Tal scheint eine goldene Lichtscheibe; Wärmezeichen verlassen den äußeren Ring. Hesper zeigt auf die verschiedenen Pfeile. „Die Stoffe können wiederkehren. Das Werk des Lichts muss dennoch immer neu in das Tal gelangen.“",
      "theory": "Materie durchläuft biogeochemische Kreisläufe. Energie fließt durch Ökosysteme und wird bei Umwandlungen teilweise als Wärme abgegeben. Produzenten, Konsumenten und Destruenten erfüllen unterschiedliche Rollen; ein Stoffkreislauf ist kein Energiekreislauf mit verlustfreier Rückgewinnung.",
      "demo": "Pflanzen bauen organische Stoffe auf, andere Organismen nutzen sie, und Zersetzer führen viele Stoffbausteine zurück. Die Beziehungen sind ein Netz, keine einzige gerade Nahrungskette.",
      "exercise": "Schließt im Lehrtal die fehlenden Stoffwege und setzt die externe Energiequelle ein. Prüft, welche Folgen das Entfernen eines Zersetzers für die vorgegebenen Bilanzfelder hat.",
      "hints": [
        "Verfolge die zwei Arten von Pfeilen getrennt.",
        "Schließe Stoffwege zu Kreisen.",
        "Erhalte externe Energiezufuhr und Abgabe; ergänze fehlende Stoffrückführung."
      ],
      "book": "Ökosysteme verbinden Stoffkreisläufe mit Energiefluss. Zersetzer tragen zur Rückführung von Stoffen bei; Energie muss neu zugeführt werden.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Diskretes Stoffnetz, keine vollständige Ökosystemdynamik oder reale Populationsprognose.",
      "runeKey": [],
      "gameDesign": "Ökosystemgraph mit Stoff- und getrennten Energiepfeilen; Knotenrollen, Stoffkreislauf, externe Energie und Wärmeabgabe prüfen; Störszenario.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Vorhersagen – erproben – erklären",
      "paragraphs": [
        [
          "Hesper Moos",
          "Pflanzen bauen organische Stoffe auf, andere Organismen nutzen sie, und Zersetzer führen viele Stoffbausteine zurück. Die Beziehungen sind ein Netz, keine einzige gerade Nahrungskette."
        ],
        [
          "Varek Dunmoor",
          "Materie durchläuft biogeochemische Kreisläufe. Energie fließt durch Ökosysteme und wird bei Umwandlungen teilweise als Wärme abgegeben. Produzenten, Konsumenten und Destruenten erfüllen unterschiedliche Rollen; ein Stoffkreislauf ist kein Energiekreislauf mit verlustfreier Rückgewinnung."
        ],
        [
          "Hesper Moos",
          "Schließt im Lehrtal die fehlenden Stoffwege und setzt die externe Energiequelle ein. Prüft, welche Folgen das Entfernen eines Zersetzers für die vorgegebenen Bilanzfelder hat."
        ]
      ],
      "question": "Zirkuliert Energie im Ökosystem genauso wie ein Stoffkreislauf?",
      "choices": [
        "Ja, wenn keine Tiere vorhanden sind.",
        "Nein, sie wird laufend zugeführt und als Wärme abgegeben.",
        "Ja, sie wird verlustfrei immer wieder verwendet."
      ],
      "correct": 1,
      "explanation": "Nein, sie wird laufend zugeführt und als Wärme abgegeben."
    }
  },
  "VIT-006": {
    "lesson": {
      "taskId": "VIT-006",
      "name": "Der unsichtbare Stofftransport",
      "disciplineId": "Vitalis",
      "level": 2,
      "designLearningGoal": "Diffusion, Osmose und Stofftransport",
      "learningGoalId": "VIT-006-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_alt-druide-hesper-moos",
      "deputyMentorId": "npc_magister-varek-dunmoor",
      "mentorDisplay": "Hesper Moos · Vertretung: Varek Dunmoor",
      "intro": "Auf einer Glasbank trennt eine dünne schimmernde Haut zwei Flüssigkeitsfelder. Hesper gibt im Lehrbild auf eine Seite viele blaue Stoffzeichen. Einige verteilen sich durch einen offenen Kanal; in einer zweiten Kammer dürfen nur Wasserzeichen die Trennhaut passieren. Der Pegel verschiebt sich. Varek hält die beiden Skizzen nebeneinander. „Nicht jede Tür lässt dieselben Wanderer hindurch. Nennt zuerst, was die Haut passieren darf.“",
      "theory": "Diffusion folgt unter einfachen Bedingungen einem Konzentrationsgradienten. Osmose folgt Unterschieden im chemischen Potential des Wassers; bei gleichem Druck und geeigneter idealisierter Membran wandert Wasser netto zur Seite mit höherer Konzentration nicht durchlässiger gelöster Stoffe. Ein Gegendruck kann den Nettofluss ausgleichen.",
      "demo": "Teilchen bewegen sich zufällig. Bei einem Konzentrationsgefälle ergibt sich im einfachen Diffusionsmodell netto ein Transport von hoher zu niedriger Konzentration. Bei Osmose ist die Bewegung des Lösungsmittels durch eine selektiv durchlässige Membran entscheidend.",
      "exercise": "Vergleicht freie Diffusion und zwei Membranen. Stellt die zulässigen Kanäle so ein, dass sich das gewünschte Stoffprofil ergibt; sagt voraus, in welche Richtung Wasser netto wandert.",
      "hints": [
        "Prüfe, welche Teilchen durch die Haut dürfen.",
        "Vergleiche Konzentrationen und Druck.",
        "Wähle die erlaubten Transportwege und bestimme die Nettorichtung."
      ],
      "book": "Diffusion und Osmose sind passive Transportvorgänge; Membrandurchlässigkeit entscheidet, welche Stoffe sich wie verteilen.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Idealisierte gleich temperierte Kammern, keine realen Zellen oder medizinische Flüssigkeitsbehandlung.",
      "runeKey": [
        [
          "c",
          "Essenzmaß",
          "Konzentration"
        ],
        [
          "V",
          "Raumsiegel",
          "Volumen"
        ]
      ],
      "gameDesign": "Zwei virtuelle Kammern mit Teilchenzahlen, Volumina und selektiven Membranen; diskrete Diffusionsschritte, qualitative Osmose und Druckgegenwirkung getrennt.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Vorhersagen – erproben – erklären",
      "paragraphs": [
        [
          "Hesper Moos",
          "Teilchen bewegen sich zufällig. Bei einem Konzentrationsgefälle ergibt sich im einfachen Diffusionsmodell netto ein Transport von hoher zu niedriger Konzentration. Bei Osmose ist die Bewegung des Lösungsmittels durch eine selektiv durchlässige Membran entscheidend."
        ],
        [
          "Varek Dunmoor",
          "Diffusion folgt unter einfachen Bedingungen einem Konzentrationsgradienten. Osmose folgt Unterschieden im chemischen Potential des Wassers; bei gleichem Druck und geeigneter idealisierter Membran wandert Wasser netto zur Seite mit höherer Konzentration nicht durchlässiger gelöster Stoffe. Ein Gegendruck kann den Nettofluss ausgleichen."
        ],
        [
          "Hesper Moos",
          "Vergleicht freie Diffusion und zwei Membranen. Stellt die zulässigen Kanäle so ein, dass sich das gewünschte Stoffprofil ergibt; sagt voraus, in welche Richtung Wasser netto wandert."
        ]
      ],
      "question": "Was passiert bei Osmose, wenn die Membran nur Wasser passieren lässt und sonst gleiche Druckbedingungen gelten?",
      "choices": [
        "Wasser wandert netto zur Seite mit höherer Konzentration nicht durchlässiger Stoffe.",
        "Der nicht durchlässige Stoff passiert die Membran ungehindert.",
        "Alle Teilchen stehen still."
      ],
      "correct": 0,
      "explanation": "Wasser wandert netto zur Seite mit höherer Konzentration nicht durchlässiger Stoffe."
    }
  },
  "VIT-007": {
    "lesson": {
      "taskId": "VIT-007",
      "name": "Die Zelle des Lebens",
      "disciplineId": "Vitalis",
      "level": 2,
      "designLearningGoal": "Zellstruktur und Abgrenzung lebender Materie",
      "learningGoalId": "VIT-007-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_alt-druide-hesper-moos",
      "deputyMentorId": "npc_magister-varek-dunmoor",
      "mentorDisplay": "Hesper Moos · Vertretung: Varek Dunmoor",
      "intro": "Auf Hespers Tisch liegt eine durchscheinende Blattrolle. Eine Vergrößerungsrune macht aus ihr ein Mosaik kleiner Kammern. Jede besitzt einen sichtbaren Rand; in einigen liegen grüne Lichtkörper, in anderen nicht. Varek legt das gezeichnete Innere einer Tierzelle daneben und zeigt auf Gemeinsamkeiten. „Nicht jedes grüne Korn ist ein eigenes Lebewesen. Und nicht jede lebende Zelle trägt das gleiche Werkzeug in sich.“",
      "theory": "Zellmembranen grenzen ein System ab und regulieren Austausch. Organellen übernehmen Funktionen; Chloroplasten ermöglichen Photosynthese in geeigneten Pflanzenzellen, Mitochondrien sind wichtige Orte der Zellatmung in eukaryotischen Zellen. Leben lässt sich nicht durch ein einziges sichtbares Merkmal definieren.",
      "demo": "Zellen sind grundlegende Einheiten lebender Organismen. Zellmembran, Stoffwechsel und Erbinformation gehören zu wichtigen Merkmalen; eukaryotische Zellen besitzen typischerweise einen Zellkern, Bakterien keinen membranumhüllten Kern. Pflanzliche und tierische Zellen unterscheiden sich in bestimmten Strukturen.",
      "exercise": "Baut zwei Zellbilder aus passenden Organellkarten. Verbindet jede Struktur mit ihrer Aufgabe und kennzeichnet Aussagen, die für eine andere Zellart nicht allgemein gelten.",
      "hints": [
        "Beginne mit Membran und Erbinformation.",
        "Unterscheide typische Zelltypen.",
        "Ordne nur die für den jeweiligen Lehrzelltyp passenden Strukturen und Funktionen zu."
      ],
      "book": "Zellen sind funktionale Grundeinheiten des Lebens. Zelltypen teilen grundlegende Eigenschaften und besitzen unterschiedliche spezialisierte Strukturen.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Schematische Standardzelltypen mit benannten Ausnahmen; keine Diagnose von Gewebe.",
      "runeKey": [],
      "gameDesign": "Zellbaukasten für Pflanzen-, Tier- und einfache Bakterienzelle; Membran, Struktur und Funktion zuordnen, unzulässige Verallgemeinerungen erkennen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Vorhersagen – erproben – erklären",
      "paragraphs": [
        [
          "Hesper Moos",
          "Zellen sind grundlegende Einheiten lebender Organismen. Zellmembran, Stoffwechsel und Erbinformation gehören zu wichtigen Merkmalen; eukaryotische Zellen besitzen typischerweise einen Zellkern, Bakterien keinen membranumhüllten Kern. Pflanzliche und tierische Zellen unterscheiden sich in bestimmten Strukturen."
        ],
        [
          "Varek Dunmoor",
          "Zellmembranen grenzen ein System ab und regulieren Austausch. Organellen übernehmen Funktionen; Chloroplasten ermöglichen Photosynthese in geeigneten Pflanzenzellen, Mitochondrien sind wichtige Orte der Zellatmung in eukaryotischen Zellen. Leben lässt sich nicht durch ein einziges sichtbares Merkmal definieren."
        ],
        [
          "Hesper Moos",
          "Baut zwei Zellbilder aus passenden Organellkarten. Verbindet jede Struktur mit ihrer Aufgabe und kennzeichnet Aussagen, die für eine andere Zellart nicht allgemein gelten."
        ]
      ],
      "question": "Besitzt jede lebende Zelle einen membranumhüllten Zellkern?",
      "choices": [
        "Ja, ohne Ausnahme.",
        "Nein, keine Zelle besitzt einen Kern.",
        "Nein, zum Beispiel Bakterien nicht."
      ],
      "correct": 2,
      "explanation": "Nein, zum Beispiel Bakterien nicht."
    }
  },
  "VIT-008": {
    "lesson": {
      "taskId": "VIT-008",
      "name": "Der Atem der Lebenskraft",
      "disciplineId": "Vitalis",
      "level": 3,
      "designLearningGoal": "Atmung und Energieversorgung",
      "learningGoalId": "VIT-008-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_alt-druide-hesper-moos",
      "deputyMentorId": "npc_magister-varek-dunmoor",
      "mentorDisplay": "Hesper Moos · Vertretung: Varek Dunmoor",
      "intro": "In einer großen Glaslinse erscheinen die Zellen eines gezeichneten Tieres wie kleine Werkstätten. Hesper lässt Sauerstoffzeichen und organische Stoffmarken an ihren Rand gelangen. In der Tiefe leuchten kurze Werkpulse auf; Kohlendioxid- und Wärmemarken verlassen die Zelle. Varek schließt im Modell eine Sauerstoffader und beobachtet den sinkenden Ertrag des Lehrwegs. „Der Atem trägt nicht die ganze Kraft ins Blut. Er bringt einen Partner für ein Werk, das erst in den Zellen vollendet wird.“",
      "theory": "Die vereinfachte Gesamtbilanz der aeroben Glucoseverwertung lautet C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O. Die Energie wird teilweise in ATP-gekoppelten Prozessen nutzbar. Andere Stoffwechselwege existieren; die Ausbeute ist nicht universell konstant.",
      "demo": "Atmen als Gasaustausch und Zellatmung als biochemischer Prozess sind verschieden. Bei aerober Zellatmung wird aus organischen Stoffen mit Sauerstoff nutzbare chemische Energie gewonnen; ein Teil wird als Wärme abgegeben.",
      "exercise": "Führt den virtuellen Zellen passende Stoffmarken zu, bilanziert Produkte und Werkvorrat. Findet die begrenzende Eingangsgröße, wenn ein Partner knapp wird.",
      "hints": [
        "Unterscheide Gasaustausch und Zellvorgang.",
        "Vergleiche die benötigten Stoffmengen.",
        "Bestimme den begrenzenden Reaktionspartner und bilanziere Produkte und Energie."
      ],
      "book": "Zellatmung wandelt chemische Energie organischer Stoffe in nutzbare Formen und Wärme um; Gasaustausch unterstützt den Stofftransport.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Vereinfachte aerobe Bilanz; alternative Stoffwechselwege nicht simuliert, keine klinische Anwendung.",
      "runeKey": [
        [
          "n",
          "Stoffmengensiegel",
          "Stoffmenge (mol)"
        ],
        [
          "E",
          "Energiesiegel",
          "Energie"
        ]
      ],
      "gameDesign": "Abstrakte aerobe Stoffbilanz, limitierende Glucose-/Sauerstoffmarken, Produkt- und Energiezeichen; keine echten Dosis- oder medizinischen Werte.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Modell anwenden – verknüpfen – begründen",
      "paragraphs": [
        [
          "Hesper Moos",
          "Atmen als Gasaustausch und Zellatmung als biochemischer Prozess sind verschieden. Bei aerober Zellatmung wird aus organischen Stoffen mit Sauerstoff nutzbare chemische Energie gewonnen; ein Teil wird als Wärme abgegeben."
        ],
        [
          "Varek Dunmoor",
          "Die vereinfachte Gesamtbilanz der aeroben Glucoseverwertung lautet C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O. Die Energie wird teilweise in ATP-gekoppelten Prozessen nutzbar. Andere Stoffwechselwege existieren; die Ausbeute ist nicht universell konstant."
        ],
        [
          "Hesper Moos",
          "Führt den virtuellen Zellen passende Stoffmarken zu, bilanziert Produkte und Werkvorrat. Findet die begrenzende Eingangsgröße, wenn ein Partner knapp wird."
        ]
      ],
      "question": "Ist der Atemluftstrom selbst schon die gesamte Zellenergie?",
      "choices": [
        "Ja, Sauerstoff wird unverändert zu ATP.",
        "Nein, der Stoffwechsel setzt chemische Energie um.",
        "Ja, Luft allein ist die Energiequelle."
      ],
      "correct": 1,
      "explanation": "Nein, der Stoffwechsel setzt chemische Energie um."
    }
  },
  "VIT-009": {
    "lesson": {
      "taskId": "VIT-009",
      "name": "Das Gleichgewicht des Körpers",
      "disciplineId": "Vitalis",
      "level": 3,
      "designLearningGoal": "Homöostase und Erholung",
      "learningGoalId": "VIT-009-goal",
      "relatedEffectIds": [
        "natur_heilung"
      ],
      "leadMentorId": "npc_alt-druide-hesper-moos",
      "deputyMentorId": "npc_magister-varek-dunmoor",
      "mentorDisplay": "Hesper Moos · Vertretung: Varek Dunmoor",
      "intro": "Hesper öffnet ein rundes Lehrbild, in dem eine warme Körperzone von Adern und kleinen Regelsiegeln umgeben ist. Ein äußerer Kältering lässt den Wärmegrad sinken; darauf reagieren im Modell mehrere Ausgleichszeichen. Sobald der Zielbereich erreicht ist, beruhigen sie sich. Varek setzt eine zweite Störung ein, doch Hesper hält die Heilrune zurück. „Nicht jede Abweichung verlangt den größten Zauber. Der Körper besitzt eigene Wege, und auch sie haben Grenzen.“",
      "theory": "Negative Rückkopplung wirkt einer Abweichung von einem Sollbereich entgegen. Sensor, Verarbeitung und Effektor sind funktionale Teile eines Regelkreises. Übersteuerung und Verzögerung können die Regelung verschlechtern; echte Körperregulation ist komplexer als unser Lehrbild.",
      "demo": "Lebende Organismen halten manche innere Größen innerhalb geeigneter Bereiche. Rückmeldungen können eine Abweichung mindern. Erholung braucht Zeit und Ressourcen; nicht jede Änderung kann durch eine einzelne Gegenwirkung behoben werden.",
      "exercise": "Stellt im virtuellen Regelkreis eine Rückmeldung und begrenzte Ausgleichsstufen ein. Führt den Modellwert nach einer Störung zurück ins Band, ohne die Gegengrenze zu überschreiten.",
      "hints": [
        "Lies den Sollbereich.",
        "Bestimme das Vorzeichen der Abweichung.",
        "Wähle eine begrenzte Gegenwirkung und prüfe den nächsten Zeitschritt."
      ],
      "book": "Homöostase bezeichnet dynamische Regulation innerer Bedingungen, keine starre Unveränderlichkeit. Negative Rückkopplung kann Abweichungen vermindern.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Reine fiktive Regelgröße, keine medizinische Dosierung, Diagnose oder Therapie; keine Änderung von Heilzaubern.",
      "runeKey": [],
      "gameDesign": "Fiktiver dimensionsloser Homöostasewert mit Störimpulsen, diskreten Rückmelde- und Ausgleichsstufen, Zeitverlauf, Stabilität und Ressourcenlimit.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Modell anwenden – verknüpfen – begründen",
      "paragraphs": [
        [
          "Hesper Moos",
          "Lebende Organismen halten manche innere Größen innerhalb geeigneter Bereiche. Rückmeldungen können eine Abweichung mindern. Erholung braucht Zeit und Ressourcen; nicht jede Änderung kann durch eine einzelne Gegenwirkung behoben werden."
        ],
        [
          "Varek Dunmoor",
          "Negative Rückkopplung wirkt einer Abweichung von einem Sollbereich entgegen. Sensor, Verarbeitung und Effektor sind funktionale Teile eines Regelkreises. Übersteuerung und Verzögerung können die Regelung verschlechtern; echte Körperregulation ist komplexer als unser Lehrbild."
        ],
        [
          "Hesper Moos",
          "Stellt im virtuellen Regelkreis eine Rückmeldung und begrenzte Ausgleichsstufen ein. Führt den Modellwert nach einer Störung zurück ins Band, ohne die Gegengrenze zu überschreiten."
        ]
      ],
      "question": "Was kennzeichnet negative Rückkopplung?",
      "choices": [
        "Die Wirkung mindert die auslösende Abweichung.",
        "Die Wirkung verstärkt immer die Abweichung.",
        "Es gibt keinerlei Messung."
      ],
      "correct": 0,
      "explanation": "Die Wirkung mindert die auslösende Abweichung."
    }
  },
  "VIT-010": {
    "lesson": {
      "taskId": "VIT-010",
      "name": "Die Sprache der Nerven",
      "disciplineId": "Vitalis",
      "level": 3,
      "designLearningGoal": "Signalübertragung in Nervenzellen",
      "learningGoalId": "VIT-010-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_alt-druide-hesper-moos",
      "deputyMentorId": "npc_magister-varek-dunmoor",
      "mentorDisplay": "Hesper Moos · Vertretung: Varek Dunmoor",
      "intro": "Ein silberner Faden liegt in einer Reihe kleiner leuchtender Kammern. Hesper berührt den Anfang mit einer harmlosen Prüfrune; ein kurzer Lichtimpuls wandert Kammer für Kammer weiter. Zwischen zwei Fäden bleibt ein schmaler Spalt, an dem in der Projektion kleine Botenzeichen erscheinen. Varek deutet auf ein bereits erloschenes Stück des Weges. „Die Botschaft reist, doch sie ist nicht derselbe wandernde Stein. Und die Übergänge haben ihre eigene Schrift.“",
      "theory": "Ein Aktionspotential besitzt im vereinfachten Modell eine Schwelle und eine anschließende Refraktärzeit. Reizstärke wird nicht allein durch größere Amplituden einzelner Aktionspotentiale codiert. Synapsen können Übertragung fördern oder hemmen.",
      "demo": "Nervenzellen übertragen Signale durch Änderungen ihres Membranpotentials. Ein Aktionspotential wird entlang der Faser weitergeleitet. An vielen Synapsen übertragen chemische Botenstoffe Signale; nicht alle Übergänge sind chemisch.",
      "exercise": "Baut einen virtuellen Signalweg aus leitenden Abschnitten und fördernden oder hemmenden Übergängen. Prüft die Ankunftszeit und ob ein weiterer Impuls innerhalb der Sperrzeit überhaupt weitergeleitet werden kann.",
      "hints": [
        "Trenne Schwelle und Stärke.",
        "Lies Leitungslaufzeit und Sperrzeit.",
        "Verfolge jedes Ereignis und prüfe, ob Schwelle und Zeitbedingung erfüllt sind."
      ],
      "book": "Nervensignale beruhen auf Membranpotentialänderungen und Übertragung an Verbindungen. Schwelle, Zeit und Hemmung beeinflussen das Signal.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Vereinfachtes Ereignismodell, keine echte neuronale Stimulation oder Gesundheitsanleitung.",
      "runeKey": [
        [
          "t",
          "Zeitsiegel",
          "Zeit"
        ],
        [
          "U",
          "Membrandrucksiegel",
          "Membranpotential (mV)"
        ]
      ],
      "gameDesign": "Diskretes Nervennetz mit Schwellen, Zeitverzögerungen, Refraktärzeit und Synapsenrollen; Ereignissimulation, Zielsignal und unerwünschte Übertragung prüfen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Modell anwenden – verknüpfen – begründen",
      "paragraphs": [
        [
          "Hesper Moos",
          "Nervenzellen übertragen Signale durch Änderungen ihres Membranpotentials. Ein Aktionspotential wird entlang der Faser weitergeleitet. An vielen Synapsen übertragen chemische Botenstoffe Signale; nicht alle Übergänge sind chemisch."
        ],
        [
          "Varek Dunmoor",
          "Ein Aktionspotential besitzt im vereinfachten Modell eine Schwelle und eine anschließende Refraktärzeit. Reizstärke wird nicht allein durch größere Amplituden einzelner Aktionspotentiale codiert. Synapsen können Übertragung fördern oder hemmen."
        ],
        [
          "Hesper Moos",
          "Baut einen virtuellen Signalweg aus leitenden Abschnitten und fördernden oder hemmenden Übergängen. Prüft die Ankunftszeit und ob ein weiterer Impuls innerhalb der Sperrzeit überhaupt weitergeleitet werden kann."
        ]
      ],
      "question": "Muss eine stärkere Reizung immer ein größeres einzelnes Aktionspotential erzeugen?",
      "choices": [
        "Ja, ihre Amplitude wächst unbegrenzt.",
        "Ja, sonst kann kein Signal entstehen.",
        "Nein, einzelne Aktionspotentiale folgen näherungsweise dem Alles-oder-Nichts-Prinzip."
      ],
      "correct": 2,
      "explanation": "Nein, einzelne Aktionspotentiale folgen näherungsweise dem Alles-oder-Nichts-Prinzip."
    }
  },
  "VIT-011": {
    "lesson": {
      "taskId": "VIT-011",
      "name": "Die Kraft der Muskeln",
      "disciplineId": "Vitalis",
      "level": 3,
      "designLearningGoal": "Muskelarbeit und Kraftentwicklung",
      "learningGoalId": "VIT-011-goal",
      "relatedEffectIds": [
        "012"
      ],
      "leadMentorId": "npc_alt-druide-hesper-moos",
      "deputyMentorId": "npc_magister-varek-dunmoor",
      "mentorDisplay": "Hesper Moos · Vertretung: Varek Dunmoor",
      "intro": "In der Lehrlaube hängt ein gezeichneter Arm aus hellen Knochenzeichen und roten Faserbündeln. Hesper lässt zwei gegenüberliegende Muskelstränge abwechselnd aufleuchten. Beim Verkürzen des ersten hebt sich der Unterarm, während der andere nachgibt. Varek verschiebt den Ansatzpunkt im Modell; dieselbe Faserzugmarke erzeugt nun eine andere Drehwucht. „Lebendige Kraft gehorcht ebenfalls den Hebeln. Aber ein Muskel zieht, er schiebt nicht wie ein Kolben.“",
      "theory": "Für das idealisierte Gelenk gilt M=F·r bei senkrechtem Kraftarm. Äußere mechanische Arbeit bei konstanter paralleler Kraft ist W=F·s. Biologischer Energieumsatz ist nicht identisch mit äußerer Arbeit, etwa beim isometrischen Halten.",
      "demo": "Skelettmuskeln entwickeln Zugkraft, häufig über Sehnen und Gelenkhebel. Gegenspieler ermöglichen kontrollierte Bewegung. Kraftentwicklung hängt unter anderem von Aktivierung, Muskellänge und Verkürzungsgeschwindigkeit ab; Halten kann Energie kosten, auch ohne äußere mechanische Arbeit.",
      "exercise": "Ordnet die Faserzüge dem gewünschten Gelenkdrehsinn zu und wählt einen Ansatzarm, der die Last im Lehrmodell hält. Vergleicht Bewegungs- und Halteauftrag.",
      "hints": [
        "Lies die Richtung der Muskelzüge.",
        "Vergleiche Drehwuchten um das Gelenk.",
        "Berechne erforderliche Muskelkraft aus Lastmoment und Kraftarm; trenne Halten von äußerer Arbeit."
      ],
      "book": "Muskelkraft wirkt über Gelenkhebel. Gegenspieler und Energieumsatz sind auch dann bedeutsam, wenn keine äußere mechanische Arbeit erfolgt.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Idealisiertes Gelenk, keine Trainings-, Therapie- oder reale Kraftempfehlung.",
      "runeKey": [
        [
          "M",
          "Drehwuchtsiegel",
          "Drehmoment"
        ],
        [
          "F",
          "Kraftsiegel",
          "Kraft"
        ],
        [
          "r",
          "Hebelarm",
          "Kraftarm"
        ]
      ],
      "gameDesign": "Virtuelles Gelenk mit zwei Gegenspielern, Kraftarm und Lastarm, Zuggrenzen und Bewegungsziel; core.lever wiederverwenden, Energie- und Arbeitsbegriff getrennt.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Modell anwenden – verknüpfen – begründen",
      "paragraphs": [
        [
          "Hesper Moos",
          "Skelettmuskeln entwickeln Zugkraft, häufig über Sehnen und Gelenkhebel. Gegenspieler ermöglichen kontrollierte Bewegung. Kraftentwicklung hängt unter anderem von Aktivierung, Muskellänge und Verkürzungsgeschwindigkeit ab; Halten kann Energie kosten, auch ohne äußere mechanische Arbeit."
        ],
        [
          "Varek Dunmoor",
          "Für das idealisierte Gelenk gilt M=F·r bei senkrechtem Kraftarm. Äußere mechanische Arbeit bei konstanter paralleler Kraft ist W=F·s. Biologischer Energieumsatz ist nicht identisch mit äußerer Arbeit, etwa beim isometrischen Halten."
        ],
        [
          "Hesper Moos",
          "Ordnet die Faserzüge dem gewünschten Gelenkdrehsinn zu und wählt einen Ansatzarm, der die Last im Lehrmodell hält. Vergleicht Bewegungs- und Halteauftrag."
        ]
      ],
      "question": "Kann ein Muskel beim Halten einer Last Energie umsetzen, obwohl äußerlich kein Weg zurückgelegt wird?",
      "choices": [
        "Nur wenn die Last fällt.",
        "Ja.",
        "Nein, jede lebende Energieumsetzung ist gleich F·s."
      ],
      "correct": 1,
      "explanation": "Ja."
    }
  },
  "VIT-012": {
    "lesson": {
      "taskId": "VIT-012",
      "name": "Neuroätherische Inkursion",
      "disciplineId": "Vitalis",
      "level": 4,
      "designLearningGoal": "Neuronale Signale und Grenzen magischer Beeinflussung",
      "learningGoalId": "VIT-012-goal",
      "relatedEffectIds": [
        "018"
      ],
      "leadMentorId": "npc_alt-druide-hesper-moos",
      "deputyMentorId": "npc_magister-varek-dunmoor",
      "mentorDisplay": "Hesper Moos · Vertretung: Varek Dunmoor",
      "intro": "Der alte Druide stellt eine Reihe leerer Leuchtmasken auf, hinter denen nur gezeichnete Nervennetze schweben. Varek berührt den Rand der ersten Maske; eine kleine Signalrune ändert ihren Takt, doch die übrigen Pfade reagieren nicht gleich. Ein Schutzzeichen bleibt unverändert. Hesper zieht den Kreis enger. „Heute betrachten wir ein Lehrbild, keinen Menschen. Eine fremde Regung ist kein Beweis, dass ihr seinen Willen oder sein ganzes Denken verstanden habt.“",
      "theory": "Neuronale Netze integrieren fördernde und hemmende Eingänge; Schwellen und zeitliche Muster beeinflussen ihre Ausgänge. Die Lehrtafel bildet nur explizite Signalpfade ab. Sie begründet keine neue Kontrolle über reale Personen oder über geschützte Spielziele.",
      "demo": "Ein neuronales Signal ist Teil eines großen biologischen Systems. Eine örtliche Änderung kann verschiedene oder keine vorhersehbaren Folgen haben. Aus einem vereinfachten Signalmuster lässt sich kein ganzer Gedanke ablesen. Ein magischer Befehl besitzt die Grenzen seines bestehenden Regelwerks.",
      "exercise": "Verändert in der virtuellen Maske nur den erlaubten Signalpfad. Prüft, dass die geschützten Ausgänge unverändert bleiben und dass die Änderung nach dem Lehrzeitfenster endet.",
      "hints": [
        "Markiere erlaubte und geschützte Knoten.",
        "Verfolge Wirkung und Ablaufzeit.",
        "Akzeptiere nur Zieländerung innerhalb der Lehrgrenze bei unveränderten geschützten Pfaden."
      ],
      "book": "Neuronale Beeinflussung ist nicht mit vollständiger Kenntnis oder Kontrolle eines Bewusstseins gleichzusetzen. Modelle benötigen klare Wirkungs- und Schutzgrenzen.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Fiktiver Signalgraph; keine reale Manipulation, keine Änderung der Imperativer-Impuls-/Bossregeln oder Schutzmechanismen.",
      "runeKey": [
        [
          "t",
          "Zeitsiegel",
          "Zeit"
        ]
      ],
      "gameDesign": "Abstrakter, nicht personenbezogener Signalgraph mit Freigabe-/Schutzmarken, zeitlich begrenztem Impuls, Zielausgang und unveränderten Nebenpfaden. Keine neue Befehlsregel.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Varianten analysieren – Grenzen prüfen – Hypothesen testen",
      "paragraphs": [
        [
          "Hesper Moos",
          "Ein neuronales Signal ist Teil eines großen biologischen Systems. Eine örtliche Änderung kann verschiedene oder keine vorhersehbaren Folgen haben. Aus einem vereinfachten Signalmuster lässt sich kein ganzer Gedanke ablesen. Ein magischer Befehl besitzt die Grenzen seines bestehenden Regelwerks."
        ],
        [
          "Varek Dunmoor",
          "Neuronale Netze integrieren fördernde und hemmende Eingänge; Schwellen und zeitliche Muster beeinflussen ihre Ausgänge. Die Lehrtafel bildet nur explizite Signalpfade ab. Sie begründet keine neue Kontrolle über reale Personen oder über geschützte Spielziele."
        ],
        [
          "Hesper Moos",
          "Verändert in der virtuellen Maske nur den erlaubten Signalpfad. Prüft, dass die geschützten Ausgänge unverändert bleiben und dass die Änderung nach dem Lehrzeitfenster endet."
        ]
      ],
      "question": "Erlaubt ein einzelner geänderter Ausgang den Schluss auf den ganzen Willen einer Person?",
      "choices": [
        "Nein.",
        "Ja, jeder Ausgang bildet alle Gedanken ab.",
        "Ja, solange das Signal lange genug dauert."
      ],
      "correct": 0,
      "explanation": "Nein."
    }
  },
  "VIT-013": {
    "lesson": {
      "taskId": "VIT-013",
      "name": "Das Netzwerk der Heilpflanzen",
      "disciplineId": "Vitalis",
      "level": 4,
      "designLearningGoal": "Pflanzengemeinschaften und Wechselwirkungen",
      "learningGoalId": "VIT-013-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_alt-druide-hesper-moos",
      "deputyMentorId": "npc_magister-varek-dunmoor",
      "mentorDisplay": "Hesper Moos · Vertretung: Varek Dunmoor",
      "intro": "In Hespers Gewächshaus liegen drei kleine Beete nebeneinander. Eine hohe Modellpflanze wirft Schatten auf die zarten Blätter ihrer Nachbarin, während eine zweite den Boden bedeckt. An den Wurzeln zeigen farbige Fäden verschiedene Aufnahmepfade. Hesper verschiebt die Pflanzkarten; der Licht- und Wasserzeiger eines Beetes steigt, ein anderer fällt. „Nachbarschaft kann ein Segen sein, doch nicht jede Nähe hilft jedem Gewächs.“",
      "theory": "Ökologische Wechselwirkungen können als Konkurrenz, Förderung oder Neutralität modelliert werden. Ein vereinfachtes Gemeinschaftsmodell verwendet definierte Nachbarschaftseffekte und Ressourcenbudgets. Beobachtete Korrelation beweist keine ursächliche Förderung.",
      "demo": "Pflanzen teilen Raum, Licht, Wasser und Nährstoffe. Konkurrenz kann wachsen, wenn dieselben knappen Ressourcen gebraucht werden. Manche Wechselwirkungen sind förderlich, aber ihre Richtung hängt von Art und Bedingungen ab.",
      "exercise": "Ordnet fiktive Arten in ein Beet, berücksichtigt Lichtschatten und Ressourcenbedarf. Erhaltet alle Pflichtarten im Zielbereich und vergleicht alternative Anordnungen.",
      "hints": [
        "Lies die Ressourcen je Standort.",
        "Prüfe Licht, Wasser und Nachbarschaft getrennt.",
        "Wähle ein Layout, das die Mindestwerte jeder Pflichtart und das Budget erfüllt."
      ],
      "book": "Pflanzengemeinschaften sind von Ressourcen und Wechselwirkungen geprägt. Förderung und Konkurrenz können gleichzeitig auftreten.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Fiktive Arten und modellierte Effekte, kein reales Mischkultur- oder Heilrezept.",
      "runeKey": [],
      "gameDesign": "Beetraster mit fiktiven Arten, Schattenrichtungen, Ressourcen und expliziten Interaktionskarten; Zielwachstum je Art, Gesamtbudget und mehrere zulässige Layouts.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Varianten analysieren – Grenzen prüfen – Hypothesen testen",
      "paragraphs": [
        [
          "Hesper Moos",
          "Pflanzen teilen Raum, Licht, Wasser und Nährstoffe. Konkurrenz kann wachsen, wenn dieselben knappen Ressourcen gebraucht werden. Manche Wechselwirkungen sind förderlich, aber ihre Richtung hängt von Art und Bedingungen ab."
        ],
        [
          "Varek Dunmoor",
          "Ökologische Wechselwirkungen können als Konkurrenz, Förderung oder Neutralität modelliert werden. Ein vereinfachtes Gemeinschaftsmodell verwendet definierte Nachbarschaftseffekte und Ressourcenbudgets. Beobachtete Korrelation beweist keine ursächliche Förderung."
        ],
        [
          "Hesper Moos",
          "Ordnet fiktive Arten in ein Beet, berücksichtigt Lichtschatten und Ressourcenbedarf. Erhaltet alle Pflichtarten im Zielbereich und vergleicht alternative Anordnungen."
        ]
      ],
      "question": "Ist eine beobachtete gute Nachbarschaft automatisch unter allen Bedingungen förderlich?",
      "choices": [
        "Ja, unter allen Bedingungen.",
        "Nein, Pflanzen können nie voneinander profitieren.",
        "Nein, Arten und Bedingungen entscheiden."
      ],
      "correct": 2,
      "explanation": "Nein, Arten und Bedingungen entscheiden."
    }
  },
  "VIT-014": {
    "lesson": {
      "taskId": "VIT-014",
      "name": "Die widerstandsfähige Pflanze",
      "disciplineId": "Vitalis",
      "level": 4,
      "designLearningGoal": "Anpassung an Umweltstress",
      "learningGoalId": "VIT-014-goal",
      "relatedEffectIds": [
        "pair:019:natur_heilung"
      ],
      "leadMentorId": "npc_alt-druide-hesper-moos",
      "deputyMentorId": "npc_magister-varek-dunmoor",
      "mentorDisplay": "Hesper Moos · Vertretung: Varek Dunmoor",
      "intro": "Vor dem Gewächshaus stehen drei gläserne Klimanischen. In einer ziehen goldene Zeichen für trockenes Wetter vorbei, in einer zweiten flackert kaltes Blau, in der dritten wechseln die Bedingungen. Hesper betrachtet drei fiktive Pflanzenrollen mit verschiedenen Blatt- und Wurzelmerkmalen. Keine trägt in jeder Kammer die höchste Wachstumsrune. Varek markiert den Verlauf mehrerer Lehrtage. „Widerstand bedeutet nicht Unverwundbarkeit. Manchmal kostet ein Schutz die Pflanze gerade das Werk, das ihr unter günstigen Bedingungen nützen würde.“",
      "theory": "Stressantworten und Anpassungen können Zielkonflikte zwischen Wachstum, Ressourcenverbrauch und Überleben erzeugen. Das Lehrmodell nutzt fiktive Reaktionskurven für mehrere Umgebungen; es unterscheidet Merkmale und vorübergehende Zustände.",
      "demo": "Pflanzen reagieren auf Stress; manche Merkmale begünstigen Überleben unter bestimmten Bedingungen. Kurzfristige Akklimatisation eines Individuums ist von erblichen Anpassungen einer Population über Generationen zu unterscheiden. Ein Vorteil in einer Umgebung kann einen Nachteil in einer anderen bedeuten.",
      "exercise": "Wählt aus den vorgegebenen Arten eine für eine wechselnde Lehrsaison und stellt begrenzte Schutzressourcen ein. Prüft nicht nur den besten Tag, sondern auch den schlechtesten Pflichtabschnitt.",
      "hints": [
        "Vergleiche mehrere Umgebungen.",
        "Unterscheide Merkmal und vorübergehenden Zustand.",
        "Prüfe für jedes Profil alle Stressphasen und Mindestgrenzen, nicht nur den Mittelwert."
      ],
      "book": "Anpassung ist kontextabhängig. Stressantwort, Akklimatisation und evolutionäre Anpassung sind verschiedene Vorgänge; Zielkonflikte gehören zur Beurteilung.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Fiktive Reaktionsdaten, keine echte Züchtungs- oder Pflegeempfehlung, keine neue Resistenzregel.",
      "runeKey": [],
      "gameDesign": "Mehrere fiktive Pflanzenprofile und Stressphasen; Wasser-/Temperatur-/Lichtreaktion, Minimum und Wachstumssumme, begrenzte Schutzmaßnahmen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Varianten analysieren – Grenzen prüfen – Hypothesen testen",
      "paragraphs": [
        [
          "Hesper Moos",
          "Pflanzen reagieren auf Stress; manche Merkmale begünstigen Überleben unter bestimmten Bedingungen. Kurzfristige Akklimatisation eines Individuums ist von erblichen Anpassungen einer Population über Generationen zu unterscheiden. Ein Vorteil in einer Umgebung kann einen Nachteil in einer anderen bedeuten."
        ],
        [
          "Varek Dunmoor",
          "Stressantworten und Anpassungen können Zielkonflikte zwischen Wachstum, Ressourcenverbrauch und Überleben erzeugen. Das Lehrmodell nutzt fiktive Reaktionskurven für mehrere Umgebungen; es unterscheidet Merkmale und vorübergehende Zustände."
        ],
        [
          "Hesper Moos",
          "Wählt aus den vorgegebenen Arten eine für eine wechselnde Lehrsaison und stellt begrenzte Schutzressourcen ein. Prüft nicht nur den besten Tag, sondern auch den schlechtesten Pflichtabschnitt."
        ]
      ],
      "question": "Ist eine kurzfristige Reaktion eines Individuums schon eine erbliche Anpassung über Generationen?",
      "choices": [
        "Ja, wenn sie das Wachstum erhöht.",
        "Nein.",
        "Ja, jede kurzfristige Änderung wird vererbt."
      ],
      "correct": 1,
      "explanation": "Nein."
    }
  },
  "VIT-015": {
    "lesson": {
      "taskId": "VIT-015",
      "name": "Der Garten der Alchemistin",
      "disciplineId": "Vitalis",
      "level": 5,
      "designLearningGoal": "Meisterprojekt: Pflanzenkultur und nachhaltige Ernte",
      "learningGoalId": "VIT-015-goal",
      "relatedEffectIds": [],
      "leadMentorId": "npc_alt-druide-hesper-moos",
      "deputyMentorId": "npc_magister-varek-dunmoor",
      "mentorDisplay": "Hesper Moos · Vertretung: Varek Dunmoor",
      "intro": "Die letzten Sonnenstrahlen fallen über einen gezeichneten Garten mit schmalen Wasserläufen, Saatbeeten und einem kleinen Kompostkreis. Hesper legt einen Korb leerer Erntemarken an den Rand. Varek zeigt auf zwei Lehrjahre in der Messrolle: Im ersten ist der Korb voll, im zweiten bleibt kaum Saat zurück. Eine andere Anordnung bringt in jedem Jahr eine mäßige, beständige Ernte. „Wer heute alles nimmt, soll mir sagen, was morgen noch wachsen wird.“",
      "theory": "Ein Mehrperiodenmodell bilanziert Vorräte, Regeneration, Verbrauch und Entnahme. Mindestbestände und Ressourcengrenzen müssen in jeder Periode erfüllt sein. Kontrollierte Vergleiche helfen, Ursachen für schlechte Ernten zu unterscheiden.",
      "demo": "Nachhaltige Kultur betrachtet Ernte, Boden, Wasser, Nährstoffe und Fortpflanzung über mehrere Zeitabschnitte. Eine hohe einzelne Ernte ist nicht automatisch ein gutes Ergebnis. Lasst genug Ressourcen oder regenerierende Bestände für die nächste Saison.",
      "exercise": "Entwerft eine virtuelle Fruchtfolge und Entnahmestrategie über mehrere Lehrperioden. Erfüllt die Ernteaufträge, bewahrt den Saatbestand und bleibt innerhalb des Wasser- und Bodenbudgets.",
      "hints": [
        "Notiere Endbestände jeder Periode.",
        "Bilanziere Entnahme und Regeneration.",
        "Verwirf jeden Plan, der eine spätere Mindestgrenze verletzt, und vergleiche erst dann die Ernte."
      ],
      "book": "Nachhaltige Ernte erfordert eine langfristige Bilanz von Entnahme und Regeneration. Ressourcen und Bestände müssen über mehrere Perioden erhalten bleiben.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Keine Änderung der D04-Gartenengine, keine reale Landwirtschaftsempfehlung; reine fiktive Saisonwerte.",
      "runeKey": [],
      "gameDesign": "Fiktives Gartenraster mit Kulturprofilen, mehrperiodiger Saat-/Nährstoff-/Wasserbilanz, Ernteziel, Mindestbestand und Regeneration; Optimierung mehrerer zulässiger Pläne.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Planen – bewerten – unter mehreren Anforderungen optimieren",
      "paragraphs": [
        [
          "Hesper Moos",
          "Nachhaltige Kultur betrachtet Ernte, Boden, Wasser, Nährstoffe und Fortpflanzung über mehrere Zeitabschnitte. Eine hohe einzelne Ernte ist nicht automatisch ein gutes Ergebnis. Lasst genug Ressourcen oder regenerierende Bestände für die nächste Saison."
        ],
        [
          "Varek Dunmoor",
          "Ein Mehrperiodenmodell bilanziert Vorräte, Regeneration, Verbrauch und Entnahme. Mindestbestände und Ressourcengrenzen müssen in jeder Periode erfüllt sein. Kontrollierte Vergleiche helfen, Ursachen für schlechte Ernten zu unterscheiden."
        ],
        [
          "Hesper Moos",
          "Entwerft eine virtuelle Fruchtfolge und Entnahmestrategie über mehrere Lehrperioden. Erfüllt die Ernteaufträge, bewahrt den Saatbestand und bleibt innerhalb des Wasser- und Bodenbudgets."
        ]
      ],
      "question": "Warum kann die höchste Ernte der ersten Periode eine schlechte Meisterlösung sein?",
      "choices": [
        "Sie kann den Bestand oder die Ressourcen der folgenden Perioden erschöpfen.",
        "Weil Ernte immer schädlich ist.",
        "Weil nur die erste Periode zählt."
      ],
      "correct": 0,
      "explanation": "Sie kann den Bestand oder die Ressourcen der folgenden Perioden erschöpfen."
    }
  },
  "VIT-016": {
    "lesson": {
      "taskId": "VIT-016",
      "name": "Die ätherische Vitalität",
      "disciplineId": "Vitalis",
      "level": 5,
      "designLearningGoal": "Meisterprojekt: Vitalität, Heilung und Belastungsgrenzen",
      "learningGoalId": "VIT-016-goal",
      "relatedEffectIds": [
        "019"
      ],
      "leadMentorId": "npc_alt-druide-hesper-moos",
      "deputyMentorId": "npc_magister-varek-dunmoor",
      "mentorDisplay": "Hesper Moos · Vertretung: Varek Dunmoor",
      "intro": "Im stillen Heilgarten brennen sechs Kugellampen über einer leeren Lehrfigur aus Holz und Licht. Hesper zeigt auf getrennte Messrollen für Energie, Stoffvorrat, Belastung und Ausgleich. Als Varek einen übergroßen virtuellen Heilimpuls einsetzt, erreicht eine Rolle zwar das Ziel, während ein anderes Siegel seine Grenze überschreitet. Hesper löscht den Impuls und legt einen langsameren Weg aus kleineren Lehrzeichen. „Vitalität ist kein einzelner Balken, den man bis zum Rand füllt. Leben verlangt Gleichgewicht, und jede Hilfe hat ihren Ort und ihre Grenze.“",
      "theory": "Ein gekoppeltes Lehrsystem bilanziert fiktive Reserven, Belastungswerte und Rückmeldungen über die Zeit. Jede Zustandsänderung ist an vorgesehene Modellgrenzen und verfügbare Ressourcen gebunden. Die tatsächliche Vitalitätsmagie folgt ihren bestehenden Regeln; aus der Lehrfigur folgt keine neue Zauberwirkung.",
      "demo": "Verbindet die Erkenntnisse aus Zellstoffwechsel, Transport, Regulation und Erholung. Ein Modell kann Zustände und Ressourcen sichtbar machen, aber es ist kein ganzer Organismus. Heilung ist weder mit einer einzigen Zahl noch mit beliebig schneller Gegenwirkung gleichzusetzen.",
      "exercise": "Entwerft einen zulässigen Ablauf für die leere Lehrfigur. Prüft jede Zwischenstufe, alle Pflichtwerte und verbleibende Ressourcen. Wählt eine gleichwertig sparsame Folge, ohne eine Sicherheitsgrenze zu überschreiten.",
      "hints": [
        "Lies alle Zustände und Vorräte.",
        "Prüfe jeden Übergang, nicht nur das Ende.",
        "Suche eine Folge, die alle Zwischen- und Endgrenzen erfüllt, und minimiere erst dann den Verbrauch."
      ],
      "book": "Vitalität umfasst gekoppelte Lebensprozesse. Regulation, Versorgung, Belastung und Erholung müssen gemeinsam betrachtet werden; Modellgrenzen bleiben ausdrücklich sichtbar.",
      "source": "Kanonischer Katalog, Entscheidung 46; fachliches Lehrmodell. Externe Fachabnahme offen.",
      "limit": "Keine Patientendaten, keine Diagnose, Behandlung oder tatsächliche Heilungs-/Attributmechanik; nur dimensionslose Modellwerte.",
      "runeKey": [],
      "gameDesign": "Reines fiktives Mehrzustandsmodell mit begrenzten Lehraktionen, Transport, Energie und Regelkreis; Zielbereiche über mehrere Schritte, Zwischenlimits und Ressourcenminimum. Keine medizinischen Maßnahmen.",
      "revision": "w17h-scenes-001"
    },
    "lecture": {
      "method": "Planen – bewerten – unter mehreren Anforderungen optimieren",
      "paragraphs": [
        [
          "Hesper Moos",
          "Verbindet die Erkenntnisse aus Zellstoffwechsel, Transport, Regulation und Erholung. Ein Modell kann Zustände und Ressourcen sichtbar machen, aber es ist kein ganzer Organismus. Heilung ist weder mit einer einzigen Zahl noch mit beliebig schneller Gegenwirkung gleichzusetzen."
        ],
        [
          "Varek Dunmoor",
          "Ein gekoppeltes Lehrsystem bilanziert fiktive Reserven, Belastungswerte und Rückmeldungen über die Zeit. Jede Zustandsänderung ist an vorgesehene Modellgrenzen und verfügbare Ressourcen gebunden. Die tatsächliche Vitalitätsmagie folgt ihren bestehenden Regeln; aus der Lehrfigur folgt keine neue Zauberwirkung."
        ],
        [
          "Hesper Moos",
          "Entwerft einen zulässigen Ablauf für die leere Lehrfigur. Prüft jede Zwischenstufe, alle Pflichtwerte und verbleibende Ressourcen. Wählt eine gleichwertig sparsame Folge, ohne eine Sicherheitsgrenze zu überschreiten."
        ]
      ],
      "question": "Darf eine Aktion gewählt werden, wenn ein Zielwert stimmt, aber eine andere Pflichtgrenze verletzt wird?",
      "choices": [
        "Ja, sofern der größte Zielbalken voll ist.",
        "Ja, wenn sie die letzte Aktion ist.",
        "Nein."
      ],
      "correct": 2,
      "explanation": "Nein."
    }
  }
};
if(typeof module==="object")module.exports=data;else Object.assign(root.ResearchScenes??={},data);
})(globalThis);
