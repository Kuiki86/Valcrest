# Didaktischer Entwicklungsrahmen – Arcane Research 2.0
Stand W17a.2 · Vorschläge zur Lehrgestaltung, keine neuen Fortschrittsregeln

## Einheitlicher Lernpfad
1. **Situativer Einstieg:** Eine Professorin oder ein Professor zeigt ein Problem aus Kronstadt bzw. dem Arkanum. Eine konkrete Forschungsfrage statt einer isolierten Formel.
2. **Vorlesung in Dialogabschnitten:** Beobachtung beschreiben, Begriff einführen, Ursache erklären, Beispiel vorführen und Grenzen benennen. Reale Formeln und Einheiten im Liber Arcanum nachvollziehbar erläutern. Keine neue Charakterbiografie oder Weltgeschichte festlegen.
3. **Vorhersage:** Eine freiwillige Verständnisfrage mit typischen Fehlvorstellungen und erklärender Rückmeldung. Nicht mit den genehmigten drei Hilfestufen des eigentlichen Forschungsversuchs oder XP verbinden.
4. **Labor:** Festes, angeleitetes Beispiel. Je nach Thema eine Variable gezielt ändern und die Rückmeldung beobachten. Ist- und Sollwerte unterscheiden, eine Größenänderung auch in Textform ausgeben. Das Wissen für die Lösung muss im Lehrpfad verfügbar sein.
5. **Forschungsversuch:** Bekannte Prinzipien auf einen neuen Seed übertragen. Reine Modellberechnung, unabhängige Lösungskontrolle, mehrere gültige Lösungen zulassen. Fehlversuche zeigen, welche Bedingung nicht erfüllt wurde. Keine neue Abrechnung oder Freischaltung im lokalen Presenter.
6. **Auswertung:** Warum stimmt die Lösung? Wofür eignet sich das Prinzip im Spiel und wo endet das Analogiemodell? Liber Arcanum freiwillig öffnen. Weitere Lektion als Navigation anbieten, nicht als neue Zugangsregel.

## Vorgeschlagene Schwerpunkte je Disziplin
Die Professorenzuordnungen sind Entscheidung 46; Methoden sind Gestaltungsvorschläge, keine zusätzlich beschlossenen Spielregeln.

| Disziplin | Leitung / Vertretung | Methode | Typische Minispielidee |
|---|---|---|---|
| Arcana | Corvin Hale / Liora Vane | Modellbildung, Vergleich, Signalanalyse | Wellen einstellen, Überlagerungen und Spektren auswerten, Runenfälle prüfen |
| Mechanica | Mutter Wispel / Corvin Hale | Handlungsorientiertes Konstruieren | Gewichte verschieben, Hebel und Flaschenzug bedienen, Lasten verteilen |
| Electrica | Ilvane Sorrel / Corvin Hale | Schaltplan, Messung, Diagnose | Stromwege bauen und ausmessen, Fehler mit wenigen gezielten Messungen eingrenzen |
| Optica | Liora Vane / Ilvane Sorrel | Sichtbare Strahlenwege und Vorhersage | Spiegel drehen, Linsen/Prismen ausrichten, Lichtwege mit Zielmarken prüfen |
| Alchemica | Corvin Hale / Hesper Moos | Teilchenmodell, Erhaltung, Prozessvergleich | Stoffe sortieren, symbolische Teilchenbilanz, modellierte Trennung und Prozesskontrolle |
| Thermica | Ilvane Sorrel / Corvin Hale | Energiefluss verfolgen und variieren | Wärmeübergänge, Isolierung und Energiehaushalt auslegen |
| Materia | Corvin Hale / Mutter Wispel | Werkstoffauswahl und Schadensdiagnostik | Belastungen vergleichen, Risse eingrenzen, Reparaturen mit Materialgrenze planen |
| Vitalis | Hesper Moos / Varek Dunmoor | Beobachtendes Experiment, Systemdenken | Pflanzbedingungen verändern, Stoffflüsse und ökologische Zusammenhänge darstellen |

