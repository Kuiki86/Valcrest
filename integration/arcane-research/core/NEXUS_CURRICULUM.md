# Arcane Nexus – curricularer Lernaufbau
W17a.3 · Grundrichtung durch Nutzer am 14.12.2026 bestätigt: einfache Beziehungen → längere Verbindungen → konkurrierende Lösungswege und Optimierung. Theorie vor praktischer Fusion. Die folgenden Stufenbeschreibungen konkretisieren die didaktische Umsetzung; keine neuen Freischalt-, Kosten-, XP- oder Harmonieregeln.

## Referenzrahmen
Orientierung an den niedersächsischen Kerncurricula Naturwissenschaften Gymnasium Sek I (Klassen 5–10) und Physik Sek II sowie der kompetenzorientierten Neufassung der KMK-Bildungsstandards für den MSA (2024). Die Stufen sind **keine amtliche Jahrgangszuordnung** und keine Behauptung, alle magischen Fachinhalte seien Schulstoff. Die bestehenden kanonischen Lehreinheiten und deren Level bleiben unverändert. Mathematische Formalisierung wird dem Lernziel angepasst, nicht der Schulstufe des Spielers. Anforderungsbereiche (Reproduktion, Transfer, selbstständiges Problemlösen) dienen als zusätzliche Orientierung, nicht als starre Zuordnung.

| Forschungsstufe | Didaktisches Profil | Selbstständigkeit und Mathematisierung | Nexus-Zielbild (keine neue Regel) |
|---|---|---|---|
| 1 · Grundlagen | beobachten, benennen, unterscheiden | feste Beispiele; eine Variable; anschauliche Größen und Einheiten | ein bekanntes Verhältnis / eine Zwischentafel, Radius 1 |
| 2 · Zusammenhänge | beschreiben, einfache Beziehungen anwenden | Tabellen/Diagramme; einfache Proportionalität; angeleiteter Vergleich | kurze Ketten mit mehreren Zwischenaspekten, Radius 2 |
| 3 · Anwendung | erklären, verknüpfen, auf eine neue Situation übertragen | mehrere Bedingungen, einfache Gleichungen/Bilanzen; Hypothese und Gegenprobe | alternative Wege, Richtungsbeziehungen und erste Verzweigungen, Radius 2–3 |
| 4 · Vertiefung | analysieren, planen, begründen | mehrere gekoppelte Größen; Modellgrenzen und Fehlersuche; eigenständiger Versuchsplan | mehrere Ziele, konkurrierende Wege und Einschränkungen, Radius 3–4 |
| 5 · Meisterforschung | beurteilen, optimieren, entwerfen | komplexe Systeme, Kriterienabwägung, begründete Auswahl und Validierung | mehrstufige Forschungsnetze, Optimierung und Alternativlösungen, Radius 4–5 |

Die Radiuswerte sind **didaktische Zielkorridore** auf Basis des bereits vorgesehenen Radius 1–5, keine bindende Level-zu-Radius-Regel. Schwierigkeit nicht allein durch Feldgröße oder Rechenlast steigern: Anzahl der unabhängig zu erfüllenden Ziele, Verzweigungen, Richtungsabhängigkeit, notwendige Planung und konkurrierende plausible Alternativen zählen stärker. Optische Erkennbarkeit und Bedienbarkeit bleiben erhalten. Keine versteckten Regeln, die erst nach einem Fehlversuch erklärt werden.

## Transfer auf die acht Disziplinen (didaktische Beispielketten)
| Fach | Grundlagen und Anwendung | Vertiefung und Meisterprojekt |
|---|---|---|
| Arcana | Wellen erkennen, Amplitude und Phase vergleichen, Überlagerung messen | mehrere Wirkprinzipien und räumliche Bedingungen zugleich prüfen |
| Mechanica | Kräfte vergleichen, Hebel und Drehmoment anwenden | Lastpfade, Sicherheitsgrenzen und Wirkungsgrad abwägen |
| Electrica | geschlossenen Stromkreis verstehen, Messgrößen unterscheiden | Fehler lokalisieren, Energieversorgung und Schutz gemeinsam auslegen |
| Optica | Lichtwege beobachten, Reflexion und Brechung anwenden | mehrere Strahlengänge planen, Ziel und Verluste prüfen |
| Alchemica | Teilchen/ Stoffe unterscheiden, Stoffbilanz | mehrstufige Prozesskontrolle, Stoff- und Energiebilanzen |
| Thermica | Temperatur und Wärme unterscheiden, Phasenwechsel | gekoppelte Wärmeströme, Wirkungsgrad und Isolierung |
| Materia | Masse, Dichte, Eigenschaften vergleichen | Werkstoffwahl unter Belastung, Diagnose und Reparatur |
| Vitalis | Lebewesen beobachten, Wachstum und Stoffflüsse erklären | vernetzte Lebensprozesse, Wechselwirkungen und nachhaltige Ernte |

## Kompetenzorientierte Qualitätssicherung
- Sachwissen: Begriffe, Beobachtung und Anwendung der fachlichen Zusammenhänge; keine bloße Symbolzuordnung ohne Erklärung.
- Erkenntnisgewinnung: Vorhersage, Variation einer Größe, Datenvergleich, Hypothesen und Gegenproben; ab Stufe 3 auch mehrere Bedingungen.
- Kommunikation: Tabellen, Diagramme, Begriffe und begründete Erklärungen im Professorendialog und Liber Arcanum. Freiwillige Verständniskontrolle; keine Zusatzabrechnung.
- Bewertung: Grenzen des Lehrmodells, konkurrierende Lösungen, Ressourcen und Zielkonflikte abwägen. Bei einer eindeutig definierten Aufgabe akzeptiert der Solver alle gültigen Lösungen.

