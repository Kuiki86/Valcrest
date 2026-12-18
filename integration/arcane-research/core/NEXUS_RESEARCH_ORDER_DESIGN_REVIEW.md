# Arcane Nexus – Forschungsaufträge (Entwurf zur Abnahme)

Stand: 18.12.2026 · Basis 96e79b5f347bfe1cf9d1ca867d27bafd0c5608af. Dieser Entwurf verändert weder Spielstand noch bestehende Regeln. Keine produktive Anbindung oder Freigabe.

## Verbindliche Nutzerentscheidungen

- Das Nexus ist ein magisches Gerät. Jeder zuständige Lehrmeister verweist **immer zuerst** an das Nexus, wenn kein offener Forschungsauftrag besteht. Keine zweite Auswertung über einen anderen Lehrmeister. Bei laufendem Auftrag führt der Lehrer zur passenden Lehre bzw. verweist auf den richtigen Kollegen.
- Das Gerät prüft bekannte Zauber, Kern- und Fusionsvoraussetzungen. Es würfelt die Kategorie genau einmal: 25 % unbekannter erforschbarer Grundkern, 40 % unbekannter erforschbarer Fusionskern, 25 % Zauberfortschritt (Kern-EP für einen zufällig ausgewählten bekannten Zauber), 10 % kein Ergebnis.
- Bei einer Grundkern- oder Fusionsauswahl ohne verfügbaren Kandidaten: Ersatzauftrag mit zufälligen Nexus-Spielen; 50 **Charakter-EP** nach erfolgreichem Abschluss. Nicht erneut eine andere Kategorie auswürfeln.
- Erneute Nutzung erst an einem späteren Ingame-Tag **und** nach Abschluss/Abbruch des vorherigen Auftrags. Das gilt auch bei „Nichts“ und Zauber-EP; das Tagesergebnis muss vor Darstellung gespeichert werden.
- Pro ausgewähltem Grund- oder Fusionskern 3–5 thematisch passende prozedurale Aufgaben aus den zehn Nexus-Typen, abhängig von Zauberstärke. Danach wird der Entwicklungsauftrag mit den benötigten bestehenden Lehren/Minispielen sichtbar. Bereits gehörte Lehre: der jeweilige Lehrer fragt nach Wiederholung; bereits bestandene praktische Nachweise bleiben gültig und werden nicht erneut vergütet. Gehört ist nicht gleich bestanden.

## Vorschläge (noch nicht freigegeben)

- Innerhalb der ausgewürfelten Kategorie gleichverteilte Auswahl aus dem tatsächlich zugelassenen, unbekannten Kandidatenpool; kein neuer Grundkern und keine neue Fusion außerhalb des bestehenden Katalogs.
- Ersatzauftrag: drei zufällige lösbare Nexus-Spiele, 50 Basis-Charakter-EP über die vorhandene normale Charakterprogression. Der bestehende Bonusmechanismus bleibt wirksam. Kein weiterer EP-Anspruch für wiederholtes Bestätigen, Neuladen oder Abbruch.
- Zauberfortschritt: +5 Kern-EP als Startwert für die Abnahme, über vorhandenes `hero.coreXp`, nicht durch Erhöhung der Anzahl tatsächlich gewirkter Zauber. Normale Kernkurve: 1 EP je gelungenem Einsatz, sichtbare Meisterschaftsgrenzen 10/30/75/150 EP. Keine Auswahl eines vollendeten Kerns, Fortschritt bis zur bestehenden Obergrenze; Bindung an bekannte ausführbare Zauber. Kein Kandidat: derselbe Ersatzauftrag (noch zu bestätigen).
- Stärke-Einstufung im Register ist ein vorläufiger Vorschlag anhand Grundmana, Rollenmana und bestehender Kernvoraussetzungen; Mana ist nicht gleich Wirkungsmacht. Die 3–5-Aufgaben-Staffel muss noch hinsichtlich tatsächlicher Zauberwirkung, Stärke, Seltenheit und Aufwand abgenommen werden.
- Variante/Form sind keine zusätzlichen Grund- oder Fusionsgewinne. Vier Review-Profile werden separat geführt; keine Verlosung ohne explizite spätere Entscheidung.
- Freies Studium und selbst formulierte Discovery-Projekte verwenden weiterhin die bestehenden Nachweise. Für Lehrmeister gilt die obige Verweisregel: kein unbeabsichtigtes Umgehen der Nexus-Auftragskette über einen zweiten Lehrmeister oder die bisherige freie Studienansicht. Die genaue Sichtbarkeit eines getrennten freiwilligen Studiums außerhalb eines Auftrags und die Übergänge zu einem bereits offenen eigenen Discovery-Auftrag sind bei der Host-Integration noch festzulegen, ohne vorhandene Discovery-Daten zu verlieren.