## Vorlesungsstil (redaktionelle Arbeitsvorschläge)
Corvin argumentiert über präzise Messungen und Modellgrenzen; Liora über Wahrnehmung und unterscheidbare Beobachtung; Ilvane über Hextech-Messwerte und technische Fehlersuche; Mutter Wispel über praktische Belastungsproben; Hesper über lebende Systeme und Beobachtung; Varek über Zustände, Grenzen und Folgen. Diese Beschreibungen betreffen lediglich die didaktische Stimme, keine neue NPC-Persönlichkeitsmechanik. Texte später mit bestehendem NPC-Profil und genehmigter Weltgeschichte abgleichen.

## Spieloberfläche
W17a.2 implementiert die Lehrpfad-Navigation, eine Studienplanansicht aller 123 kanonischen Einträge, acht aktive lokale Werkstätten, Vorlesung mit Sprecherzuordnung und freiwillige Verständnisfragen, feste Übung sowie prozeduralen Forschungsversuch. Der Sitzungsmarker bei bestandenem Forschungsversuch ist nur UI, wird nicht gespeichert und verleiht keine Belohnung. Es gibt keine neuen Zugangssperren: nicht ausgearbeitete Werkstätten sind ausschließlich in dieser Entwickler-Vorschau deaktiviert.

## Arcane Nexus (gesonderter Arbeitsstrang, noch nicht implementiert)
Der historische `electrica/nexus.js` ist ein dreistufiger Reise-/Prüfungspresenter mit Waage, Spiegel und Knotenablesung. Er ist **nicht** der vollständige gerichtete Hexfeldsolver. Das in `KONZEPT.md` definierte spätere Nexus soll theoretische Erkenntnis vor praktische Fusion stellen. Bestehende Vorgaben: 64 Aspekte, gerichtete Beziehungen, Hexradius 1–5, drei Wissenszustände, begrenzte Plättchen, Wissen nicht verbrauchen, Seed und unabhängiger Solver. Für die spätere didaktische Gestaltung wird vorgeschlagen, bekannte Aspekte als Anker zu verwenden und gerichtete Beziehungen zunächst in kurzen Ketten zu üben; erst danach mehrdeutige Pfade, konkurrierende Ziele und Optimierung. Das ist noch kein verbindliches neues Regelwerk. Keine neuen Aspekte, Feldfunktionen, Rezepte, Freischaltungen oder Kosten in W17a.2 festgelegt.

## Gestaltungs- und Lernprüfung
Jede sichtbare Anzeige muss Ziel, Zustand oder Handlung erklären. Die Messwerte stammen aus der Lösungsprüfung; keine Farbe als einziger Hinweis. Besonders prüfen: Vorhersagen begründen, ohne Versuch die ersten Schritte verstehen, Feedback nach einem Fehler erklären, eine neue Variante ohne Auswendiglernen lösen. Automatisierte Modell-/Browserprüfungen sind nötig, ersetzen aber keine didaktische Abnahme mit Spielenden. Die aktuellen Übungen sind bewusst diskret und klein, später kann eine anspruchsvollere Version derselben Aufgabe größere Eingaberäume nutzen, sofern die freigegebenen Regeln dies erlauben.

## Nachtrag W17a.3 – bestätigte Weiterentwicklung
Der Nutzer hat den didaktischen Anstieg des Arcane Nexus bestätigt und die Orientierung an üblichen Curricula angeregt. Die Ausgestaltung ist in `NEXUS_CURRICULUM.md` dokumentiert. Die kanonischen Stufen 1–5 bleiben erhalten. ARC-009–012 ergänzen einen Perspektivvergleich, eine gerichtete Wegeplanung mit Rückkehrbedingung, eine Runen-Wahrheitstabelle und eine Energiebilanz. Die neue dreistufige Nexus-Lehrbank ist lokal spielbar, weiterhin kein vollständiges gerichtetes Nexus. Das frühere Kapitel oben beschreibt den archivierten Stand W17a.2.
