# Arcane Research 2.0 · Qualifikation W18.8 und Grafikbedarf W18.7a

## Prüfstand und Reihenfolge
Basis: W18.6 ZIP SHA256 `686d93c25eadfc89b75c1063620a3f6ce9656469854ffc48ffa301629392dfe3`. Originaldateien vor Änderung gegen dessen Prüfsummen abgeglichen. Der Core ist eigenständig, ohne zweite Save-/XP-/Fusionsengine. Produktionsfreigabe bleibt ausdrücklich gesperrt.

| Arbeitspaket | Ergebnis | Rest |
|---|---|---|
| W18.6-GIT | eigener Core-Zweig, aktueller modularer Stand für Draft-PR | kein Merge |
| W18.8a | Katalog-/Inhaltsprüfung 123/123; modellbezogene Formeln geprüft; fachliche Grenzen nachgeschärft | externes Fachlektorat und vollständige wissenschaftliche Quellenabnahme |
| W18.8b | 93 neue getrennte Akzeptanzorakel, 30 vorhandene konstruktive Solver; alle Regressionen grün | nicht alle möglichen Seeds, keine Produktionsprüfung |
| W18.8c | Stufen I–V und 123 aufgabenspezifische Prüf-/Verbesserungshinweise | menschliche Lern-/Spielabnahme, freie Konstruktionen |
| W18.8d | Immersionskorrekturen in UI, Runensprache und ausgewählten Scholien, freigegebene Arcana-Texte unverändert | menschliches Lektorat der nicht freigegebenen sieben Disziplinen |
| W18.8e | alle 10 Nexus-Typen und 41 zulässigen Typ/Stufen-Paare separat graphentheoretisch geprüft | sechs höhere Spezialvarianten noch kompakt, Aspektregister Designentwurf |
| W18.8f | Originalschnittstellen und neun historische Skalarvektoren abgeglichen; Integrationsvertrag | 120 Bindungen, 53 effektlose Aufgaben und produktive Installation/Save offen |
| W18.7a | vollständiger motivbezogener Plan für alle 123 Werkstätten und 96 Nexus-Assets, 12 gemeinsame Pakete | Rendering, Wiederverwendungsabgleich des gesamten Spiel-Assetbestands und visueller Test folgen separat |

## Prüfmethodik und tatsächliche Nachweise
- `content-audit.js`: eindeutige IDs, kanonische Titel/Stufen (zusätzlich gegen Übergabe-AUFGABEN.csv), Mentoren, Lernziel-IDs, 123 unterschiedliche Einstiege, 369 Vorlesungsabschnitte und 369 Hilfen, je 1 Verständnisfrage, Quellen/Modellgrenzen. 26/30/29/25/13 Einheiten in Stufen I–V. Strukturtest ≠ fachliches oder erzählerisches Lektorat.
- `oracles.js`: 93 Modelle, 558 Fälle, 33.806 vollständig enumerierte Antwortkombinationen. Separate Akzeptanzformeln/Tabellen, Erhaltungsbilanzen, alternative optische/graphentheoretische Konstruktionen; jeweilige vollständige optimale Antwortmenge mit bisherigem Solver verglichen. Modellannahmen sind teilweise gemeinsam vorgegeben; kein extern unabhängiges Gutachten. Für Arcana/Mechanica 30 bereits bestehende Solver gegen Evaluator vollständig in den getesteten Seedfällen geprüft. Alle 123 abgedeckt, einzelne alte Modelle verwenden gemeinsam definierte physikalische Hilfsfunktionen.
- `nexus-audit.js`: 41 zulässige Typ/Stufen-Paare (Seed 17), 224.829 Belegungen, getrennte gerichtete axiale Nachbarschaft und DFS, Vergleich jeder Belegung und sämtlicher Minima. Vorhandener Test zusätzlich 205 Fälle/1.124.129 Belegungen. 64 Aspekte in erzeugten Paletten/festen Feldern über 76 zusätzliche Seeds erreicht; nicht alle als obligatorisches Lernziel. Vier Typen verfügen über komplexere IV/V-Netze; sechs bleiben kompakter. Alle zehn Feldtypen im Test. Pfeile sind gerichtete didaktische Beziehungen, **keine universellen Kausalgesetze**. Kausalitätsflag nur im definierten Kontext; Labels in `nexus2/catalog.js` beibehalten, kein neuer Graph.
- Alle sechs bisherigen Node-Modellregressionen sowie vier Chromium-Suiten bei 385/1280 px bestanden. Aktuelle JSON-Nachweise unter `tests/`. Kein echter Spieler-/Produktiv-Save-Test.
- Historische Referenzverträge: 9 lokale Vergleichsvektoren (`reference-contracts.js`), nicht als live-installierte Solver ausgegeben.