## Ablauf

1. Lehrmeister/echte Szene: Prüfen, ob ein aktiver Forschungsauftrag vorliegt. Wenn nicht: Verweis an das Gerät; Gerät und Tagesberechtigung sind keine Teleportation, kein Lehrmeister-Ersatz.
2. Nexus-Auswertung: stabile Spielstand- und Tagesbindung, Kategorie auswürfeln, Kandidaten nach kanonischen Voraussetzungs- und Ausführungsprüfungen filtern, Ziel/Seed/Auftrag dauerhaft speichern. Keine Neuauswertung durch Reload, PWA-Update, Mentorwechsel oder UI.
3. Nexus-Prüfungen: 3–5 zum Ziel passende Aufgaben, einzeln an Auftrag und stabile Aufgabe/Seed/Revision gebunden, vorhandenen Solver einsetzen; richtige und falsche Lösung nachweisen, fachlich unzulässige Pfade gar nicht erzeugen. Bereits gelöste Aufgaben bleiben bei Reload erhalten.
4. Entwicklungsauftrag: konkrete Lehr-IDs, richtige Lehrmeister und Werkbank, Reihenfolge/Voraussetzungen, Zeit und vorhandene Materialkosten aus dem bestehenden Forschungssystem. Ist die Theorie bekannt, Wiederholung anbieten; ist die Prüfung noch offen, diese nicht überspringen. Ist der Nachweis bereits vorhanden, vorhandene Auszeichnung übernehmen.
5. Abschluss: erst nach allen verlangten Nachweisen und erneuter Prüfung der unveränderten erlaubten Kern-/Fusionsvoraussetzungen. Einmaliger Abschluss durch bestehenden autoritativen Grant/Progression-Pfad, nicht durch UI, DM, Nexus-Client oder Admin-Picker. Keine neue Fähigkeit durch unbelegte freie Textantwort.
6. In den Fällen EP, kein Ergebnis oder Ersatzauftrag: keine Kernfreigabe. Bei leerem Pool den bestätigten Ersatzweg verwenden; 10 %-Kategorie „Nichts“ bleibt wirklich ohne Belohnung. Abbruch vergütet nicht.

## Bestandsabgleich

- `valcrest_spellcraft_work/registry.json` + `fusion_profiles.js` + `fusion_catalog.js`: 59 Grundkerne, 10 klassische Elementfusionen, 134 weitere Fusionen (82 registrierte + 52 beim Laden aus Profilen installierte), 2 Varianten, 2 Flächenformen = 207 unterschiedliche Effekte; 203 Kern-/Fusionsprofile im Zielumfang. Ausschließlich echte kanonische IDs.
- `ports/research-index.js`, `ports/research-decisions.js` (Entscheidung 46): 123 Lehren, direkte Effektbezüge zu 53 unterschiedlichen Kern-/Fusions-IDs (33 Grundkerne, 20 Fusionen). Alle bisherigen direkten Bezüge stehen im Feld `existingLinks`, zusätzlich werden passende vorhandene Lehren zur Abnahme vorgeschlagen. Das ist keine neue automatische Pflichtkette.
- `ports/catalog.js` / `spellcraft.js`: Quellen für dokumentierte Kern- und Fusionsvoraussetzungen. Klassische Fusionen besitzen außerdem eigene native Bedingungen (u. a. Element-Kernlevel, vorhandene Freischaltlogik). Die Erzeugung eines Auftrags darf keine Lern-/Meisterschaftsvoraussetzung umgehen; insbesondere nicht bereits die erst zu erforschende Freigabe als Voraussetzung für ihren eigenen Auftrag verlangen.
- `ports/native-workshop-host.js` / `research-progress.js` / `local-discovery-host.js`: bestehende Forschungszuordnung, einmalige Nachweise, getrennte Charakter-, Kern- und Forschungs-EP. Lehrmeister und Werkbank bleiben bestehende Autorität, keine zweite Fortschrittsverwaltung.
- `data/app/01-basis.js` / `data/app/03-fortschritt-welt.js` / `data/app/04-kampf.js`: Kern-EP werden über den bestehenden Kern-EP-Stand und echte Einsätze gelesen. Keine Erhöhung von Kampf-Einsätzen durch Forschung.
- `nexus2/model.js` / `nexus2/catalog.js`: zehn bestehende Rätseltypen, fünf Stufen (nicht alle Kombinationen erlaubt). Gegenwärtige Seeds wählen noch zufällig Themen; einige Formen sind an feste Beispielbeziehungen gebunden. **Noch keine** produktive themengesteuerte Erzeugung.

