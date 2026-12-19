# Arcane Nexus – Forschungsaufträge (Entwurf zur Abnahme)

Stand: 18.12.2026 · Basis 96e79b5f347bfe1cf9d1ca867d27bafd0c5608af. Dieser Entwurf verändert weder Spielstand noch bestehende Regeln. Keine produktive Anbindung oder Freigabe.

## Verbindliche Nutzerentscheidungen

- Das Nexus ist ein magisches Gerät. Jeder zuständige Lehrmeister verweist **immer zuerst** an das Nexus, wenn kein offener Forschungsauftrag besteht. Keine zweite Auswertung über einen anderen Lehrmeister. Bei laufendem Auftrag führt der Lehrer zur passenden Lehre bzw. verweist auf den richtigen Kollegen.
- Das Gerät prüft bekannte Zauber, Kern- und Fusionsvoraussetzungen. Es würfelt die Kategorie genau einmal: 25 % unbekannter erforschbarer Grundkern, 40 % unbekannter erforschbarer Fusionskern, 25 % Zauberfortschritt (Kern-EP für einen zufällig ausgewählten bekannten Zauber), 10 % kein vorgegebener Forschungsimpuls (freiwillige eigene Discovery möglich).
- Bei einer Grundkern- oder Fusionsauswahl ohne verfügbaren Kandidaten: Ersatzauftrag mit zufälligen Nexus-Spielen; 50 **Charakter-EP** nach erfolgreichem Abschluss. Nicht erneut eine andere Kategorie auswürfeln.
- Erneute Nutzung erst an einem späteren Ingame-Tag **und** nach Abschluss/Abbruch des vorherigen Auftrags. Das gilt auch bei „Nichts“ und Zauber-EP; das Tagesergebnis muss vor Darstellung gespeichert werden.
- Pro ausgewähltem Grund- oder Fusionskern 3–5 thematisch passende prozedurale Aufgaben aus den zehn Nexus-Typen, abhängig von Zauberstärke. Danach wird der Entwicklungsauftrag mit den benötigten bestehenden Lehren/Minispielen sichtbar. Bereits gehörte Lehre: der jeweilige Lehrer fragt nach Wiederholung; bereits bestandene praktische Nachweise bleiben gültig und werden nicht erneut vergütet. Gehört ist nicht gleich bestanden.

## Vorschläge (noch nicht freigegeben)

- Innerhalb der ausgewürfelten Kategorie gleichverteilte Auswahl aus dem tatsächlich zugelassenen, unbekannten Kandidatenpool; kein neuer Grundkern und keine neue Fusion außerhalb des bestehenden Katalogs.
- Ersatzauftrag: drei zufällige lösbare Nexus-Spiele, 50 Basis-Charakter-EP über die vorhandene normale Charakterprogression. Der bestehende Bonusmechanismus bleibt wirksam. Kein weiterer EP-Anspruch für wiederholtes Bestätigen, Neuladen oder Abbruch.
- Zauberfortschritt: +5 Kern-EP als Startwert für die Abnahme, über vorhandenes `hero.coreXp`, nicht durch Erhöhung der Anzahl tatsächlich gewirkter Zauber. Normale Kernkurve: 1 EP je gelungenem Einsatz, sichtbare Meisterschaftsgrenzen 10/30/75/150 EP. Keine Auswahl eines vollendeten Kerns, Fortschritt bis zur bestehenden Obergrenze; Bindung an bekannte ausführbare Zauber. Kein Kandidat: derselbe Ersatzauftrag (noch zu bestätigen).
- Stärke-Einstufung im Register ist ein vorläufiger Vorschlag anhand Grundmana, Rollenmana und bestehender Kernvoraussetzungen; Mana ist nicht gleich Wirkungsmacht. Die 3–5-Aufgaben-Staffel muss noch hinsichtlich tatsächlicher Zauberwirkung, Stärke, Seltenheit und Aufwand abgenommen werden.
- Variante/Form sind keine zusätzlichen Grund- oder Fusionsgewinne. Vier Review-Profile werden separat geführt; keine Verlosung ohne explizite spätere Entscheidung.
- Freies Studium und selbst formulierte Discovery-Projekte verwenden weiterhin die bestehenden Nachweise. Neue freiwillige Discovery-Projekte aus dem Nexus werden bei der 10-%-Auswertung angeboten (Nutzerentscheidung 18.12.2026). Für Lehrmeister gilt die obige Verweisregel: kein unbeabsichtigtes Umgehen der Nexus-Auftragskette über einen zweiten Lehrmeister oder die bisherige freie Studienansicht. Die genaue Sichtbarkeit eines getrennten freiwilligen Studiums außerhalb eines Auftrags und die Übergänge zu einem bereits offenen eigenen Discovery-Auftrag sind bei der Host-Integration noch festzulegen, ohne vorhandene Discovery-Daten zu verlieren.

## Ablauf