## Konkrete Korrekturen und fachliche Hinweise
- OPT-008: Gegenstand in Brennebene erzeugt kein endliches reelles Schirmbild; Anzeige korrigiert, Bewertung unverändert. Vergrößerungsbetrag in aktueller Aufgabenfamilie nur 1, spätere Varianten sinnvoll.
- OPT-014: aktuelles Experiment prüft Spiegelpfad, Strahlteilung und Bündelung, keine freie Brechung/Totalreflexion; Scholien abgegrenzt, keine erfundene Mechanik.
- MEC-004: überholter Hinweis auf spätere Hydraulik vertieft; MEC-014/015 sind vorhanden. Quasistatische, idealisierte Lehrmodelle (Druck, Kraft/Weg, Güte), keine reale Maschinenplanung.
- ELE-006: historische Zählmarken von Ampere unterschieden; bestehende Skalarantwort unverändert. ELE-008: Polschluss/Überlast sprachlich statt interner englischer Statuswerte.
- ALC-015: Reaktionsketten sind abstrakte Stoffmarken, keine realen chemischen Elementsymbole. ALC-018: Ausbeute und Reinheit sind separate Lehrkennwerte, nicht automatisch reine Produktmasse. THE-012: reversible Obergrenze ist im idealen Modell erreichbar, reale Maschinen darunter.
- Gemeinsame UI: Versuchssiegel statt Seed, Forschungsprüfung statt prozeduraler Versuch; kein interner Revisionscode in der Spielerzeile. Bei falscher Vorhersage nicht mehr unmittelbar die Lösung anzeigen; ohne XP-/Bewertungsänderung. Arcana-Lektions- und Vorlesungsdateien unverändert.
- Ausgewählte fachliche Referenzpunkte: Pascal/Flüssigkeitsdruck; ausgeglichene Reaktionsgleichungen, Stöchiometrie, Katalyse; Photosynthese und Energiefluss im Ökosystem. Bestehende Quellen und Scholien bleiben erhalten. Keine Behauptung, alle 123 Quellen seien einzeln extern verifiziert.
- Didaktische/visuelle Prüfaufträge pro Lehreinheit in `LEHREINHEIT_AUDIT.csv` konkretisiert; Empfehlung: Handlung und Vorhersage vor Ergebnis, Messgrößen nicht nur farblich unterscheiden, alternative Lösungen zulassen, Modellgrenzen sichtbar halten. Kein neuer Schwierigkeits- oder Belohnungsmechanismus.

## Grafikplanung
`ASSETBEDARF.json` enthält 231 Planungsdatensätze: 96 bestehende Nexus-Kennungen, 123 aufgabenspezifische Instrument-/Darstellungskits und 12 gemeinsame Baukasten-/UI-Kits. Kit ist kein einzelnes Bild, sondern Renderauftrag mit wiederverwendbaren Bestandteilen. Noch keine neuen finalen Grafikdateien erzeugt. Finale Einzelassetanzahl erst nach Wiederverwendungs- und Atlasabgleich bestimmen. Alle neuen Laborkennungen sind Vorschläge, keine kanonischen Item-/NPC-IDs. Keine gebackenen Texte, Winkelwerte, Messzahlen, Lösungswege oder Statuswerte. Antikgold, dunkle warme Eiche, warmes Lampenlicht und kühles Hextech-Blau; lesbare Silhouetten, transparent freigestellte Bauteile, Skalierung/Anker für Live-Overlays. Geometrie, Kollisionsgrenzen, fachliche Diagramme und messwertabhängige Darstellung bleiben Vektor-/Laufzeitlogik. Bereits vorhandene Valcrest-Professoren-/UI-Grafiken nicht erneut rendern.

Prioritäten: P0 gemeinsame UI, acht Laborkammern und Nexus-Symbole; P1 Grundlagen- und Anwendungswerkstätten; P2 komplexe Meisterwerkstätten. Die Reihenfolge ist technische Planung, keine Änderung der Forschungsstufen. Vor W18.7b finalen Assetbestand und Zuordnungen abgleichen; kein Doppelrender.
