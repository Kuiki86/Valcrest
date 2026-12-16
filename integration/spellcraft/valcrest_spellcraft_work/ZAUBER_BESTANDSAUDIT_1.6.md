# Valcrest – Bestandsabgleich Spellcraft 1.6
Stand 11.12.2026; ausschließlich lesender GitHub-Abgleich. Referenz: Main-Commit `c46ab8b9432612ee90de8580d900cd48de08b3a7`.
Quelle: https://github.com/Kuiki86/Valcrest/blob/c46ab8b9432612ee90de8580d900cd48de08b3a7/data/app/01-basis.js (CORES, FUSION, FORMS, RUNES, TRAITS ca. L323–399; Meisterschaft/Fusion L595–617; Analyse/Flüche L724–734).
Neue Konzepte: KONZEPT.md aus Valcrest_Spellcraft_Research_1.5.zip und ENTSCHEIDUNGEN_1.6.md. Keine Änderungen an bestehenden Freischaltungen, IDs, Werten oder Klassifikationen. Audit ist ein Konzeptabgleich, keine vollständige Laufzeitregression.

## Bestehendes Register (45 Kerne)
Reguläre Kerne (26, ID: Name): funke: Funke; frostsplitter: Frostsplitter; arkanschild: Arkaner Schild; fluchnadel: Fluchnadel; segensklinge: Segensklinge; giftklinge: Giftklinge; funkenkugel: Funkenkugel; trugbild: Trugbild; blutpakt: Blutpakt; loafluch: Loa-Fluch; rattenschwarm: Rattenschwarm; heiligeslicht: Heiliges Licht; natur_heilung: Lebenskraft; klingensturm: Klingensturm; runenwall: Runenwall; tiergeist: Tiergeist; jaegermal: Jägermal; feuerball: Feuerball; verwirrung: Verwirrung; todesgriff: Todesgriff; dornen: Dornenranken; hexblitz: Hextech-Blitz; leerenblick: Leerenblick; lebensband: Lebensband; sturmruf: Sturmruf; steinhaut: Steinhaut.
Elementarfusionen (10, bestehende Elementpaare): feuersturm Feuer+Wind; seelenfrost Frost+Schatten; dampfstoss Feuer+Frost; gewitter Blitz+Wind; lavastrom Feuer+Erde; giftnebel Natur+Wind; heiligfeuer Licht+Feuer; leerenblitz Leere+Blitz; blutdornen Blut+Natur; sternenfall Licht+Arkan. Bestandsschutz; keine nachträgliche Umstellung auf konkrete Kernpaare ohne Freigabe.
Chronomantie (3): zeitriss, zeitschleife, hast.
Kraftwirken (6): kraftstoss, kraftzug, schwebefeld, schwerefeld, umlenkfeld, implosion.
Formen (11): geschoss, strahl, kegel, flaeche, beruehrung, falle, waffe, wirbel, schlange, drache, selbst.
Runen (12): spaltung, echo, kette, umkehr, blutzoll, siphon, weite, stille, verzoegerung, bindung, resonanz, ueberladung.
Eigenschaften (15): rauch, rauchlos, glut, eisnebel, splitter, lautlos, blendend, furcht, gift, durst, refl_phys, refl_mag, spiegel, dornen, sanft.

