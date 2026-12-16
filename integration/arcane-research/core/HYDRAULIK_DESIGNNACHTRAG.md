# W17b – Mechanica: Druck und Hydraulik

Designnachtrag zum Nutzerwunsch vom 14.12.2026. Bezug: W17a.4/STATUS.csv, DIDAKTIK.md und genehmigte Lernziele der Entscheidung 46. Ergänzung bestehender Lernziele, keine neuen Aufgaben-IDs oder Änderungen an Zauberwerten, Forschungs-XP und Freischaltungen. Die nachfolgenden konkreten Laborvarianten sind redaktionell-technische Vorschläge, noch nicht implementiert.

| Aufgabe | Ergänzung | Didaktisches Experiment |
|---|---|---|
| MEC-004 – Der Hafenkran (II) | Flaschenzug bleibt Hauptlernziel; hydraulischer Antrieb als Vergleich | Last mit Flaschenzug heben und anschließend mit zwei verbundenen Kolben vergleichen. Kraft und zurückgelegter Weg werden sichtbar. |
| MEC-005 – Die Last des Riesen (II) | Gewichtskraft, Auflagefläche, mechanischer und hydrostatischer Druck | Bei gleicher Last Auflageflächen wechseln; anschließend Druck in unterschiedlicher Wassertiefe vergleichen. |
| MEC-010 – Die Brücke der Ingenieure (III) | Auflagedruck und Tragfähigkeit | Fundamente dimensionieren und Lasten verteilen; Druckgrenzen und statisches Gleichgewicht getrennt prüfen. |
| MEC-014 – Die Maschine der Gilden (IV) | Hydraulische Kraftübertragung, Kolbenflächen, Volumenerhaltung | Hydraulische Hebebühne aus Kolben, Leitungen und Steuerventilen zusammensetzen. |
| MEC-015 – Das mechanische Meisterwerk (V) | Kraft, Weg, Arbeit, hydraulische und mechanische Übersetzung, Wirkungsgrad | Hafenlast mit begrenzter Eingabekraft und begrenztem Hub bewegen. Mehrere gleichwertige sichere Bauweisen akzeptieren. |

## Fachlicher Rahmen
- Auflagedruck bei gleichmäßiger senkrechter Belastung: p = F/A; 1 Pa = 1 N/m².
- Hydrostatischer Überdruck bei konstanter Dichte und Schwerebeschleunigung: p = ρgh. Absoluter Druck enthält zusätzlich den Oberflächendruck.
- Hydraulik (ideale inkompressible Flüssigkeit, Kolben auf gleicher Höhe, quasistatisch, keine Verluste): F1/A1 = F2/A2 und A1·s1 = A2·s2. Druckänderung wird nach dem Pascalschen Prinzip übertragen. Größere Kraft bedeutet entsprechend geringeren Hub; keine Energievermehrung.
- Beispiel: 100 N auf 10 cm² erzeugen 100 kPa Überdruck. Ein zweiter Kolben von 50 cm² liefert ideal 500 N; bei 10 cm Eingangshub beträgt sein Hub 2 cm. Beide Arbeiten betragen 10 J.
- Verluste erst in der Vertiefung als explizite Modellparameter (z. B. Reibung und Leckage) behandeln. Wirkungsgrad ≤ 1. Keine realen Geräteauslegungs- oder Sicherheitsversprechen aus dem Spielmodell ableiten.
- Pneumatik als Vergleich mit kompressiblen Gasen; thermische Gasdruckänderungen bleiben in Thermica, elektrische Spannung/Strom in Electrica.

## Unterrichtsstil – Mutter Wispel (Textentwurf)
„Na, Lehrling, der kleine Kolben soll diesen schweren Stein heben? Dann drück einmal. Siehst du, wie sich der breite Kolben auf der anderen Seite bewegt? Du gewinnst Kraft, aber du bezahlst mit Weg. Wo du deine Hand eine ganze Spanne bewegst, hebt sich die Last nur ein kleines Stück. Die Maschine schenkt dir keine Arbeit. Sie verteilt sie bloß anders.“

Corvin Hale ergänzt: „Der Druck ist nicht dasselbe wie die Kraft. Bei gleichem Druck wirkt auf eine größere Kolbenfläche eine größere Kraft. Messt deshalb stets beide Flächen, beide Hübe und die Kräfte, ehe ihr die Bilanz zieht.“

## Solver- und Testauftrag
Deterministische, begrenzte Parameter aus Seed und Forschungsstufe; zulässige Bauteilgrößen und Kraft-/Hubgrenzen im sichtbaren Prompt. Kandidaten enumerieren und unabhängig über Kraft-, Volumen-, Arbeits- und Sicherheitsbedingungen prüfen; unlösbare Seeds verwerfen. Einheiten intern SI; ganzzahlige oder rationale Repräsentation für Grenzwerte bevorzugen. Alle gültigen gleichwertigen Lösungen anerkennen. Testfälle: gleiche Flächen, Flächenverhältnis umgekehrt, zu kleiner Hub, Leckage, ungültige Flächen, zu hohe Last, Grenzwerte und Rundung. Keine neue produktive Engine, keine Änderung der drei vorhandenen Referenzverträge. Integration erst nach technischer Abnahme.