1. Lehrmeister/echte Szene: Prüfen, ob ein aktiver Forschungsauftrag vorliegt. Wenn nicht: Verweis an das Gerät; Gerät und Tagesberechtigung sind keine Teleportation, kein Lehrmeister-Ersatz.
2. Nexus-Auswertung: stabile Spielstand- und Tagesbindung, Kategorie auswürfeln, Kandidaten nach kanonischen Voraussetzungs- und Ausführungsprüfungen filtern, Ziel/Seed/Auftrag dauerhaft speichern. Keine Neuauswertung durch Reload, PWA-Update, Mentorwechsel oder UI.
3. Nexus-Prüfungen: 3–5 zum Ziel passende Aufgaben, einzeln an Auftrag und stabile Aufgabe/Seed/Revision gebunden, vorhandenen Solver einsetzen; richtige und falsche Lösung nachweisen, fachlich unzulässige Pfade gar nicht erzeugen. Bereits gelöste Aufgaben bleiben bei Reload erhalten.
4. Entwicklungsauftrag: konkrete Lehr-IDs, richtige Lehrmeister und Werkbank, Reihenfolge/Voraussetzungen, Zeit und vorhandene Materialkosten aus dem bestehenden Forschungssystem. Ist die Theorie bekannt, Wiederholung anbieten; ist die Prüfung noch offen, diese nicht überspringen. Ist der Nachweis bereits vorhanden, vorhandene Auszeichnung übernehmen.
5. Abschluss: erst nach allen verlangten Nachweisen und erneuter Prüfung der unveränderten erlaubten Kern-/Fusionsvoraussetzungen. Einmaliger Abschluss durch bestehenden autoritativen Grant/Progression-Pfad, nicht durch UI, DM, Nexus-Client oder Admin-Picker. Keine neue Fähigkeit durch unbelegte freie Textantwort.
6. In den Fällen EP, kein Ergebnis oder Ersatzauftrag: keine Kernfreigabe. Bei leerem Pool den bestätigten Ersatzweg verwenden; 10 %-Kategorie „Nichts“ bleibt ohne automatische Belohnung; freiwillig kann stattdessen eine eigene Discovery angestoßen werden. Abbruch vergütet nicht.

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


## Ergänzung 18.12.2026 – Freiwillige Nexus-Discovery (bestätigt)

**Nutzerentscheidungen:** Der 10-%-Fall bietet dem Spieler freiwillig die Möglichkeit, eine eigene Forschungsarbeit zu beginnen. Ablehnen lässt das ursprüngliche Ergebnis ohne automatische Belohnung bestehen; die Kategorie wird nicht neu ausgewürfelt. Eine echte neue Entdeckung wird zunächst als **Discovery-Issue** zur Prüfung an den Entwickler geschickt. Erst nach dessen Prüfung wird ein Implementierungs-PR erstellt. Kein automatischer Merge oder Live-Release. Vorherige Entscheidung zum Issue-only-Spiel-Gateway bleibt damit bestehen.

### Spielerablauf
1. Kein offener Auftrag → der Lehrmeister verweist zum Gerät. Native Tagesauswertung auf Grundlage von `S.day`, einmalig im vorhandenen Save festgeschrieben. Die Wahrscheinlichkeiten 25/40/25/10 bleiben unverändert.
2. Ergebnis 10 %: freiwillige Auswahl „Eigene Forschungsarbeit beginnen“ oder „Heute nichts“. Kein Ersatzauftrag mit 50 Charakter-EP in diesem Fall; der Ersatz ist weiterhin nur für einen leeren Pool einer gezogenen Kern-Kategorie vorgesehen. Kein zweiter Wurf durch Ablehnen, Reload, Abbruch, Mentorwechsel oder einen zweiten Eingabekanal.
3. Eigene Idee → das vorhandene Liber Inventorum; **kein zweites Discovery-Modul**. Erschaffe z. B. eine Variante einer bekannten ausführbaren Fähigkeit; verwende die tatsächlich bekannten Bausteine und bestehenden Fragen aus `discovery-question-catalog.js`. Die bestehende Validatorik `validateDraft`/`createDiscovery` entscheidet über die Kandidatenform. Keine neuen Grundkerne ohne separate Entwicklerfreigabe. Bereits laufende echte Projekte bleiben erhalten und werden fortgeführt statt dupliziert.
4. Über Einordnung, konkrete Forschungsfragen, passende Lehrmeister und reale Werkbankversuche zu den bestehenden Discovery-Nachweisen. Wiederverwende bereits bestandene fachlich passende Lehren, ohne die Pflicht zum revisionsgebundenen Nachweis einer tatsächlich neuen Wirkungsvariante zu umgehen. Eine reine Umbenennung oder bereits existierende Kombination ist keine neue globale Variante; native Wiederentdeckung bleibt eigener Pfad.
5. Die Forschungsqualität, Neuheit, ausführbare Engines, Kosten, Simulation und Balance bleiben bestehende Discovery-Kriterien. Für nicht ausführbare Mechanismen ist nur der vorhandene Innovation-Proposal-Konzeptpfad zulässig, nicht die Erfindung eines funktionsfähigen neuen Kerns.
6. Lokales Ergebnis und externe Veröffentlichung sind zu trennen. **Bestätigt:** Am nächsten Ingame-Tag ist das Nexus nach dem lokalen Abschluss oder Abbruch der eigenen Forschungsarbeit des Spielers wieder benutzbar. Ausstehende Issue-Übertragung, Entwicklerprüfung, PR, Merge und Release sind dafür keine Sperre. Nur der bestehende autoritative Host darf den Abschluss/Abbruch der Spielerarbeit feststellen; der Client oder eine externe Statusänderung darf ihn nicht vortäuschen. Die genaue Zuordnung zur nativen Discovery-Spielerphase muss beim Hostanschluss ohne zweite Fortschrittsverwaltung erfolgen.