## W17a.3 – tatsächlich spielbare Lehrbank
Der historische `core-reference.js` liefert `hex`, `relations` und `connected`; die alte `ui.html` zeigte bereits eine einfache Feuer-Frost-Verbindung. Diese Lehrbank nutzt dieselben sechs Aspekte, acht ungerichteten Beziehungen und dieselbe Verbindungsprüfung, ergänzt um drei Lernstufen, reproduzierbare Feldrotation, Plättchenbudget, mehrere Zielaspekte, einen unabhängigen minimalen Solver, Eingabeprüfung, Undo und drei lokale Hinweise. Das vollständige gerichtete Nexus wird dadurch nicht ersetzt. In der dritten Stufe ist das Minimalbudget für die konkrete Geometrie vorgegeben und im Test exhaustiv bestätigt. Stufen I/II/III entsprechen grob Forschungsstufen 1 / 2–3 / 4–5; die Testlehrbank nutzt nur Radius 1–2 und kleine Kandidatenfelder. Die 12 Seedklassen rotieren die Anordnung und variieren in Stufe III die zweite Zielposition. Kein Anspruch auf komplexe 91-Feld-Generierung.

**Keine Änderungen** an Wissen, Fusionsharmonie, Forschungsgüte, Kosten, XP, Besitz oder Freischaltung. Die theoriebezogene Erkenntnis muss später weiterhin vor der praktischen Fusionsentwicklung liegen; deren tatsächliche Berechtigungsprüfung verbleibt beim vorhandenen Host und Discovery. Die Lehrbank schreibt nichts in den Spielstand. Die kanonische gerichtete Aspektmatrix (64 Aspekte), zehn Feld-/Rätseltypen und 96 geplante Assets müssen noch vollständig gegen Originalentscheidungen abgeglichen und umgesetzt werden. Keine erfundenen Kanten oder Assets in dieser Welle.

## Quellen (abgerufen 14.12.2026)
- Niedersächsisches Kultusministerium, Lehrpläne allgemeinbildende Schulen: https://www.mk.niedersachsen.de/startseite/service/rechts_und_verwaltungsvorschriften/lehrplane/lehrplane_allgemein_bildende_schulen/lehrplaene-allgemein-bildende-schulen-6378.html
- CuVo, Kerncurriculum Naturwissenschaften Gymnasium Sek I: https://cuvo.nibis.de/index.php?docid=1061&p=detail_view
- CuVo, Kerncurriculum Physik Sek II: https://cuvo.nibis.de/index.php?docid=1790&p=detail_view
- KMK, Mitteilung vom 14.06.2024 zu den weiterentwickelten Bildungsstandards Naturwissenschaften: https://www.kmk.org/aktuelles/pressearchiv/mitteilung/kultusministerkonferenz-beschliesst-weiterentwickelte-bildungsstandards-fuer-die-mittleren-schulabschluss-in-den-naturwissenschaften.html
- KMK, Übersicht Bildungsstandards: https://www.kmk.org/bildungsministerkonferenz/bildungsthemen/bildungsstandards.html

Keine vollständige curriculare Zuordnung aller 123 Inhalte zu amtlichen Einzelkompetenzen durchgeführt; diese Zuordnung wird bei der Ausarbeitung jeder weiteren Lehreinheit verfeinert.

## W18.1 · Neuer lokaler Entwicklungsstand
Die historische Lehrbank bleibt als Referenz erhalten. Zehn Rätseltypen, fünf Radien und ein 64-Aspekte-Entwurf mit 78 gerichteten Beziehungen wurden als gesondertes Modul umgesetzt. Die konkreten Aspekt-/Feld-/Beziehungsregeln sind noch nicht genehmigt; `NEXUS2_DESIGNENTWURF.md` dient der Abnahme. Höhere Level variieren insbesondere die Pfadlänge und teils disziplinübergreifende Kanten; manche Spezialtypen nutzen noch gleichartige kleine Vorlagen. Die vollständige Schwierigkeitsprogression und 91-Feld-Vernetzung sind weitere Ausbauziele. Keine Änderung der Theorie-vor-Fusion-Regel.

## W18.2–W18.6 · Weiterentwicklung
Die vier Netzwerkfamilien Wissenspfad, Wissensnetz, Aspektbudget und Meisterkonstruktion nutzen in Stufe IV/V längere, disziplinübergreifende Netze mit begrifflichen Diamanten und geometrischen Alternativwegen. Das höhere Anforderungsniveau beruht auf alternativen Pfaden und konkurrierenden Zielen, nicht nur auf der Hexfeldgröße. Die übrigen sechs Rätseltypen haben noch kleinere Spezialvorlagen. Alle 123 Lehrbanken besitzen nun eine freiwillige Messreihe: Ausgangsstellung, eine Variable, gleiche übrige Stellungen, Vergleich tatsächlicher Messwerte und eigene Hypothese. Dies vertieft Erkenntnisgewinnung und Bewertung ohne neue Fortschrittsregeln.