## Abgleich aller 19 neuen genehmigten Konzepte (keine Umklassifizierung ohne Nutzer)
| ID | Name | Überschneidung im Bestand | Beurteilung / Prüfauftrag |
|---|---|---|---|
|001|Trugzwilling|Trugbild, Stille|Eigenständiger Doppelgänger mit Unsichtbarkeit und Sinnesübertragung; Illusionsengine teilen, nicht nur Schadensform.|
|002|Wächterrune|Form Falle, Runenwall, Verzögerung|Alarm und persistente Sensor-/Minenverknüpfung neu; Schadensfallen bleiben vorhandene Form.|
|003|Seuchenfluch|Todesgriff, Loa-Fluch, Giftnebel, Bindung, Kette|Zeitlich fortschreitende Infektion mit sekundärer Übertragung neu; Gift-/Fluch-/DoT-Module teilen.|
|004|Nullzone|Arkaner Schild, Runenwall, Spiegelschild|Unterdrückung des Wirkens im Feld statt Absorption; Bannfeld neu.|
|005|Ätherischer Impuls|Verwirrung, Kraftstoß, Kraftzug|Speziesabhängige Verhaltenslenkung, keine physische Verschiebung; eigenständig.|
|006|Ätherische Hand|Kraftstoß, Kraftzug, Schwebefeld|Explizit aus zwei Kräften herleitbar; Fusionskandidat Kraftstoß+Kraftzug, aber dauerhafte steuerbare Entität ist zusätzliche Mechanik. Abnahme zur Umklassifizierung nötig.|
|007|Sphärentrug|Trugbild, Flächenform, Bindung; Trugzwilling|Multisensorische Ortsillusion, keine echte Materie; eigenständig oder erweiterte Illusionsvariante prüfen, nicht automatisch Fusion.|
|008|Späherauge|Jägermal|Remote-Sicht, erkundendes Objekt, persistente Karte neu; nicht gleich Jägermal.|
|009|Siegelrune|Runenwall|Permanenter objektgebundener Zugriffs-/Berechtigungsmechanismus neu.|
|010|Arkane Klinge|Kraftwirken, Segensklinge, Giftklinge, Waffenform|Steuerbare selbstständige Manifestation statt Beschichtung; Hybrid-Klingen als Fusionen/Varianten prüfen.|
|011|Sphärenwanderung|Leerenblick|Trennung Körper und Sphärenform neu.|
|012|Arkane Stärkung|Hast, Steinhaut|Temporäre sechs Attribute statt nur Bewegung/Schild. Schnelligkeitsfusion gegen Hast abgrenzen.|
|015|Desintegration|Implosion, Feuerball, vorhandene Elemente|Gezielter Materiezerfall mit Materialgrenzen neu; thermische/korrosive Hybride prüfen.|
|016|Rekonstruktion|Steinhaut; Heilkerne (nur lebende Ziele)|Reparatur unbelebter Objekte mit Materialbilanz neu.|
|018|Imperativer Impuls|Verwirrung; Ätherischer Impuls|Konkrete Einzelbefehle statt Angst/Anziehung; eigenständig.|
|019|Segen der Vitalität|Heiliges Licht, Lebenskraft, Lebensband, Arkaner Schild|Max-LP-Änderung statt Heilung/Schild, eigenständig; Lebensbastion und Gemeinschaft des Lebens sind Fusionen; Lebensband ist derzeit Heiltyp, nicht Schadensverteilung.|
|ERK-01|Arkane Analyse|masterAnalyse, curseRoll, curseReveal|Bestehende magische Analyse (30 min, Arkanes Wissen +5, Kernlevel >=5, SG18, Patzerrisiko, Tages-Sperre). In vorhandene Engine integrieren; neue 2-Mana/1-min/M1–5-Regeln kollidieren bei Flucherkennung. Bestandsschutz, M5-Regeln und Migration explizit abnehmen.|
|ERK-02|Sphärensensorik|Jägermal, bestehende Analyse|Bereichssensorik und magische Signaturen neu.|
|ERK-03|Sphärenortung|Jägermal, Sphärensensorik, Arkane Analyse|Gezielte Peilung, Anker und Triangulation neu. Artefaktresonanz als mögliche redundante Fusion prüfen.|

## Schnittstellenkonflikte und Regeln
- Bestehendes Kernlevel 1–20 (`coreLv`), `coreRank` 0–4 bei Schwellen 1/5/10/15/20. Kandidat M1–5 = Rank+1, muss abgenommen werden; nicht pauschal neue M3 mit Altlevel 3 gleichsetzen. Bestehende Level/XP nicht verlieren.
- Alte Fusionen sind elementgebunden (`FUSION`, `canFuse`), `fusChance` prüft mindestens Kernlevel 5 und berechnet Erfolgs-/Rückkopplungswahrscheinlichkeit. Neue funktionale Fusionen sind konkrete Paare mit eigener Meisterschaft I–IV. Kompatible Registry mit Typ elementPair/corePair, Bestandsschutz; keine Dreifachfusion in Teil 1, keine ungewollte rekursive Freischaltung. Alte `canFuse` und `fusChance` verwenden unterschiedliche Filter, vor Integration klären.
- `ELCORE` referenziert für Licht und Arkan bereits Fusionen (heiligfeuer/sternenfall). Nicht versehentlich als Grundkerne in neue Rezeptvoraussetzungen übernehmen.
- Bestehende Analyse wird auch in DM-Kontext referenziert. Neue Analyse darf alte Berechtigung und Fluchdaten nicht stillschweigend umgehen; Spielerwissen und tatsächliche Geheimdaten trennen. Fluchchancen 2/9/20 von 10000 bereits implementiert; keine zweite Fluchgenerierung.
- Bestehende Waffenbeschichtungen, Formen, Zustands-/Schild-Eigenschaften und Runen zuerst prüfen. Neue Kernpaare mit konkreten IDs statt unspezifischen Schulen benennen; alle genehmigten neuen Fusionen im Detail noch auf eindeutige Paarung und Wirkung abgleichen. Eine bloße gleiche Mechanik ist kein Grund für Löschung, wenn Ziel/Einsatz/Wirkung abweichen.
- Zusätzlich Audikinese-Stein (existierendes Gegenstandssystem; bidirektionale Sprache auf gleicher Ebene, kein Ort/Zustand): bei künftigen Kommunikationszaubern berücksichtigen.
- Noch offen: vollständige Kampf-/Weltlaufzeitprüfung, weitere parallele Branches/PRs, genaue Fusionswerte und Kernpaare, Entscheidung zur Ätherischen Hand/Analyse/Sphärentrug. Keine Änderungen an Git.