## Review-Register

`NEXUS_RESEARCH_ASSIGNMENTS_REVIEW.json` enthält für alle 203 Kern-/Fusions-IDs jeweils 3–5 konkrete Rätseltyp-/Stufenvorschläge und eine Liste passender Lehr-IDs. Vier Variante/Form-Profile separat, 207 Zeilen insgesamt. Die Einträge sind ausschließlich Review-Daten; die Anzahl der Lehr-IDs pro Effekt ist eine Kandidatenliste, nicht ungeprüft eine Pflichtanzahl. Alle bestehenden direkten Entscheidung-46-Bezüge bleiben erhalten.

Die spätere Zuordnung der Lehrinhalte zu den 64 vorgeschlagenen Nexus-Aspekten und den dazugehörigen fachlichen Beziehungen muss einzeln geprüft werden. Keine Scheinwissenschaft: Chronomantie, Beschwörung, Flüche, Seelenwanderung und ähnliche Fantasieeffekte verwenden naturwissenschaftliche Analogien nur für sinnvolle Teilprinzipien; magische Lore bleibt Lore. Keine neuen Aspekte, Kanten, Grundkerne oder Fusionen ohne Abnahme. Für einen nicht sinnvoll abbildbaren Effekt keinen beliebigen fremden Themen-Seed als angeblich passenden Nexus-Nachweis verwenden.

## Technische nächste Schritte und Abnahme

1. Stärke- und Lehrplanzuordnung abnehmen; konkrete Aspektbezüge/Fachgebiete und notwendige vs. optionale Lehren prüfen. Bestehende Voraussetzungen und Reihenfolge berücksichtigen.
2. Themengesteuerten Generator für jeden im Register verwendeten Typ/Wissensbereich erweitern, ohne die allgemeine Admin-Testauswahl zu verändern. Für jeden Zieltyp mindestens eine gültige richtige und eine gültige falsche Belegung testen; mehrere Seeds, alle vorgesehenen Stufen, keine falschen fachlichen Verbindungen.
3. Nativer Host: Tagesauswertung 25/40/25/10 anhand deterministischer Grenzwerte; leere Pools, bereits bekannte Kerne, erlaubte Voraussetzung, maximale Kern-EP, einmalige 50 Charakter-EP, Abbruch, Reload, Spielstandwechsel, PWA/offline. Kein UI-Zugriff kann Ziel oder Lösungsschlüssel autorisieren.
4. Nativer Lehrmeister: kein Auftrag → immer Nexus-Hinweis (auch wenn für heute gesperrt), offener Auftrag → richtige Lehre, bereits gehört → Frage zur Wiederholung, bestanden → Nachweis ohne doppelte EP; kein unzulässiger Unterricht über fremde Mentor-/Admin-Zugänge. Freies Studium/Discovery-Bestand erhalten, Übergang abgleichen.
5. Smartphone/iPad/Desktop, Admin-Save-Neutralität, Story- und Minispiel-Matrix sowie Spellcraft/Discovery-Integration vollständig erfolgreich. Erst nach Freigabe und persönlichen Abnahmen eine Veröffentlichung vorsehen.