### GitHub- und Sicherheitsarchitektur
- Bestehendes `integration/discovery/proposal.mjs`: vollständige Registry, gültige Forschung, Neuheitsprüfung, bestätigtes Profil, Implementierungsbewertung >= 85, Balancing und Simulation für Implementation Proposal; fehlende Engines ausschließlich gem. bestehendem Innovation Proposal ohne fingierte Bewertung oder Spielbarkeit.
- Bestehendes `gateway.mjs`, `outbox.mjs` und Native-Host-Vertrag: öffentliche, redigierte Nutzlast, explizite Zustimmung, Dublettenschlüssel, fester Zielrepo, Rate-Limit, CAS/Outbox und Abgleich unklarer Sends. Kein Spielername, Spielstand, Chat, Token, private ID oder Rohdialog im öffentlichen Issue. Ohne autoritative Serverports kein Versand.
- Entwickler prüft das Issue, legt bei Freigabe den tatsächlichen Katalog-/Engine-Patch als getrennten Implementierungs-PR an; nutzt bestehende Engines und passende VFX, Release- und Regressionstests. Globale Katalogfreigabe erst nach Entwicklermerge und expliziter Veröffentlichung; keine Schreib-/PR-/Merge-Rechte aus Browser, DM oder Spielerfreitext. Offizielle Migration über bestehende Discovery-Freigaben.
- Aktueller native Discovery-Host (PR #262) erlaubt lokal create/answer/classify/startResearch/researchComplete sowie autorisierte Wiederentdeckung. Balance/Simulation/Review/queueProposal sind noch nicht produktiv geöffnet. Bestehende `local-discovery.js`, `existing-save.js`, Native-Workshop-Host und Ledger/Backend-CAS verwenden. Die 10-%-Option ist kein Ersatz für die Produktionsqualifikation dieser Ports.

### Technische Teilumsetzung (kein Runtime-Anschluss)
`host/nexus-research-order.cjs` liefert ausschließlich die exakt abgegrenzte Tageskategorie und reine Entscheidungshilfen für Tages-/Auftragssperre bzw. freiwilligen Aufruf des Liber Inventorum. Die vier Host-Vertragstests prüfen alle 100 Wurfwerte, Grenzwerte, aktive/abgelaufene Aufträge, Rückdatierung, verbotene Auswahl und die Kompatibilität zum existierenden Discovery-Kandidatenmodell. Kein neues Save-Format, kein GRANT, kein Issue, kein Netzwerk oder UI. Der nächste native Schritt muss Ergebnis und Wahl atomar im bestehenden Save binden, einschließlich einer bestehenden Discovery-ID bzw. genau einer neu angelegten Discovery-ID; die Helfer akzeptieren ausschließlich Host-seitig aufgelöste Eingaben und sind keine Autoritätsgrenze.

### Ist-Analyse des vorhandenen Rätselgenerators (18.12.2026)

Reproduzierbar aus Repo-Wurzel: `node integration/arcane-research/core/host/nexus-research-theme-audit.cjs`. Geprüft: **203 Kern-/Fusionsprofile, 858 vorgeschlagene Aufgabenpositionen, 34 Typ-/Stufenkombinationen × 16 feste Seeds = 544 generische Instanzen**. Alle 544 besitzen eine vom vorhandenen Solver akzeptierte Lösung und mindestens einen zulässigen falschen Austausch eines belegten Aspekts. Das ist keine Prüfung von 858 individuellen Zielrätseln.

Die grobe Warnprüfung vergleicht ausschließlich die Fachpräfixe der vorgeschlagenen Lehr-IDs mit den Fachgebieten der Aspekte einer korrekten Lösung (nicht den Distraktoren). Für 122 der 858 Positionen bestand in keiner der 16 Stichproben auch nur eine solche Überschneidung. Treffer sind **kein** Nachweis fachlich korrekter Zuordnung; fehlende Überlappung bei endlicher Stichprobe ist ebenfalls kein Beweis allgemeiner Unlösbarkeit. Die Ausgabe nennt jede betroffene Profil-ID.

| Rätseltyp | Aufgabenpositionen | Ohne Fachüberschneidung in der Stichprobe |
|---|---:|---:|
| Wissenspfad | 153 | 8 |
| Wissensnetz | 175 | 30 |
| Aspektvervollständigung | 148 | 5 |
| Stabilisierung | 49 | 7 |
| Aspektbudget | 115 | 21 |
| Fehlerdiagnose | 73 | 5 |
| Kausalkette | 40 | 2 |
| Kreislauf | 9 | 8 |
| Runenkonstruktion | 22 | 7 |
| Meisterkonstruktion | 74 | 29 |
| Gesamt | 858 | 122 |

Konkret: Giftklinge/Lebenskraft bekommen bei Stabilisierung bislang das feste Resonanz-Dämpfung-Beispiel (ARC statt ALC/VIT). Funkenkugel/Hexblitz: vorhandene Kausalketten enthalten in dieser Prüfung ARC/OPT/THE, keine ELE-Kette. Rattenschwarm/Tiergeist: Kreislauf ist fest der thermische Wasserkreislauf statt Vitalis. Deshalb zunächst echte fachliche Kandidatenbeziehungen der jeweiligen Zielmechanik zur Abnahme ausarbeiten, dann die entsprechenden Generatorfamilien parametrisieren. Keine neue erfundene fachliche Kante und kein bloßes Filtern zufälliger Seeds als Zielgenerator-Freigabe. Die 64 Aspekte und Stärke-/Lehrplanzuordnungen bleiben Review.

### Erster thematischer Generatorbaustein: Kausalkette (Review)

`host/nexus-themed-causal-review.cjs` ergänzt einen gezielt spezifizierten Typ 6. Er übernimmt die vorhandene Hex-Geometrie und nutzt ausschließlich bestehende gerichtete, als kausal markierte Katalogrelationen. Ein expliziter dreigliedriger Pfad bestimmt Quelle/Mitte/Ziel, zulässige Distraktoren stammen aus derselben Disziplin und werden mit dem ursprünglichen Evaluator/Solver geprüft. Keine neue Beziehung und kein Ändern der generischen Admin-Rätsel. `checkThemedCausalChain` rekonstruiert aus dem später hostseitig autorisierten Spec; die Lösung wird nicht in den öffentlichen Themen-Metadaten ausgegeben.

**Lokale Qualifikation:** alle 17 existierenden zwei-Kanten-Kausalketten × Stufen 2–5 × sieben Seeds = **476** deterministische Review-Instanzen. Jede hat eine akzeptierte Lösung und mindestens einen zulässigen fehlerhaften Austausch. Ungültige IDs, umgekehrte oder nicht kausale Relationen, wiederholte Aspekte und ungültige Seed/Stufe werden abgelehnt. Eine ELE-Beispielkette (Inhibition → Hexstrom → Polaritätsfeld) ist jetzt als Thema technisch möglich, statt zufällig Thermica oder Optica zu wählen. Ob sie zu einer bestimmten Blitz-Fähigkeit passt, bleibt fachlich abzunehmen: keine Zuordnung allein aufgrund des Elements.

Das ist ein Baustein für Typ 6, noch kein nativer Zielauftrag und keine Katalogfreigabe. Die übrigen neun Typen, konkrete Zielfachlichkeit aller Profile sowie echte Story-/Browser-Integration bleiben offen.

### Weitere thematische Generatorfamilien – Review (18.12.2026)

Die Nutzerentscheidung zur freiwilligen 10-%-Discovery einschließlich extern unabhängiger lokaler Abschlussbedingung bleibt unverändert. Weiterentwickelt wurde ausschließlich der Generator, nicht die Spielstand-/Grant-Integration.

| Adapter | Geprüfte Instanzen | Spezifische Regeln |
|---|---:|---|
| `host/nexus-themed-causal-review.cjs` | 476 (vorheriger Stand) | Kausalkette ausschließlich echte als kausal markierte gerichtete Katalogkanten |
| `host/nexus-themed-topology-review.cjs` | 620 | Stabilisierung (40), Kreislauf (120), Runenkonstruktion/Junction (460); echte gerichtete Schleife bzw. zwei Eingänge in einen gemeinsamen Knoten |
| `host/nexus-themed-path-review.cjs` | 678 | Wissenspfad, Wissensnetz, Aspektvervollständigung, Aspektbudget, Fehlerdiagnose, Meisterkonstruktion; richtige Fehltafel und mindestens zwei geometrische Minimalwege bei Budget/Meisterkonstruktion |
| `host/nexus-themed-advanced-review.cjs` | 192 | Stufen 4/5 der vier komplexen Netztypen; explizite Kette und echte konzeptuelle Raute, zwei unterschiedliche räumliche Wege, gemeinsame Ziele und erforderliches Knotensiegel |
| Gesamt | 1966 | Review-Instanzen, keine 1966 freigegebenen Kernaufträge |

Die neuen Tests prüfen jeweils den bestehenden Solver und Evaluator, Seed-Reproduzierbarkeit, gültige falsche Antworten, Geometrie, Typregeln sowie Abweisung unzulässiger Pfade und unbekannter Aspekte. Die komplexen Typen behalten eigene Budget-/Verzweigungsregeln; generischer Generator und 64-Aspekte-Katalog bleiben unverändert. Die zwei Stabilisierungskandidaten (ARC-Dämpfung, ELE-Strombegrenzung unter festen Spannungsbedingungen) sind fachlich abzugleichen, kein neues Stabilitätsstat oder erfundener Rückkopplungsprozess. Die sechs gerichteten Kreislauf-Rotationen decken lediglich die zwei vorhandenen Dreierzyklen ab: thermischer Stoffzustand und das ARC-Beziehungsnetz (letzteres kein behaupteter materieller Zyklus). Fehlende fachliche Beziehungen nicht als Trick durch ein beliebiges Themenrätsel ersetzen.

`host/nexus-themed-review.cjs` ist der gemeinsame Review-Dispatcher aller zehn Typen. Er generiert aus einem expliziten Host-Spec und überprüft Antworten durch Regeneration. Die separate Anzeigeprojektion hat eine eigene Review-Revision (der bisherige generische Check lehnt sie ab); interne `pairs` und der vertrauenswürdige Themenpfad werden nicht übertragen. Der native Host muss spätere freigegebene Specs aus der Aufgabenbindung selbst auflösen – nie aus Spieler-/DM-Anweisungen. Keine UI-, Save-, XP-, Grant- oder Netzwerkfreigabe. Die 203 konkreten Effekte und 858 vorgeschlagenen Aufgabenpositionen müssen noch einzeln fachlich zugeordnet und abgenommen werden.

### Abdeckungsprüfung der 858 Aufgabenpositionen mit den thematischen Review-Adaptern

Reproduzierbar: `node integration/arcane-research/core/host/nexus-themed-candidate-audit.cjs`. Für jede Position werden sämtliche strukturell passenden Spezifikationen ihres Typs/ihrer Stufe aus dem bestehenden Katalog gesucht. **Alle** Aspekte der Spezifikation, einschließlich Raute und Nebenziel, müssen zu einem der Fachpräfixe der vorgeschlagenen Lehr-IDs gehören. Ein Kandidat muss für drei feste Seeds durch den tatsächlichen Review-Dispatcher und Solver gehen und eine zulässige falsche Antwort haben. Höchstens 32 Kandidaten werden pro identischem Prüfungskontext getestet; keine neue Beziehung, keine Umdeutung eines generischen Seeds.

| Typ | Positionen | Technisch qualifizierter Kandidat im vorgesehenen Fachbereich | Kein struktureller Kandidat |
|---|---:|---:|---:|
| Wissenspfad | 153 | 137 | 16 |
| Wissensnetz | 175 | 34 | 141 |
| Aspektvervollständigung | 148 | 148 | 0 |
| Stabilisierung | 49 | 42 | 7 |
| Aspektbudget | 115 | 57 | 58 |
| Fehlerdiagnose | 73 | 73 | 0 |
| Kausalkette | 40 | 40 | 0 |
| Kreislauf | 9 | 8 | 1 |
| Runenkonstruktion | 22 | 22 | 0 |
| Meisterkonstruktion | 74 | 0 | 74 |
| Gesamt | 858 | 561 | 297 |

364 eigenständige Typ-/Stufen-/Fachmengenkontexte; 146 Profile mit mindestens einer offenen Position. Noch keine ungeprüfte Kernzuordnung: 561 bedeutet, dass es einen technisch geeigneten fachbereichsbezogenen Kandidaten gibt, nicht dass das konkrete Zauberlernziel bereits abgenommen ist. 297 bedeutet keine Struktur unter den **strikten aktuellen Reviewbedingungen** (nicht: grundsätzlich unmöglich). Von diesen liegen 223 auf Stufe 4/5, insbesondere bei den strengeren Netzwerkanforderungen. Keine stillschweigende Relaxierung dieser Anforderungen, keine unpassende Lehre und keine willkürliche Herabstufung. Die Ausgabe nennt alle Positionen und Kandidaten-Specs für die anschließende individuelle Fachprüfung; generierte Audit-Ausgabe muss nicht versioniert werden.

Bei einem fachlich ungeeigneten Typ muss eine alternative Aufgabe echten Inhalt und vergleichbaren Aufwand bieten; ein bloßer nominaler Stufenwechsel zu einem einstufigen Minirätsel wäre keine gleichwertige Meisterprüfung. Die konkrete Fallback-Entscheidung wird mit dem Nutzer abgestimmt.


## Ergänzung: gleichwertige Alternativen und fachliche Grenzen

Der Host-Audit `nexus-themed-alternative-review.cjs` bewertet die 297 strukturell offenen Aufgabenpositionen (von 858) anhand derselben drei Prüfsaaten 0, 7 und 23. Ergebnis:

| Ursprünglicher Rätseltyp | Gleichstufige Typalternative | Erweiterung um eine Disziplin | Offen |
|---|---:|---:|---:|
| Stabilisierung | 7 | 0 | 0 |
| Kreislauf | 0 | 0 | 1 |
| Wissensnetz | 0 | 71 | 70 |
| Meisterkonstruktion | 0 | 11 | 63 |
| Wissenspfad | 0 | 2 | 14 |
| Aspektbudget | 0 | 9 | 49 |
| Gesamt | 7 | 93 | 197 |

* Typalternativen erhalten die Stufe, Mindestplatzierungen, Zielfelder, Pflichtfelder, fortgeschrittene Anforderungen, optimale Konstruktion und gegebenenfalls alternative Wege. Innerhalb des Profils werden bereits belegte Typen ausgeschlossen. Bei einer späteren Auflösung weiterer Lücken ist erneut auf doppelte Typen zu prüfen.
* Die Erweiterungsspur behält den ursprünglichen Typ und die Stufe, verwendet maximal eine zusätzliche Disziplin mit existierender disziplinübergreifender Relation und einer Mehrheit ursprünglich zugeordneter Aspekte. Sie ist **kein Nachweis fachlicher Eignung** für den Zauber und keine automatische Erweiterung der Lehrzuordnung.
* Beispiel Giftklinge: die geometrisch gleichwertige Runenkonstruktion mit ALC2/7/8 belegt noch keine Giftwirkung. Beispiel Hexblitz: vorhandene Beziehungen zu ALC oder THE können fachlich diskutiert werden, begründen aber keine zusätzliche Fähigkeit des Zaubers. Bei Todesgriff oder Zeitriss ist eine strukturelle optische Verbindung allein offensichtlich keine ausreichende Begründung.
* Keine neuen Aspektbeziehungen, Grundkerne, Rätselzuordnungen, Spielstandänderungen oder Auszahlungen werden durch diese Werkzeuge erzeugt. Alle Vorschläge verbleiben im Review; 197 Lücken bleiben offen. Die individuelle fachliche Eignung ist auch für die bisherigen 561 strukturellen Kandidaten noch gesondert abzunehmen.

**Bestätigte Designentscheidung (18.12.2026):** Fachlich unpassende Typen dürfen durch individuell geeignete Typen gleicher Schwierigkeit ersetzt werden. Neue Aspekte und Beziehungen bleiben jeweils separat abnahmepflichtig; die konkrete Aufgabenliste wird erst nach fachlicher und technischer Einzelprüfung versioniert. Die nachfolgenden historischen Zahlen sind Kandidaten, keine Freigaben.


## Individuelle Fachprüfung, Paket 01 (12 Bestandskerne)

`NEXUS_SEMANTIC_REVIEW_BATCH_01.json` hält je Kern die registrierte Art, das Element und Grundmana, den exakten nativen Definitionsausschnitt aus `data/app/01-basis.js`, die bisherigen Lehrreferenzen sowie jede ursprüngliche Aufgabenposition fest. Alle 123 Lehr-IDs der aktuellen Curriculumübersicht wurden beim Quellabgleich geprüft; die verwendeten Lehr-IDs sind enthalten.

| Kern | Fachliche Grundlagenkandidaten zur Abnahme | Fachlich offen |
|---|---:|---:|
| Funke | 3 | 0 |
| Frostsplitter | 2 | 1 |
| Arkaner Schild | 0 | 3 |
| Fluchnadel | 0 | 3 |
| Segensklinge | 1 | 2 |
| Giftklinge | 1 | 2 |
| Funkenkugel | 2 | 1 |
| Trugbild | 2 | 1 |
| Blutpakt | 0 | 3 |
| Loa-Fluch | 0 | 3 |
| Rattenschwarm | 0 | 3 |
| Heiliges Licht | 1 | 2 |
| Gesamt | 12 | 24 |

Sechs der zwölf konkreten Kandidaten stützen sich auf eine bereits bestätigte direkte Lehrreferenz aus Entscheidung 46; die restlichen sechs verwenden vorgeschlagene Lehrreferenzen. **Keiner der zwölf ist eine bereits bestätigte Nexus-Aufgabe.** Jeder Kandidat benennt einen Lernzweck und ausdrücklich die Grenze der Analogie. Eine Lehrreferenz ist insbesondere kein Nachweis der nativen Wirkmechanik.

Beispiele:
- Funke: Feuer, Wärmeübertragung und bedingter Temperaturanstieg; kein Brennstatus aus der Aufgabe ableiten.
- Frostsplitter: Phasenwechsel als Begriffsbeziehung; die bestehende Frostfolge ist keine kausale Abkühlungskette. Die Kausalkette bleibt offen.
- Giftklinge: Konzentration von Lösungen als Hintergrundwissen, nicht als Giftwirkung; keine automatische Übernahme einer geometrischen Runenalternative.
- Funkenkugel: elektrische Grundlagen ohne ein zusätzliches magnetisches Kampffeld; kein künstlicher Ersatz der Kausalkette durch einen Magnetismusversuch.
- Rattenschwarm und Blutpakt: Schadenszauber gemäß nativer Definition; keine zusätzliche Beschwörungs-, Lebens- oder Paktmechanik aus dem Namen ableiten.
- Heiliges Licht: bestehende VIT-002-Referenz als begrenzter Grundlagentransfer, keine Erklärung magischer Heilung durch Photosynthese.

Der neue Test prüft vollständige Zuordnung der 36 ursprünglichen Positionen, exakt unveränderte Typen/Stufen, Disziplinenzugehörigkeit, bestehende Lehrreferenzen, Lösbarkeit und falsche Alternativen bei drei Seeds und den Abgleich mit den nativen Kernsignaturen. Die Daten sind ausdrücklich review-only. Keine automatische Übernahme, keine Runtime-Anbindung, keine neuen Aspekte und keine Änderungen an der Wirklogik.


## Bestätigte flexible Forschungsarchitektur (18.12.2026)

Die Nutzerfreigabe betrifft die **Auswahlregel und den kontrolliert erweiterbaren Wissenskatalog**, nicht die automatische Übernahme jedes beispielhaften Austauschs oder neuen Aspekts.

### Auswahl, Sachprüfung und Abnahme

- `NEXUS_ASSIGNMENT_POLICY.json` enthält die Regeln für alle 10 vorhandenen Typen, 203 Kern-/Fusionsprofile und 858 vorgeschlagene Aufgabenpositionen. Die ursprünglichen 3–5 Aufgaben je Effekt und ihre Stufen bleiben erhalten; Typen werden nach tatsächlicher Wirkung und Lernziel individuell gewählt. Bereits geführte Nachweise, native Voraussetzungen, XP- und Grant-Regeln bleiben unverändert.
- Pro Aufgabe: kanonische Effekt-ID/Art/Element/Voraussetzungen prüfen, Lernziel und Reichweite/Analogie angeben, passenden Typ an vorhandenen Aspekten und gerichteten Beziehungen erzeugen, Solverprüfung, falsche Lösung, vergleichbare Schwierigkeit und Einzelabnahme. Erst nach geprüfter Versionierung kommt die Runtime-Anbindung. Keine automatische neue Fähigkeit aus einem Naturwissenschaftsmodell oder einem Zaubernamen.
- `host/nexus-assignment-review-gate.cjs` kontrolliert Vorschläge gegen den wirklichen Profilregister- und Modellbestand, die exakte Aufgabenstufe, die vorgesehenen Lehr-IDs, einzelne Disziplinen und die vorhandene gerichtete Topologie. Doppelte Typen im gesamten Profil, nicht zugelassene Typ-/Stufenkombinationen, schwächere Platzierungs-/Ziel-/Pflichtfeld-/Optimierungs-/Wegeanforderungen, neue Aspekte und nicht bestehende Relationen werden abgefangen. Je Seed 0/7/23 werden außerdem Budgetspielraum, Optionszahlen, falsche Austauschmöglichkeiten, Lösungsanzahl und ggf. der Wechsel weg von einer Kausal-/Kreislaufaufgabe dokumentiert und sind abnahmepflichtig. Messwerte sind kein Beweis identischer kognitiver Schwierigkeit. Die Prüfwerkzeuge erzeugen niemals einen autoritativen Freigabestatus, selbst bei gültiger Eingabe.
- `NEXUS_REPLACEMENT_CASES_01.json` konkretisiert die sieben Beispiele aus der Designentscheidung. Frostsplitter: vorgeschlagene Fehlerdiagnose Stufe 2 hat vorhandene Relationen und bleibt zur Prüfung des geänderten Lernziels offen. Trugbild: bisherige Fehlerdiagnose bleibt erhalten; konkrete optische Vorübung mit weniger Optionen/Distraktoren im Vergleich zum generischen Ausgangsrätsel muss noch hinsichtlich Schwierigkeit geprüft werden. Rattenschwarm, Arkaner Schild, Giftklinge, Heiliges Licht und Funkenkugel bleiben aufgrund ihrer noch nicht hinreichend belegten kanonischen Wirkzusammenhänge blockiert. Eine geplante zweite Wissenspfad-Aufgabe für Heiliges Licht wäre zudem eine Typdopplung.
- Das Ausgangsregister und der vorhandene Nexus-Katalog werden nicht verändert. Die 561 strukturell passenden Positionen und 7 gleichstufigen/93 interdisziplinären/197 offenen Alternativpositionen aus den vorigen Audits bleiben Vorschlags- und Prüfungsmengen. Die 12 konkret fachlich begründeten Grundlagenkandidaten aus Paket 01 bleiben abnahmepflichtig.

### Magische Aspekte: separates Prüfregister

`NEXUS_MAGIC_ASPECT_PROPOSALS.json` enthält alle zehn diskutierten Konzepte und jeweils die bestehenden Vergleichsaspekte, Überlappungen, offenen Definitionen und mögliche bestehende Disziplinen. Insbesondere **MAT5 Bindung** (stoffliche Bindung), **ARC7 Resonanz** und **VIT7 Lebenskraft** dürfen nicht umgedeutet werden, um eine fehlende magische Relation zu erzwingen. Der Nutzer hat den Namen **Sphärenbindung** für das vorgeschlagene eigenständige magische Konzept bestätigt (18.12.2026). MAT5 bleibt unverändert „Bindung“. Die Definition, Disziplin und gerichteten Beziehungen der Sphärenbindung bleiben separat abnahmepflichtig. Es werden keine neuen Katalog-IDs reserviert und keine Kanten eingefügt. Auch die 64 vorhandenen Review-Aspekte sind nicht pauschal kanonisch abgenommen.

### Freiwillige Discovery: Lernwissen und Zauberentdeckung

Das 10-%-Ereignis bietet freiwillige Forschung; ohne Projekt keine automatische Belohnung. Inhaltlich sind Anwendungen bekannter Kerne, Fusionen bestehender Kerne und Vorschläge für unbekannte magische Aspektbeziehungen vorgesehen. Neue Aspekte/Beziehungen dürfen ausschließlich nach ausdrücklicher Nutzerabnahme standardisiert werden. Das bestehende Issue-only-Verfahren und der unabhängige externe Review bleiben unverändert; kein direkter PR-/Katalog-/Merge-Zugriff durch Spieler.

**Technischer Abgleich:** `integration/discovery/proposal.mjs` und `gateway.mjs` akzeptieren aktuell ausschließlich `implementation-proposal` und `innovation-proposal` mit Wirkprofilen und den jeweiligen Capability-/Qualitätsnachweisen. Ein Wissens- oder Beziehungsvorschlag ist darin noch nicht als eigener Typ abbildbar. Daher nächste getrennte Arbeit: versionierte Schema-/Qualitätsprüfung für Wissensvorschläge im bestehenden Discovery-Issue-Gateway entwerfen, zur Abnahme vorlegen, Redaction/Einwilligung/Deduplizierung/Outbox/ACL/Serverport beibehalten. Keinesfalls einen fehlenden Engine-Capability-Eintrag, Score, Balance oder Simulation erfinden oder einen zweiten ungeschützten Versandweg eröffnen. Die produktive Öffnung aller vorhandenen Discovery-Ports bleibt davon unabhängig.

### Nächste Roadmap

1. Fachliche Einzelprüfung zunächst der Grundkerne mit bestätigten Lehrreferenzen, dann übrige Grundkerne und Fusionen; Alternativen nur mit Lernziel, konkreter Graphprüfung und vergleichbarer Schwierigkeit.
2. Offene magische Aspekte und Beziehungen gruppiert und einzeln abnehmen; Duplikatprüfung und Randfälle der bestehenden globalen Engines.
3. Separater Entwurf für sichere Wissens-Discovery im bestehenden Issue-Gateway, inklusive Qualitätsnachweisen und Nutzerabnahme des Schemas.
4. Abgenommene Profile versionieren; Native Nexus-Auswertung, Werkbänke, bestätigte Lehrnachweise und Discovery-ID atomar mit dem bestehenden Spielstand verknüpfen. Keine neue Speicherarchitektur.
5. Native Desktop-/iPad- und Regressionstests, dann Review; keine Veröffentlichung oder Merge in diesem Schritt.


## Abgleich mit Claudes nativen Magiefamilien (18.12.2026)

Nutzerentscheidung: Die verbleibenden Familien werden nach Claudes bestehendem Verfahren in getrennten Entwurfs-PRs übernommen. Keine parallele Bearbeitung derselben Kampfdateien durch Claude. Ungeklärte native Spielregeln werden vor der Implementierung pro Familie dem Nutzer vorgelegt. Die Nexus-/Research-Arbeit leitet ihre Wirkprinzipien aus realen Engine-Regeln ab und erfindet keine zweite Kampfengine.

Main-Abgleich `96e79b5f347bfe1cf9d1ca867d27bafd0c5608af` (keine Aussage über Live-Deployment). Entscheidungen 60–79 / gemergte PRs #206, #209, #211, #213, #217/#218, #222, #226, #227, #228, #235, #236, #237, #238/#240/#241 belegen Familien 1–13. Claude erzeugt `data/spellcraft-combat-engines.js` über `ports/build-combat-engines.cjs` aus Originalengines und Original-Fusionspreisen; native Regeln/Actor-State im bestehenden Kampf, Unterricht (PROF_SPELLCRAFT), persönlicher Spellcraft-/Discovery-Weg, bestehender Save, Native- und Browsertests. Die generierte Datei wird nicht separat als unabhängige Engine gepflegt.

`NEXUS_COMBAT_LAYER_REVIEW.json` und `host/nexus-spellcraft-layer-audit.cjs` gleichen das wirkliche Lehrregister, die generierte Bundle-Quote-Tabelle, den ursprünglichen Kern-/Paar-Katalog und die Installation der zusätzlichen Fusionsprofile ab:

- 35 native Altkernzauber; weitere 24 Grundkerne im Katalog, davon 15 im nativen Lehr- und Bundle-Register, 9 ohne diese Anbindung: 002 Wächterrune, 005 Ätherischer Impuls, 009 Arkane Siegelrune, 011 Sphärenwanderung, 015 Arkane Desintegration, 016 Arkane Rekonstruktion, G-034 Schallweben, Leichenexplosion und Tiersprache.
- 134 zusätzliche Paare; 73 im nativen Quote-Bundle, davon 7 mit mindestens einem der neun fehlenden Kerne (Sphärenkonter, Wächterklinge, Flüsterbefehl, Imperative Wächterrune, Sphärenflüstern, Entschlüsselung, Sphärenblick). Die übrigen 66 haben beide Kernrollen im Lehr-/Bundle-Bestand; das ist **keine** Aussage, dass alle in jedem Kontext zugänglich oder vollständig ausführbar sind. Weitere 61 sind nicht im Quote-Bundle; einzeln klassifizieren, auch Welt-/Ritual-/Signal-Fusionen und offene Abhängigkeiten älterer Familien. 10 klassische Elementfusionen sind hiervon getrennt.
- Die vorgeschlagenen Gruppen der neun Kerne sind Runen/Siegel, Raum/Projektion, Struktur/Rekonstruktion, Impuls/Schall, Leichenmagie und Tiersprache. Die Reihenfolge und der konkrete native Wirkungsumfang folgen den bereits genehmigten Originalengines, nicht einer neuen willkürlichen Nummerierung.

Der Abgleich benennt für alle zehn vorgeschlagenen magischen Aspekte konkrete native Bundlefelder, Host-Funktionen und vorhandene Contract-Testbezüge bzw. fehlende Familien und Grenzen. Sphärenbindung etwa kann die vorhandene gemeinsame Konzentrationsregel für Beschwörung und Konstrukt illustrieren; sie erschafft keine neue Ressourcen- oder Bindungsmechanik. Regeneration unterscheidet Eigenregeneration der Naturbeschwörung, Heilung durch Lebenshüter und temporäre Vitalitätswerte. Bei Resonanzbindung oder materiellen Zerfall fehlen noch echte native Mechanismen. Keine neuen Aspekte oder Relationen werden automatisch aufgenommen.

Nächste isolierte Familie in Vorbereitung: Ätherischer Impuls 005. Originalengine `impulse_field.js` plus `force_engine.js` und globaler Effekt-/Konzentrationsvertrag. Native Zielgruppen, Tickzeit, Resistenz, Kollisionsfolge und Aktionskosten der Rang-IV-Verstellung müssen mit dem Nutzer geklärt werden; keine stillen Spielregelentscheidungen.

## Bestandsabgleich 19.12.2026 — Familien 14 und 15

Referenz Main `e54b37d20d786e007ad1ef488cda55a7698bdff0`. Die vorigen
Zahlen beziehen sich auf den historischen Stand 18.12. Die native
Anbindung für 005 Ätherischer Impuls und 002 Wächterrune ist jetzt
im Lehrregister und im generierten Kampf-Bundle nachgewiesen; die
Signal-Fusionen ergänzen das Bundle. Keine pauschale Freigabe der
Forschungsprofile aus einer bloßen Engine- oder Quote-Anbindung.

- 35 ursprüngliche native Kerne, 17 von 24 zusätzlichen Kernen in
  Lehrregister und Bundle; noch 7 ohne diese Anbindung:
  009, 011, 015, 016, G-034, Leichenexplosion, Tiersprache.
- 75/134 zusätzliche Fusions-Quotes im Bundle; davon 70 mit beiden
  Kernrollen im Bestand, 5 mit mindestens einer fehlenden Rolle,
  59 weitere ohne Quote. Ausführbarkeit und native Voraussetzungen
  bleiben getrennt zu prüfen.
- Der neue `host/nexus-profile-index.cjs` löst alle 203 Forschungsziele
  und die 4 getrennten Form-/Variantenprofile gegen das tatsächlich
  installierte Spellcraft-Register sowie die 123 vorhandenen Lehren
  und Entscheidung 46 auf. Er erkennt Katalogdrift, falsche Rollen,
  frei erfundene IDs, nicht bestätigte Freigaben und abweichende
  Lehrverweise. Direkte Beziehungen und vorgeschlagene Lehren bleiben
  getrennt. Auch ein später vorhandener Quote macht keine Review-Zeile
  automatisch verlosauswahlberechtigt. 0 von 203 sind im aktuellen
  Review-Index als laufzeitfreigegeben markiert.
- Offene Abnahme: Kern-EP-Menge, leere Kern-EP-Pools, Anzahl Ersatzrätsel,
  Verhältnis neuer Forschungsaufträge zu klassischem Unterricht und
  klassischer Fusionschance, fachliche/Schwierigkeits-Abnahme der
  konkreten Zielprofile. Diese offenen Punkte sind keine Freigabe.

## Nutzerabnahme 19.12.2026 – verbindlich

- +5 Kern-EP, gekappt an der bestehenden 150-EP-Meisterschaftsgrenze.
- Leerer Pool aller drei Belohnungskategorien: genau drei zufällige,
  lösbare Nexus-Rätsel der Stufen I–III; nur nach Erfolg +50 Basis-
  Charakter-EP über die echte native `gainXP`-Funktion.
- Die neue Nexus-Verweisregel betrifft die Forschungswerkstatt, nicht
  den alten Unterricht, die Akademie oder das Kraftwirken. Das Gerät
  selbst ist nur in der bestehenden Zauberwerkstatt im Arkanum nutzbar.
- Klassische Fusion nach vollständiger Forschung garantiert, ansonsten
  unveränderte native Voraussetzungen und Materialkosten. Herkömmlicher
  Fusionsweg bleibt unverändert.
- Ziehung ausschließlich fachlich und technisch vollständig geprüfter
  Profile. 203 Profile bleiben vorbereitet, neue Aspekte/Kanten nur
  einzeln nach Nutzerabnahme. Funke: drei konkrete Thermica-Aufgaben
  sowie THE-001 und THE-010 mit vorhandenen Voraussetzungen persönlich
  abgenommen, Freigabe erst nach vollständiger technischer Prüfung.
- Material je neuer gültiger Tafel: 1 Arkanstaub; beim ersten gültigen
  Einsetzen ab III zusätzlich einmalig je Rätsel: III Bindungsessenz,
  IV Runentinte, V Arkankristall. Keine Erstattung bei Entfernen,
  Rückgängig, Reset und Abbruch.
