# Valcrest – Squire & Martial Arts 2.0
Stand: 2026-12-15 · K01/K02 · Design, keine produktive Freischaltung

## Entscheidungsprotokoll
### K-E01 – Ausbildung und Spezialisierung
Status: GENEHMIGT (Nutzerantwort C, 15.12.2026).
Freies Grundwissen mit exklusiver Meisterschaft. Jeder Knappe darf grundsätzlich in allen drei Ausbildungsbereichen lernen. Fortgeschrittene spezialisierungsspezifische Fähigkeiten, besonders mächtige Zauber/Rituale und Meistertechniken bleiben den jeweiligen Spezialisierungen vorbehalten. Keine Änderung der bestehenden Klassenwahl oder gespeicherten Pfadindizes. Welche konkreten Inhalte exklusiv sind, wird je Fach separat abgestimmt. Die drei Institutionen sind Arbeitsbezeichnungen, keine neuen verbindlichen Lore-Namen.

## K01 – geprüfter Bestand
- data/app/01-basis.js: PATHS.knappe enthält fünf Pfade mit zehn Subklassen in gespeicherter Reihenfolge:
  0 Ritterschaft: Paladin, Bannerträger (heiligeslicht)
  1 Waffenmeister: Klingenmeister, Kampfschmied (klingensturm)
  2 Wächter: Bollwerk, Runenschild (runenwall)
  3 Wildes Blut: Berserker, Totemkrieger (tiergeist)
  4 Jagd: Waldläufer, Monsterjäger (jaegermal)
- SUBAB enthält u.a. Göttlicher Schlag, Kriegsbanner, Klingenwirbel, Glühende Klinge, Schildwall, Runenreflexion, Kampfrausch, Bärengeist, Doppelschuss, Schwachstelle. Nicht duplizieren.
- mast/mastXP und wclass: vorhandene Waffenfamilien und XP-Progression; keine konkurrierende Waffen-XP-Datenbank. data/engine/mastery-engine.js: autorisierte Ereignisse, Sequenzschutz, Fähigkeiten-IDs. Erst Integrationsvertrag klären.
- Bestehende Folianten in IT, u.a. f_lucis Liber Lucis, f_herbar Herbarium Arcanum, f_geduld Codex der Geduld, f_wiederkehr Grimoire der Wiederkehr. Werte, Slots, Synergien unverändert.
- Spellcraft registry.json und knight_hunter_fusion_plan.json: 20 KPJ-Entwürfe, existierende Zauber/Fusionen und Status explizit berücksichtigen; nicht als produktiv verfügbar behandeln.
- Discovery PR #143 bleibt eigenständig; bei Prüfung Head dbc5b77e. Kein paralleler Discovery- oder Save-Store. Spellcraft #142 ebenfalls unabhängig.
- Chronik-Buchansicht (openBook/bookView) ist nicht automatisch ein Folianten-Inspektor. Nicht überschreiben.

## K02 – vorläufiger technischer Vertrag
- Bestehende Pfad-/Subklassen-IDs und passive Boni unverändert lassen. Curriculum-Zugriff und tatsächliche Ausführungsberechtigung trennen.
- Grundwissen: für alle Knappen unabhängig von Pfadwahl, fachliche Voraussetzungen weiterhin möglich.
- Exklusive Meisterschaft: hostgeprüfte Spezialisierung und Lernnachweis. Keine Freischaltung durch reine DM-Erzählung. Bestehende Rechte aus Altspielständen nicht entfernen.
- Haupt-/Ergänzungsausbildung in Kirche, Lanze, Wildnis als didaktische Zuordnung, nicht als zusätzlicher Charakterpfad.
- Keine festen XP-, Gold-, Zeit- oder Mana-Werte vor Abstimmung der entsprechenden Mechanik; keine Änderung an Main, #142 oder #143.

## K03 – Buchengine (Entwurfsstand)
Vorhandene Folianten-ID und individuelle Inventar-UID trennen; Text/Seiten, sichtbares Wissen, verborgene Entdeckungsdefinitionen und Besitzkontext referenzieren. Discovery soll die autorisierte Entdeckung und Einmalvergabe übernehmen. UI darf keine unbekannten Geheimnisnamen, Anzahl oder Belohnungen offenlegen. Belohnungstypen: Hinweis, Echo, Talent, Zauber, Rezept, Forschungsaufgabe; nur gültige registrierte IDs. Untersuchung nutzt vorhandene Zauber/Kompetenzen. Lesen verändert keine Ausrüstungsboni. Beibehaltung des nativen Spielstands; kein eigener Save.
### K-E02 – Geheimnisse bei mehreren Exemplaren
GENEHMIGT (Nutzerantwort C, 15.12.2026). Gemeinsame Titelgeheimnisse plus ausgewählte einzigartige Exemplargeheimnisse. Entdeckung/Belohnung derselben Geheimnis-ID höchstens einmal pro Charakter; individuelle Geheimnis-IDs nur für ausdrücklich definierte besondere Exemplare, keine zufällige Neuwürfelung durch Kauf/Verkauf. Technischer Prototyp ohne produktive Belohnungsvergabe zulässig.

## Nächste Pakete
K03 Buchsystem; K04 Kirche/Philosophie; K05 heilige Zauber; K06 Rituale; K07 Naturkunde; K08 Survival/Bestiarium; K09 Bogen; K10 Kriegskunst; K11 Waffenmeisterschaft; K12 Minispiele; K13 Lehrer/Prüfungen; K14 Assets; K15 Integration/Tests.

## K03 – Integrationspräzisierung
Prüfung #143 (dbc5b77e): Discovery verwaltet vor allem innovative Fähigkeiten, Forschung und Freigabe; kein nachgewiesener fertiger statischer Folianten-Belohnungspfad. Daher erst isolierte Buchprojektion, anschließend gezielter gemeinsamer Host-Vertrag für statische Fundquittungen, ohne neue Save-Datenbank oder Umweg über Forschungsanträge. Keine implizite Produktionsfreigabe. Unbekannte Geheimnisse und Belohnungen bleiben in der privaten Katalogprojektion, nicht im UI-/DM-Paket. Bei rein clientseitig ausgeliefertem Katalog ist Schutz vor Quelltextinspektion nicht garantiert.

## K-E03 – Untersuchungsinteraktion
GENEHMIGT: C kombiniert (15.12.2026). Automatische Entdeckung nur bei guten Lesekenntnissen UND guter Wahrnehmung; beide Mindestwerte müssen unabhängig erfüllt sein. Komplexe Geheimnisse bleiben gezielten manuellen Methoden vorbehalten. Konkrete Skalen und Schwellen noch offen. Kein automatischer Fund durch bloßes Öffnen, kein Ersatz fehlender Lesekenntnis durch hohe Wahrnehmung oder umgekehrt.

## Verbindlicher Entwicklungsprozess (Nutzervorgabe 15.12.2026)
Kein Sammel-PR nach Vorbild #142. Jeder PR hat genau einen klar abgegrenzten, eigenständig abnehmbaren Modulvertrag oder eine kleine Host-Integration. Eigenständige Tests, kompatible Schnittstellen, dokumentierte Abhängigkeiten und keine unbeabsichtigte Produktionsfreischaltung. Neue unabhängige Branches vom aktuellen Main; abhängige Module erst nach Merge der Grundlage darauf aufbauen oder getrennt gestapelt mit ausdrücklich benanntem Basis-PR. Keine kopierten Engine-Dateien und kein Zusammenziehen aller Entwicklungsbranches. Main nicht direkt ändern. PR bei fachlich abgeschlossener, eigenständig prüfbarer Teilfunktion eröffnen; CI und Merge-Konflikte vor Merge prüfen. Keine automatische Zusammenführung. Prototypen, große Assets und Test-Fixtures getrennt halten; nur notwendige Laufzeit-/Testdateien ins jeweilige Modul. Entscheidungen mit Nutzer abstimmen; verbindliche Spielregeln im Protokoll festhalten. Technische Größenleitlinie: bevorzugt wenige zusammengehörige Dateien; Umfang nach Funktion, nicht künstlicher Zeilenzahl.

### Modulschnitt und Merge-Reihenfolge
| Paket | Grenze | Abhängigkeit |
|---|---|---|
| BOOK-01 | Titel-/Exemplar-Katalog, sichtbare Projektion, Tests | keine |
| BOOK-02 | Untersuchungsmethoden, Hinweise, autorisierte Nachweise | BOOK-01, K-E03 |
| BOOK-03 | native Besitz-/Fundquittung und einmalige Belohnung | BOOK-02, Discovery-/Save-Host-Vertrag |
| BOOK-04 | Buch-UI, barrierefreie Seiten und Interaktion | BOOK-02; produktive Vergabe erst BOOK-03 |
| LEARN-01 | fachübergreifende Lern- und Spezialisierungsregeln | K-E01, vorhandene Pfad-IDs |
| LEARN-02 | native Unterrichts-/Prüfungsquittung | LEARN-01, bestehender Save |
| CHURCH-01 | Theologie, Philosophie, Dämonologie (Katalog und Lektionen) | LEARN-01 |
| HOLY-01 | heilige Zauber: Katalog, Regeln, Tests | Spellcraft-Schnittstelle |
| HOLY-02 | Wasserweihe und Item-Interaktion | HOLY-01, Inventar-/Effektvertrag |
| HOLY-03 | Exorzismus-Ritual und Prüfungen | HOLY-01, Ritual-/Host-Vertrag |
| WILD-01 | Naturkunde, Bestiarium und Pflanzenkatalog | LEARN-01, Kreaturendaten |
| WILD-02 | Survival: Spielwasser, Nahrung, Lager | WILD-01, bestehende Welt-/Zeitengine |
| BOW-01 | Bogenmanöver und Spezialmunition | bestehende Kampf-/Munitionsschnittstelle |
| MARTIAL-01 | Waffenmeisterschaft: Erweiterung der vorhandenen XP-Mechanik | bestehende Mastery Engine |
| MARTIAL-02 | Waffen-/Schildmanöver | MARTIAL-01, Combat |
| MARTIAL-03 | Kriegskunst und Klassenlektionen | LEARN-01 |
| HOST-* | getrennte produktive Anbindung pro Modul | zugehörige freigegebene Modulversion |
| ASSET-* | Inhalte, Bilder und VFX in begrenzten, thematischen Paketen | zugehörige freigegebene IDs |
Die Aufteilung ist technische Arbeitsplanung, keine Genehmigung noch offener Spielregeln. Unabhängige Pakete dürfen parallel entstehen. Kein globaler Abschluss-PR erforderlich.

### K-E04 – Lesekunst
GENEHMIGT B, 15.12.2026: eigenständige globale Lesekunst 0–V, Gossenkind 0, Knappe I, Novize II. Automatische Entdeckung frühestens III und nur mit ausreichender Wahrnehmung. Separate Rangprojektion in LEARN-READ-01 (#174); kein Kopieren der Lernengine. Native Kopplung separat. Lernfortschritt und konkrete Wahrnehmungswerte offen.
